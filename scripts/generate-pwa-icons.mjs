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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4 + 1;
  const raw = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter None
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
  const cx = ax + t * abx;
  const cy = ay + t * aby;
  return Math.hypot(px - cx, py - cy);
}

function inRoundedRect(x, y, left, top, right, bottom, radius) {
  const clampedX = Math.max(left + radius, Math.min(right - radius, x));
  const clampedY = Math.max(top + radius, Math.min(bottom - radius, y));
  return Math.hypot(x - clampedX, y - clampedY) <= radius;
}

function renderIcon(size, maskable) {
  const rgba = Buffer.alloc(size * size * 4);
  const bg = [29, 78, 216]; // #1d4ed8
  const fg = [255, 255, 255];

  const pad = maskable ? 0.18 : 0.08;
  const borderLeft = size * (pad + 0.14);
  const borderRight = size * (1 - pad - 0.14);
  const borderTop = size * (pad + 0.14);
  const borderBottom = size * (1 - pad - 0.14);
  const stroke = Math.max(2, size * 0.065);

  // Checkmark segments inside the card
  const p1 = [size * 0.36, size * 0.52];
  const p2 = [size * 0.46, size * 0.62];
  const p3 = [size * 0.65, size * 0.4];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const inBadge = maskable || inRoundedRect(x, y, 0, 0, size - 1, size - 1, size * 0.22);

      if (!inBadge) {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
        continue;
      }

      const outerCard = inRoundedRect(
        x,
        y,
        borderLeft,
        borderTop,
        borderRight,
        borderBottom,
        size * 0.08,
      );
      const innerCard = inRoundedRect(
        x,
        y,
        borderLeft + stroke,
        borderTop + stroke,
        borderRight - stroke,
        borderBottom - stroke,
        size * 0.04,
      );
      const onBorder = outerCard && !innerCard;

      const dCheck = Math.min(
        distToSegment(x, y, p1[0], p1[1], p2[0], p2[1]),
        distToSegment(x, y, p2[0], p2[1], p3[0], p3[1]),
      );
      const onCheck = dCheck <= stroke * 0.65;

      const color = onBorder || onCheck ? fg : bg;
      rgba[idx] = color[0];
      rgba[idx + 1] = color[1];
      rgba[idx + 2] = color[2];
      rgba[idx + 3] = 255;
    }
  }

  return encodePng(size, size, rgba);
}

const targets = [
  { file: 'public/icons/pwa-192x192.png', size: 192, maskable: false },
  { file: 'public/icons/pwa-512x512.png', size: 512, maskable: false },
  { file: 'public/icons/maskable-512x512.png', size: 512, maskable: true },
  { file: 'public/icons/apple-touch-icon.png', size: 180, maskable: false },
];

for (const target of targets) {
  const fullPath = resolve(process.cwd(), target.file);
  mkdirSync(dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, renderIcon(target.size, target.maskable));
}
