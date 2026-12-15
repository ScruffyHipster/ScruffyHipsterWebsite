// Builds public/assets/mascot/mascot-reel.png, the six-frame flipbook the Mascot component plays.
// Source drawings live in scripts/mascot-frames (a = phone tap, b = idea, c = laptop; two frames each).
// Usage: node scripts/build-mascot-reel.mjs scripts/mascot-frames public/assets/mascot/mascot-reel.png
// Each frame becomes ink on a transparent background, and each scene is registered on a shared baseline.
// Pure Node, no image libraries: PNG decode, box downscale, PNG encode.
import fs from "node:fs";
import zlib from "node:zlib";

const [, , framesDir, outPng] = process.argv;
const NAMES = ["a1", "a2", "b1", "b2", "c1", "c2"];
const SIZE = 560; // output frame edge, px
const INK = 0x10; // #101010, the site's text colour
const BASELINE = 0.93;
const ARM = 640; // laptop scene: the curve right of here outlines the typing hand, so it stays
const CUT = 685; // x where the phone-scene smile leaves the phone edge // feet sit here, as a share of frame height

function decodePng(file) {
  const buf = fs.readFileSync(file);
  let pos = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      colorType = data[9];
      if (data[8] !== 8 || data[12] !== 0) throw new Error("unsupported png " + file);
    } else if (type === "IDAT") idat.push(data);
    pos += 12 + len;
  }
  const bpp = { 0: 1, 2: 3, 4: 2, 6: 4 }[colorType];
  if (!bpp) throw new Error("unsupported colour type " + colorType);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * bpp;
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? out[y * stride + i - bpp] : 0;
      const b = y > 0 ? out[(y - 1) * stride + i] : 0;
      const c = i >= bpp && y > 0 ? out[(y - 1) * stride + i - bpp] : 0;
      let v = line[i];
      if (filter === 1) v += a;
      else if (filter === 2) v += b;
      else if (filter === 3) v += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[y * stride + i] = v & 255;
    }
  }
  return { width, height, bpp, data: out };
}

// Ink coverage 0..1 per source pixel. Paper (and white details) become transparent.
function inkMap(png) {
  const { width, height, bpp, data } = png;
  const lumAt = (i) => (bpp < 3 ? data[i] : 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
  let paper = 0;
  for (let k = 0; k < 400; k++) paper += lumAt((Math.floor(k / 20) * width + (k % 20)) * bpp);
  paper /= 400;
  const hi = paper - 22;
  const lo = 48;
  const ink = new Float32Array(width * height);
  for (let p = 0; p < width * height; p++) {
    ink[p] = Math.max(0, Math.min(1, (hi - lumAt(p * bpp)) / (hi - lo)));
  }
  return { width, height, ink };
}

function bounds(map, rowFrom = 0, rowTo = map.height) {
  let x0 = map.width;
  let x1 = 0;
  let y0 = map.height;
  let y1 = 0;
  for (let y = rowFrom; y < rowTo; y++) {
    for (let x = 0; x < map.width; x++) {
      if (map.ink[y * map.width + x] > 0.5) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  return { x0, x1, y0, y1 };
}

// Box-filter resample of a shifted source into a SIZE x SIZE frame.
function resample(map, dx, dy) {
  const scale = map.width / SIZE;
  const out = new Float32Array(SIZE * SIZE);
  const tmp = new Float32Array(SIZE * map.height);
  for (let y = 0; y < map.height; y++) {
    for (let x = 0; x < SIZE; x++) {
      const from = x * scale - dx;
      const to = from + scale;
      let sum = 0;
      for (let sx = Math.floor(from); sx < Math.ceil(to); sx++) {
        const w = Math.min(to, sx + 1) - Math.max(from, sx);
        if (sx >= 0 && sx < map.width) sum += map.ink[y * map.width + sx] * w;
      }
      tmp[y * SIZE + x] = sum / scale;
    }
  }
  for (let y = 0; y < SIZE; y++) {
    const from = y * scale - dy;
    const to = from + scale;
    for (let x = 0; x < SIZE; x++) {
      let sum = 0;
      for (let sy = Math.floor(from); sy < Math.ceil(to); sy++) {
        const w = Math.min(to, sy + 1) - Math.max(from, sy);
        if (sy >= 0 && sy < map.height) sum += tmp[sy * SIZE + x] * w;
      }
      out[y * SIZE + x] = sum / scale;
    }
  }
  return out;
}

function encodeGrayAlpha(width, height, alpha) {
  const stride = width * 2;
  const raw = Buffer.alloc(height * (stride + 1));
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(stride);
    for (let x = 0; x < width; x++) {
      // 32 alpha levels: plenty for an ink edge, and it compresses much better.
      const a = Math.round(alpha[y * width + x] * 31) * (255 / 31);
      row[x * 2] = INK;
      row[x * 2 + 1] = Math.round(a);
    }
    const candidates = [0, 1, 2].map((filter) => {
      const line = Buffer.alloc(stride);
      let cost = 0;
      for (let i = 0; i < stride; i++) {
        const left = i >= 2 ? row[i - 2] : 0;
        const v = filter === 0 ? row[i] : filter === 1 ? row[i] - left : row[i] - prev[i];
        line[i] = v & 255;
        cost += line[i] < 128 ? line[i] : 256 - line[i];
      }
      return { filter, line, cost };
    });
    const best = candidates.sort((a, b) => a.cost - b.cost)[0];
    raw[y * (stride + 1)] = best.filter;
    best.line.copy(raw, y * (stride + 1) + 1);
    prev = row;
  }
  const chunk = (type, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(type, 4, "ascii");
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(zlib.crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 4;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

const maps = NAMES.map((name) => inkMap(decodePng(`${framesDir}/${name}.png`)));
// Retouch: paint out the pupils and the smile. Each entry is a box [x0, y0, x1, y1] holding part of the
// white shape to remove; minX keeps the fill to the right of a line (the phone-scene smile touches the phone).
const RETOUCH = {
  // a1 and a2 were redrawn without pupils or a mouth, so they need no retouch.
  a1: [],
  a2: [],
  b1: [{ box: [672, 579, 723, 629] , core: true}, { box: [487, 583, 537, 633] , core: true}, { box: [510, 729, 767, 834] }],
  b2: [{ box: [672, 579, 722, 629] , core: true}, { box: [487, 584, 537, 633] , core: true}, { box: [510, 729, 767, 833] }],
  c1: [{ box: [506, 638, 540, 676] , core: true}, { box: [665, 641, 695, 679] , core: true}, { box: [540, 761, 658, 800] }, { box: [439, 804, 600, 904], maxX: ARM }],
  c2: [{ box: [507, 638, 540, 676] , core: true}, { box: [666, 641, 695, 679] , core: true}, { box: [540, 761, 658, 800] }, { box: [439, 804, 600, 904], maxX: ARM }]
};
function paintOut(map, { box, minX = 0, maxX = Infinity, core = false }) {
  const { width: W, height: H, ink } = map;
  const [x0, y0, x1, y1] = box;
  const seen = new Uint8Array(W * H);
  const stack = [];
  // Pupils sit close to the glasses rim, so seed them from the middle of their box only.
  const inset = core ? 0.3 : 0;
  const sx0 = Math.round(x0 + (x1 - x0) * inset);
  const sx1 = Math.round(x1 - (x1 - x0) * inset);
  const sy0 = Math.round(y0 + (y1 - y0) * inset);
  const sy1 = Math.round(y1 - (y1 - y0) * inset);
  for (let y = sy0; y <= sy1; y++) {
    for (let x = Math.max(sx0, minX); x <= Math.min(sx1, maxX); x++) {
      const p = y * W + x;
      if (ink[p] < 0.5 && !seen[p]) {
        seen[p] = 1;
        stack.push(p);
      }
    }
  }
  const found = [];
  while (stack.length) {
    const p = stack.pop();
    found.push(p);
    const x = p % W;
    for (const q of [p - 1, p + 1, p - W, p + W]) {
      if (q < 0 || q >= W * H || seen[q] || ink[q] >= 0.5) continue;
      if (q % W < minX || q % W > maxX || Math.abs((q % W) - x) > 1) continue;
      seen[q] = 1;
      stack.push(q);
    }
  }
  // Cover the soft edge around the shape too.
  const R = 4;
  for (const p of found) {
    const x = p % W;
    const y = (p - x) / W;
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < minX || nx > maxX || nx >= W || ny < 0 || ny >= H) continue;
        ink[ny * W + nx] = 1;
      }
    }
  }
  return found.length;
}
NAMES.forEach((name, index) => {
  const counts = (RETOUCH[name] ?? []).map((spot) => paintOut(maps[index], spot));
  console.log("retouch", name, counts.join(" "));
});

// EXPORT=<prefix> writes each retouched frame at source size, flattened on paper, for use as a drawing reference.
if (process.env.EXPORT) {
  NAMES.forEach((name, index) => {
    const { width, height, ink } = maps[index];
    const raw = Buffer.alloc(height * (width + 1));
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) raw[y * (width + 1) + 1 + x] = Math.round(247 - ink[y * width + x] * 231);
    }
    const chunk = (type, data) => {
      const head = Buffer.alloc(8);
      head.writeUInt32BE(data.length, 0);
      head.write(type, 4, "ascii");
      const crc = Buffer.alloc(4);
      crc.writeUInt32BE(zlib.crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
      return Buffer.concat([head, data, crc]);
    };
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    fs.writeFileSync(
      `${process.env.EXPORT}-${name}.png`,
      Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))])
    );
  });
}

const strip = new Float32Array(SIZE * NAMES.length * SIZE);
// Each scene's two frames share one offset, so they stay registered against each other.
for (let scene = 0; scene < NAMES.length / 2; scene++) {
  const key = maps[scene * 2];
  const all = bounds(key);
  // Centre on the body, not on a raised arm or a lightbulb: measure the band above the feet.
  const band = bounds(key, Math.max(0, all.y1 - Math.round(key.height * 0.4)), all.y1 - Math.round(key.height * 0.1));
  const centreX = scene === 2 ? (all.x0 + all.x1) / 2 : (band.x0 + band.x1) / 2;
  const scale = key.width / SIZE;
  const dx = key.width / 2 - centreX;
  const dy = key.height * BASELINE - all.y1;
  console.log(NAMES[scene * 2], "bbox", all, "shift", dx.toFixed(1), dy.toFixed(1));
  for (let k = 0; k < 2; k++) {
    const index = scene * 2 + k;
    const other = bounds(maps[index]);
    console.log("  ", NAMES[index], "feet", other.y1, "left", other.x0, "right", other.x1);
    const frame = resample(maps[index], dx, dy);
    for (let y = 0; y < SIZE; y++) {
      strip.set(frame.subarray(y * SIZE, (y + 1) * SIZE), y * SIZE * NAMES.length + index * SIZE);
    }
  }
  void scale;
}
if (process.env.REVIEW) {
  for (let scene = 0; scene < 3; scene++) {
    const pair = new Float32Array(SIZE * 2 * SIZE);
    for (let y = 0; y < SIZE; y++) {
      pair.set(strip.subarray(y * SIZE * NAMES.length + scene * 2 * SIZE, y * SIZE * NAMES.length + (scene + 1) * 2 * SIZE), y * SIZE * 2);
    }
    fs.writeFileSync(`${process.env.REVIEW}-${scene}.png`, encodeGrayAlpha(SIZE * 2, SIZE, pair));
  }
}
const png = encodeGrayAlpha(SIZE * NAMES.length, SIZE, strip);
fs.writeFileSync(outPng, png);
console.log("wrote", outPng, png.length, "bytes");
