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

function sampleCurve(p0, p1, p2, p3, steps = 28) {
  const pts = [];
  for (let i = 1; i <= steps; i += 1) {
    pts.push(cubicPoint(p0, p1, p2, p3, i / steps));
  }
  return pts;
}

// Inset core polygons matching favicon.svg & BrandLogo.tsx (stroked/dilated by 1.5 units for smooth corners)
const LEFT_CORE_POLY = [
  [15.5, 35.2],
  ...sampleCurve([15.5, 35.2], [20.5, 36.0], [25.1, 37.3], [28.9, 38.9]),
  [28.9, 49.2],
  ...sampleCurve([28.9, 49.2], [25.1, 47.6], [20.5, 46.3], [15.5, 45.5]),
];

const RIGHT_CORE_POLY = [
  [48.5, 35.2],
  ...sampleCurve([48.5, 35.2], [43.5, 36.0], [38.9, 37.3], [35.1, 38.9]),
  [35.1, 49.2],
  ...sampleCurve([35.1, 49.2], [38.9, 47.6], [43.5, 46.3], [48.5, 45.5]),
];

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const abLenSq = abx * abx + aby * aby;
  const t = abLenSq === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
  return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

function signedDistPolygon(x, y, poly) {
  let inside = false;
  let minDist = Infinity;

  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];

    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) {
      inside = !inside;
    }

    const d = distToSegment(x, y, xj, yj, xi, yi);
    if (d < minDist) {
      minDist = d;
    }
  }

  return inside ? -minDist : minDist;
}

function signedDistRoundedRect(x, y, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(x - cx) - (halfW - radius);
  const qy = Math.abs(y - cy) - (halfH - radius);
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - radius;
}

function signedDistCheckmark(gx, gy) {
  const d1 = distToSegment(gx, gy, 21.5, 24, 29, 31.5);
  const d2 = distToSegment(gx, gy, 29, 31.5, 44.5, 16);
  return Math.min(d1, d2) - 3.0;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function coverageFromSdf(sdfUnits, pxPerUnit) {
  return clamp(0.5 - sdfUnits * pxPerUnit, 0, 1);
}

function sampleBackground(x64, y64) {
  const proj = clamp((x64 + y64) / 128, 0, 1);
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

  const distGlow = Math.hypot(x64 - 18, y64 - 14);
  if (distGlow < 28) {
    const glowAlpha = (1 - distGlow / 28) * 0.22;
    r = lerp(r, 147, glowAlpha);
    g = lerp(g, 197, glowAlpha);
    b = lerp(b, 253, glowAlpha);
  }

  return [r, g, b];
}

function composite(dst, srcR, srcG, srcB, alpha) {
  if (alpha <= 0) {
    return;
  }
  dst[0] = lerp(dst[0], srcR, alpha);
  dst[1] = lerp(dst[1], srcG, alpha);
  dst[2] = lerp(dst[2], srcB, alpha);
}

function renderIcon(size, mode) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = mode === 'maskable' ? 0.76 : mode === 'apple' ? 0.9 : 1.0;
  const pxPerUnit64 = size / 64;
  const pxPerUnitEmblem = (size / 64) * scale;

  for (let y = 0; y < size; y += 1) {
    const xCenterOffset = y + 0.5;
    const y64 = (xCenterOffset / size) * 64;
    const gy = (y64 - 32) / scale + 32;

    for (let x = 0; x < size; x += 1) {
      const x64 = ((x + 0.5) / size) * 64;
      const gx = (x64 - 32) / scale + 32;

      let outerAlpha = 1;
      if (mode === 'any') {
        const badgeSdf = signedDistRoundedRect(x64, y64, 32, 32, 32, 32, 15);
        outerAlpha = coverageFromSdf(badgeSdf, pxPerUnit64);
      }

      const idx = (y * size + x) * 4;
      if (outerAlpha <= 0) {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
        continue;
      }

      const color = sampleBackground(x64, y64);

      // Soft drop shadow beneath book + checkmark
      const sx = gx;
      const sy = gy - 1.1;
      const shadowSdf = Math.min(
        signedDistCheckmark(sx, sy),
        signedDistPolygon(sx, sy, LEFT_CORE_POLY) - 1.5,
        signedDistPolygon(sx, sy, RIGHT_CORE_POLY) - 1.5,
      );
      const shadowCov = coverageFromSdf(shadowSdf, pxPerUnitEmblem * 0.65) * 0.18;
      composite(color, 15, 23, 42, shadowCov);

      // Left open book page (#bfdbfe)
      const leftSdf = signedDistPolygon(gx, gy, LEFT_CORE_POLY) - 1.5;
      const leftCov = coverageFromSdf(leftSdf, pxPerUnitEmblem);
      composite(color, 191, 219, 254, leftCov);

      // Right open book page + rising checkmark (#ffffff)
      const rightSdf = signedDistPolygon(gx, gy, RIGHT_CORE_POLY) - 1.5;
      const checkSdf = signedDistCheckmark(gx, gy);
      const fgCov = coverageFromSdf(Math.min(rightSdf, checkSdf), pxPerUnitEmblem);
      composite(color, 255, 255, 255, fgCov);

      rgba[idx] = Math.round(clamp(color[0], 0, 255));
      rgba[idx + 1] = Math.round(clamp(color[1], 0, 255));
      rgba[idx + 2] = Math.round(clamp(color[2], 0, 255));
      rgba[idx + 3] = Math.round(outerAlpha * 255);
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
