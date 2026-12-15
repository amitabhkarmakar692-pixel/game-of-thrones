import { LOCATION_BY_ID, LOCATIONS } from '../data/locations';
import { ROUTE_EDGES } from '../data/geography';
import {
  LocationCategory,
  MapLocation,
  Point,
  RouteEdge,
  RouteLeg,
  RouteResult,
  TravelMode,
} from '../data/types';
import {
  euclideanDistance,
  milesToLeagues,
  polylineLengthWorld,
  worldUnitsToMiles,
} from './mapMath';

/** Travel speeds in miles per day for each Westeros travel mode */
export const TRAVEL_MODE_SPEED_MPD: Record<TravelMode, number> = {
  horse: 32,
  ship: 90,
  foot: 18,
  raven: 240,
  dragon: 580,
};

export const TRAVEL_MODE_LABELS: Record<TravelMode, { label: string; subtitle: string }> = {
  horse: { label: 'Horse', subtitle: 'Roads & trails (~32 mi/day)' },
  ship: { label: 'Ship', subtitle: 'Sea lanes & ferries (~90 mi/day)' },
  foot: { label: 'March', subtitle: 'Roads on foot (~18 mi/day)' },
  raven: { label: 'Raven', subtitle: 'Direct rookery flight (~240 mi/day)' },
  dragon: { label: 'Dragon', subtitle: 'Direct aerial flight (~580 mi/day)' },
};

function buildEdgePoints(edge: RouteEdge, reverse: boolean): Point[] {
  const fromLoc = LOCATION_BY_ID[edge.from];
  const toLoc = LOCATION_BY_ID[edge.to];
  if (!fromLoc || !toLoc) return [];
  const raw: Point[] = [
    { x: fromLoc.x, y: fromLoc.y },
    ...edge.waypoints,
    { x: toLoc.x, y: toLoc.y },
  ];
  return reverse ? [...raw].reverse() : raw;
}

function edgeAllowedForMode(edge: RouteEdge, mode: TravelMode): { allowed: boolean; speedMultiplier: number } {
  if (mode === 'horse') {
    if (edge.type === 'road') return { allowed: true, speedMultiplier: 1.0 };
    if (edge.type === 'trail') return { allowed: true, speedMultiplier: 0.72 };
    // Allow short ferry/ship crossings only when needed with a port embarkation penalty
    if (edge.type === 'sea') return { allowed: true, speedMultiplier: 0.65 };
  }
  if (mode === 'foot') {
    if (edge.type === 'road') return { allowed: true, speedMultiplier: 1.0 };
    if (edge.type === 'trail') return { allowed: true, speedMultiplier: 0.78 };
    if (edge.type === 'sea') return { allowed: true, speedMultiplier: 0.55 };
  }
  if (mode === 'ship') {
    if (edge.type === 'sea') return { allowed: true, speedMultiplier: 1.0 };
    // Allow short overland road connectors to reach ports if starting/ending inland
    if (edge.type === 'road') return { allowed: true, speedMultiplier: 0.32 };
    if (edge.type === 'trail') return { allowed: true, speedMultiplier: 0.24 };
  }
  return { allowed: false, speedMultiplier: 1 };
}

interface GraphNeighbor {
  to: string;
  edge: RouteEdge;
  reverse: boolean;
  miles: number;
  days: number;
  points: Point[];
}

function buildAdjacency(mode: TravelMode): Map<string, GraphNeighbor[]> {
  const adj = new Map<string, GraphNeighbor[]>();
  const baseSpeed = TRAVEL_MODE_SPEED_MPD[mode];

  for (const edge of ROUTE_EDGES) {
    const check = edgeAllowedForMode(edge, mode);
    if (!check.allowed) continue;

    const fwdPoints = buildEdgePoints(edge, false);
    if (fwdPoints.length < 2) continue;
    const miles = Math.max(10, worldUnitsToMiles(polylineLengthWorld(fwdPoints)));
    const isSeaInLandMode = edge.type === 'sea' && mode !== 'ship';
    const effectiveSpeed = isSeaInLandMode
      ? baseSpeed * 0.42
      : baseSpeed * check.speedMultiplier;
    const embarkPenaltyDays = isSeaInLandMode ? 18 : 0;
    const days = miles / effectiveSpeed + embarkPenaltyDays;

    const add = (from: string, to: string, reverse: boolean, points: Point[]) => {
      const list = adj.get(from) ?? [];
      list.push({ to, edge, reverse, miles, days, points });
      adj.set(from, list);
    };

    add(edge.from, edge.to, false, fwdPoints);
    add(edge.to, edge.from, true, [...fwdPoints].reverse());
  }
  return adj;
}

/**
 * Compute shortest travel-time route between any two locations for the chosen travel mode.
 */
export function calculateRoute(
  originId: string,
  destinationId: string,
  mode: TravelMode
): RouteResult {
  const origin = LOCATION_BY_ID[originId];
  const dest = LOCATION_BY_ID[destinationId];

  if (!origin || !dest) {
    return {
      mode,
      originId,
      destinationId,
      totalMiles: 0,
      totalLeagues: 0,
      totalDays: 0,
      legs: [],
      pathPoints: [],
      hazards: [],
      error: 'Select both an origin and a destination to calculate directions.',
    };
  }

  if (originId === destinationId) {
    return {
      mode,
      originId,
      destinationId,
      totalMiles: 0,
      totalLeagues: 0,
      totalDays: 0,
      legs: [],
      pathPoints: [{ x: origin.x, y: origin.y }],
      hazards: [],
      error: 'Origin and destination are the same location.',
    };
  }

  // Direct aerial modes (Raven & Dragon)
  if (mode === 'raven' || mode === 'dragon') {
    const distWorld = euclideanDistance(origin, dest);
    const miles = Math.max(5, worldUnitsToMiles(distWorld));
    const days = miles / TRAVEL_MODE_SPEED_MPD[mode];
    const midX = (origin.x + dest.x) / 2;
    const midY = (origin.y + dest.y) / 2 - Math.min(70, distWorld * 0.14);

    // Build smooth quadratic arc for aerial display
    const arcPoints: Point[] = [];
    const steps = 18;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const inv = 1 - t;
      arcPoints.push({
        x: inv * inv * origin.x + 2 * inv * t * midX + t * t * dest.x,
        y: inv * inv * origin.y + 2 * inv * t * midY + t * t * dest.y,
      });
    }

    const leg: RouteLeg = {
      fromId: origin.id,
      toId: dest.id,
      fromName: origin.name,
      toName: dest.name,
      roadName: mode === 'dragon' ? 'Direct Aerial Flight' : 'Direct Maester Rookery Flight',
      type: 'air',
      distanceMiles: miles,
      durationDays: days,
      points: arcPoints,
    };

    return {
      mode,
      originId,
      destinationId,
      totalMiles: miles,
      totalLeagues: milesToLeagues(miles),
      totalDays: days,
      legs: [leg],
      pathPoints: arcPoints,
      hazards:
        mode === 'raven' && miles > 2200
          ? ['Long-distance rookery flight may require relay stops']
          : [],
    };
  }

  // Dijkstra shortest-time path across connected roads and sea lanes
  const adj = buildAdjacency(mode);
  const dist = new Map<string, number>();
  const prev = new Map<string, { from: string; neighbor: GraphNeighbor }>();
  const visited = new Set<string>();

  dist.set(originId, 0);

  while (true) {
    let current: string | null = null;
    let bestCost = Infinity;

    for (const [nodeId, cost] of dist.entries()) {
      if (!visited.has(nodeId) && cost < bestCost) {
        bestCost = cost;
        current = nodeId;
      }
    }

    if (current === null || current === destinationId) break;
    visited.add(current);

    const neighbors = adj.get(current) ?? [];
    for (const n of neighbors) {
      if (visited.has(n.to)) continue;
      const alt = bestCost + n.days;
      if (alt < (dist.get(n.to) ?? Infinity)) {
        dist.set(n.to, alt);
        prev.set(n.to, { from: current, neighbor: n });
      }
    }
  }

  if (!prev.has(destinationId)) {
    return {
      mode,
      originId,
      destinationId,
      totalMiles: 0,
      totalLeagues: 0,
      totalDays: 0,
      legs: [],
      pathPoints: [],
      hazards: [],
      error: `No connected ${mode} route exists between ${origin.name} and ${dest.name}. Try Ship, Raven, or Dragon.`,
    };
  }

  // Reconstruct legs
  const legs: RouteLeg[] = [];
  let cursor = destinationId;
  while (cursor !== originId) {
    const step = prev.get(cursor);
    if (!step) break;
    const fromLoc = LOCATION_BY_ID[step.from];
    const toLoc = LOCATION_BY_ID[cursor];
    legs.unshift({
      fromId: step.from,
      toId: cursor,
      fromName: fromLoc?.name ?? step.from,
      toName: toLoc?.name ?? cursor,
      roadName: step.neighbor.edge.roadName,
      type: step.neighbor.edge.type,
      distanceMiles: step.neighbor.miles,
      durationDays: step.neighbor.days,
      points: step.neighbor.points,
      hazard: step.neighbor.edge.hazard,
    });
    cursor = step.from;
  }

  const pathPoints: Point[] = [];
  const hazardsSet = new Set<string>();
  let totalMiles = 0;
  let totalDays = 0;

  for (const leg of legs) {
    totalMiles += leg.distanceMiles;
    totalDays += leg.durationDays;
    if (leg.hazard) hazardsSet.add(leg.hazard);
    for (let i = 0; i < leg.points.length; i++) {
      if (pathPoints.length > 0 && i === 0) continue;
      pathPoints.push(leg.points[i]);
    }
  }

  return {
    mode,
    originId,
    destinationId,
    totalMiles,
    totalLeagues: milesToLeagues(totalMiles),
    totalDays,
    legs,
    pathPoints,
    hazards: Array.from(hazardsSet),
  };
}

export function formatTravelDuration(days: number): string {
  if (days <= 0) return '0 hr';
  if (days < 1) {
    const hours = Math.max(1, Math.round(days * 24));
    return `${hours} hr${hours === 1 ? '' : 's'}`;
  }
  if (days < 10) {
    const rounded = Math.round(days * 10) / 10;
    return `${rounded} day${rounded === 1 ? '' : 's'}`;
  }
  const wholeDays = Math.round(days);
  return `${wholeDays} days`;
}

export function searchLocations(
  query: string,
  categoryFilter: LocationCategory | 'all' = 'all'
): MapLocation[] {
  const normalized = query.trim().toLowerCase();
  return LOCATIONS.filter((loc) => {
    if (categoryFilter !== 'all' && loc.category !== categoryFilter) {
      return false;
    }
    if (!normalized) return true;
    return (
      loc.name.toLowerCase().includes(normalized) ||
      loc.regionName.toLowerCase().includes(normalized) ||
      loc.house.toLowerCase().includes(normalized) ||
      loc.summary.toLowerCase().includes(normalized) ||
      loc.notableFeatures.some((f) => f.toLowerCase().includes(normalized))
    );
  }).sort((a, b) => {
    if (!normalized) return a.importance - b.importance || a.name.localeCompare(b.name);
    const aStarts = a.name.toLowerCase().startsWith(normalized) ? 0 : 1;
    const bStarts = b.name.toLowerCase().startsWith(normalized) ? 0 : 1;
    if (aStarts !== bStarts) return aStarts - bStarts;
    return a.importance - b.importance || a.name.localeCompare(b.name);
  });
}

export function getNearbyLocations(
  locationId: string,
  limit = 5
): { location: MapLocation; distanceMiles: number }[] {
  const origin = LOCATION_BY_ID[locationId];
  if (!origin) return [];
  return LOCATIONS.filter((loc) => loc.id !== locationId)
    .map((loc) => ({
      location: loc,
      distanceMiles: worldUnitsToMiles(euclideanDistance(origin, loc)),
    }))
    .sort((a, b) => a.distanceMiles - b.distanceMiles)
    .slice(0, limit);
}

export function measurePolylineDistance(points: Point[]): { miles: number; leagues: number } {
  if (points.length < 2) return { miles: 0, leagues: 0 };
  const miles = worldUnitsToMiles(polylineLengthWorld(points));
  return {
    miles,
    leagues: milesToLeagues(miles),
  };
}
