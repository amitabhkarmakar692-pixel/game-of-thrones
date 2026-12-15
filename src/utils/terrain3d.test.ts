import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCATION_BY_ID } from '../data/locations';
import {
  generateCityDioramaLayout,
  generateWorldForestTrees,
  getBiomeForLocation,
  isPointInPolygon,
  mapToWorld3D,
  sampleDioramaGroundHeight,
  sampleWorldElevation,
  world3DToMap,
} from './terrain3d';

test('mapToWorld3D and world3DToMap are exact inverses', () => {
  const samplePoints = [
    { x: 0, y: 0 },
    { x: 646, y: 956 },
    { x: 1200, y: 750 },
    { x: 2145, y: 1282 },
  ];
  for (const pt of samplePoints) {
    const world = mapToWorld3D(pt, 2.5);
    const back = world3DToMap(world);
    assert.ok(Math.abs(back.x - pt.x) < 1e-6);
    assert.ok(Math.abs(back.y - pt.y) < 1e-6);
    assert.equal(world.y, 2.5);
  }
});

test('sampleWorldElevation distinguishes ocean, plains, and mountain peaks', () => {
  assert.equal(sampleWorldElevation({ x: 840, y: 840 }, false), 0);
  const plains = sampleWorldElevation({ x: 468, y: 1072 }, true);
  const mountain = sampleWorldElevation({ x: 642, y: 726 }, true); // Mountains of the Moon
  assert.ok(plains > 1.0, 'Land plains should sit above sea level');
  assert.ok(mountain > plains + 2.0, 'Mountain peak should rise well above flat plains');
});

test('isPointInPolygon and generateWorldForestTrees populate dense 3D woodland points', () => {
  const square = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ];
  assert.equal(isPointInPolygon({ x: 5, y: 5 }, square), true);
  assert.equal(isPointInPolygon({ x: 15, y: 5 }, square), false);

  const trees = generateWorldForestTrees(40);
  assert.ok(trees.length >= 160, `Expected >= 160 world forest trees, got ${trees.length}`);
  assert.ok(trees.some((t) => t.isSnow), 'Northern forests should include snow-dusted trees');
  assert.ok(trees.some((t) => !t.isSnow), 'Southern/Essos forests should include green canopy trees');
});

test('getBiomeForLocation assigns canon biomes for iconic strongholds', () => {
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['winterfell']), 'northern-snow');
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['highgarden']), 'reach-gardens');
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['kings-landing']), 'temperate-green');
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['dragonstone']), 'volcanic-dark');
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['braavos']), 'lagoon-canal');
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['sunspear']), 'arid-desert');
  assert.equal(getBiomeForLocation(LOCATION_BY_ID['the-eyrie']), 'alpine-vale');
});

test('generateCityDioramaLayout generates grounded castles, houses, roads, gardens, trees, and ships', () => {
  const kl = LOCATION_BY_ID['kings-landing'];
  const layout = generateCityDioramaLayout(kl);

  assert.equal(layout.hasHarbor, true);
  assert.ok(layout.castleCenter.y > 4.5, 'Castle acropolis should sit elevated above town');
  assert.ok(layout.houses.length >= 30, `Expected >= 30 houses, got ${layout.houses.length}`);
  assert.ok(layout.gardenBeds.length >= 10, `Expected >= 10 royal garden beds, got ${layout.gardenBeds.length}`);
  assert.ok(layout.gardenBeds.some((g) => g.hasFountain), 'Royal gardens should feature a central fountain');
  assert.ok(layout.trees.length >= 150, `Expected >= 150 trees, got ${layout.trees.length}`);
  assert.ok(layout.ships.length >= 3, 'Port cities should feature sailing ships in the harbor');

  // Verify every house and tree sits flush on the diorama ground height and above water
  for (const house of layout.houses) {
    const expectedY = sampleDioramaGroundHeight(house.x, house.z, kl);
    assert.ok(Math.abs(house.y - expectedY) < 1e-6);
    assert.ok(house.y > 1.0, 'Houses must sit on dry land above water');
  }
  for (const tree of layout.trees) {
    const expectedY = sampleDioramaGroundHeight(tree.x, tree.z, kl);
    assert.ok(Math.abs(tree.y - expectedY) < 1e-6);
    assert.ok(tree.y > 0.7, 'Trees must sit on dry land');
  }
});
