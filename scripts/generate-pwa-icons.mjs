import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  const compressed = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', compressed),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
  ];
}

function sampleCurve(p0, p1, p2, p3, steps = 20) {
  const pts = [];
  for (let i = 1; i <= steps; i += 1) {
    pts.push(cubicPoint(p0, p1, p2, p3, i / steps));
  }
  return pts;
}

const LEFT_PAGE_POLY = [
  [14, 35.5],
  ...sampleCurve([14, 35.5], [14, 34.12], [15.12, 33.1], [16.48, 33.34], 12),
  ...sampleCurve([16.48, 33.34], [21.2, 34.16], [26.2, 35.58], [30.4, 37.5], 20),
  [30.4, 51],
  ...sampleCurve([30.4, 51], [26.1, 49.05], [21.1, 47.72], [16.12, 46.96], 20),
  ...sampleCurve([16.12, 46.96], [14.9, 46.77], [14, 45.72], [14, 44.48], 12),
];

const RIGHT_PAGE_POLY = [
  [50, 35.5],
  ...sampleCurve([50, 35.5], [50, 34.12], [48.88, 33.1], [47.52, 33.34], 12),
  ...sampleCurve([47.52, 33.34], [42.8, 34.16], [37.8, 35.58], [33.6, 37.5], 20),
  [33.6, 51],
  ...sampleCurve([33.6, 51], [37.9, 49.05], [42.9, 47.72], [47.88, 46.96], 20),
  ...sampleCurve([47.88, 46.96], [49.1, 46.77], [50, 45.72], [50, 44.48], 12),
];

function pointInPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) {
      inside = !inside;
    }
  }
  return inside;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const abLenSq = abx * abx + aby * aby;
  const t = abLenSq === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
  return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

function inRoundedRect(x, y, left, top, right, bottom, radius) {
  const clampedX = Math.max(left + radius, Math.min(right - radius, x));
  const clampedY = Math.max(top + radius, Math.min(bottom - radius, y));
  return Math.hypot(x - clampedX, y - clampedY) <= radius;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function sampleBackground(x64, y64) {
  // Diagonal gradient matching favicon.svg: 0% #3b82f6 -> 52% #1d4ed8 -> 100% #172554
  const proj = Math.max(0, Math.min(1, (x64 + y64) / 128));
  let r;
  let g;
  let b;
  if (proj <= 0.52) {
    const t = proj / 0.52;
    r = lerp(59, 29, t);
    g = lerp(130, 78, t);
    b = lerp(246, 216, t);
  } else {
    const t = (proj - 0.52) / 0.48;
    r = lerp(29, 23, t);
    g = lerp(78, 37, t);
    b = lerp(216, 84, t);
  }

  // Soft top-left radial glow (#93c5fd at 0.22 opacity)
  const distGlow = Math.hypot(x64 - 18, y64 - 14);
  if (distGlow < 28) {
    const glowAlpha = (1 - distGlow / 28) * 0.22;
    r = lerp(r, 147, glowAlpha);
    g = lerp(g, 197, glowAlpha);
    b = lerp(b, 253, glowAlpha);
  }

  return [r, g, b];
}

function onCheckmark(gx, gy) {
  const d1 = distToSegment(gx, gy, 21.5, 24.5, 29, 32);
  const d2 = distToSegment(gx, gy, 29, 32, 45, 16);
  return Math.min(d1, d2) <= 3.0;
}

function samplePixel(px, py, size, mode) {
  const x64 = (px / size) * 64;
  const y64 = (py / size) * 64;

  if (mode === 'any' && !inRoundedRect(x64, y64, 0, 0, 64, 64, 15)) {
    return null;
  }

  let [r, g, b] = sampleBackground(x64, y64);

  const scale = mode === 'maskable' ? 0.76 : mode === 'apple' ? 0.9 : 1.0;
  const gx = (x64 - 32) / scale + 32;
  const gy = (y64 - 32) / scale + 32;

  // Subtle drop shadow beneath emblem for depth
  const sx = gx;
  const sy = gy - 1.2;
  const inShadow =
    onCheckmark(sx, sy) ||
    pointInPolygon(sx, sy, LEFT_PAGE_POLY) ||
    pointInPolygon(sx, sy, RIGHT_PAGE_POLY);
  if (inShadow) {
    r = lerp(r, 15, 0.18);
    g = lerp(g, 23, 0.18);
    b = lerp(b, 42, 0.18);
  }

  if (onCheckmark(gx, gy) || pointInPolygon(gx, gy, RIGHT_PAGE_POLY)) {
    return [255, 255, 255, 255];
  }

  if (pointInPolygon(gx, gy, LEFT_PAGE_POLY)) {
    return [191, 219, 254, 255]; // #bfdbfe
  }

  return [r, g, b, 255];
}

function renderIcon(size, mode) {
  const rgba = Buffer.alloc(size * size * 4);
  const sub = 4;
  const totalSamples = sub * sub;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < sub; sy += 1) {
        const py = y + (sy + 0.5) / sub;
        for (let sx = 0; sx < sub; sx += 1) {
          const px = x + (sx + 0.5) / sub;
          const sample = samplePixel(px, py, size, mode);
          if (sample) {
            rAcc += sample[0] * (sample[3] / 255);
            gAcc += sample[1] * (sample[3] / 255);
            bAcc += sample[2] * (sample[3] / 255);
            aAcc += sample[3];
          }
        }
      }

      const idx = (y * size + x) * 4;
      if (aAcc === 0) {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
      } else {
        const norm = aAcc / 255;
        rgba[idx] = Math.round(rAcc / norm);
        rgba[idx + 1] = Math.round(gAcc / norm);
        rgba[idx + 2] = Math.round(bAcc / norm);
        rgba[idx + 3] = Math.round(aAcc / totalSamples);
      }
    }
  }

  return encodePng(size, size, rgba);
}

const targets = [
  { file: 'public/icons/favicon-32x32.png', size: 32, mode: 'any' },
  { file: 'public/icons/apple-touch-icon.png', size: 180, mode: 'apple' },
  { file: 'public/icons/pwa-192x192.png', size: 192, mode: 'any' },
  { file: 'public/icons/pwa-512x512.png', size: 512, mode: 'any' },
  { file: 'public/icons/maskable-512x512.png', size: 512, mode: 'maskable' },
];

for (const target of targets) {
  const fullPath = resolve(process.cwd(), target.file);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, renderIcon(target.size, target.mode));
}
