export function pixel(ctx, color, x, y, width = 1, height = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height));
}

export function shape(ctx, color, points) {
  const top = Math.min(...points.map(([, y]) => y));
  const bottom = Math.max(...points.map(([, y]) => y));
  ctx.fillStyle = color;
  for (let y = top; y < bottom; y++) {
    const edges = [];
    for (let i = 0; i < points.length; i++) {
      const [ax, ay] = points[i];
      const [bx, by] = points[(i + 1) % points.length];
      if ((ay > y + 0.5) === (by > y + 0.5)) continue;
      edges.push(ax + (bx - ax) * (y + 0.5 - ay) / (by - ay));
    }
    edges.sort((a, b) => a - b);
    for (let i = 0; i < edges.length; i += 2) {
      const left = Math.round(edges[i]);
      ctx.fillRect(left, y, Math.round(edges[i + 1]) - left, 1);
    }
  }
}

export function stroke(ctx, color, x, y, toX, toY, size = 1) {
  const length = Math.max(Math.abs(toX - x), Math.abs(toY - y), 1);
  ctx.fillStyle = color;
  for (let i = 0; i <= length; i++) {
    ctx.fillRect(Math.round(x + (toX - x) * i / length), Math.round(y + (toY - y) * i / length), size, size);
  }
}

export function noise(seed) {
  const n = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);
  return ((Math.imul(n ^ (n >>> 16), 0x45d9f3b) >>> 0) % 65536) / 65536;
}

export function halo(ctx, x, y, radius, rgb, opacity, yScale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, yScale);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  light.addColorStop(0, `rgba(${rgb},${opacity})`);
  light.addColorStop(0.42, `rgba(${rgb},${opacity * 0.4})`);
  light.addColorStop(1, `rgba(${rgb},0)`);
  ctx.fillStyle = light;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

export function star(ctx, x, y, color, center, size = 2) {
  pixel(ctx, color, x - size, y, size * 2 + 1);
  pixel(ctx, color, x, y - size, 1, size * 2 + 1);
  pixel(ctx, center, x, y);
}

export function pine(ctx, x, y, height, width, colors, seed) {
  const [shadow, green, lit, snow, snowLit] = colors;
  pixel(ctx, shadow, x - 1, y - height + 4, 3, height - 3);
  for (let level = 0; level < 6; level++) {
    const reach = Math.round(width * (1 - 0.145 * level) * 0.5);
    const base = y - Math.round(height * (0.1 + level * 0.135));
    const tip = y - Math.round(height * (0.36 + level * 0.128));
    const bend = Math.round((noise(seed + level) - 0.5) * reach * 0.5);
    shape(ctx, shadow, [[x + bend, tip], [x + reach, base - 2], [x + 3, base + 1], [x - 1, base - 2], [x - reach, base]]);
    shape(ctx, green, [[x + bend, tip], [x + reach - 3, base - 3], [x + 2, base - 4], [x - reach + 2, base - 1]]);
    shape(ctx, lit, [[x + bend, tip], [x + 2, base - 6], [x - 4, base - 4], [x - reach + 3, base - 2]]);
    if (!snow) continue;
    stroke(ctx, snow, x + bend - 1, tip + 5, x - reach + 3, base - 3, level < 3 ? 2 : 1);
    stroke(ctx, snow, x + bend + 2, tip + 6, x + reach - 3, base - 4);
    pixel(ctx, snowLit, x - reach + 3, base - 3, 2 + level % 3);
    pixel(ctx, snowLit, x + Math.round(reach / 3), base - 8, 2);
  }
}

const COOKIE = [
  ['#ac563b', '#643040', '#ce7549', '#492a3c', '#6e3541', '#9f4e51', '#d66479'],
  ['#bf6b48', '#76394a', '#dd8b54', '#492a3c', '#66435d', '#975b71', '#79baac'],
  ['#9c5947', '#542c42', '#c07b58', '#48253a', '#74424c', '#a95b61', '#df8473'],
  ['#a9664f', '#653744', '#cf905f', '#41283b', '#583748', '#84566e', '#e9ae64'],
];
const ICING = '#f4dce0';
const ICING_WHITE = '#fff1e7';
const ICING_BLUE = '#9d9abf';
const WARM = '255,148,76';

function cookieWall(ctx, x, roof, base, half, depth, colors, seed) {
  const [wall, side, light, crust] = colors;
  const floor = base - 3;
  shape(ctx, crust, [[x - half - 2, roof], [x + half + depth + 2, roof - 8], [x + half + depth + 2, floor - 7], [x + half, base], [x - half - 2, base]]);
  shape(ctx, side, [[x + half, roof], [x + half + depth, roof - 8], [x + half + depth, floor - 7], [x + half, floor]]);
  pixel(ctx, wall, x - half, roof - 1, half * 2, floor - roof + 1);
  pixel(ctx, light, x - half, roof, 2, floor - roof);
  pixel(ctx, side, x - half + 2, roof, half * 2 - 2, 4);
  for (let py = roof + 7; py < floor; py += 5) {
    const offset = (py - roof) % 2 ? 4 : 0;
    for (let px = x - half + offset; px < x + half - 4; px += 9) {
      const n = noise(seed + px * 3 + py * 31);
      if (n < 0.62) pixel(ctx, n < 0.19 ? side : light, px + 2, py, 2 + Math.floor(n * 7));
    }
    if (depth) stroke(ctx, py % 2 ? side : crust, x + half + 3, py, x + half + depth - 2, py - 5);
  }
  pixel(ctx, light, x - half, floor - 1, half * 2, 2);
  pixel(ctx, ICING_BLUE, x - half - 2, base - 2, half * 2 + 2, 2);
  pixel(ctx, ICING_WHITE, x - half - 3, base - 2, 5);
  pixel(ctx, ICING, x + half - 7, base - 3, 9, 2);
}

function roofTiles(ctx, x, eave, half, rise, depth, colors, seed, steep) {
  const [, , , crust, tile, tileLight] = colors;
  const peakX = x - Math.round(half * (steep ? 0.19 : 0.03));
  const peakY = eave - rise;
  const left = x - half - 5;
  const right = x + half + 5;
  shape(ctx, crust, [[left - 2, eave + 3], [peakX, peakY - 4], [peakX + depth + 4, peakY - 13], [right + depth + 4, eave - 5], [right, eave + 3]]);
  shape(ctx, tileLight, [[peakX, peakY], [peakX + depth + 3, peakY - 10], [right + depth + 3, eave - 8], [right, eave]]);
  shape(ctx, tile, [[left, eave], [peakX, peakY], [right, eave]]);
  if (depth) {
    for (let row = 5; row < rise; row += 5) {
      const sx = peakX + Math.round((right - peakX) * row / rise);
      stroke(ctx, tile, sx, peakY + row, sx + depth + 1, peakY + row - 9);
      pixel(ctx, ICING_BLUE, sx + depth - 1, peakY + row - 9, 3);
    }
  }
  for (let row = 7; row < rise; row += 5) {
    const a = peakX + Math.ceil((left - peakX) * row / rise) + 3;
    const b = peakX + Math.floor((right - peakX) * row / rise) - 3;
    for (let xx = a; xx < b; xx += 7) {
      pixel(ctx, tileLight, xx, peakY + row, Math.min(b - xx, 4), 2);
      if (noise(xx + row * 5 + seed) < 0.24) pixel(ctx, ICING_BLUE, xx + 1, peakY + row - 1, 2);
    }
  }
  icingRoof(ctx, left, right, eave, peakX, peakY, depth, seed);
}

function icingRoof(ctx, left, right, eave, peakX, peakY, depth, seed) {
  if (depth) {
    stroke(ctx, ICING_BLUE, peakX, peakY - 1, peakX + depth + 3, peakY - 10, 3);
    stroke(ctx, ICING, peakX, peakY - 2, peakX + depth + 3, peakY - 11, 2);
    stroke(ctx, ICING_BLUE, peakX + depth + 2, peakY - 9, right + depth + 3, eave - 9, 2);
  }
  stroke(ctx, ICING_BLUE, left - 2, eave + 1, peakX, peakY - 1, 3);
  stroke(ctx, ICING_BLUE, peakX, peakY - 1, right, eave + 1, 3);
  stroke(ctx, ICING, left - 1, eave - 1, peakX, peakY - 3, 3);
  stroke(ctx, ICING, peakX, peakY - 3, right, eave - 1, 3);
  stroke(ctx, ICING_WHITE, left, eave - 1, peakX, peakY - 3);
  stroke(ctx, ICING_WHITE, peakX, peakY - 3, right - 1, eave - 1);
  for (let sx = left + 5; sx < right; sx += 5) {
    const ridge = sx < peakX
      ? eave + (peakY - eave) * (sx - left) / (peakX - left)
      : peakY + (eave - peakY) * (sx - peakX) / (right - peakX);
    pixel(ctx, ICING, sx, ridge + 1, 2, 1 + Math.floor(noise(sx * 6 + seed) * 4));
  }
  pixel(ctx, ICING_BLUE, left + 2, eave + 2, right - left - 1, 2);
  for (let sx = left + 3; sx < right - 2; sx += 7) {
    pixel(ctx, ICING, sx, eave + 4, 4);
    pixel(ctx, ICING_BLUE, sx + 1, eave + 5, 2);
  }
}

function windowLight(ctx, x, y, w, h, rounded = false) {
  halo(ctx, x + w / 2, y + h / 2, w * 1.7, WARM, 0.25);
  if (rounded) {
    pixel(ctx, '#4d293e', x + 1, y - 2, w - 2, h + 4);
    pixel(ctx, '#ffc77d', x + 2, y - 1, w - 4, 3);
  } else {
    pixel(ctx, '#4d293e', x - 2, y - 2, w + 4, h + 4);
    pixel(ctx, ICING_BLUE, x - 1, y - 1, w + 2);
  }
  pixel(ctx, '#f29a5d', x, y + (rounded ? 2 : 0), w, h - (rounded ? 2 : 0));
  pixel(ctx, '#ffca77', x + 1, y + 2, w - 2, h - 3);
  pixel(ctx, '#ffedaa', x + 1, y + 2, Math.max(2, w - 4), 3);
  pixel(ctx, '#a45554', x + Math.floor(w / 2), y + 1, 1, h - 1);
  pixel(ctx, '#b76455', x, y + Math.floor(h / 2), w);
  pixel(ctx, ICING, x - 2, y + h, w + 4);
  pixel(ctx, '#b0a2bd', x - 1, y + h + 1, w + 2);
}

function cookieDoor(ctx, x, y, colors, narrow) {
  const width = narrow ? 10 : 14;
  const left = x - Math.floor(width / 2);
  const top = y - (narrow ? 18 : 23);
  pixel(ctx, colors[3], left - 1, top + 3, width + 2, y - top - 3);
  pixel(ctx, colors[3], left + 1, top, width - 2, 6);
  pixel(ctx, '#593148', left + 1, top + 3, width - 2, y - top - 5);
  pixel(ctx, colors[5], left + 2, top + 4, width - 7, y - top - 8);
  pixel(ctx, ICING_BLUE, left - 1, top + 3, 1, y - top - 4);
  pixel(ctx, ICING_WHITE, left + 2, top - 1, width - 4);
  pixel(ctx, '#ffd98a', left + width - 4, top + 12, 2, 2);
  pixel(ctx, '#315649', x - 2, top + 3, 4, 4);
  pixel(ctx, '#6f9160', x - 1, top + 3, 2);
  pixel(ctx, '#df7069', x, top + 6);
  pixel(ctx, '#5d435f', left - 3, y - 1, width + 6, 2);
  pixel(ctx, ICING, left - 2, y + 1, width + 4);
}

function peppermint(ctx, x, y, accent) {
  pixel(ctx, '#553749', x - 4, y - 3, 9, 7);
  pixel(ctx, ICING, x - 2, y - 4, 5, 9);
  pixel(ctx, ICING_WHITE, x - 3, y - 2, 7, 5);
  pixel(ctx, accent, x, y - 3, 2, 3);
  pixel(ctx, accent, x - 3, y + 1, 3, 2);
  pixel(ctx, accent, x + 1, y + 2, 2, 2);
  pixel(ctx, accent, x + 2, y - 1, 2);
  pixel(ctx, '#ca91a2', x - 2, y - 1);
}

export function candyCane(ctx, x, y, height = 21, accent = '#d17185') {
  pixel(ctx, '#4d3955', x - 2, y - height + 6, 6, height - 4);
  pixel(ctx, ICING_BLUE, x + 2, y - height + 4, 2, height - 4);
  pixel(ctx, ICING, x - 1, y - height + 3, 3, height - 3);
  pixel(ctx, ICING_WHITE, x + 1, y - height + 1, 7, 3);
  pixel(ctx, ICING, x + 6, y - height + 4, 3, 5);
  pixel(ctx, accent, x + 3, y - height + 1, 2, 3);
  pixel(ctx, accent, x + 6, y - height + 5, 3, 2);
  for (let dy = 7; dy < height - 1; dy += 5) {
    pixel(ctx, accent, x - 1, y - height + dy, 3, 2);
    pixel(ctx, accent, x + 2, y - height + dy + 1);
  }
  pixel(ctx, ICING_BLUE, x - 4, y, 11, 2);
}

function chimney(ctx, x, top, rise, accent) {
  pixel(ctx, '#4e3449', x - 1, top + 1, 12, rise);
  pixel(ctx, '#8d4b4c', x, top + 1, 6, rise);
  pixel(ctx, accent, x + 1, top + 5, 3, 1);
  pixel(ctx, accent, x + 2, top + 10, 3, 1);
  pixel(ctx, ICING_BLUE, x - 1, top - 1, 13, 3);
  pixel(ctx, ICING_WHITE, x, top - 2, 11, 2);
}

function candyAwning(ctx, x, y, width, accent) {
  shape(ctx, '#552f47', [[x - width, y], [x + width, y], [x + width + 3, y + 10], [x - width - 3, y + 10]]);
  shape(ctx, ICING, [[x - width, y], [x + width, y], [x + width + 2, y + 7], [x - width - 2, y + 7]]);
  for (let i = -width + 2; i < width; i += 5) {
    const swing = i < 0 ? -1 : 1;
    stroke(ctx, accent, x + i, y, x + i + swing, y + 8, 2);
  }
  pixel(ctx, ICING_BLUE, x - width - 2, y + 8, width * 2 + 4);
}

function dormer(ctx, x, y, colors) {
  shape(ctx, colors[3], [[x - 9, y - 5], [x, y - 18], [x + 11, y - 6], [x + 7, y + 3], [x - 7, y + 3]]);
  pixel(ctx, colors[2], x - 6, y - 8, 13, 10);
  shape(ctx, colors[4], [[x - 9, y - 7], [x, y - 17], [x + 10, y - 7]]);
  stroke(ctx, ICING, x - 9, y - 7, x, y - 17, 2);
  stroke(ctx, ICING_BLUE, x, y - 17, x + 9, y - 7, 2);
  windowLight(ctx, x - 2, y - 7, 5, 7, true);
}

export function cottage(ctx, house) {
  const { x, y, half, height, rise, depth, style, shop = false, distant = false } = house;
  const colors = COOKIE[style % COOKIE.length];
  const eave = y - height;
  const chimneyTop = eave - rise + (style % 2 ? 5 : 0);
  halo(ctx, x + 5, y, half * 2.4, WARM, distant ? 0.15 : 0.33, 0.22);
  pixel(ctx, '#7895a7', x - half - 7, y - 1, half * 2 + depth + 13, 3);
  chimney(ctx, x + Math.floor(half * 0.5), chimneyTop, rise - 1, colors[2]);
  cookieWall(ctx, x, eave, y, half, depth, colors, x);
  roofTiles(ctx, x, eave, half, rise, depth, colors, x, style % 2);
  if (depth > 18) dormer(ctx, x + Math.round(half * 0.76), eave - 10, colors);
  cookieDoor(ctx, x, y - 1, colors, distant);
  const windowY = eave + (distant ? 10 : 14);
  const windowWidth = distant ? 6 : 10;
  const windowHeight = distant ? 8 : 14;
  windowLight(ctx, x - half + 5, windowY, windowWidth, windowHeight, style % 2);
  windowLight(ctx, x + half - windowWidth - 5, windowY, windowWidth, windowHeight, style % 2);
  if (depth >= 14) windowLight(ctx, x + half + 5, windowY - 3, 6, 9, true);
  if (shop) candyAwning(ctx, x, windowY - 6, half - 2, colors[6]);
  if (!distant) {
    peppermint(ctx, x - 1, eave - Math.round(rise * 0.48), colors[6]);
    pixel(ctx, '#eac38a', x - 3, eave - 8, 6, 2);
    candyCane(ctx, x - half - 7, y + 1, 17 + style % 4, colors[6]);
  } else {
    pixel(ctx, ICING, x - 2, eave - 7, 5, 2);
  }
  return { x: x + Math.floor(half * 0.5) + 5, y: chimneyTop - 3 };
}

export function lantern(ctx, x, y, short = false) {
  const height = short ? 23 : 36;
  const top = y - height;
  halo(ctx, x, y, 18, WARM, 0.4, 0.27);
  pixel(ctx, '#394559', x - 1, top, 3, height);
  pixel(ctx, '#796478', x, top + 7, 1, height - 7);
  pixel(ctx, '#344056', x - 4, y - 2, 8, 3);
  halo(ctx, x, top, 16, WARM, 0.54);
  pixel(ctx, '#49334b', x - 4, top - 3, 9, 9);
  pixel(ctx, '#f4a567', x - 3, top - 2, 7, 6);
  pixel(ctx, '#ffdf8d', x - 2, top - 2, 5, 5);
  pixel(ctx, '#fff2b3', x - 1, top - 2, 2, 3);
  pixel(ctx, '#49334b', x - 4, top - 5, 9, 2);
  pixel(ctx, ICING, x - 3, top - 6, 7);
  pixel(ctx, ICING_BLUE, x - 6, y - 2, 4);
}

export function gift(ctx, x, y, width, height, wrap, ribbon) {
  pixel(ctx, '#3d3446', x - 1, y - height, width + 3, height + 1);
  pixel(ctx, wrap, x, y - height + 1, width, height - 1);
  pixel(ctx, ribbon, x + Math.floor(width / 2), y - height, 2, height);
  pixel(ctx, ribbon, x - 1, y - height, width + 2);
  pixel(ctx, ribbon, x + Math.floor(width / 2) - 2, y - height - 2, 5);
  pixel(ctx, '#f5cfb3', x + 1, y - height + 2, 2);
}

function sprite(ctx, rows, colors, x, y) {
  for (let row = 0; row < rows.length; row++) {
    for (let col = 0; col < rows[row].length; col++) {
      if (rows[row][col] !== '.') pixel(ctx, colors[rows[row][col]], x + col, y + row);
    }
  }
}

const SANTA_SPRITE = [
  '.....RRR.....',
  '...WRRRRR....',
  '..WW.DRRRR...',
  '.....IWWWIW..',
  '.....IPPEPP..',
  '.....IIWPPI..',
  '.....IIWWWW..',
  '....DRIWWW...',
  '....RRRIW....',
  '...RRRRRDIW..',
  '...RRRRRRIIW.',
  '...DRRRDD....',
  '...DDDDDD....',
];
const SANTA_COLORS = {
  R: '#d86172', D: '#873e5a', P: '#edac85', I: '#bba9bd', W: '#fbe4d4', E: '#3c354c',
};
const REINDEER_SPRITE = [
  '................LL...L.....',
  '...............L....L......',
  '...............LL..LL......',
  '.................LLL.......',
  '..................L.B......',
  '..................BHBL.....',
  '.................BHhEBB...',
  '..L.............BLLhhhHBN..',
  '.LB..BBBBBB.....BLhIPBBBH..',
  '..LBBHHHHHbBBB.BHhIP.......',
  '...BHHHhhhHHBBBHhIP........',
  '...BhhhhhHhhBBBBIPB........',
  '....BhhHBHHHBBBbB..........',
  '.....BBBBBBBBBB............',
];
const REINDEER_COLORS = {
  L: '#c5a8a6', B: '#916273', b: '#9a6175', H: '#bd847d', h: '#d49b8c',
  I: '#ddc1af', P: '#c75f79', E: '#262a43', N: '#dcb79c',
};
const REINS = '#988391';

function hoof(ctx, x, y, kneeX, kneeY, footX, footY, color) {
  stroke(ctx, color, x, y, kneeX, kneeY);
  stroke(ctx, color, kneeX, kneeY, footX, footY);
  pixel(ctx, '#5c4d68', footX - 1, footY, 2);
}

function reindeer(ctx, x, y, gait, lead) {
  hoof(ctx, x + 8, y + 12, x + 6, y + 16, x + 3 - gait, y + 17, '#956b7c');
  hoof(ctx, x + 14, y + 12, x + 16, y + 16, x + 14 + gait, y + 18, '#956b7c');
  hoof(ctx, x + 7, y + 12, x + 8 - gait, y + 16, x + 5 + gait, y + 19, '#c18d88');
  hoof(ctx, x + 15, y + 11, x + 18 + gait, y + 14, x + 21 + gait, y + 13, '#c18d88');
  sprite(ctx, REINDEER_SPRITE, REINDEER_COLORS, x, y);
  pixel(ctx, '#e2a887', x + 14, y + 10, 3);
  if (lead) pixel(ctx, '#ef9a94', x + 24, y + 7, 2, 2);
}

function sleigh(ctx, x, y) {
  gift(ctx, x + 1, y + 2, 7, 6, '#568484', '#d6b493');
  gift(ctx, x + 5, y + 2, 6, 9, '#a76783', '#dca981');
  sprite(ctx, SANTA_SPRITE, SANTA_COLORS, x + 9, y - 12);
  shape(ctx, '#492e49', [[x - 1, y - 3], [x + 5, y], [x + 23, y + 1], [x + 28, y - 2], [x + 29, y + 1], [x + 25, y + 7], [x + 3, y + 8], [x, y + 5]]);
  shape(ctx, '#b45269', [[x, y - 3], [x + 6, y + 1], [x + 23, y + 2], [x + 27, y - 1], [x + 27, y + 2], [x + 24, y + 6], [x + 4, y + 7]]);
  stroke(ctx, '#dd858b', x + 3, y + 2, x + 23, y + 3);
  pixel(ctx, '#e4b984', x + 6, y + 4, 4);
  pixel(ctx, '#e4b984', x + 12, y + 5, 7);
  pixel(ctx, '#b37f77', x + 6, y + 7, 2, 4);
  pixel(ctx, '#b37f77', x + 19, y + 7, 2, 3);
  stroke(ctx, '#deb282', x + 1, y + 11, x + 24, y + 10);
  stroke(ctx, '#deb282', x + 24, y + 10, x + 31, y + 7);
  pixel(ctx, '#eac797', x + 30, y + 6, 3);
}

export function santaFlight(ctx, x, y, time) {
  const float = Math.round(Math.sin(time * 2.2));
  const leap = Math.round(Math.sin(time * 4.4) * 2);
  const h = y + float;
  const deerY = h - 10;
  stroke(ctx, REINS, x + 27, h + 3, x + 51, deerY + 10);
  stroke(ctx, REINS, x + 27, h + 1, x + 52, deerY + 6);
  stroke(ctx, REINS, x + 54, deerY + 11, x + 83, deerY + 7);
  reindeer(ctx, x + 35, deerY, leap, false);
  reindeer(ctx, x + 67, deerY - 3, -leap, true);
  sleigh(ctx, x, h);
}

const GINGER_HEAD = [
  '.....OOOOOOO.....',
  '...OOLLCCCCOO....',
  '..OLLCCCCCCCBO...',
  '.OLCIICCCICCBBO..',
  '.OLICICIICICBBO..',
  'OLCCCCCCCCCCCBBO.',
  'OLCCEECCCEECCBO..',
  'OLCCEWCCCEWCCBO..',
  'OLPPCCCCCCCCPBO..',
  'OCCPCCMCCMPPCBO..',
  '.OBCCCCMMMCCBO...',
  '..OBCCCCCCCBO....',
  '...OOOBBBOOO.....',
];
const GINGER_COLORS = {
  O: '#47263c', L: '#f3b675', C: '#ca7e48', B: '#a9533f', I: '#fff0d1',
  E: '#392338', W: '#ffedc7', P: '#ef8e83', M: '#6d353e',
};

function gingerFoot(ctx, x, y, near) {
  pixel(ctx, GINGER_COLORS.O, x - 1, y - 5, 6, 5);
  pixel(ctx, near ? GINGER_COLORS.C : GINGER_COLORS.B, x, y - 5, 4, 4);
  pixel(ctx, near ? GINGER_COLORS.I : '#cc9a88', x, y - 4, 3);
}

function gingerBody(ctx, step, bob) {
  const arm = Math.sign(step);
  pixel(ctx, GINGER_COLORS.O, -9, -13 + bob + arm, 19, 6);
  pixel(ctx, GINGER_COLORS.B, -8, -12 + bob + arm, 17, 4);
  pixel(ctx, GINGER_COLORS.I, -8, -12 + bob + arm, 1, 3);
  pixel(ctx, GINGER_COLORS.O, -6, -16 + bob, 12, 13);
  pixel(ctx, GINGER_COLORS.C, -5, -15 + bob, 10, 10);
  pixel(ctx, GINGER_COLORS.L, -5, -14 + bob, 1, 7);
  pixel(ctx, '#753945', -6, -15 + bob, 13, 4);
  pixel(ctx, '#d25665', -5, -15 + bob, 12, 2);
  pixel(ctx, '#fa8b86', -4, -15 + bob, 9);
  pixel(ctx, '#9d4559', -7 - arm, -13 + bob, 4, 7);
  pixel(ctx, '#e96e76', -7 - arm, -14 + bob, 3, 6);
  pixel(ctx, '#ffc883', 1, -10 + bob, 2);
  pixel(ctx, '#f2bc76', 1, -7 + bob, 2);
}

export function ginger(ctx, x, y, time, moving, facing) {
  halo(ctx, x, y + 1, 14, '23,21,40', 0.61, 0.24);
  const step = moving ? Math.round(Math.sin(time * 17) * 3) : 0;
  const bob = moving && Math.abs(step) > 2 ? -1 : 0;
  ctx.save();
  ctx.translate(Math.round(x), y);
  ctx.scale(facing < 0 ? -1 : 1, 1);
  gingerFoot(ctx, 1 - step, step < 0 ? -1 : 0, false);
  gingerBody(ctx, step, bob);
  gingerFoot(ctx, -5 + step, step > 0 ? -2 : 0, true);
  sprite(ctx, GINGER_HEAD, GINGER_COLORS, -8, -27 + bob);
  ctx.restore();
}
