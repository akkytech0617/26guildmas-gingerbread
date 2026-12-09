import { createWalk, destinationAt, stepWalk } from './walk.mjs';

const START_X = 800;
const NUDGE_SECONDS = 0.065;
const MAX_FRAME_SECONDS = 0.05;
const KEY_DIRECTIONS = new Map([['ArrowLeft', -1], ['ArrowRight', 1]]);

const canvas = document.querySelector('#village');
const message = document.querySelector('#scene-message');
const motionButton = document.querySelector('#motion');
const buttons = [...document.querySelectorAll('[data-direction]')];
const walkLocation = document.querySelector('#walk-location');

function announceLocation(playerX, worldWidth) {
  const part = playerX / worldWidth;
  let location = 'near the village square';
  if (part < 0.05) location = 'at the west end of the lane';
  else if (part < 0.37) location = 'on the west side of the village';
  else if (part > 0.95) location = 'at the east end of the lane';
  else if (part > 0.63) location = 'on the east side of the village';
  const text = `Ginger is ${location}.`;
  if (walkLocation.textContent !== text) walkLocation.textContent = text;
}

function startVillage(context, renderScene, worldWidth) {
  const { width, height } = canvas;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const held = new Map();
  let state = createWalk({ width, worldWidth }, START_X);
  let target = null;
  let motionPaused = motionPreference.matches;
  let previousFrame = null;
  let frame = null;
  let time = 0;

  function draw() {
    renderScene(context, {
      ...state, height, time, reducedMotion: motionPaused,
    });
  }

  function requestDraw() {
    if (frame === null && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = null;
    const seconds = previousFrame === null ? 0 : Math.min((now - previousFrame) / 1000, MAX_FRAME_SECONDS);
    const direction = [...held.values()].at(-1) ?? 0;
    if (seconds > 0 || (!direction && target === null)) {
      state = stepWalk(state, { direction, target, seconds });
    }
    if (!direction && seconds > 0 && !state.playerMoving) target = null;
    if ((!direction || !state.playerMoving) && target === null) {
      announceLocation(state.playerX, worldWidth);
    }
    if (!motionPaused) time += seconds;
    draw();

    if (!motionPaused || direction || target !== null) {
      previousFrame = now;
      requestDraw();
    } else {
      previousFrame = null;
    }
  }

  function nudge(direction) {
    target = null;
    state = stepWalk(state, { direction, target, seconds: NUDGE_SECONDS });
    requestDraw();
  }

  function press(id, direction) {
    if (held.has(id)) return;
    held.set(id, direction);
    nudge(direction);
  }

  function release(id) {
    if (held.delete(id)) requestDraw();
  }

  function clearInput() {
    held.clear();
    target = null;
    previousFrame = null;
    for (const button of buttons) delete button.dataset.held;
    requestDraw();
  }

  function setMotionPaused(paused) {
    motionPaused = paused;
    motionButton.setAttribute('aria-pressed', String(paused));
    requestDraw();
  }

  function pickDestination(event) {
    held.clear();
    for (const button of buttons) delete button.dataset.held;
    target = destinationAt(event.clientX, canvas.getBoundingClientRect(), state);
    requestDraw();
  }

  draw();
  bindMovement({ press, release, nudge, clearInput, pickDestination });
  motionButton.addEventListener('click', () => setMotionPaused(!motionPaused));
  motionPreference.addEventListener('change', event => setMotionPaused(event.matches));
  motionButton.disabled = false;
  setMotionPaused(motionPaused);
}

function bindMovement({ press, release, nudge, clearInput, pickDestination }) {
  canvas.addEventListener('click', pickDestination);

  window.addEventListener('keydown', event => {
    const direction = KEY_DIRECTIONS.get(event.key);
    if (!direction || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    event.preventDefault();
    if (!event.repeat) press(event.key, direction);
  });
  window.addEventListener('keyup', event => release(event.key));
  window.addEventListener('blur', clearInput);
  document.addEventListener('visibilitychange', clearInput);

  for (const button of buttons) {
    const direction = Number(button.dataset.direction);
    button.disabled = false;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      button.setPointerCapture(event.pointerId);
      button.dataset.held = String(event.pointerId);
      press(event.pointerId, direction);
    });
    for (const end of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(end, event => {
        release(event.pointerId);
        if (button.dataset.held === String(event.pointerId)) delete button.dataset.held;
      });
    }
    button.addEventListener('click', event => {
      // Keyboard and assistive-technology activation do not trigger pointerdown.
      if (event.detail === 0) nudge(direction);
    });
  }
}

async function openVillage() {
  const context = canvas.getContext('2d', { alpha: false });
  if (!context) {
    message.textContent = 'This browser cannot draw the village.';
    message.hidden = false;
    return;
  }
  try {
    const { renderScene, WORLD_WIDTH } = await import('./scene.js');
    startVillage(context, renderScene, WORLD_WIDTH);
  } catch (error) {
    message.textContent = 'The village could not load. Try refreshing the page.';
    message.hidden = false;
    console.error('Could not open the village:', error);
  }
}

openVillage();
