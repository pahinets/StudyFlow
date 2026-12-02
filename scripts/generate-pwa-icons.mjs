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

function distToSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const abLenSq = abx * abx + aby * aby;
  const t = abLenSq === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / abLenSq));
  return Math.hypot(px - (ax + t * abx), py - (ay + t * aby));
}

function signedDistRoundedRect(x, y, cx, cy, halfW, halfH, radius) {
  const qx = Math.abs(x - cx) - (halfW - radius);
  const qy = Math.abs(y - cy) - (halfH - radius);
  const outDist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inDist = Math.min(Math.max(qx, qy), 0);
  return outDist + inDist - radius;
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

const BRAND_BLUE = [29, 78, 216];
const HALF_STROKE = 2.25;

function signedDistEmblem(gx, gy) {
  const frameSdf = Math.abs(signedDistRoundedRect(gx, gy, 32, 34, 18, 18, 8)) - HALF_STROKE;
  const ringLeftSdf = distToSegment(gx, gy, 24, 12, 24, 20) - HALF_STROKE;
  const ringRightSdf = distToSegment(gx, gy, 40, 12, 40, 20) - HALF_STROKE;
  const checkSdf =
    Math.min(
      distToSegment(gx, gy, 23.5, 35.5, 29.5, 41.5),
      distToSegment(gx, gy, 29.5, 41.5, 40.5, 30.5),
    ) - HALF_STROKE;

  return Math.min(frameSdf, ringLeftSdf, ringRightSdf, checkSdf);
}

function renderIcon(size, mode) {
  const rgba = Buffer.alloc(size * size * 4);
  const scale = mode === 'maskable' ? 0.76 : mode === 'apple' ? 0.88 : 1.0;
  const pxPerUnit64 = size / 64;
  const pxPerUnitEmblem = (size / 64) * scale;

  for (let y = 0; y < size; y += 1) {
    const y64 = ((y + 0.5) / size) * 64;
    const gy = (y64 - 32) / scale + 32;

    for (let x = 0; x < size; x += 1) {
      const x64 = ((x + 0.5) / size) * 64;
      const gx = (x64 - 32) / scale + 32;

      let outerAlpha = 1;
      if (mode === 'any') {
        const badgeSdf = signedDistRoundedRect(x64, y64, 32, 32, 32, 32, 14);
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

      const fgCov = coverageFromSdf(signedDistEmblem(gx, gy), pxPerUnitEmblem);
      const r = lerp(BRAND_BLUE[0], 255, fgCov);
      const g = lerp(BRAND_BLUE[1], 255, fgCov);
      const b = lerp(BRAND_BLUE[2], 255, fgCov);

      rgba[idx] = Math.round(clamp(r, 0, 255));
      rgba[idx + 1] = Math.round(clamp(g, 0, 255));
      rgba[idx + 2] = Math.round(clamp(b, 0, 255));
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
