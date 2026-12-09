import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createWalk, destinationAt, stepWalk } from './walk.mjs';

const world = { width: 960, worldWidth: 1920 };
const start = createWalk(world, 660);

test('Ginger starts in view and without a walking pose', () => {
  assert.equal(start.playerX - start.cameraX, 480);
  assert.equal(start.playerMoving, false);
});

test('left and right movement reverse facing without mutating the prior frame', () => {
  const right = stepWalk(start, { direction: 1, target: null, seconds: 0.25 });
  const left = stepWalk(right, { direction: -1, target: null, seconds: 0.25 });
  assert.ok(right.playerX > start.playerX);
  assert.equal(right.facing, 1);
  assert.equal(left.playerX, start.playerX);
  assert.equal(left.facing, -1);
  assert.equal(start.playerMoving, false);
});

test('a pointer destination is reached exactly and does not overshoot', () => {
  const target = 677;
  const arrived = stepWalk(start, { direction: 0, target, seconds: 0.25 });
  assert.equal(arrived.playerX, target);
  const idle = stepWalk(arrived, { direction: 0, target, seconds: 0.25 });
  assert.equal(idle.playerMoving, false);
});

test('pointer coordinates account for responsive scaling and camera position', () => {
  const bounds = { left: 20, width: 320 };
  assert.equal(destinationAt(260, bounds, start), 900);
  assert.equal(destinationAt(500, bounds, start), 1140);
  assert.equal(destinationAt(0, bounds, start), 180);
});

test('Ginger and the camera stop at both ends of the village', () => {
  const left = stepWalk(start, { direction: -1, target: null, seconds: 20 });
  const right = stepWalk(start, { direction: 1, target: null, seconds: 20 });
  assert.equal(left.cameraX, 0);
  assert.ok(left.playerX > 0);
  assert.equal(right.cameraX, 960);
  assert.ok(right.playerX < 1920);
  assert.equal(stepWalk(right, { direction: 1, target: null, seconds: 1 }).playerMoving, false);
  assert.equal(stepWalk(left, { direction: 0, target: -9000, seconds: 1 }).playerMoving, false);
});

test('letting go stops movement and keeps the previous facing', () => {
  const left = stepWalk(start, { direction: -1, target: null, seconds: 0.25 });
  const idle = stepWalk(left, { direction: 0, target: null, seconds: 0.25 });
  assert.equal(idle.playerX, left.playerX);
  assert.equal(idle.facing, -1);
  assert.equal(idle.playerMoving, false);
});
