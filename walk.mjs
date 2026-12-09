const EDGE_MARGIN = 26;
const WALKING_SPEED = 224;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function cameraAt(playerX, width, worldWidth) {
  return clamp(playerX - width / 2, 0, Math.max(0, worldWidth - width));
}

export function createWalk({ width, worldWidth }, playerX) {
  return {
    width,
    worldWidth,
    playerX,
    cameraX: cameraAt(playerX, width, worldWidth),
    playerMoving: false,
    facing: 1,
  };
}

export function destinationAt(clientX, bounds, { cameraX, width }) {
  return cameraX + clamp((clientX - bounds.left) / bounds.width, 0, 1) * width;
}

export function stepWalk(state, { direction, target, seconds }) {
  const { playerX, width, worldWidth } = state;
  const distance = WALKING_SPEED * seconds;
  const offset = direction
    ? direction * distance
    : clamp((target ?? playerX) - playerX, -distance, distance);
  const nextX = clamp(playerX + offset, EDGE_MARGIN, worldWidth - EDGE_MARGIN);
  const movement = Math.sign(nextX - playerX);

  return {
    ...state,
    playerX: nextX,
    cameraX: cameraAt(nextX, width, worldWidth),
    playerMoving: movement !== 0,
    facing: movement || state.facing,
  };
}
