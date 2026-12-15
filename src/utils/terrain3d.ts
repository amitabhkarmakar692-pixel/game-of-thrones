import { FORESTS, MOUNTAIN_RANGES } from '../data/geography';
import { MapLocation, Point, RegionId } from '../data/types';

/**
 * Scale factor converting 2D world map units (2400 x 1500) into Three.js world units.
 * Center of the 2D map (1200, 750) maps to Three.js origin (0, 0, 0).
 */
export const WORLD_3D_SCALE = 0.1;
export const MAP_CENTER_X = 1200;
export const MAP_CENTER_Y = 750;

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export type DioramaBiome =
  | 'northern-snow'
  | 'temperate-green'
  | 'reach-gardens'
  | 'coastal-gold'
  | 'volcanic-dark'
  | 'lagoon-canal'
  | 'arid-desert'
  | 'alpine-vale';

export interface BiomePalette {
  id: DioramaBiome;
  label: string;
  skyDay: number;
  fogDay: number;
  grassPrimary: number;
  grassSecondary: number;
  cliffRock: number;
  sandShore: number;
  waterColor: number;
  castleStone: number;
  castleTrim: number;
  roofPrimary: number;
  roofSecondary: number;
  treeFoliageA: number;
  treeFoliageB: number;
  treeStyle: 'pine' | 'oak' | 'cypress' | 'palm';
  hasSnowCaps: boolean;
  gardenFlowerA: number;
  gardenFlowerB: number;
}

export const BIOME_PALETTES: Record<DioramaBiome, BiomePalette> = {
  'northern-snow': {
    id: 'northern-snow',
    label: 'Northern Highlands',
    skyDay: 0xc9dce8,
    fogDay: 0xc9dce8,
    grassPrimary: 0x6f846b,
    grassSecondary: 0xdce6ee,
    cliffRock: 0x5d6770,
    sandShore: 0x8d959c,
    waterColor: 0x2b5d78,
    castleStone: 0x7b838c,
    castleTrim: 0x525b64,
    roofPrimary: 0x3b4856,
    roofSecondary: 0x4e5964,
    treeFoliageA: 0x264834,
    treeFoliageB: 0x355c42,
    treeStyle: 'pine',
    hasSnowCaps: true,
    gardenFlowerA: 0xb91c1c, // Weirwood crimson leaves
    gardenFlowerB: 0xe2e8f0,
  },
  'temperate-green': {
    id: 'temperate-green',
    label: 'Crownlands & Riverlands',
    skyDay: 0xb8daf2,
    fogDay: 0xc6e2f5,
    grassPrimary: 0x4b7a38,
    grassSecondary: 0x628f45,
    cliffRock: 0x6e665c,
    sandShore: 0xc9b88e,
    waterColor: 0x1f678f,
    castleStone: 0xb8866c, // Red Keep warm sandstone
    castleTrim: 0x87553e,
    roofPrimary: 0x9e3d28,
    roofSecondary: 0x6f432f,
    treeFoliageA: 0x255729,
    treeFoliageB: 0x3b7034,
    treeStyle: 'oak',
    hasSnowCaps: false,
    gardenFlowerA: 0xdc2626,
    gardenFlowerB: 0xf59e0b,
  },
  'reach-gardens': {
    id: 'reach-gardens',
    label: 'The Reach Gardens',
    skyDay: 0xb3daf5,
    fogDay: 0xc5e3f7,
    grassPrimary: 0x488a35,
    grassSecondary: 0x67a347,
    cliffRock: 0x8a8373,
    sandShore: 0xd6c79c,
    waterColor: 0x227799,
    castleStone: 0xded7c8,
    castleTrim: 0xb5a687,
    roofPrimary: 0x245c42,
    roofSecondary: 0xb8860b,
    treeFoliageA: 0x29692f,
    treeFoliageB: 0x438538,
    treeStyle: 'cypress',
    hasSnowCaps: false,
    gardenFlowerA: 0xfbbf24, // Golden roses of Highgarden
    gardenFlowerB: 0xf43f5e,
  },
  'coastal-gold': {
    id: 'coastal-gold',
    label: 'Westerlands Cliffs',
    skyDay: 0xc0dff4,
    fogDay: 0xcde6f6,
    grassPrimary: 0x6d9348,
    grassSecondary: 0x93a85a,
    cliffRock: 0x9e835c,
    sandShore: 0xdec895,
    waterColor: 0x216b94,
    castleStone: 0xd5be94,
    castleTrim: 0xb08b46,
    roofPrimary: 0x991b1b,
    roofSecondary: 0xb45309,
    treeFoliageA: 0x386935,
    treeFoliageB: 0x538443,
    treeStyle: 'oak',
    hasSnowCaps: false,
    gardenFlowerA: 0xeab308,
    gardenFlowerB: 0xdc2626,
  },
  'volcanic-dark': {
    id: 'volcanic-dark',
    label: 'Obsidian & Sea Cliffs',
    skyDay: 0x9fb2c2,
    fogDay: 0xabbdc9,
    grassPrimary: 0x505f4c,
    grassSecondary: 0x3d4349,
    cliffRock: 0x34383f,
    sandShore: 0x4b4e54,
    waterColor: 0x1d4b63,
    castleStone: 0x3a3d46,
    castleTrim: 0x22252c,
    roofPrimary: 0x2c2f36,
    roofSecondary: 0x6b2121,
    treeFoliageA: 0x2b4531,
    treeFoliageB: 0x3a563b,
    treeStyle: 'pine',
    hasSnowCaps: false,
    gardenFlowerA: 0xea580c,
    gardenFlowerB: 0xf59e0b,
  },
  'lagoon-canal': {
    id: 'lagoon-canal',
    label: 'Braavos Lagoon & Canals',
    skyDay: 0xbad6e8,
    fogDay: 0xc8dfee,
    grassPrimary: 0x568058,
    grassSecondary: 0x6c946b,
    cliffRock: 0x6d757c,
    sandShore: 0xbeb59c,
    waterColor: 0x217a8c,
    castleStone: 0xb9b4a8,
    castleTrim: 0x6d7780,
    roofPrimary: 0x2d6d7a,
    roofSecondary: 0x9e503c,
    treeFoliageA: 0x2f6342,
    treeFoliageB: 0x447c52,
    treeStyle: 'cypress',
    hasSnowCaps: false,
    gardenFlowerA: 0x0ea5e9,
    gardenFlowerB: 0xf59e0b,
  },
  'arid-desert': {
    id: 'arid-desert',
    label: 'Sunlit Sandstone Oasis',
    skyDay: 0xd7e7f4,
    fogDay: 0xe8e0cf,
    grassPrimary: 0xc9ae79,
    grassSecondary: 0xdfc693,
    cliffRock: 0xb47b50,
    sandShore: 0xe6d2a4,
    waterColor: 0x1f859c,
    castleStone: 0xdfc194,
    castleTrim: 0xb87643,
    roofPrimary: 0xc2592b,
    roofSecondary: 0xd99b26,
    treeFoliageA: 0x3b7a37,
    treeFoliageB: 0x538f41,
    treeStyle: 'palm',
    hasSnowCaps: false,
    gardenFlowerA: 0xea580c,
    gardenFlowerB: 0xec4899,
  },
  'alpine-vale': {
    id: 'alpine-vale',
    label: 'Mountains of the Moon',
    skyDay: 0xb8d9f4,
    fogDay: 0xcde3f5,
    grassPrimary: 0x57874b,
    grassSecondary: 0x769f61,
    cliffRock: 0x7f8894,
    sandShore: 0xb4babf,
    waterColor: 0x2b759c,
    castleStone: 0xe6e8ec,
    castleTrim: 0x8ea6c2,
    roofPrimary: 0x2563eb,
    roofSecondary: 0x475569,
    treeFoliageA: 0x275436,
    treeFoliageB: 0x396f44,
    treeStyle: 'pine',
    hasSnowCaps: true,
    gardenFlowerA: 0x3b82f6,
    gardenFlowerB: 0xf8fafc,
  },
};

export function createSeededRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Maps a 2D cartographic coordinate (x in [0..2400], y in [0..1500]) into Three.js X/Z space.
 */
export function mapToWorld3D(pt: Point, elevation = 0): Vec3 {
  return {
    x: (pt.x - MAP_CENTER_X) * WORLD_3D_SCALE,
    y: elevation,
    z: (pt.y - MAP_CENTER_Y) * WORLD_3D_SCALE,
  };
}

/**
 * Inverse projection from Three.js world space back to 2D map coordinates.
 */
export function world3DToMap(pos: Vec3): Point {
  return {
    x: pos.x / WORLD_3D_SCALE + MAP_CENTER_X,
    y: pos.z / WORLD_3D_SCALE + MAP_CENTER_Y,
  };
}

export function getBiomeForLocation(loc: MapLocation): DioramaBiome {
  if (loc.id === 'dragonstone' || loc.id === 'pyke' || loc.id === 'old-valyria' || loc.id === 'asshai' || loc.id === 'harrenhal') {
    return 'volcanic-dark';
  }
  if (loc.id === 'braavos' || loc.id === 'lorath' || loc.id === 'tyrosh') {
    return 'lagoon-canal';
  }
  if (loc.id === 'highgarden' || loc.id === 'oldtown' || loc.id === 'the-arbor' || loc.id === 'horn-hill' || loc.id === 'bitterbridge') {
    return 'reach-gardens';
  }
  if (loc.id === 'casterly-rock' || loc.id === 'lannisport' || loc.id === 'crakehall' || loc.id === 'the-crag') {
    return 'coastal-gold';
  }
  if (loc.id === 'sunspear' || loc.id === 'starfall' || loc.id === 'yronwood' || loc.id === 'meereen' || loc.id === 'yunkai' || loc.id === 'astapor' || loc.id === 'qarth' || loc.id === 'volantis' || loc.id === 'vaes-dothrak' || loc.id === 'pentos' || loc.id === 'lys') {
    return 'arid-desert';
  }
  if (loc.region === 'beyond-the-wall' || loc.region === 'the-north') {
    return 'northern-snow';
  }
  if (loc.region === 'vale') {
    return 'alpine-vale';
  }
  if (loc.region === 'iron-islands') {
    return 'volcanic-dark';
  }
  return 'temperate-green';
}

export function getRegionBaseHeight(region: RegionId): number {
  switch (region) {
    case 'beyond-the-wall':
      return 2.6;
    case 'vale':
      return 2.8;
    case 'westerlands':
      return 2.3;
    case 'the-north':
      return 2.1;
    case 'dorne':
      return 2.0;
    default:
      return 1.85;
  }
}

/**
 * Deterministic elevation estimate for a 2D map point on the 3D continent relief map.
 * Used to ground castles, mountain peaks, roads, and trees cleanly on top of the extruded terrain.
 */
export function sampleWorldElevation(pt: Point, isLand = true): number {
  if (!isLand) return 0;
  let elev = 1.65;
  for (const range of MOUNTAIN_RANGES) {
    for (const peak of range.peaks) {
      const dist = Math.hypot(pt.x - peak.x, pt.y - peak.y);
      if (dist < 62) {
        const influence = Math.pow(1 - dist / 62, 2);
        elev = Math.max(elev, 1.65 + influence * 4.4);
      }
    }
  }
  return elev;
}

/**
 * Point-in-polygon check (ray casting) for distributing 3D forest trees inside accurate forest polygons.
 */
export function isPointInPolygon(pt: Point, polygon: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Generates deterministic 3D world forest tree coordinates inside all canon forest polygons.
 */
export function generateWorldForestTrees(maxTreesPerForest = 95): { x: number; y: number; z: number; scale: number; isSnow: boolean }[] {
  const results: { x: number; y: number; z: number; scale: number; isSnow: boolean }[] = [];
  for (let fi = 0; fi < FORESTS.length; fi++) {
    const forest = FORESTS[fi];
    const rng = createSeededRng(4109 + fi * 997);
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const p of forest.points) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }

    let placed = 0;
    let attempts = 0;
    while (placed < maxTreesPerForest && attempts < maxTreesPerForest * 6) {
      attempts++;
      const px = minX + rng() * (maxX - minX);
      const py = minY + rng() * (maxY - minY);
      if (isPointInPolygon({ x: px, y: py }, forest.points)) {
        const w = mapToWorld3D({ x: px, y: py }, 1.65);
        results.push({
          x: w.x,
          y: w.y,
          z: w.z,
          scale: 0.72 + rng() * 0.56,
          isSnow: forest.name === 'Haunted Forest' || forest.name === 'Wolfswood',
        });
        placed++;
      }
    }
  }
  return results;
}

// ============================================================================
// CLOSE-UP 3D CASTLE, TOWN, ROADS, GARDENS & TERRAIN DIORAMA MATH
// ============================================================================

export interface DioramaRoadPoint {
  x: number;
  z: number;
}

export interface DioramaHouse {
  x: number;
  y: number;
  z: number;
  rotation: number;
  width: number;
  depth: number;
  height: number;
  style: 'cottage' | 'manor' | 'shop' | 'towerhouse';
  roofTint: number;
}

export interface DioramaGardenBed {
  x: number;
  y: number;
  z: number;
  width: number;
  depth: number;
  rotation: number;
  hasFountain: boolean;
  flowerVariant: 0 | 1;
}

export interface DioramaTree {
  x: number;
  y: number;
  z: number;
  scale: number;
  rotation: number;
  variant: 'wild' | 'garden' | 'weirwood';
}

export interface DioramaRock {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  rotation: number;
}

export interface DioramaShip {
  x: number;
  z: number;
  rotation: number;
  scale: number;
}

export interface CityDioramaLayout {
  location: MapLocation;
  biome: BiomePalette;
  hasHarbor: boolean;
  castleCenter: { x: number; y: number; z: number };
  gardenCenter: { x: number; y: number; z: number };
  townCenter: { x: number; y: number; z: number };
  roads: DioramaRoadPoint[][];
  houses: DioramaHouse[];
  gardenBeds: DioramaGardenBed[];
  trees: DioramaTree[];
  rocks: DioramaRock[];
  ships: DioramaShip[];
  lanterns: { x: number; y: number; z: number }[];
}

/**
 * Smooth continuous deterministic terrain height function for any location's 3D close-up diorama.
 * Terrain spans [-115, 115] on X and Z:
 * - Castle stands proudly atop a sculpted acropolis plateau around (0, -24)
 * - Formal Royal Gardens sit on a terraced green lawn around (-24, 4)
 * - Bustling Medieval Town & Houses cluster along cobblestone roads around (14, 18)
 * - Coastal / Port locations drop smoothly into a sunlit bay along z > 46 (or surrounding water for islands)
 * - Outer perimeter rises into natural hills / mountain ridges so the outdoor world never feels like a flat box!
 */
export function sampleDioramaGroundHeight(
  x: number,
  z: number,
  loc: MapLocation
): number {
  const seed = hashString(loc.id);
  const phaseA = (seed % 360) * 0.01745;
  const phaseB = ((seed >> 8) % 360) * 0.01745;
  const hasHarbor = Boolean(loc.isPort);
  const isAlpine = loc.id === 'the-eyrie' || loc.region === 'vale';
  const isWall = loc.id === 'castle-black' || loc.id === 'eastwatch' || loc.id === 'shadow-tower';

  // Gentle organic rolling landscape waves
  const rolling =
    Math.sin(x * 0.048 + phaseA) * Math.cos(z * 0.045 + phaseB) * 1.45 +
    Math.sin((x + z) * 0.092 + phaseA) * 0.55 +
    Math.cos((x - z * 0.7) * 0.028) * 1.1;

  let h = 2.4 + rolling;

  // 1. Sculpted Castle Acropolis Plateau around (0, -24)
  const dCastle = Math.hypot(x - 0, z - -24);
  const castleHeight = isAlpine ? 11.5 : isWall ? 3.2 : 6.2;
  if (dCastle < 30) {
    const t = Math.max(0, Math.min(1, (dCastle - 15) / 15));
    const smooth = t * t * (3 - 2 * t);
    h = castleHeight * (1 - smooth) + h * smooth;
  }

  // 2. Formal Terraced Royal Gardens around (-24, 4)
  const dGarden = Math.hypot(x - -24, z - 4);
  if (dGarden < 20) {
    const t = Math.max(0, Math.min(1, (dGarden - 12) / 8));
    const smooth = t * t * (3 - 2 * t);
    const gardenPlateau = 3.1;
    h = gardenPlateau * (1 - smooth) + h * smooth;
  }

  // 3. Town Terrace around (14, 16)
  const dTown = Math.hypot(x - 14, z - 16);
  if (dTown < 28) {
    const t = Math.max(0, Math.min(1, (dTown - 16) / 12));
    const smooth = t * t * (3 - 2 * t);
    const townPlateau = 2.6;
    h = townPlateau * (1 - smooth) + h * smooth;
  }

  // 4. Harbor / Bay basin along the southern edge (z > 42) for ports & islands
  if (hasHarbor) {
    const coastZ = 44 + Math.sin(x * 0.055 + phaseA) * 5.5 + Math.cos(x * 0.11) * 2.2;
    if (z > coastZ - 10) {
      const t = Math.max(0, Math.min(1, (z - (coastZ - 10)) / 18));
      const smooth = t * t * (3 - 2 * t);
      h = h * (1 - smooth) + -3.2 * smooth;
    }
  } else {
    // Non-port inland locations get a scenic winding river channel along z ~ 52
    const riverZ = 52 + Math.sin(x * 0.045 + phaseB) * 7;
    const dRiver = Math.abs(z - riverZ);
    if (dRiver < 9) {
      const t = dRiver / 9;
      const smooth = t * t * (3 - 2 * t);
      h = -1.6 * (1 - smooth) + h * smooth;
    }
  }

  // 5. Natural perimeter mountain ridges / foothills beyond r > 62 (except across harbor water)
  const rOuter = Math.hypot(x, z);
  const inHarborMouth = hasHarbor && z > 38;
  if (rOuter > 58 && !inHarborMouth) {
    const rimT = Math.min(1, (rOuter - 58) / 48);
    const ridgeNoise =
      1 +
      0.42 * Math.sin(Math.atan2(z, x) * 5 + phaseA) +
      0.28 * Math.cos(Math.atan2(z, x) * 9 + phaseB);
    h += rimT * rimT * (isAlpine ? 22 : 12.5) * ridgeNoise;
  }

  return h;
}

/**
 * Distance from point (px, pz) to a polyline of road segments.
 */
function distanceToPolyline(px: number, pz: number, poly: DioramaRoadPoint[]): number {
  let best = Infinity;
  for (let i = 0; i < poly.length - 1; i++) {
    const ax = poly[i].x;
    const az = poly[i].z;
    const bx = poly[i + 1].x;
    const bz = poly[i + 1].z;
    const dx = bx - ax;
    const dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    const t = lenSq > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / lenSq)) : 0;
    const cx = ax + t * dx;
    const cz = az + t * dz;
    const d = Math.hypot(px - cx, pz - cz);
    if (d < best) best = d;
  }
  return best;
}

/**
 * Generates a complete, deterministic, non-overlapping 3D city & castle layout
 * containing roads, medieval houses, formal gardens, trees, lanterns, rocks, and harbor ships.
 */
export function generateCityDioramaLayout(loc: MapLocation): CityDioramaLayout {
  const biome = BIOME_PALETTES[getBiomeForLocation(loc)];
  const rng = createSeededRng(hashString(loc.id) ^ 0x9e3779b9);
  const hasHarbor = Boolean(loc.isPort);

  const castleCenter = {
    x: 0,
    y: sampleDioramaGroundHeight(0, -24, loc),
    z: -24,
  };
  const gardenCenter = {
    x: -24,
    y: sampleDioramaGroundHeight(-24, 4, loc),
    z: 4,
  };
  const townCenter = {
    x: 14,
    y: sampleDioramaGroundHeight(14, 16, loc),
    z: 16,
  };

  // Curving medieval road network linking Castle Gate -> Town Square -> Royal Gardens -> Harbor/Bridge -> Kingdom Highway
  const mainKingsway: DioramaRoadPoint[] = [
    { x: 0, z: -10 },
    { x: 3, z: -2 },
    { x: 10, z: 7 },
    { x: 14, z: 16 },
    { x: 12, z: 27 },
    { x: 6, z: 37 },
    { x: 4, z: hasHarbor ? 44 : 58 },
  ];

  const gardenAvenue: DioramaRoadPoint[] = [
    { x: 3, z: -2 },
    { x: -8, z: 1 },
    { x: -16, z: 4 },
    { x: -24, z: 4 },
    { x: -34, z: 10 },
    { x: -46, z: 20 },
  ];

  const townCrossStreet: DioramaRoadPoint[] = [
    { x: -6, z: 20 },
    { x: 5, z: 18 },
    { x: 14, z: 16 },
    { x: 26, z: 14 },
    { x: 40, z: 16 },
    { x: 56, z: 20 },
  ];

  const roads = [mainKingsway, gardenAvenue, townCrossStreet];

  const minRoadDist = (x: number, z: number) =>
    Math.min(...roads.map((r) => distanceToPolyline(x, z, r)));

  // Formal Royal Gardens (symmetrical terraced flowerbeds + central stone fountain)
  const gardenBeds: DioramaGardenBed[] = [];
  const offsets: [number, number][] = [
    [-6.5, -5.5],
    [6.5, -5.5],
    [-6.5, 5.5],
    [6.5, 5.5],
    [-11.5, 0],
    [11.5, 0],
    [0, -10.5],
    [0, 10.5],
    [-6.5, -10.5],
    [6.5, -10.5],
    [-6.5, 10.5],
    [6.5, 10.5],
  ];
  // Center courtyard fountain bed
  gardenBeds.push({
    x: gardenCenter.x,
    y: sampleDioramaGroundHeight(gardenCenter.x, gardenCenter.z, loc),
    z: gardenCenter.z,
    width: 5.4,
    depth: 5.4,
    rotation: 0,
    hasFountain: true,
    flowerVariant: 0,
  });
  offsets.forEach(([ox, oz], idx) => {
    const gx = gardenCenter.x + ox;
    const gz = gardenCenter.z + oz;
    const gy = sampleDioramaGroundHeight(gx, gz, loc);
    if (gy > 0.6) {
      gardenBeds.push({
        x: gx,
        y: gy,
        z: gz,
        width: 3.8,
        depth: 3.2,
        rotation: 0,
        hasFountain: false,
        flowerVariant: (idx % 2) as 0 | 1,
      });
    }
  });

  // Medieval Houses, Noble Manors & Market Shops lining the town roads
  const houses: DioramaHouse[] = [];
  const styles: DioramaHouse['style'][] = ['cottage', 'manor', 'shop', 'towerhouse'];
  let attempts = 0;
  while (houses.length < 56 && attempts < 1400) {
    attempts++;
    // Bias houses around town district & along roads
    const cluster = rng();
    let hx: number;
    let hz: number;
    if (cluster < 0.68) {
      const ang = rng() * Math.PI * 2;
      const rad = 3 + rng() * 24;
      hx = townCenter.x + Math.cos(ang) * rad;
      hz = townCenter.z + Math.sin(ang) * rad;
    } else {
      hx = -14 + rng() * 64;
      hz = -6 + rng() * 44;
    }

    const hy = sampleDioramaGroundHeight(hx, hz, loc);
    if (hy < 1.15) continue;
    // Keep clear of castle citadel, formal gardens, and road centerlines
    if (Math.hypot(hx - castleCenter.x, hz - castleCenter.z) < 18.5) continue;
    if (Math.hypot(hx - gardenCenter.x, hz - gardenCenter.z) < 15.5) continue;
    const rd = minRoadDist(hx, hz);
    if (rd < 3.4 || rd > 18) continue;

    // Avoid overlapping existing houses
    let overlaps = false;
    for (const existing of houses) {
      if (Math.hypot(hx - existing.x, hz - existing.z) < 5.0) {
        overlaps = true;
        break;
      }
    }
    if (overlaps) continue;

    const style = styles[Math.floor(rng() * styles.length)];
    const width = style === 'manor' ? 3.8 + rng() * 1.1 : style === 'towerhouse' ? 2.6 + rng() * 0.6 : 2.8 + rng() * 1.0;
    const depth = style === 'manor' ? 3.4 + rng() * 1.0 : style === 'towerhouse' ? 2.6 + rng() * 0.6 : 2.6 + rng() * 0.9;
    const height = style === 'towerhouse' ? 4.4 + rng() * 1.4 : style === 'manor' ? 3.1 + rng() * 0.9 : 2.1 + rng() * 0.8;

    // Face roughly toward nearest town square or road
    const rot = Math.atan2(townCenter.x - hx, townCenter.z - hz) + (rng() - 0.5) * 0.45;
    houses.push({
      x: hx,
      y: hy,
      z: hz,
      rotation: rot,
      width,
      depth,
      height,
      style,
      roofTint: rng(),
    });
  }

  // Road lanterns spaced neatly along the main roads
  const lanterns: { x: number; y: number; z: number }[] = [];
  for (const road of roads) {
    for (let i = 0; i < road.length - 1; i++) {
      const a = road[i];
      const b = road[i + 1];
      const mx = (a.x + b.x) * 0.5;
      const mz = (a.z + b.z) * 0.5;
      const ang = Math.atan2(b.z - a.z, b.x - a.x) + Math.PI / 2;
      const lx = mx + Math.cos(ang) * 2.5;
      const lz = mz + Math.sin(ang) * 2.5;
      const ly = sampleDioramaGroundHeight(lx, lz, loc);
      if (ly > 0.8) {
        lanterns.push({ x: lx, y: ly, z: lz });
      }
    }
  }

  // Lush Trees: manicured garden trees, sacred Weirwood (for Northern / Stark castles), and dense surrounding forests
  const trees: DioramaTree[] = [];

  // Sacred crimson Weirwood tree in the Godswood garden for Winterfell / Northern holds
  if (loc.region === 'the-north' || loc.id === 'harrenhal' || loc.id === 'riverrun' || loc.id === 'kings-landing') {
    const wx = gardenCenter.x - 13.5;
    const wz = gardenCenter.z - 8.5;
    const wy = sampleDioramaGroundHeight(wx, wz, loc);
    if (wy > 0.8) {
      trees.push({ x: wx, y: wy, z: wz, scale: 1.55, rotation: 0.4, variant: 'weirwood' });
    }
  }

  // Ring of trimmed ornamental garden trees around the Royal Gardens perimeter
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    const gx = gardenCenter.x + Math.cos(ang) * 14.2;
    const gz = gardenCenter.z + Math.sin(ang) * 13.2;
    if (minRoadDist(gx, gz) < 2.8) continue;
    const gy = sampleDioramaGroundHeight(gx, gz, loc);
    if (gy > 0.9) {
      trees.push({
        x: gx,
        y: gy,
        z: gz,
        scale: 0.85 + rng() * 0.25,
        rotation: rng() * Math.PI * 2,
        variant: 'garden',
      });
    }
  }

  // Dense natural woodlands, orchard groves, and hillside pines
  let treeAttempts = 0;
  const targetTrees = 260;
  while (trees.length < targetTrees && treeAttempts < 3200) {
    treeAttempts++;
    const tx = (rng() - 0.5) * 168;
    const tz = (rng() - 0.5) * 168;
    const ty = sampleDioramaGroundHeight(tx, tz, loc);
    if (ty < 0.95) continue; // never place trees in water
    if (Math.hypot(tx - castleCenter.x, tz - castleCenter.z) < 17.5) continue;
    if (Math.hypot(tx - gardenCenter.x, tz - gardenCenter.z) < 14.0) continue;
    if (minRoadDist(tx, tz) < 3.1) continue;

    // Keep trees out of house footprints
    let hitsHouse = false;
    for (const h of houses) {
      if (Math.hypot(tx - h.x, tz - h.z) < 3.6) {
        hitsHouse = true;
        break;
      }
    }
    if (hitsHouse) continue;

    trees.push({
      x: tx,
      y: ty,
      z: tz,
      scale: 0.78 + rng() * 0.62,
      rotation: rng() * Math.PI * 2,
      variant: 'wild',
    });
  }

  // Natural boulders & cliff outcrops along slopes & shores
  const rocks: DioramaRock[] = [];
  for (let i = 0; i < 64; i++) {
    const rx = (rng() - 0.5) * 155;
    const rz = (rng() - 0.5) * 155;
    const ry = sampleDioramaGroundHeight(rx, rz, loc);
    if (ry < -0.3) continue;
    if (Math.hypot(rx - castleCenter.x, rz - castleCenter.z) < 16) continue;
    if (Math.hypot(rx - gardenCenter.x, rz - gardenCenter.z) < 14) continue;
    if (minRoadDist(rx, rz) < 3.2) continue;
    rocks.push({
      x: rx,
      y: ry,
      z: rz,
      scaleX: 0.9 + rng() * 2.1,
      scaleY: 0.65 + rng() * 1.4,
      scaleZ: 0.9 + rng() * 2.0,
      rotation: rng() * Math.PI * 2,
    });
  }

  // Sailing ships in the harbor bay for port cities
  const ships: DioramaShip[] = [];
  if (hasHarbor) {
    const shipCoords: [number, number, number][] = [
      [-12, 57, 0.35],
      [16, 59, -0.45],
      [-26, 65, 0.72],
      [29, 64, -0.85],
      [1, 69, 0.12],
    ];
    for (const [sx, sz, rot] of shipCoords) {
      if (sampleDioramaGroundHeight(sx, sz, loc) < -0.8) {
        ships.push({ x: sx, z: sz, rotation: rot, scale: 0.95 + rng() * 0.3 });
      }
    }
  }

  return {
    location: loc,
    biome,
    hasHarbor,
    castleCenter,
    gardenCenter,
    townCenter,
    roads,
    houses,
    gardenBeds,
    trees,
    rocks,
    ships,
    lanterns,
  };
}
