import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  Castle,
  Crown,
  Landmark,
  MapPin,
  Mountain,
  Skull,
} from 'lucide-react';
import {
  CHARACTER_JOURNEYS,
  CITY_BLUEPRINTS,
  DESERTS,
  ESSOS_MAINLAND,
  FORESTS,
  GODS_EYE_LAKE,
  ISLANDS,
  KINGDOM_REGIONS,
  LONG_LAKE,
  MARSHES,
  MOUNTAIN_RANGES,
  RIVERS,
  ROUTE_EDGES,
  SEA_LABELS,
  THE_WALL_PATH,
  WESTEROS_MAINLAND,
} from '../data/geography';
import { LOCATION_BY_ID, LOCATIONS } from '../data/locations';
import {
  CameraState,
  LocationCategory,
  MapLocation,
  MapOverlays,
  MapStyle,
  Point,
  RouteResult,
  ViewportSize,
} from '../data/types';
import {
  clampCamera,
  screenToWorld,
  worldToScreen,
  zoomAroundScreenPoint,
} from '../utils/mapMath';

interface MapCanvasProps {
  camera: CameraState;
  onCameraChange: (next: CameraState) => void;
  viewport: ViewportSize;
  mapStyle: MapStyle;
  overlays: MapOverlays;
  activeJourneyIds: string[];
  selectedLocationId: string | null;
  categoryFilter: LocationCategory | 'all';
  activeRoute: RouteResult | null;
  measureMode: boolean;
  measurePoints: Point[];
  onAddMeasurePoint: (pt: Point) => void;
  onSelectLocation: (loc: MapLocation) => void;
  onPointerWorldMove: (pt: Point) => void;
}

interface Palette {
  ocean: string;
  oceanShallow: string;
  oceanDeep: string;
  graticule: string;
  land: string;
  landStroke: string;
  snow: string;
  forest: string;
  desert: string;
  marsh: string;
  river: string;
  mountainFill: string;
  mountainShade: string;
  roadCasing: string;
  roadFill: string;
  trailStroke: string;
  seaLane: string;
  borderStroke: string;
  seaLabel: string;
  regionLabel: string;
  regionHalo: string;
  labelFont: string;
}

const STYLE_PALETTES: Record<MapStyle, Palette> = {
  default: {
    ocean: '#a9d3e3',
    oceanShallow: '#c7e5f0',
    oceanDeep: '#9cc8da',
    graticule: 'rgba(255, 255, 255, 0.25)',
    land: '#f3f1ea',
    landStroke: '#83aec2',
    snow: '#edf3f7',
    forest: '#cfe6c7',
    desert: '#f4e7c8',
    marsh: '#cde0d4',
    river: '#78bde0',
    mountainFill: '#dfd9cc',
    mountainShade: '#c3bbaa',
    roadCasing: '#d99b26',
    roadFill: '#fcd35c',
    trailStroke: '#cbd5e1',
    seaLane: '#0284c7',
    borderStroke: 'rgba(100, 116, 139, 0.55)',
    seaLabel: 'rgba(30, 82, 110, 0.58)',
    regionLabel: 'rgba(71, 85, 105, 0.72)',
    regionHalo: 'rgba(255, 255, 255, 0.88)',
    labelFont: '"Plus Jakarta Sans", sans-serif',
  },
  satellite: {
    ocean: '#0d263b',
    oceanShallow: '#1b4965',
    oceanDeep: '#091b2b',
    graticule: 'rgba(148, 197, 224, 0.12)',
    land: '#3e543d',
    landStroke: '#245d78',
    snow: '#dbe5ec',
    forest: '#25402c',
    desert: '#9a7a52',
    marsh: '#2f4b3e',
    river: '#2c7da0',
    mountainFill: '#646a68',
    mountainShade: '#3d4240',
    roadCasing: '#92400e',
    roadFill: '#f59e0b',
    trailStroke: 'rgba(226, 232, 240, 0.45)',
    seaLane: '#38bdf8',
    borderStroke: 'rgba(248, 250, 252, 0.5)',
    seaLabel: 'rgba(186, 230, 253, 0.45)',
    regionLabel: 'rgba(248, 250, 252, 0.88)',
    regionHalo: 'rgba(15, 23, 42, 0.82)',
    labelFont: '"Plus Jakarta Sans", sans-serif',
  },
  political: {
    ocean: '#b8d7e6',
    oceanShallow: '#d1e7f2',
    oceanDeep: '#a7cadb',
    graticule: 'rgba(255, 255, 255, 0.22)',
    land: '#f7f5f0',
    landStroke: '#64748b',
    snow: '#f1f5f9',
    forest: '#dcead7',
    desert: '#f5ecd9',
    marsh: '#dae6de',
    river: '#87c3e0',
    mountainFill: '#e2ded5',
    mountainShade: '#cac4b8',
    roadCasing: '#b45309',
    roadFill: '#fbbf24',
    trailStroke: '#94a3b8',
    seaLane: '#0369a1',
    borderStroke: 'rgba(30, 41, 59, 0.65)',
    seaLabel: 'rgba(30, 64, 95, 0.55)',
    regionLabel: 'rgba(15, 23, 42, 0.85)',
    regionHalo: 'rgba(255, 255, 255, 0.92)',
    labelFont: '"Plus Jakarta Sans", sans-serif',
  },
  parchment: {
    ocean: '#d9ceb7',
    oceanShallow: '#e3d9c3',
    oceanDeep: '#cfc2a6',
    graticule: 'rgba(101, 77, 48, 0.14)',
    land: '#efe5ce',
    landStroke: '#6b5336',
    snow: '#f4efe3',
    forest: '#d9d4b4',
    desert: '#e6d3ad',
    marsh: '#d5cfb6',
    river: '#8ca19e',
    mountainFill: '#c7b593',
    mountainShade: '#9a8460',
    roadCasing: '#6b3e26',
    roadFill: '#b56c3b',
    trailStroke: '#9c8364',
    seaLane: '#5b6e78',
    borderStroke: 'rgba(107, 62, 38, 0.58)',
    seaLabel: 'rgba(92, 69, 44, 0.65)',
    regionLabel: 'rgba(69, 44, 24, 0.85)',
    regionHalo: 'rgba(239, 229, 206, 0.9)',
    labelFont: '"Cinzel", Georgia, serif',
  },
};

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Deterministic fractal coastline subdivision that preserves iconic peninsulas and bays
 * while adding authentic rocky coves and micro-headlands like real Google Maps shorelines.
 */
function subdivideCoastline(pts: Point[], depth = 2, roughness = 0.11): Point[] {
  let current = pts;
  for (let d = 0; d < depth; d++) {
    const next: Point[] = [];
    const n = current.length;
    for (let i = 0; i < n; i++) {
      const a = current[i];
      const b = current[(i + 1) % n];
      next.push(a);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 14) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        const nx = -dy / dist;
        const ny = dx / dist;
        const jitter = (hash2D(mx + d * 19, my - d * 31) - 0.5) * 2 * dist * roughness;
        next.push({ x: mx + nx * jitter, y: my + ny * jitter });
      }
    }
    current = next;
  }
  return current;
}

const FRACTAL_WESTEROS = subdivideCoastline(WESTEROS_MAINLAND, 2, 0.1);
const FRACTAL_ESSOS = subdivideCoastline(ESSOS_MAINLAND, 2, 0.1);
const FRACTAL_ISLANDS = ISLANDS.map((isl) => ({
  ...isl,
  points: subdivideCoastline(isl.points, 2, 0.08),
}));
const FRACTAL_FORESTS = FORESTS.map((f) => ({
  ...f,
  points: subdivideCoastline(f.points, 2, 0.14),
}));
const FRACTAL_DESERTS = DESERTS.map((d) => ({
  ...d,
  points: subdivideCoastline(d.points, 2, 0.12),
}));
const FRACTAL_MARSHES = MARSHES.map((m) => ({
  ...m,
  points: subdivideCoastline(m.points, 2, 0.12),
}));

function tracePolygon(ctx: CanvasRenderingContext2D, pts: Point[], smooth = false) {
  if (pts.length < 3) return;
  ctx.beginPath();
  if (!smooth) {
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    return;
  }
  const len = pts.length;
  const startMidX = (pts[len - 1].x + pts[0].x) / 2;
  const startMidY = (pts[len - 1].y + pts[0].y) / 2;
  ctx.moveTo(startMidX, startMidY);
  for (let i = 0; i < len; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % len];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2;
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }
  ctx.closePath();
}

function tracePolyline(ctx: CanvasRenderingContext2D, pts: Point[], smooth = true) {
  if (pts.length < 2) return;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  if (!smooth || pts.length === 2) {
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    return;
  }
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

function getCategoryPinStyle(category: LocationCategory): {
  bg: string;
  ring: string;
  Icon: React.FC<{ className?: string }>;
} {
  switch (category) {
    case 'capital':
      return { bg: '#d93025', ring: '#ffffff', Icon: Crown };
    case 'city':
      return { bg: '#e37400', ring: '#ffffff', Icon: Landmark };
    case 'port':
      return { bg: '#0284c7', ring: '#ffffff', Icon: Anchor };
    case 'castle':
      return { bg: '#334155', ring: '#ffffff', Icon: Castle };
    case 'landmark':
      return { bg: '#188038', ring: '#ffffff', Icon: Mountain };
    case 'ruin':
      return { bg: '#6d28d9', ring: '#ffffff', Icon: Skull };
    default:
      return { bg: '#d93025', ring: '#ffffff', Icon: MapPin };
  }
}

export const MapCanvas: React.FC<MapCanvasProps> = ({
  camera,
  onCameraChange,
  viewport,
  mapStyle,
  overlays,
  activeJourneyIds,
  selectedLocationId,
  categoryFilter,
  activeRoute,
  measureMode,
  measurePoints,
  onAddMeasurePoint,
  onSelectLocation,
  onPointerWorldMove,
}) => {
  const viewportContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    moved: boolean;
    startScreen: Point;
    startCamera: CameraState;
  }>({
    dragging: false,
    moved: false,
    startScreen: { x: 0, y: 0 },
    startCamera: camera,
  });

  const [hoveredLocId, setHoveredLocId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Non-passive wheel listener so zoom prevents page scroll without browser passive-listener console errors
  useEffect(() => {
    const el = viewportContainerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const screenPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      onCameraChange(zoomAroundScreenPoint(camera, camera.zoom * factor, screenPt, viewport));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [camera, viewport, onCameraChange]);

  // Render the full cartographic canvas whenever camera, viewport, style, overlays, route, or measurements change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || viewport.width === 0 || viewport.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.floor(viewport.width * dpr);
    const targetH = Math.floor(viewport.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pal = STYLE_PALETTES[mapStyle];
    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Ocean background
    ctx.fillStyle = pal.ocean;
    ctx.fillRect(0, 0, viewport.width, viewport.height);

    // Transform into world coordinates
    ctx.save();
    ctx.translate(viewport.width / 2, viewport.height / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camera.x, -camera.y);

    // 2. Subtle ocean graticule (latitude / longitude grid lines)
    ctx.strokeStyle = pal.graticule;
    ctx.lineWidth = 1 / camera.zoom;
    ctx.beginPath();
    for (let gx = 0; gx <= 2400; gx += 120) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, 1500);
    }
    for (let gy = 0; gy <= 1500; gy += 120) {
      ctx.moveTo(0, gy);
      ctx.lineTo(2400, gy);
    }
    ctx.stroke();

    // Helper to draw all landmasses (crisp fractal Westeros, Essos, Islands)
    const traceAllLand = () => {
      tracePolygon(ctx, FRACTAL_WESTEROS, false);
      ctx.fill();
      tracePolygon(ctx, FRACTAL_ESSOS, false);
      ctx.fill();
      for (const isl of FRACTAL_ISLANDS) {
        tracePolygon(ctx, isl.points, false);
        ctx.fill();
      }
    };

    // 3. Coastal bathymetry shelves (layered rings hugging shorelines)
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const drawBathymetryRing = (poly: Point[], width: number, stroke: string) => {
      tracePolygon(ctx, poly, false);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const shallowOuter =
      mapStyle === 'satellite'
        ? 'rgba(30, 88, 120, 0.4)'
        : mapStyle === 'parchment'
        ? 'rgba(139, 114, 78, 0.12)'
        : 'rgba(210, 236, 245, 0.52)';
    const shallowInner =
      mapStyle === 'satellite'
        ? 'rgba(42, 118, 150, 0.52)'
        : mapStyle === 'parchment'
        ? 'rgba(107, 83, 54, 0.16)'
        : 'rgba(232, 246, 251, 0.78)';

    const allLandPolys = [
      FRACTAL_WESTEROS,
      FRACTAL_ESSOS,
      ...FRACTAL_ISLANDS.map((i) => i.points),
    ];
    for (const poly of allLandPolys) {
      drawBathymetryRing(poly, 22, shallowOuter);
      drawBathymetryRing(poly, 8, shallowInner);
    }
    ctx.restore();

    // 4. Base landmass fill
    ctx.fillStyle = pal.land;
    traceAllLand();

    // 5. Clipped interior biomes & political fills (never bleed into the sea!)
    ctx.save();
    ctx.beginPath();
    const appendPolyPath = (pts: Point[]) => {
      if (pts.length < 3) return;
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.closePath();
    };
    for (const poly of allLandPolys) appendPolyPath(poly);
    ctx.clip();

    // Northern tundra / snow belt
    if (overlays.terrain) {
      const snowGrad = ctx.createLinearGradient(0, 10, 0, 410);
      snowGrad.addColorStop(0, pal.snow);
      snowGrad.addColorStop(0.65, pal.snow);
      snowGrad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = snowGrad;
      ctx.fillRect(180, 0, 620, 420);

      // Organic fractal forests
      ctx.fillStyle = pal.forest;
      for (const forest of FRACTAL_FORESTS) {
        tracePolygon(ctx, forest.points, false);
        ctx.fill();
      }

      // Organic fractal deserts
      ctx.fillStyle = pal.desert;
      for (const desert of FRACTAL_DESERTS) {
        tracePolygon(ctx, desert.points, false);
        ctx.fill();
      }

      // Organic fractal marshes (The Neck)
      ctx.fillStyle = pal.marsh;
      for (const marsh of FRACTAL_MARSHES) {
        tracePolygon(ctx, marsh.points, false);
        ctx.fill();
      }

      // Satellite Valyrian volcanic char
      if (mapStyle === 'satellite') {
        ctx.fillStyle = 'rgba(42, 24, 24, 0.72)';
        ctx.beginPath();
        ctx.arc(1510, 1295, 96, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Political kingdom fills
    if (mapStyle === 'political') {
      for (const region of KINGDOM_REGIONS) {
        tracePolygon(ctx, region.polygon, false);
        ctx.fillStyle = region.color;
        ctx.fill();
      }
    }

    // Kingdom borders overlay
    if (overlays.borders || mapStyle === 'political') {
      ctx.save();
      ctx.strokeStyle = pal.borderStroke;
      ctx.lineWidth = 1.5 / Math.sqrt(camera.zoom);
      ctx.setLineDash([7 / Math.sqrt(camera.zoom), 5 / Math.sqrt(camera.zoom)]);
      for (const region of KINGDOM_REGIONS) {
        if (region.id === 'essos') continue;
        tracePolygon(ctx, region.polygon, false);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rivers, Long Lake & Gods Eye (with the Isle of Faces!)
    if (overlays.terrain) {
      ctx.save();
      ctx.strokeStyle = pal.river;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const river of RIVERS) {
        ctx.lineWidth = river.name === 'The Rhoyne' ? 3.2 : 1.9;
        tracePolyline(ctx, river.points, true);
        ctx.stroke();
      }
      // Long Lake (North)
      tracePolygon(ctx, LONG_LAKE, true);
      ctx.fillStyle = pal.river;
      ctx.fill();

      // Gods Eye lake + Isle of Faces in its center
      tracePolygon(ctx, GODS_EYE_LAKE, true);
      ctx.fillStyle = pal.river;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(552, 895, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = pal.forest;
      ctx.fill();
      ctx.restore();

      // Mountain ranges (clean cartographic shaded peaks)
      for (const range of MOUNTAIN_RANGES) {
        for (const peak of range.peaks) {
          const size = range.name === 'Westerlands Hills' || range.name === 'Northern Hills' ? 7.5 : 10.5;
          ctx.beginPath();
          ctx.moveTo(peak.x - size, peak.y + size * 0.62);
          ctx.lineTo(peak.x, peak.y - size * 0.85);
          ctx.lineTo(peak.x, peak.y + size * 0.62);
          ctx.closePath();
          ctx.fillStyle = pal.mountainFill;
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(peak.x, peak.y - size * 0.85);
          ctx.lineTo(peak.x + size, peak.y + size * 0.62);
          ctx.lineTo(peak.x, peak.y + size * 0.62);
          ctx.closePath();
          ctx.fillStyle = pal.mountainShade;
          ctx.fill();

          if (
            range.name === 'Frostfangs' ||
            range.name === 'Mountains of the Moon' ||
            range.name === 'Mother of Mountains' ||
            range.name === 'Bone Mountains'
          ) {
            ctx.beginPath();
            ctx.moveTo(peak.x - size * 0.34, peak.y - size * 0.34);
            ctx.lineTo(peak.x, peak.y - size * 0.85);
            ctx.lineTo(peak.x + size * 0.34, peak.y - size * 0.34);
            ctx.closePath();
            ctx.fillStyle = 'rgba(255,255,255,0.82)';
            ctx.fill();
          }
        }
      }
    }

    ctx.restore(); // end land clip

    // 6. Crisp fractal coastline strokes
    ctx.strokeStyle = pal.landStroke;
    ctx.lineWidth = 1.45 / Math.pow(camera.zoom, 0.35);
    ctx.lineJoin = 'round';
    for (const poly of allLandPolys) {
      tracePolygon(ctx, poly, false);
      ctx.stroke();
    }

    // 7. THE WALL (iconic 700-ft ice barrier)
    ctx.save();
    tracePolyline(ctx, THE_WALL_PATH, false);
    ctx.strokeStyle = mapStyle === 'parchment' ? '#475569' : '#0284c7';
    ctx.lineWidth = 5.4 / Math.pow(camera.zoom, 0.25);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.strokeStyle = '#f0f9ff';
    ctx.lineWidth = 3.2 / Math.pow(camera.zoom, 0.25);
    ctx.stroke();
    ctx.restore();

    // 8. Sea Lanes overlay (Google Maps ferry-style dashed blue lines)
    if (overlays.seaLanes) {
      ctx.save();
      ctx.strokeStyle = pal.seaLane;
      ctx.globalAlpha = mapStyle === 'satellite' ? 0.55 : 0.42;
      ctx.lineWidth = 1.35 / Math.pow(camera.zoom, 0.35);
      ctx.setLineDash([5 / Math.pow(camera.zoom, 0.3), 5 / Math.pow(camera.zoom, 0.3)]);
      for (const edge of ROUTE_EDGES) {
        if (edge.type !== 'sea') continue;
        const from = LOCATION_BY_ID[edge.from];
        const to = LOCATION_BY_ID[edge.to];
        if (!from || !to) continue;
        tracePolyline(ctx, [{ x: from.x, y: from.y }, ...edge.waypoints, { x: to.x, y: to.y }], true);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 9. Roads & Highways overlay (Google Maps golden-yellow cased highways!)
    if (overlays.roads) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Secondary trails first
      ctx.strokeStyle = pal.trailStroke;
      ctx.lineWidth = 1.6 / Math.pow(camera.zoom, 0.35);
      ctx.setLineDash([3.5 / Math.pow(camera.zoom, 0.3), 3.5 / Math.pow(camera.zoom, 0.3)]);
      for (const edge of ROUTE_EDGES) {
        if (edge.type !== 'trail') continue;
        const from = LOCATION_BY_ID[edge.from];
        const to = LOCATION_BY_ID[edge.to];
        if (!from || !to) continue;
        tracePolyline(ctx, [{ x: from.x, y: from.y }, ...edge.waypoints, { x: to.x, y: to.y }], true);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Primary highway casings (Kingsroad, Roseroad, Goldroad, Valyrian Roads)
      const casingW = 4.2 / Math.pow(camera.zoom, 0.35);
      const coreW = 2.4 / Math.pow(camera.zoom, 0.35);
      for (const edge of ROUTE_EDGES) {
        if (edge.type !== 'road') continue;
        const from = LOCATION_BY_ID[edge.from];
        const to = LOCATION_BY_ID[edge.to];
        if (!from || !to) continue;
        const pts = [{ x: from.x, y: from.y }, ...edge.waypoints, { x: to.x, y: to.y }];
        tracePolyline(ctx, pts, true);
        ctx.strokeStyle = pal.roadCasing;
        ctx.lineWidth = casingW;
        ctx.stroke();

        ctx.strokeStyle = pal.roadFill;
        ctx.lineWidth = coreW;
        ctx.stroke();
      }
      ctx.restore();
    }

    // 10. High-Zoom Street-Level City Blueprints (visible at zoom >= 3.6)
    if (camera.zoom >= 3.4) {
      const alpha = Math.min(1, (camera.zoom - 3.4) / 1.2);
      ctx.save();
      ctx.globalAlpha = alpha;
      for (const bp of Object.values(CITY_BLUEPRINTS)) {
        const loc = LOCATION_BY_ID[bp.locationId];
        if (!loc) continue;

        // City urbanized ground plate
        const wallWorld = bp.wallPath.map((p) => ({ x: loc.x + p.x, y: loc.y + p.y }));
        tracePolygon(ctx, wallWorld, false);
        ctx.fillStyle = mapStyle === 'satellite' ? 'rgba(226, 214, 194, 0.28)' : 'rgba(232, 226, 214, 0.92)';
        ctx.fill();
        ctx.strokeStyle = mapStyle === 'satellite' ? '#e2e8f0' : '#475569';
        ctx.lineWidth = 1.4 / camera.zoom * 2;
        ctx.stroke();

        // City internal streets / canals
        ctx.strokeStyle = bp.locationId === 'braavos' ? '#38bdf8' : '#ffffff';
        ctx.lineWidth = 1.2 / Math.sqrt(camera.zoom);
        for (const st of bp.streets) {
          const stWorld = st.map((p) => ({ x: loc.x + p.x, y: loc.y + p.y }));
          tracePolyline(ctx, stWorld, false);
          ctx.stroke();
        }

        // District labels
        ctx.font = `600 ${Math.max(2.1, 9.5 / camera.zoom)}px ${pal.labelFont}`;
        ctx.textAlign = 'center';
        ctx.fillStyle = mapStyle === 'satellite' ? 'rgba(248, 250, 252, 0.8)' : 'rgba(71, 85, 105, 0.8)';
        for (const dist of bp.districts) {
          ctx.fillText(dist.name.toUpperCase(), loc.x + dist.dx, loc.y + dist.dy);
        }

        // Inner landmark dots & crisp labels
        for (const lm of bp.landmarks) {
          const lx = loc.x + lm.dx;
          const ly = loc.y + lm.dy;
          ctx.beginPath();
          ctx.arc(lx, ly, (4 / camera.zoom) * 1.15, 0, Math.PI * 2);
          ctx.fillStyle =
            lm.kind === 'keep'
              ? '#b91c1c'
              : lm.kind === 'sept'
              ? '#0284c7'
              : lm.kind === 'monument'
              ? '#d97706'
              : '#334155';
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.2 / camera.zoom;
          ctx.stroke();

          ctx.font = `600 ${Math.max(2.2, 10.5 / camera.zoom)}px ${pal.labelFont}`;
          ctx.lineWidth = 2.8 / camera.zoom;
          ctx.strokeStyle = pal.regionHalo;
          ctx.strokeText(lm.name, lx, ly - (7.5 / camera.zoom));
          ctx.fillStyle = mapStyle === 'satellite' ? '#ffffff' : '#0f172a';
          ctx.fillText(lm.name, lx, ly - (7.5 / camera.zoom));
        }
      }
      ctx.restore();
    }

    // 11. Character Journeys overlay (precise stop-to-stop gentle arcs touching every stop)
    if (overlays.journeys && activeJourneyIds.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const journey of CHARACTER_JOURNEYS) {
        if (!activeJourneyIds.includes(journey.id)) continue;
        const pts = journey.stops
          .map((id) => LOCATION_BY_ID[id])
          .filter(Boolean)
          .map((loc) => ({ x: loc.x, y: loc.y }));
        if (pts.length < 2) continue;

        const traceJourneyLegs = () => {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1];
            const b = pts[i];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const curve = Math.min(28, dist * 0.1);
            const nx = dist > 0 ? -dy / dist : 0;
            const ny = dist > 0 ? dx / dist : 0;
            const cx = (a.x + b.x) / 2 + nx * curve;
            const cy = (a.y + b.y) / 2 + ny * curve;
            ctx.quadraticCurveTo(cx, cy, b.x, b.y);
          }
        };

        traceJourneyLegs();
        ctx.strokeStyle = 'rgba(255,255,255,0.82)';
        ctx.lineWidth = 4.2 / Math.sqrt(camera.zoom);
        ctx.stroke();

        traceJourneyLegs();
        ctx.strokeStyle = journey.color;
        ctx.lineWidth = 2.2 / Math.sqrt(camera.zoom);
        ctx.setLineDash([7 / Math.sqrt(camera.zoom), 5 / Math.sqrt(camera.zoom)]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Stop waypoint dots
        for (const p of pts) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 3.6 / Math.sqrt(camera.zoom), 0, Math.PI * 2);
          ctx.fillStyle = journey.color;
          ctx.fill();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.4 / Math.sqrt(camera.zoom);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 12. Sea, Region & Major Road Labels
    if (overlays.labels) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Sea labels
      for (const sea of SEA_LABELS) {
        const fontSize = Math.max(8, sea.size / Math.pow(camera.zoom, 0.25));
        ctx.font = `italic 600 ${fontSize}px ${pal.labelFont}`;
        ctx.fillStyle = pal.seaLabel;
        ctx.fillText(sea.name, sea.x, sea.y);
      }

      // Region / Kingdom labels (fade slightly when zoomed very deeply)
      if (camera.zoom < 4.5) {
        ctx.globalAlpha = Math.max(0.25, 1 - (camera.zoom - 1.8) * 0.25);
        for (const reg of KINGDOM_REGIONS) {
          const fSize = Math.max(9, 13.5 / Math.pow(camera.zoom, 0.25));
          ctx.font = `700 ${fSize}px ${pal.labelFont}`;
          ctx.lineWidth = 3.2 / Math.pow(camera.zoom, 0.35);
          ctx.strokeStyle = pal.regionHalo;
          ctx.strokeText(reg.name, reg.labelPos.x, reg.labelPos.y);
          ctx.fillStyle = pal.regionLabel;
          ctx.fillText(reg.name, reg.labelPos.x, reg.labelPos.y);
        }
        ctx.globalAlpha = 1;
      }

      // Highway & physical feature labels at medium zoom
      if (camera.zoom >= 1.35) {
        const roadLabels = [
          { text: 'THE KINGSROAD', x: 526, y: 540 },
          { text: 'THE WALL', x: 520, y: 263 },
          { text: 'THE GOLDROAD', x: 500, y: 954 },
          { text: 'THE ROSEROAD', x: 502, y: 1054 },
          { text: 'THE HIGH ROAD', x: 586, y: 794 },
          { text: 'THE RHOYNE', x: 1222, y: 970 },
          { text: 'RED WASTE', x: 1995, y: 1205 },
          { text: 'WOLFSWOOD', x: 432, y: 408 },
          { text: 'THE NECK', x: 492, y: 668 },
        ];
        const fSize = Math.max(6.5, 10 / Math.pow(camera.zoom, 0.38));
        ctx.font = `600 ${fSize}px ${pal.labelFont}`;
        for (const rl of roadLabels) {
          ctx.lineWidth = 2.6 / Math.pow(camera.zoom, 0.35);
          ctx.strokeStyle = pal.regionHalo;
          ctx.strokeText(rl.text, rl.x, rl.y);
          ctx.fillStyle = mapStyle === 'satellite' ? '#fde68a' : '#78350f';
          ctx.fillText(rl.text, rl.x, rl.y);
        }
      }
      ctx.restore();
    }

    // 13. Active Route Polyline (Google Maps Royal Blue Directions Route!)
    if (activeRoute && activeRoute.legs.length > 0) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (const leg of activeRoute.legs) {
        if (leg.points.length < 2) continue;
        tracePolyline(ctx, leg.points, true);

        const outerW = 9 / Math.pow(camera.zoom, 0.45);
        const innerW = 5.4 / Math.pow(camera.zoom, 0.45);

        if (leg.type === 'air') {
          ctx.strokeStyle = 'rgba(255,255,255,0.9)';
          ctx.lineWidth = outerW;
          ctx.stroke();

          ctx.strokeStyle = activeRoute.mode === 'dragon' ? '#dc2626' : '#4f46e5';
          ctx.lineWidth = innerW;
          ctx.setLineDash([10 / Math.sqrt(camera.zoom), 7 / Math.sqrt(camera.zoom)]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else if (leg.type === 'sea') {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = outerW;
          ctx.stroke();

          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = innerW;
          ctx.setLineDash([8 / Math.sqrt(camera.zoom), 6 / Math.sqrt(camera.zoom)]);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.strokeStyle = '#1557b0';
          ctx.lineWidth = outerW;
          ctx.stroke();

          ctx.strokeStyle = '#1a73e8';
          ctx.lineWidth = innerW;
          ctx.stroke();
        }
      }

      // Origin (A) and Destination (B) route endpoint badges
      const drawEndpoint = (id: string, letter: string, color: string) => {
        const loc = LOCATION_BY_ID[id];
        if (!loc) return;
        const r = 11 / Math.pow(camera.zoom, 0.55);
        ctx.beginPath();
        ctx.arc(loc.x, loc.y, r, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5 / Math.pow(camera.zoom, 0.55);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = `700 ${11 / Math.pow(camera.zoom, 0.55)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(letter, loc.x, loc.y + 0.5 / camera.zoom);
      };
      drawEndpoint(activeRoute.originId, 'A', '#188038');
      drawEndpoint(activeRoute.destinationId, 'B', '#d93025');
      ctx.restore();
    }

    // 14. Distance Measurement Polyline & Nodes
    if (measurePoints.length > 0) {
      ctx.save();
      if (measurePoints.length >= 2) {
        tracePolyline(ctx, measurePoints, false);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5 / Math.sqrt(camera.zoom);
        ctx.stroke();

        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4 / Math.sqrt(camera.zoom);
        ctx.setLineDash([6 / Math.sqrt(camera.zoom), 5 / Math.sqrt(camera.zoom)]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      for (const mp of measurePoints) {
        ctx.beginPath();
        ctx.arc(mp.x, mp.y, 5.5 / Math.sqrt(camera.zoom), 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.4 / Math.sqrt(camera.zoom);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore(); // end world transform
    ctx.restore(); // end dpr scale
  }, [camera, viewport, mapStyle, overlays, activeJourneyIds, activeRoute, measurePoints]);

  // Determine which location markers are visible at current zoom & category filter (Google Maps progressive LOD)
  const visibleLocations = useMemo(() => {
    const maxImportance = camera.zoom < 1.05 ? 1 : camera.zoom < 2.15 ? 2 : 3;
    const pad = 80;
    const routeIds = new Set<string>();
    if (activeRoute) {
      routeIds.add(activeRoute.originId);
      routeIds.add(activeRoute.destinationId);
    }

    return LOCATIONS.filter((loc) => {
      const isSpecial = loc.id === selectedLocationId || routeIds.has(loc.id);
      if (!isSpecial) {
        if (categoryFilter !== 'all' && loc.category !== categoryFilter) return false;
        if (categoryFilter === 'all' && loc.importance > maxImportance) return false;
      }
      const screen = worldToScreen(loc, camera, viewport);
      return (
        screen.x >= -pad &&
        screen.x <= viewport.width + pad &&
        screen.y >= -pad &&
        screen.y <= viewport.height + pad
      );
    });
  }, [camera, viewport, categoryFilter, selectedLocationId, activeRoute]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Ignore drags starting on interactive pin buttons
      if ((e.target as HTMLElement).closest('button')) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        dragging: true,
        moved: false,
        startScreen: { x: e.clientX, y: e.clientY },
        startCamera: camera,
      };
      setIsDragging(true);
    },
    [camera]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const localPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      onPointerWorldMove(screenToWorld(localPt, camera, viewport));

      const drag = dragStateRef.current;
      if (!drag.dragging) return;
      const dx = e.clientX - drag.startScreen.x;
      const dy = e.clientY - drag.startScreen.y;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
      }
      const nextCamera = clampCamera({
        x: drag.startCamera.x - dx / drag.startCamera.zoom,
        y: drag.startCamera.y - dy / drag.startCamera.zoom,
        zoom: drag.startCamera.zoom,
      });
      onCameraChange(nextCamera);
    },
    [camera, viewport, onCameraChange, onPointerWorldMove]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragStateRef.current;
      if (!drag.dragging) return;
      drag.dragging = false;
      setIsDragging(false);

      if (!drag.moved && measureMode) {
        const rect = e.currentTarget.getBoundingClientRect();
        const worldPt = screenToWorld(
          { x: e.clientX - rect.left, y: e.clientY - rect.top },
          camera,
          viewport
        );
        onAddMeasurePoint(worldPt);
      }
    },
    [camera, viewport, measureMode, onAddMeasurePoint]
  );

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('button')) return;
      if (measureMode) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const screenPt = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      onCameraChange(zoomAroundScreenPoint(camera, camera.zoom * 1.65, screenPt, viewport));
    },
    [camera, viewport, measureMode, onCameraChange]
  );

  const isDarkMap = mapStyle === 'satellite';

  return (
    <div
      ref={viewportContainerRef}
      data-testid="map-viewport"
      className={`relative h-full w-full overflow-hidden touch-none ${
        measureMode ? 'cursor-crosshair' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={handleDoubleClick}
    >
      <canvas
        ref={canvasRef}
        data-testid="westeros-map-canvas"
        className="block h-full w-full"
        aria-label="Interactive map of Westeros and Essos"
      />

      {/* Accessible Interactive Location Pins Overlay */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {visibleLocations.map((loc) => {
          const screen = worldToScreen(loc, camera, viewport);
          const isSelected = loc.id === selectedLocationId;
          const isHovered = loc.id === hoveredLocId;
          const { bg, Icon } = getCategoryPinStyle(loc.category);
          const inBlueprintMode = camera.zoom >= 4.2 && Boolean(loc.hasBlueprint);

          return (
            <div
              key={loc.id}
              className="pointer-events-auto absolute left-0 top-0"
              style={{
                transform: `translate3d(${screen.x}px, ${screen.y}px, 0)`,
                zIndex: isSelected ? 30 : isHovered ? 25 : loc.importance === 1 ? 15 : 10,
              }}
            >
              <button
                type="button"
                aria-label={`${loc.name}, ${loc.regionName}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (measureMode) {
                    onAddMeasurePoint({ x: loc.x, y: loc.y });
                    return;
                  }
                  onSelectLocation(loc);
                }}
                onMouseEnter={() => setHoveredLocId(loc.id)}
                onMouseLeave={() => setHoveredLocId(null)}
                className="group relative flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {/* Google Maps-style pin circle anchored dead-center on exact world coordinate */}
                <span
                  className={`flex items-center justify-center rounded-full border-2 border-white shadow-md transition-transform duration-150 ${
                    isSelected && !inBlueprintMode ? 'scale-110' : 'group-hover:scale-105'
                  } ${
                    inBlueprintMode
                      ? 'h-4 w-4 opacity-80'
                      : isSelected
                      ? 'h-8 w-8 ring-4 ring-blue-500/35'
                      : loc.importance === 1
                      ? 'h-6 w-6'
                      : 'h-5 w-5'
                  }`}
                  style={{ backgroundColor: bg }}
                >
                  {!inBlueprintMode && (
                    <Icon
                      className={`${
                        isSelected ? 'h-4 w-4' : loc.importance === 1 ? 'h-3.5 w-3.5' : 'h-3 w-3'
                      } text-white`}
                    />
                  )}
                </span>

                {/* Crisp Map Label positioned right of the pin anchor so it never shifts the pin off-coast */}
                {overlays.labels && !inBlueprintMode && (
                  <span
                    className={`pointer-events-none absolute left-full top-1/2 ml-1.5 -translate-y-1/2 whitespace-nowrap text-left font-medium leading-none tracking-tight ${
                      loc.importance === 1 || isSelected
                        ? 'text-[12.5px] font-semibold'
                        : 'text-[11.5px]'
                    } ${
                      isDarkMap
                        ? 'text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.95),0_0_6px_rgba(0,0,0,0.85)]'
                        : mapStyle === 'parchment'
                        ? 'font-serif text-[#3b2814] [text-shadow:0_0_4px_#efe5ce,0_0_6px_#efe5ce]'
                        : 'text-slate-900 [text-shadow:0_0_4px_#ffffff,0_0_6px_#ffffff,1px_1px_0_#ffffff,-1px_-1px_0_#ffffff]'
                    }`}
                  >
                    {loc.name}
                  </span>
                )}
              </button>

              {/* Hover preview card (Google Maps compact hover tooltip) */}
              {isHovered && !isSelected && (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute left-1/2 bottom-full z-40 mb-3 -translate-x-1/2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left shadow-lg"
                >
                  <div className="text-xs font-semibold text-slate-900">{loc.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {loc.regionName} · {loc.house}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
