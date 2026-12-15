import { CameraState, Point, ViewportSize } from '../data/types';

export const WORLD_WIDTH = 2400;
export const WORLD_HEIGHT = 1500;
export const MIN_ZOOM = 0.55;
export const MAX_ZOOM = 9.0;

/**
 * Calibration: The Wall is ~300 miles across and spans ~188 world units (x: 424..612).
 * Westeros north-to-south (Wall to Sunspear) is ~3,000 miles across ~1,070 world units.
 * Using 2.65 miles per world unit gives realistic canon distances:
 * - Winterfell to King's Landing (~1,460 mi along Kingsroad)
 * - The Wall length (~300 mi / ~100 leagues)
 * - Narrow Sea crossing (~350–450 mi)
 */
export const MILES_PER_WORLD_UNIT = 2.65;
export const MILES_PER_LEAGUE = 3;

export function clampZoom(zoom: number): number {
  return Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
}

export function clampCamera(camera: CameraState): CameraState {
  const zoom = clampZoom(camera.zoom);
  const padX = 220;
  const padY = 180;
  const x = Math.max(-padX, Math.min(WORLD_WIDTH + padX, camera.x));
  const y = Math.max(-padY, Math.min(WORLD_HEIGHT + padY, camera.y));
  return { x, y, zoom };
}

export function worldToScreen(
  worldPoint: Point,
  camera: CameraState,
  viewport: ViewportSize
): Point {
  return {
    x: (worldPoint.x - camera.x) * camera.zoom + viewport.width / 2,
    y: (worldPoint.y - camera.y) * camera.zoom + viewport.height / 2,
  };
}

export function screenToWorld(
  screenPoint: Point,
  camera: CameraState,
  viewport: ViewportSize
): Point {
  return {
    x: (screenPoint.x - viewport.width / 2) / camera.zoom + camera.x,
    y: (screenPoint.y - viewport.height / 2) / camera.zoom + camera.y,
  };
}

/**
 * Zoom around a specific screen cursor position so the world point beneath the pointer stays fixed.
 */
export function zoomAroundScreenPoint(
  camera: CameraState,
  targetZoom: number,
  screenPoint: Point,
  viewport: ViewportSize
): CameraState {
  const clampedZoom = clampZoom(targetZoom);
  const worldBefore = screenToWorld(screenPoint, camera, viewport);
  const nextX = worldBefore.x - (screenPoint.x - viewport.width / 2) / clampedZoom;
  const nextY = worldBefore.y - (screenPoint.y - viewport.height / 2) / clampedZoom;
  return clampCamera({ x: nextX, y: nextY, zoom: clampedZoom });
}

/**
 * Fit a list of world points inside the viewport with padding (accounting for an optional left drawer).
 */
export function fitBoundsToPoints(
  points: Point[],
  viewport: ViewportSize,
  leftInset = 0,
  padding = 90
): CameraState {
  if (points.length === 0) {
    return { x: 880, y: 740, zoom: 0.9 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const usableWidth = Math.max(240, viewport.width - leftInset - padding * 2);
  const usableHeight = Math.max(220, viewport.height - padding * 2);
  const spanX = Math.max(40, maxX - minX);
  const spanY = Math.max(40, maxY - minY);

  const zoom = clampZoom(Math.min(usableWidth / spanX, usableHeight / spanY, 4.2));
  const centerWorldX = (minX + maxX) / 2;
  const centerWorldY = (minY + maxY) / 2;

  // Shift camera slightly left so the fitted bounds appear centered in the visible map area to the right of leftInset
  const offsetWorldX = leftInset / (2 * zoom);

  return clampCamera({
    x: centerWorldX - offsetWorldX,
    y: centerWorldY,
    zoom,
  });
}

export function euclideanDistance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function polylineLengthWorld(points: Point[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += euclideanDistance(points[i - 1], points[i]);
  }
  return total;
}

export function worldUnitsToMiles(units: number): number {
  return Math.round(units * MILES_PER_WORLD_UNIT);
}

export function milesToLeagues(miles: number): number {
  return Math.round((miles / MILES_PER_LEAGUE) * 10) / 10;
}

/**
 * Project Known World canvas coordinates to fictional latitude/longitude
 * (King's Landing near ~32°N, The Wall near ~64°N, Narrow Sea ~0° meridian).
 */
export function worldToLatLng(pt: Point): { lat: string; lng: string } {
  const latNum = 76 - (pt.y / WORLD_HEIGHT) * 68;
  const lngNum = ((pt.x - 840) / WORLD_WIDTH) * 110;
  const latDir = latNum >= 0 ? 'N' : 'S';
  const lngDir = lngNum >= 0 ? 'E' : 'W';
  return {
    lat: `${Math.abs(latNum).toFixed(2)}°${latDir}`,
    lng: `${Math.abs(lngNum).toFixed(2)}°${lngDir}`,
  };
}

/**
 * Compute a clean Google Maps-style rounded scale bar length (pixel width + label in miles).
 */
export function computeScaleBar(zoom: number): { widthPx: number; labelMiles: string; labelLeagues: string } {
  const targetPx = 100;
  const rawMiles = (targetPx / zoom) * MILES_PER_WORLD_UNIT;
  const niceSteps = [5, 10, 20, 50, 100, 200, 300, 500, 750, 1000];
  let chosen = niceSteps[0];
  for (const step of niceSteps) {
    if (step <= rawMiles * 1.25) {
      chosen = step;
    }
  }
  const widthPx = Math.round((chosen / MILES_PER_WORLD_UNIT) * zoom);
  const leagues = Math.max(1, Math.round(chosen / MILES_PER_LEAGUE));
  return {
    widthPx: Math.max(44, Math.min(160, widthPx)),
    labelMiles: `${chosen} mi`,
    labelLeagues: `${leagues} leagues`,
  };
}
