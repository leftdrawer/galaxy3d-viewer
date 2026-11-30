// 감상 화면용 좌우 나란한(SBS) 그림과, 평면이라 거절되어야 하는 그림.
// 외부 도구 없이 PNG로 만든다. 다시 만들려면 `npm run fixtures`.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const outDir = dirname(fileURLToPath(import.meta.url));

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([t, data]);
  const sum = Buffer.alloc(4);
  sum.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, sum]);
}

function png(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    rgba.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

function canvas(w, h) {
  const buf = Buffer.alloc(w * h * 4, 255);
  const set = (x, y, r, g, b) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return;
    const i = (y * w + x) * 4;
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = 255;
  };
  const fill = (x0, y0, x1, y1, c) => {
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) set(x, y, c[0], c[1], c[2]);
  };
  const circle = (cx, cy, rad, c) => {
    const r2 = rad * rad;
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++) {
      for (let x = Math.floor(cx - rad); x <= cx + rad; x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r2) set(x, y, c[0], c[1], c[2]);
      }
    }
  };
  return { buf, fill, circle };
}

function write(name, image) {
  const file = join(outDir, 'fixtures', name);
  writeFileSync(file, image);
  console.log(file);
}

// 가로:세로가 2:1보다 넓어야 앱이 SBS로 인정한다 (app.js showSbsImage).
const sbs = canvas(640, 240);
const navy = [14, 42, 74];
const gold = [242, 193, 78];
const cyan = [64, 210, 200];
sbs.fill(0, 0, 640, 240, navy);
sbs.fill(24, 36, 56, 204, [232, 236, 244]);
sbs.circle(150, 120, 48, gold);
sbs.fill(344, 36, 376, 204, cyan);
sbs.circle(500, 120, 48, gold);
write('sbs.png', png(640, 240, sbs.buf));

// 정사각은 평면 사진으로 거절된다.
const flat = canvas(200, 200);
flat.fill(0, 0, 200, 200, [136, 68, 68]);
write('flat.png', png(200, 200, flat.buf));
