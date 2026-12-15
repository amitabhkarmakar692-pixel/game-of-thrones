export type MapStyle = 'default' | 'satellite' | 'political' | 'parchment';

export type LocationCategory =
  | 'capital'
  | 'castle'
  | 'city'
  | 'port'
  | 'landmark'
  | 'ruin';

export type RegionId =
  | 'beyond-the-wall'
  | 'the-north'
  | 'iron-islands'
  | 'riverlands'
  | 'vale'
  | 'westerlands'
  | 'crownlands'
  | 'reach'
  | 'stormlands'
  | 'dorne'
  | 'essos';

export type TravelMode = 'horse' | 'ship' | 'foot' | 'raven' | 'dragon';

export interface TimelineEvent {
  year: string;
  title: string;
  detail: string;
}

export interface MapLocation {
  id: string;
  name: string;
  region: RegionId;
  regionName: string;
  category: LocationCategory;
  x: number;
  y: number;
  /** 1 = world overview, 2 = kingdom zoom, 3 = regional detail */
  importance: 1 | 2 | 3;
  house: string;
  houseColor: string;
  population: string;
  climate: string;
  founded: string;
  summary: string;
  lore: string;
  notableFeatures: string[];
  timeline: TimelineEvent[];
  imageUrl?: string;
  hasBlueprint?: boolean;
  isPort?: boolean;
}

export interface Point {
  x: number;
  y: number;
}

export interface MapOverlays {
  roads: boolean;
  seaLanes: boolean;
  borders: boolean;
  terrain: boolean;
  journeys: boolean;
  labels: boolean;
}

export interface RouteEdge {
  from: string;
  to: string;
  type: 'road' | 'sea' | 'trail';
  roadName: string;
  waypoints: Point[];
  hazard?: string;
}

export interface RouteLeg {
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  roadName: string;
  type: 'road' | 'sea' | 'trail' | 'air';
  distanceMiles: number;
  durationDays: number;
  points: Point[];
  hazard?: string;
}

export interface RouteResult {
  mode: TravelMode;
  originId: string;
  destinationId: string;
  totalMiles: number;
  totalLeagues: number;
  totalDays: number;
  legs: RouteLeg[];
  pathPoints: Point[];
  hazards: string[];
  error?: string;
}

export interface CharacterJourney {
  id: string;
  character: string;
  title: string;
  color: string;
  stops: string[];
  description: string;
}

export interface BlueprintLandmark {
  name: string;
  kind: 'keep' | 'sept' | 'gate' | 'district' | 'harbor' | 'monument';
  dx: number;
  dy: number;
}

export interface CityBlueprint {
  locationId: string;
  radius: number;
  wallPath: Point[];
  streets: Point[][];
  districts: { name: string; dx: number; dy: number }[];
  landmarks: BlueprintLandmark[];
}

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}
