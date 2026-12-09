import { candyCane, cottage, ginger, gift, halo, lantern, noise, pine, pixel, santaFlight, shape, star, stroke } from './scene-assets.js';

export const WORLD_WIDTH = 1920;
const PIXEL_SCALE = 2;
const VIEW_WIDTH = 480;
const VIEW_HEIGHT = 270;
const WORLD_PIXELS = WORLD_WIDTH / PIXEL_SCALE;
const GROUND = 210;
const TREE_X = WORLD_PIXELS / 2;
const TREE_TOP = 72;
const GOLD = '255,169,82';
const FULL_TURN = Math.PI * 2;
const SKY_PARALLAX = 0.15;
const FLIGHT_START = 94;
const FLIGHT_ENTRY = -108;
const FLIGHT_END = 576;
const FLIGHT_SPEED = 12;
const resources = new WeakMap();

function surface(target, width, height = VIEW_HEIGHT) {
  const canvas = target.canvas.ownerDocument?.createElement('canvas') ?? new OffscreenCanvas(width, height);
  canvas.width = width;
  canvas.height = height;
  return canvas.getContext('2d');
}

function wash(ctx, x, y, w, h, stops) {
  const gradient = ctx.createLinearGradient(0, y, 0, y + h);
  for (const [offset, color] of stops) gradient.addColorStop(offset, color);
  pixel(ctx, gradient, x, y, w, h);
}

function sky(ctx) {
  wash(ctx, 0, 0, ctx.canvas.width, VIEW_HEIGHT, [
    [0, '#0a112a'], [0.29, '#11223d'], [0.53, '#1e3e56'], [0.69, '#386075'], [1, '#506978'],
  ]);
  halo(ctx, 387, 59, 138, '76,124,161', 0.25, 0.62);
  halo(ctx, 214, 158, 140, '123,114,147', 0.22, 0.35);
  const moonX = 394;
  const moonY = 48;
  halo(ctx, moonX, moonY, 65, '169,205,221', 0.2);
  halo(ctx, moonX, moonY, 35, '185,218,224', 0.32);
  for (let y = -19; y <= 19; y++) {
    const half = Math.floor(Math.sqrt(20 * 20 - y * y));
    const inner = Math.sqrt(Math.max(0, 18 * 18 - (y + 2) ** 2));
    pixel(ctx, '#84a7be', moonX - half, moonY + y, half * 2 + 1);
    pixel(ctx, y > 10 ? '#bdcad6' : '#e1e3de', moonX - Math.floor(inner) - 1, moonY + y, Math.floor(inner * 2));
  }
  for (const [x, y, w] of [[-13, -2, 5], [-10, 0, 7], [6, 8, 8], [-4, 12, 5], [11, 3, 3], [3, -10, 4]]) {
    pixel(ctx, '#bfcbd2', moonX + x, moonY + y, w, 2);
  }
  for (let i = 1; i <= 184; i++) {
    const x = Math.floor(noise(i * 5 + 10) * ctx.canvas.width);
    const y = 6 + Math.floor(noise(i * 13 + 101) ** 1.4 * 113);
    if (Math.hypot(x - moonX, y - moonY) < 23) continue;
    const bright = noise(i * 19 + 92);
    if (bright > 0.96) star(ctx, x, y, '#5d85a6', '#cad9df', 2);
    else pixel(ctx, bright > 0.58 ? '#859bb7' : '#466583', x, y);
  }
  for (const [x, y, size] of [[24, 78, 125], [147, 58, 80], [288, 92, 138], [405, 74, 76], [487, 112, 98]]) {
    pixel(ctx, '#2b4660', x, y, size);
    pixel(ctx, '#233b57', x + 9, y + 1, size * 0.62, 2);
    pixel(ctx, '#26415a', x + size / 3, y - 1, size * 0.49);
  }
}

const RIDGES = [
  [[-40, 141], [27, 111], [56, 119], [109, 82], [133, 99], [157, 112], [180, 105], [209, 129], [241, 118], [282, 99], [300, 105], [347, 131], [389, 109], [449, 82], [481, 93], [531, 130], [557, 121], [600, 96], [660, 129], [708, 112], [755, 135]],
  [[-35, 144], [12, 138], [50, 109], [75, 125], [96, 128], [116, 140], [163, 118], [197, 111], [253, 145], [271, 148], [308, 133], [338, 116], [389, 138], [420, 141], [471, 122], [513, 98], [537, 108], [582, 144], [625, 130], [677, 112], [707, 137], [755, 125]],
];

function mountain(ctx, points, level) {
  const width = ctx.canvas.width;
  shape(ctx, level ? '#233f56' : '#35546a', [...points, [width + 2, 192], [-40, 192]]);
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [leftX, leftY] = points[i - 1];
    const [rightX, rightY] = points[i + 1];
    if (y > leftY || y > rightY) continue;
    const drop = Math.min(leftY - y, rightY - y);
    shape(ctx, level ? '#355b70' : '#51758a', [[x, y], [x + 4, y + 8], [rightX, rightY], [x + 7, y + drop + 11], [x - 8, y + drop + 20], [leftX, leftY]]);
    shape(ctx, level ? '#527386' : '#7993a6', [[x, y], [x + 7, y + 8], [x + Math.floor((rightX - x) * 0.42), y + Math.round((rightY - y) * 0.42)], [x + 3, y + 8], [x - 3, y + 12], [x - 9, y + 5]]);
    stroke(ctx, level ? '#3e6075' : '#608297', x - 5, y + 9, leftX + 1, leftY + 3);
  }
}

function horizon(ctx) {
  for (let i = 0; i < 170; i++) {
    const base = 150 + Math.round(noise(i * 11) * 25);
    const height = 14 + Math.round(noise(i * 19 + 4) * 31);
    const x = i * 5 + Math.round(noise(i + 1) * 7);
    pine(ctx, x, base, height, Math.round(height * 0.57), ['#243e53', '#29485e', '#3c5c71', null, null], i);
  }
  wash(ctx, 0, 140, ctx.canvas.width, 54, [[0, '#7495a500'], [0.83, '#86a7b66b'], [1, '#86a7b6b3']]);
}

const MID_PINES = ['#283e57', '#37576a', '#4d7180', '#7395a5', '#9bb2bf'];
const VILLAGE_PINES = ['#253c53', '#355969', '#4d7580', '#94abb9', '#bfc8ca'];
const NEAR_PINES = ['#142036', '#1a333d', '#2e4d59', '#4e687c', '#6f8394'];

function snowfield(ctx) {
  wash(ctx, 0, 157, WORLD_PIXELS, 113, [
    [0, '#648698'], [0.28, '#96aebc'], [0.49, '#acbcc8'], [0.76, '#7f98af'], [1, '#3e5875'],
  ]);
  for (let i = 0; i < 88; i++) {
    const x = i * 12 - 6 + Math.round(noise(i + 755) * 10);
    const y = 170 + Math.round(noise(i * 19 + 213) * 26);
    const h = 19 + Math.round(noise(i * 37 + 5) * 32);
    pine(ctx, x, y, h, Math.round(h * 0.64), MID_PINES, i);
  }
  for (let i = 0; i < 396; i++) {
    const x = Math.round(noise(i * 31 + 67) * WORLD_PIXELS);
    const y = 168 + Math.round(noise(i * 19 + 33) * 100);
    const n = noise(i * 41 + 759);
    pixel(ctx, n < 0.42 ? '#cfdae063' : '#526d8a55', x, y, 1 + Math.floor(n ** 3 * 14), n > 0.96 ? 2 : 1);
  }
}

function path(ctx) {
  const edge = Array.from({ length: 42 }, (_, i) => [i * 24 - 8, 203 + Math.round(Math.sin(i * 0.49) * 2 + Math.sin(i * 1.5) * 2)]);
  const front = Array.from({ length: 42 }, (_, i) => [i * 24 - 8, 232 + Math.round(Math.sin(i * 0.56 + 1) * 5 + Math.sin(i * 1.3) * 2)]);
  shape(ctx, '#637e99', [...edge, ...front.slice().reverse()]);
  shape(ctx, '#8da2b5', [...edge, ...front.slice().reverse().map(([x, y]) => [x, y - 4])]);
  shape(ctx, '#abbac4', [...edge, ...edge.slice().reverse().map(([x, y]) => [x, y + 5])]);
  halo(ctx, TREE_X, 212, 164, GOLD, 0.46, 0.18);
  for (let i = 0; i < 416; i++) {
    const x = Math.floor(noise(i * 23 + 332) * WORLD_PIXELS);
    const y = 206 + Math.floor(noise(i * 44 + 791) * 27);
    const tone = noise(i * 7 + 91);
    const warm = Math.abs(x - TREE_X) < 110 && tone > 0.55;
    pixel(ctx, warm ? '#dfbb9a9c' : tone < 0.51 ? '#bad0d977' : '#57719370', x, y, 1 + Math.round(tone ** 2 * 7));
  }
  for (let i = 1; i < 86; i++) {
    const x = i * 12 + Math.round(noise(i + 858) * 8);
    const y = 236 + Math.round(Math.sin(i * 0.4) * 6 + noise(i * 14) * 8);
    pixel(ctx, '#627d94', x - 2, y + 1, 8 + i % 10, 2);
    pixel(ctx, '#a9bdc7', x, y, 4 + i % 8);
    pixel(ctx, '#cbd5d8', x + 2, y - 1, 2 + i % 5);
  }
}

const HOUSES = [
  { x: 31, y: 171, half: 16, height: 25, rise: 30, depth: 11, style: 3, distant: true },
  { x: 92, y: 170, half: 16, height: 29, rise: 28, depth: 9, style: 2, distant: true },
  { x: 167, y: 179, half: 26, height: 32, rise: 30, depth: 13, style: 2 },
  { x: 271, y: 171, half: 19, height: 24, rise: 25, depth: 12, style: 3, distant: true },
  { x: 346, y: 173, half: 25, height: 33, rise: 28, depth: 14, style: 1 },
  { x: 609, y: 172, half: 21, height: 27, rise: 23, depth: 13, style: 3, distant: true },
  { x: 697, y: 172, half: 16, height: 25, rise: 25, depth: 11, style: 0, distant: true },
  { x: 787, y: 179, half: 22, height: 31, rise: 30, depth: 10, style: 2, distant: true },
  { x: 876, y: 167, half: 16, height: 25, rise: 23, depth: 11, style: 1, distant: true },
  { x: 40, y: 204, half: 30, height: 41, rise: 37, depth: 14, style: 2 },
  { x: 115, y: 195, half: 25, height: 34, rise: 33, depth: 15, style: 1, shop: true },
  { x: 211, y: 201, half: 32, height: 47, rise: 43, depth: 22, style: 0, shop: true },
  { x: 304, y: 203, half: 28, height: 42, rise: 49, depth: 16, style: 1 },
  { x: 388, y: 198, half: 26, height: 36, rise: 30, depth: 16, style: 3 },
  { x: 568, y: 202, half: 28, height: 40, rise: 43, depth: 18, style: 0, shop: true },
  { x: 655, y: 207, half: 31, height: 45, rise: 47, depth: 16, style: 1 },
  { x: 747, y: 195, half: 27, height: 34, rise: 37, depth: 18, style: 3, shop: true },
  { x: 836, y: 202, half: 31, height: 42, rise: 40, depth: 23, style: 2 },
  { x: 926, y: 204, half: 24, height: 35, rise: 47, depth: 14, style: 0 },
];

const BULBS = [
  ['#ed9461', '#fff4ba', '255,174,75'], ['#e47582', '#ffb8af', '255,100,113'],
  ['#81baa6', '#cbf5c8', '105,231,175'], ['#a595cb', '#e4cced', '166,132,237'],
];

function tree(ctx, x, base) {
  halo(ctx, x, base - 62, 87, '213,158,105', 0.26, 1.03);
  halo(ctx, x, base + 1, 87, GOLD, 0.53, 0.25);
  pixel(ctx, '#58434d', x - 4, base - 16, 9, 18);
  pixel(ctx, '#bd8258', x - 3, base - 15, 2, 16);
  pine(ctx, x, base - 1, base - TREE_TOP - 5, 109, ['#20383c', '#2d5360', '#587a71', '#9fafaa', '#e4dccc'], 37);
  const lights = [];
  for (let row = 0; row < 7; row++) {
    const y = TREE_TOP + 25 + row * 14;
    const width = 6 + row * 7;
    for (let q = -width; q <= width; q++) {
      const v = (q + width) / (width * 2);
      const py = y + Math.round(5 * Math.sin(v * Math.PI) + (row % 2 ? q : -q) * 0.095);
      if (q % 2 === 0) pixel(ctx, '#b689558c', x + q, py);
      if ((q + width) % (row > 4 ? 7 : 5) === 0) lights.push([x + q, py + 1, (row * 3 + q + 50) % BULBS.length]);
    }
  }
  return lights;
}

function strings(ctx) {
  const lights = [];
  for (const [left, right, height, slope] of [
    [55, 104, 160, 2], [144, 191, 148, 8], [232, 280, 153, -5], [331, 377, 155, 6],
    [399, 443, 155, 6], [519, 565, 153, -7], [585, 639, 152, 1], [680, 730, 156, 7],
    [773, 819, 155, 2], [865, 905, 154, 6],
  ]) {
    for (let x = left; x <= right; x++) {
      const phase = (x - left) / (right - left);
      const y = height + Math.round(Math.sin(phase * Math.PI) * 7 + slope * phase);
      pixel(ctx, '#534a59', x, y);
      if ((x - left) % 5 === 2) lights.push([x, y + 1, (x + left) % BULBS.length]);
    }
  }
  return lights;
}

function marketSquare(ctx) {
  const bulbs = tree(ctx, TREE_X, 204);
  const gifts = [
    [-37, 201, 11, 9, '#9c5369', '#f1ae73'], [-28, 205, 14, 10, '#507f87', '#dfa96f'],
    [-15, 201, 10, 10, '#8b608c', '#e5a78c'], [-9, 207, 13, 9, '#ba5969', '#e8bd7d'],
    [3, 204, 9, 13, '#548c83', '#dfc290'], [13, 206, 13, 8, '#a86273', '#e9bc76'],
    [22, 202, 10, 7, '#805e8a', '#d6b299'], [31, 204, 12, 11, '#ad705b', '#e7bb7b'],
  ];
  for (const [x, ...giftDetails] of gifts) gift(ctx, TREE_X + x, ...giftDetails);
  return bulbs;
}

function village(ctx) {
  snowfield(ctx);
  path(ctx);
  for (const [x, y, height, width] of [
    [4, 201, 82, 41], [72, 194, 67, 40], [155, 199, 74, 45], [259, 200, 82, 43],
    [340, 198, 63, 37], [422, 190, 51, 34], [535, 202, 71, 34], [604, 197, 78, 43],
    [699, 203, 68, 44], [778, 201, 73, 43], [891, 203, 81, 46], [967, 204, 74, 44],
  ]) pine(ctx, x, y, height, width, VILLAGE_PINES, x);
  const chimneys = HOUSES.map(house => cottage(ctx, house));
  for (const x of [12, 82, 157, 255, 347, 421, 540, 617, 704, 787, 879, 948]) {
    lantern(ctx, x, 209, [157, 347, 540, 704, 879].includes(x));
  }
  for (const x of [179, 273, 440, 520, 626, 721, 793, 901]) candyCane(ctx, x, 205, 20);
  const goldLights = marketSquare(ctx);
  return { chimneys, goldLights, houseLights: strings(ctx) };
}

function foreground(ctx) {
  wash(ctx, 0, 232, ctx.canvas.width, 38, [[0, '#21334e00'], [0.68, '#21334e9a'], [1, '#142139']]);
  for (let i = 1; i < 104; i++) {
    const x = i * 11 - 13 + Math.floor(noise(i * 41) * 17);
    const y = 253 + Math.floor(noise(i * 24 + 17) * 16);
    const w = 6 + Math.floor(noise(i * 31 + 91) * 23);
    pixel(ctx, '#233a54', x - 2, y + 1, w + 3, 4);
    pixel(ctx, '#4e687e', x, y, w, 2);
    pixel(ctx, '#778fa3', x + 2, y, Math.floor(w * 0.52));
  }
  for (const [x, y, h, w] of [[-4, 278, 89, 66], [38, 277, 57, 45], [338, 282, 44, 40], [557, 285, 72, 58], [587, 284, 59, 45], [870, 283, 47, 36], [1040, 285, 77, 65]]) {
    pine(ctx, x, y, h, w, NEAR_PINES, x + 25);
  }
}

function createVignette(target) {
  const mask = surface(target, VIEW_WIDTH);
  const halfWidth = VIEW_WIDTH / 2;
  const halfHeight = VIEW_HEIGHT / 2;
  mask.translate(halfWidth, halfHeight);
  mask.scale(halfWidth, halfHeight);
  const falloff = mask.createRadialGradient(0, 0, 0, 0, 0, Math.SQRT2);
  falloff.addColorStop(0, '#080d2000');
  falloff.addColorStop(0.46, '#080d2000');
  falloff.addColorStop(0.63, '#080d2005');
  falloff.addColorStop(0.77, '#080d2017');
  falloff.addColorStop(0.9, '#080d2039');
  falloff.addColorStop(1, '#080d2066');
  mask.fillStyle = falloff;
  mask.fillRect(-1, -1, 2, 2);
  return mask.canvas;
}

function createScene(ctx) {
  const celestial = surface(ctx, 570);
  sky(celestial);
  const mountains = surface(ctx, 738);
  RIDGES.forEach((points, i) => mountain(mountains, points, i));
  horizon(mountains);
  const town = surface(ctx, WORLD_PIXELS);
  const details = village(town);
  const near = surface(ctx, 1100);
  foreground(near);
  const snow = Array.from({ length: 104 }, (_, i) => [
    noise(i * 15 + 721), noise(i * 44 + 617), noise(i * 13 + 395), noise(i * 99 + 409),
  ]);
  const frame = surface(ctx, VIEW_WIDTH);
  const vignette = createVignette(ctx);
  return { celestial, mountains, town, near, snow, frame, vignette, ...details };
}

function drawBulbs(ctx, lights, camera, time, jitter, treeLights = false) {
  for (const [x, y, type] of lights) {
    const screenX = x - camera;
    if (screenX < -10 || screenX > VIEW_WIDTH + 10) continue;
    const [outer, inner, rgb] = BULBS[type];
    const strength = 0.34 + Math.sin(x * 0.6 + y * 0.73 + time * 2) * jitter * 0.16;
    if (treeLights || x % 3 === 0) halo(ctx, screenX, y, treeLights ? 7 : 5, rgb, strength);
    pixel(ctx, outer, screenX, y, treeLights ? 2 : 1, 2);
    if (treeLights || strength > 0.38) pixel(ctx, inner, screenX, y);
  }
}

function treeStar(ctx, camera, time, jitter) {
  const x = TREE_X - camera;
  if (x < -45 || x > VIEW_WIDTH + 45) return;
  const wave = Math.sin(time * 2) * jitter;
  halo(ctx, x, TREE_TOP, 43, GOLD, 0.53 + wave * 0.08);
  halo(ctx, x, TREE_TOP, 17, '255,210,124', 0.62);
  star(ctx, x, TREE_TOP, '#eeb16d', '#fff5cf', 10);
  star(ctx, x, TREE_TOP, '#ffdd99', '#fffbea', 6);
  pixel(ctx, '#ffc978', x - 2, TREE_TOP - 2, 5, 5);
  star(ctx, x, TREE_TOP, '#fff1b6', '#fffbea', 3);
  for (const [offset, dy, size] of [[-14, 6, 2], [16, 8, 1], [11, -10, 2], [-10, -12, 1]]) {
    const y = TREE_TOP + dy + Math.round(wave);
    star(ctx, x + offset, y, '#c9956e', '#ffde97', size);
  }
}

function smoke(ctx, chimneys, camera, time) {
  for (let i = 0; i < chimneys.length; i++) {
    const x = chimneys[i].x - camera;
    const y = chimneys[i].y;
    if (x < -45 || x > VIEW_WIDTH + 10) continue;
    for (let puff = 0; puff < 5; puff++) {
      const age = (time * 0.38 + puff / 5 + i * 0.13) % 1;
      const dx = age * 26 + Math.sin(age * 9 + i) * age * 5;
      const dy = age * 30 + Math.sin(age * 4) * 5;
      const width = 2 + Math.floor(age * 9);
      ctx.globalAlpha = (1 - age) * 0.32;
      pixel(ctx, '#7c839e', x + dx - width / 2, y - dy, width, 2 + Math.floor(age * 3));
      pixel(ctx, '#a8a5b4', x + dx - width / 2 + 1, y - dy - 1, Math.max(1, width - 2));
    }
  }
  ctx.globalAlpha = 1;
}

function drawSnow(ctx, flakes, camera, time, near) {
  for (const [originX, originY, speed, brightness] of flakes) {
    if ((brightness >= 0.72) !== near) continue;
    const span = VIEW_WIDTH + 16;
    const drift = 13 * Math.sin(time * (0.48 + speed) + originY * FULL_TURN) + time * (3 + speed * 6);
    const shift = originX * span + drift - camera * (near ? 1.25 : 0.8);
    const x = ((shift % span) + span) % span - 8;
    const y = (originY * VIEW_HEIGHT + time * (near ? 14 + speed * 15 : 6 + speed * 9)) % VIEW_HEIGHT;
    const tint = near ? '#dee8eb' : '#c8d6e3';
    ctx.globalAlpha = near ? 0.54 : 0.21 + brightness * 0.36;
    pixel(ctx, tint, x, y, brightness > 0.9 ? 2 : 1, brightness > 0.96 ? 2 : 1);
    if (brightness > 0.96) {
      ctx.globalAlpha = 0.22;
      pixel(ctx, tint, x - 1, y - 1, 2, 1);
    }
  }
  ctx.globalAlpha = 1;
}

function drawSanta(ctx, skyOffset, time) {
  const fullRoute = FLIGHT_END - FLIGHT_ENTRY;
  const x = FLIGHT_ENTRY + (FLIGHT_START - FLIGHT_ENTRY + time * FLIGHT_SPEED) % fullRoute;
  const screenX = x - skyOffset;
  if (screenX < -100 || screenX > VIEW_WIDTH + 3) return;
  // Climb before the leading reindeer reaches the moon, in the moon's own parallax layer.
  const climb = Math.min(1, Math.max(0, (x - 132) / 120));
  const y = Math.round(52 - 37 * climb * climb * (3 - 2 * climb));
  santaFlight(ctx, Math.round(screenX), y, time);
}

/** Draw one original pixel-art frame into the caller's logical canvas space. */
export function renderScene(ctx, state) {
  let scene = resources.get(ctx);
  if (!scene) {
    scene = createScene(ctx);
    resources.set(ctx, scene);
  }
  const width = state.width ?? VIEW_WIDTH * PIXEL_SCALE;
  const height = state.height ?? VIEW_HEIGHT * PIXEL_SCALE;
  const camera = Math.round(state.cameraX / PIXEL_SCALE);
  const time = state.reducedMotion ? 0 : state.time;
  const jitter = state.reducedMotion ? 0 : 1;
  const { frame, celestial, mountains, town, near, snow, vignette, chimneys, goldLights, houseLights } = scene;
  const skyOffset = Math.round(camera * SKY_PARALLAX);
  frame.drawImage(celestial.canvas, -skyOffset, 0);
  drawSanta(frame, skyOffset, time);
  frame.drawImage(mountains.canvas, -Math.round(camera * 0.48), 0);
  frame.drawImage(town.canvas, -camera, 0);
  drawBulbs(frame, houseLights, camera, time, jitter);
  drawSnow(frame, snow, camera, time, false);
  smoke(frame, chimneys, camera, time);
  drawBulbs(frame, goldLights, camera, time, jitter, true);
  treeStar(frame, camera, time, jitter);
  ginger(frame, state.playerX / PIXEL_SCALE - camera, GROUND, time, state.playerMoving && !state.reducedMotion, state.facing);
  frame.drawImage(near.canvas, -Math.round(camera * 1.23), 0);
  drawSnow(frame, snow, camera, time, true);
  frame.drawImage(vignette, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(frame.canvas, 0, 0, width, height);
  ctx.restore();
}
