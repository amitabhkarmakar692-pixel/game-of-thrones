import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampZoom,
  computeScaleBar,
  fitBoundsToPoints,
  milesToLeagues,
  polylineLengthWorld,
  screenToWorld,
  worldToLatLng,
  worldToScreen,
  worldUnitsToMiles,
  zoomAroundScreenPoint,
} from './mapMath';

test('worldToScreen and screenToWorld are exact inverses', () => {
  const camera = { x: 640, y: 820, zoom: 2.5 };
  const viewport = { width: 1440, height: 900 };
  const worldPt = { x: 710, y: 940 };

  const screenPt = worldToScreen(worldPt, camera, viewport);
  const roundTrip = screenToWorld(screenPt, camera, viewport);

  assert.ok(Math.abs(roundTrip.x - worldPt.x) < 1e-6);
  assert.ok(Math.abs(roundTrip.y - worldPt.y) < 1e-6);
});

test('zoomAroundScreenPoint keeps the world point under the cursor anchored', () => {
  const camera = { x: 800, y: 700, zoom: 1.2 };
  const viewport = { width: 1440, height: 900 };
  const cursor = { x: 1020, y: 310 };

  const worldBefore = screenToWorld(cursor, camera, viewport);
  const zoomed = zoomAroundScreenPoint(camera, 2.8, cursor, viewport);
  const worldAfter = screenToWorld(cursor, zoomed, viewport);

  assert.equal(zoomed.zoom, 2.8);
  assert.ok(Math.abs(worldBefore.x - worldAfter.x) < 1e-6);
  assert.ok(Math.abs(worldBefore.y - worldAfter.y) < 1e-6);
});

test('clampZoom respects min and max bounds', () => {
  assert.equal(clampZoom(0.1), 0.55);
  assert.equal(clampZoom(99), 9.0);
  assert.equal(clampZoom(3.4), 3.4);
});

test('fitBoundsToPoints frames route points with drawer inset', () => {
  const viewport = { width: 1440, height: 900 };
  const cam = fitBoundsToPoints(
    [
      { x: 520, y: 460 },
      { x: 660, y: 950 },
    ],
    viewport,
    384,
    80
  );
  assert.ok(cam.zoom > 0.55 && cam.zoom <= 4.2);
  assert.ok(cam.x < 590);
});

test('distance and scale bar helpers return calibrated canon figures', () => {
  const units = polylineLengthWorld([
    { x: 0, y: 0 },
    { x: 30, y: 40 },
    { x: 80, y: 40 },
  ]);
  assert.equal(units, 100);
  assert.equal(worldUnitsToMiles(100), 265);
  assert.equal(milesToLeagues(300), 100);

  const scale = computeScaleBar(1.5);
  assert.ok(scale.widthPx >= 44 && scale.widthPx <= 160);
  assert.ok(scale.labelMiles.endsWith(' mi'));

  const coords = worldToLatLng({ x: 660, y: 950 });
  assert.ok(coords.lat.endsWith('N'));
  assert.ok(coords.lng.endsWith('W'));
});
