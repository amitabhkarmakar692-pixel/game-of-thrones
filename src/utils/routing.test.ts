import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateRoute,
  formatTravelDuration,
  getNearbyLocations,
  measurePolylineDistance,
  searchLocations,
} from './routing';

test('calculateRoute computes Kingsroad multi-hop route from Winterfell to Kings Landing', () => {
  const res = calculateRoute('winterfell', 'kings-landing', 'horse');
  assert.equal(res.error, undefined);
  assert.ok(res.legs.length >= 4, `Expected at least 4 hops, got ${res.legs.length}`);
  assert.equal(res.legs[0].fromId, 'winterfell');
  assert.equal(res.legs[res.legs.length - 1].toId, 'kings-landing');
  assert.ok(res.legs.every((leg) => leg.type !== 'sea'), 'Horse route should stay on land');
  assert.ok(res.legs.some((leg) => leg.toId === 'moat-cailin'), 'Should pass Moat Cailin');
  assert.ok(res.totalMiles > 1100 && res.totalMiles < 2100, `Unexpected miles: ${res.totalMiles}`);
  assert.ok(res.totalDays > 30);
});

test('calculateRoute dragon mode is direct aerial and much faster than horse', () => {
  const horse = calculateRoute('winterfell', 'kings-landing', 'horse');
  const dragon = calculateRoute('winterfell', 'kings-landing', 'dragon');
  assert.equal(dragon.error, undefined);
  assert.equal(dragon.legs.length, 1);
  assert.equal(dragon.legs[0].type, 'air');
  assert.ok(dragon.totalDays < horse.totalDays / 10);
});

test('calculateRoute ship mode routes across the Narrow Sea from Kings Landing to Braavos', () => {
  const res = calculateRoute('kings-landing', 'braavos', 'ship');
  assert.equal(res.error, undefined);
  assert.ok(res.legs.length >= 2);
  assert.ok(res.legs.every((leg) => leg.type === 'sea'));
});

test('calculateRoute handles identical origin and destination gracefully', () => {
  const res = calculateRoute('winterfell', 'winterfell', 'horse');
  assert.ok(res.error);
  assert.equal(res.totalMiles, 0);
});

test('searchLocations finds by name, house, and category filter', () => {
  const starkMatches = searchLocations('Stark');
  assert.ok(starkMatches.some((l) => l.id === 'winterfell'));

  const capitals = searchLocations('', 'capital');
  assert.ok(capitals.length >= 8);
  assert.ok(capitals.every((l) => l.category === 'capital'));

  const noMatch = searchLocations('zzz-not-a-place');
  assert.equal(noMatch.length, 0);
});

test('getNearbyLocations and measurePolylineDistance return sorted positive distances', () => {
  const nearby = getNearbyLocations('kings-landing', 4);
  assert.equal(nearby.length, 4);
  assert.ok(nearby[0].distanceMiles <= nearby[1].distanceMiles);

  const dist = measurePolylineDistance([
    { x: 520, y: 276 },
    { x: 610, y: 279 },
  ]);
  assert.ok(dist.miles > 200);
  assert.ok(dist.leagues > 60);
  assert.equal(formatTravelDuration(0.5), '12 hrs');
  assert.equal(formatTravelDuration(4.2), '4.2 days');
});
