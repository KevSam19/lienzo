// Draws Lienzo's v4 icons (indigo tile, teal L, coral spark) without any
// native graphics library: signed-distance shapes + a small PNG encoder.
//   node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets/icons');

// ---------- colour and canvas ----------

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (a, b, t) => mix(a, b, clamp(t));

function canvas(w, h) {
  return { w, h, px: new Float32Array(w * h * 3) };
}

function put(c, x, y, rgb, alpha) {
  if (x < 0 || y < 0 || x >= c.w || y >= c.h || alpha <= 0) return;
  const i = (y * c.w + x) * 3;
  const a = clamp(alpha);
  c.px[i] = c.px[i] * (1 - a) + rgb[0] * a;
  c.px[i + 1] = c.px[i + 1] * (1 - a) + rgb[1] * a;
  c.px[i + 2] = c.px[i + 2] * (1 - a) + rgb[2] * a;
}

const HEX = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// ---------- signed-distance shapes (pixel edge distance) ----------

function sdRoundBox(px, py, cx, cy, hw, hh, r) {
  const dx = Math.abs(px - cx) - (hw - r);
  const dy = Math.abs(py - cy) - (hh - r);
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - r;
}

function sdCircle(px, py, cx, cy, r) {
  return Math.hypot(px - cx, py - cy) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const t = clamp((wx * vx + wy * vy) / (vx * vx + vy * vy));
  return Math.hypot(wx - vx * t, wy - vy * t);
}

function sdPolyline(px, py, pts) {
  let d = Infinity;
  for (let i = 1; i < pts.length; i++) {
    d = Math.min(d, sdSegment(px, py, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
  }
  return d;
}

// The mark's L stroke: vertical, rounded corner arc, horizontal (local 512 grid).
function lStrokePoints() {
  const pts = [[156, 126]];
  // Rounded corner: centre (202, 322), radius 46, from 180° to 90°.
  for (let i = 1; i <= 16; i++) {
    const a = Math.PI - (i / 16) * (Math.PI / 2);
    pts.push([202 + Math.cos(a) * 46, 322 + Math.sin(a) * 46]);
  }
  pts.push([336, 368]);
  return pts;
}
const L_POINTS = lStrokePoints();

// Paints a rotated rounded board on the canvas; clip=true keeps its children inside.
function board(c, { x, y, w, h, r, angle = 0, color, shadow = 0.3, paint, clip = true, content }) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const cos = Math.cos(-angle);
  const sin = Math.sin(-angle);
  const box = Math.ceil(Math.max(w, h) / 2 + (shadow ? 60 : 2));
  const x0 = Math.max(0, Math.floor(cx - box));
  const x1 = Math.min(c.w - 1, Math.ceil(cx + box));
  const y0 = Math.max(0, Math.floor(cy - box));
  const y1 = Math.min(c.h - 1, Math.ceil(cy + box));
  for (let py = y0; py <= y1; py++) {
    for (let px = x0; px <= x1; px++) {
      const dx = px + 0.5 - cx;
      const dy = py + 0.5 - cy;
      const lx = dx * cos - dy * sin + w / 2;
      const ly = dx * sin + dy * cos + h / 2;
      // Soft drop shadow: a larger, lower rounded box.
      if (shadow > 0) {
        const sd = sdRoundBox(px + 0.5, py + 0.5 - 16, cx, cy, w / 2, h / 2, r);
        const a = 1 - clamp((sd + 18) / 44);
        if (a > 0) put(c, px, py, [4, 6, 22], a * a * shadow * 0.85);
      }
      const sd = sdRoundBox(lx, ly, w / 2, h / 2, w / 2, h / 2, r);
      const cov = clamp(0.5 - sd);
      if (cov <= 0) continue;
      let rgb = typeof color === 'function' ? color(lx / w, ly / h) : color;
      if (content && (!clip || sd < 0.5)) rgb = content(lx, ly, rgb, sd) || rgb;
      put(c, px, py, rgb, cov);
    }
  }
  if (paint) paint(c, { x, y, w, h, r, angle, cx, cy });
}

// Paints the L + spark in the local 512-coordinate mark frame scaled/positioned.
function drawMark(c, { ox = 0, oy = 0, scale = 1 } = {}) {
  const X = (v) => ox + v * scale;
  const Y = (v) => oy + v * scale;
  const r = 30 * scale;
  const tealA = HEX('#2dd4bf');
  const tealB = HEX('#5eead4');
  const coral = HEX('#fb7185');
  const violet = HEX('#818cf8');
  const minX = Math.floor(X(110));
  const maxX = Math.min(c.w - 1, Math.ceil(X(410)));
  const minY = Math.floor(Y(96));
  const maxY = Math.min(c.h - 1, Math.ceil(Y(420)));
  const pts = L_POINTS.map(([x, y]) => [X(x), Y(y)]);
  for (let py = minY; py <= maxY; py++) {
    for (let px = minX; px <= maxX; px++) {
      const sx = px + 0.5;
      const sy = py + 0.5;
      // Soft shadow under the stroke and dots.
      const sL = sdPolyline(sx, sy - 7 * scale, pts) - r * 1.05;
      const sC = sdCircle(sx, sy - 7 * scale, X(342), Y(154), 42 * scale);
      const sV = sdCircle(sx, sy - 7 * scale, X(342), Y(272), 21 * scale);
      const sh = Math.min(sL, sC, sV);
      if (sh < 10 * scale) {
        const a = 1 - clamp(sh / (10 * scale));
        put(c, px, py, [4, 6, 22], a * a * 0.28);
      }
      // L stroke, teal gradient from top to bottom.
      const dL = sdPolyline(sx, sy, pts) - r;
      if (dL < 0.5) {
        const cov = clamp(0.5 - dL);
        const t = clamp(((sy - Y(126)) / (Y(398) - Y(126))) * 0.9 + (sx - X(126)) / (X(384) - X(126)) * 0.1);
        put(c, px, py, mix(tealA, tealB, t), cov);
      }
      // Coral spark.
      const dC = sdCircle(sx, sy, X(342), Y(154), 42 * scale);
      if (dC < 0.5) {
        const cov = clamp(0.5 - dC);
        const hi = clamp(1 - Math.hypot(sx - X(328), sy - Y(140)) / (46 * scale));
        put(c, px, py, mix(coral, HEX('#ffc2cc'), hi * 0.35), cov);
      }
      // Violet dot.
      const dV = sdCircle(sx, sy, X(342), Y(272), 21 * scale);
      if (dV < 0.5) put(c, px, py, mix(violet, HEX('#c7d2fe'), 0.25), clamp(0.5 - dV));
    }
  }
}

// ---------- icons ----------

function icon(size) {
  const c = canvas(size, size);
  c.a = new Float32Array(size * size);
  const s = size / 512;
  const tileA = HEX('#1b1a4b');
  const tileB = HEX('#2f2a7a');
  const indigo = HEX('#818cf8');
  const teal = HEX('#14b8a6');
  const white = [255, 255, 255];
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = (px + 0.5) / size;
      const v = (py + 0.5) / size;
      // Rounded tile with transparent corners.
      const sd = sdRoundBox(px + 0.5, py + 0.5, size / 2, size / 2, size / 2, size / 2, 112 * s);
      const cov = clamp(0.5 - sd);
      if (cov <= 0) continue;
      let rgb = mix(tileA, tileB, clamp(u * 0.45 + v * 0.55));
      // Indigo glow top-right, teal glow bottom-left.
      const gi = clamp(1 - Math.hypot(u - 0.82, v - 0.12) / 0.62);
      rgb = mix(rgb, indigo, gi * gi * 0.32);
      const gt = clamp(1 - Math.hypot(u - 0.12, v - 0.9) / 0.55);
      rgb = mix(rgb, teal, gt * gt * 0.16);
      // Faint inner outline.
      const line = Math.abs(sdRoundBox(px + 0.5, py + 0.5, size / 2, size / 2, 218 * s, 218 * s, 92 * s)) - 2 * s;
      if (line < 0.5) rgb = mix(rgb, white, clamp(0.5 - line) * 0.1);
      const i = (py * size + px) * 3;
      c.px[i] = rgb[0];
      c.px[i + 1] = rgb[1];
      c.px[i + 2] = rgb[2];
      c.a[py * size + px] = cov * 255;
    }
  }
  drawMark(c, { ox: 0, oy: 0, scale: s });
  return c;
}

function ogCard() {
  const W = 1200;
  const H = 630;
  const c = canvas(W, H);
  const bgA = HEX('#0a0e22');
  const bgB = HEX('#1b1a4b');
  const indigo = HEX('#818cf8');
  const teal = HEX('#2dd4bf');
  const coral = HEX('#fb7185');
  const amber = HEX('#fbbf24');
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const u = px / W;
      const v = py / H;
      let rgb = mix(bgA, bgB, clamp(u * 0.35 + v * 0.65));
      const g1 = clamp(1 - Math.hypot(px - 1030, py - 60) / 620);
      rgb = mix(rgb, coral, g1 * g1 * 0.16);
      const g2 = clamp(1 - Math.hypot(px - 90, py - 600) / 680);
      rgb = mix(rgb, teal, g2 * g2 * 0.2);
      // Dot grid.
      const gx = ((px % 36) + 36) % 36;
      const gy = ((py % 36) + 36) % 36;
      if (gx < 2 && gy < 2) rgb = mix(rgb, [255, 255, 255], 0.07);
      put(c, px, py, rgb, 1);
    }
  }
  // Left: the Lienzo mark on its tile.
  const tileSize = 320;
  const tileX = 108;
  const tileY = 155;
  const tileS = tileSize / 512;
  const tileA = HEX('#1b1a4b');
  const tileB = HEX('#312c86');
  board(c, {
    x: tileX, y: tileY, w: tileSize, h: tileSize, r: 74, color: (u, v) => mix(tileA, tileB, clamp(u * 0.4 + v * 0.6)),
    shadow: 0.42,
  });
  drawMark(c, { ox: tileX, oy: tileY, scale: tileS });

  // Right: three little design boards, the studio's work in progress.
  // Poster.
  board(c, {
    x: 588, y: 132, w: 236, h: 332, r: 20, angle: -0.07, shadow: 0.42,
    color: (u, v) => mix(HEX('#312e81'), HEX('#0f766e'), clamp(v * 0.85 + u * 0.15)),
    content: (lx, ly, rgb) => {
      if (sdCircle(lx, ly, 168, 92, 48) < 0.5) return mix(HEX('#fbbf24'), HEX('#fb7185'), clamp((ly - 44) / 96));
      if (sdRoundBox(lx, ly, 86, 180, 56, 78, 40) < 0.5 && ly > 110) return [255, 255, 255];
      if (sdRoundBox(lx, ly, 118, 262, 68, 7, 7) < 0.5) return HEX('#f4f6fc');
      if (sdRoundBox(lx, ly, 98, 287, 48, 6, 6) < 0.5) return HEX('#cbd5e1');
      return rgb;
    },
  });
  // Square social post.
  board(c, {
    x: 790, y: 118, w: 220, h: 220, r: 20, angle: 0.055, shadow: 0.42,
    color: HEX('#f4f6fc'),
    content: (lx, ly, rgb) => {
      if (sdRoundBox(lx, ly, 110, 70, 78, 44, 14) < 0.5) return HEX('#4f46e5');
      if (sdCircle(lx, ly, 168, 70, 20) < 0.5) return HEX('#fb7185');
      if (sdRoundBox(lx, ly, 62, 146, 36, 8, 8) < 0.5) return HEX('#0f172a');
      if (sdRoundBox(lx, ly, 52, 170, 26, 6, 6) < 0.5) return HEX('#566077');
      if (sdRoundBox(lx, ly, 170, 174, 26, 15, 9) < 0.5) return HEX('#14b8a6');
      return rgb;
    },
  });
  // Story.
  board(c, {
    x: 948, y: 196, w: 152, h: 276, r: 20, angle: 0.085, shadow: 0.4,
    color: (u, v) => mix(HEX('#be123c'), HEX('#7c3aed'), clamp(v)),
    content: (lx, ly, rgb) => {
      if (sdRoundBox(lx, ly, 76, 92, 44, 44, 12) < 0.5) return HEX('#fde8ee');
      if (sdCircle(lx, ly, 76, 92, 24) < 0.5) return HEX('#fb7185');
      if (sdRoundBox(lx, ly, 76, 190, 48, 8, 8) < 0.5) return [255, 255, 255];
      if (sdRoundBox(lx, ly, 58, 214, 30, 6, 6) < 0.5) return HEX('#fbcfe8');
      return rgb;
    },
  });
  // Palette pill under the boards.
  board(c, {
    x: 764, y: 512, w: 196, h: 48, r: 24, shadow: 0.35,
    color: HEX('#121a2c'),
    content: (lx, ly) => {
      const dots = ['#4f46e5', '#14b8a6', '#fb7185', '#f59e0b', '#f4f6fc'];
      for (let i = 0; i < dots.length; i++) if (sdCircle(lx, ly, 34 + i * 32, 24, 10) < 0.5) return HEX(dots[i]);
      return null;
    },
  });
  return c;
}

// ---------- PNG encoder (RGB, 8-bit, no interlace) ----------

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([len, name, data, crc]);
}

function encodePng(c, { alpha = true } = {}) {
  const bpp = alpha ? 4 : 3;
  const stride = c.w * bpp + 1;
  const raw = Buffer.alloc(stride * c.h);
  for (let y = 0; y < c.h; y++) {
    raw[y * stride] = 0; // filter: none
    for (let x = 0; x < c.w; x++) {
      const i = (y * c.w + x) * 3;
      const o = y * stride + 1 + x * bpp;
      raw[o] = Math.round(clamp(c.px[i], 0, 255));
      raw[o + 1] = Math.round(clamp(c.px[i + 1], 0, 255));
      raw[o + 2] = Math.round(clamp(c.px[i + 2], 0, 255));
      if (alpha) raw[o + 3] = Math.round(clamp(c.a ? c.a[y * c.w + x] : 255, 0, 255));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(c.w, 0);
  ihdr.writeUInt32BE(c.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = alpha ? 6 : 2; // RGBA or RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- outputs ----------

const p192 = encodePng(icon(192), { alpha: true });
const p512 = encodePng(icon(512), { alpha: true });
const pOg = encodePng(ogCard(), { alpha: false });
writeFileSync(join(outDir, 'icon-192.png'), p192);
writeFileSync(join(outDir, 'icon-512.png'), p512);
writeFileSync(join(outDir, 'og.png'), pOg);
console.log(`wrote assets/icons/icon-192.png (${p192.length} B), icon-512.png (${p512.length} B), og.png (${pOg.length} B)`);
