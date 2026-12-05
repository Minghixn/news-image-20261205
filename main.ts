// news-image-20261205 — "THE WORLD TODAY"
// A newspaper front page summing up Saturday 5 December 2026 in one image.
// Pure Node 22 standard library (node:fs, node:path, node:zlib): no
// dependencies, no network at runtime, fully deterministic — two runs
// write byte-identical PNGs. The image is drawn pixel by pixel with a
// hand-made 5x7 bitmap font and simple vector scenes (a falling Bitcoin
// chart, an explosion, a skyline, a courthouse, a bank, a train and a
// chessboard), one for each of the day's stories.
//
// Stories (all first reported on Saturday 5 December 2026):
//   1. Bitcoin crashes below $50,000 (WSJ / Decrypt)
//   2. Blast at Russia's Sarov nuclear centre kills five (AP)
//   3. Russian strikes kill 25 in Kyiv; German embassy damaged (AFP)
//   4. Ex-Trump adviser John Bolton jailed for six months (BBC)
//   5. India's central bank raises its repo rate to 6% (RBI / press)
//   6. Kim Jong Un returns home after his China state visit (AFP)
//   7. Gukesh held to a draw in Game 9 of the World Chess Championship
//      (The Hindu)

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { deflateSync } from "node:zlib";

// ---------------------------------------------------------------------------
// 5x7 bitmap font. Every glyph is 7 rows of 5 cells; '#' is ink, '.' is
// blank. Only capitals, digits and common punctuation are needed: the whole
// front page is set in capitals, newspaper style.
// ---------------------------------------------------------------------------

const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#..##", "#.#.#", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "...#.", "..#..", "..#..", "..#.."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".##..", ".##.."],
  ",": [".....", ".....", ".....", ".....", ".##..", ".##..", ".#..."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  ":": [".....", ".##..", ".##..", ".....", ".##..", ".##..", "....."],
  ";": [".....", ".##..", ".##..", ".....", ".##..", ".##..", ".#..."],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  "%": ["##..#", "##.#.", "...#.", "..#..", ".#...", "#.##.", "#..##"],
  $: ["..#..", ".####", "#.#..", ".###.", "..#.#", "####.", "..#.."],
  "&": [".##..", "#..#.", "#..#.", ".#...", "#.#.#", "#..#.", ".##.#"],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
};

// ---------------------------------------------------------------------------
// Minimal PNG writer: 8-bit RGB, filter 0 scanlines, zlib level 9.
// ---------------------------------------------------------------------------

const CRC_TABLE: Uint32Array = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width: number, height: number, rgb: Buffer): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2 = truecolour RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0; // filter type 0
    rgb.copy(raw, y * (1 + width * 3) + 1, y * width * 3, (y + 1) * width * 3);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------------------
// Canvas: a flat RGB buffer with fillRect / line / circle / text helpers.
// ---------------------------------------------------------------------------

type RGB = [number, number, number];

const PAPER: RGB = [247, 242, 231];
const INK: RGB = [26, 26, 26];
const RED: RGB = [178, 34, 34];
const DARK_RED: RGB = [120, 20, 20];
const BLUE: RGB = [31, 68, 120];
const STEEL: RGB = [90, 110, 135];
const GOLD: RGB = [176, 132, 40];
const GREEN: RGB = [34, 110, 60];
const GREY: RGB = [110, 108, 100];
const LIGHT_GREY: RGB = [222, 216, 203];
const CREAM: RGB = [255, 252, 244];

class Canvas {
  readonly w: number;
  readonly h: number;
  readonly px: Buffer;

  constructor(w: number, h: number, bg: RGB) {
    this.w = w;
    this.h = h;
    this.px = Buffer.alloc(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      this.px[i * 3] = bg[0];
      this.px[i * 3 + 1] = bg[1];
      this.px[i * 3 + 2] = bg[2];
    }
  }

  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) this.set(i, j, c);
  }

  // Outline rectangle, 1px border.
  frame(x: number, y: number, w: number, h: number, c: RGB): void {
    this.rect(x, y, w, 1, c);
    this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c);
    this.rect(x + w - 1, y, 1, h, c);
  }

  line(x0: number, y0: number, x1: number, y1: number, c: RGB): void {
    const dx = Math.abs(x1 - x0);
    const dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    let x = x0;
    let y = y0;
    for (;;) {
      this.set(x, y, c);
      if (x === x1 && y === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  thickLine(x0: number, y0: number, x1: number, y1: number, t: number, c: RGB): void {
    const half = Math.floor(t / 2);
    for (let a = -half; a <= half; a++)
      for (let b = -half; b <= half; b++) this.line(x0 + a, y0 + b, x1 + a, y1 + b, c);
  }

  disc(cx: number, cy: number, r: number, c: RGB): void {
    for (let y = cy - r; y <= cy + r; y++)
      for (let x = cx - r; x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r) this.set(x, y, c);
  }

  ring(cx: number, cy: number, r: number, c: RGB): void {
    for (let a = 0; a < 360; a += 2) {
      const rad = (a * Math.PI) / 180;
      this.set(Math.round(cx + r * Math.cos(rad)), Math.round(cy + r * Math.sin(rad)), c);
    }
  }

  textWidth(s: string, scale: number): number {
    return s.length * 6 * scale - scale;
  }

  drawText(x: number, y: number, s: string, scale: number, c: RGB): void {
    const up = s.toUpperCase();
    for (let ci = 0; ci < up.length; ci++) {
      const g = GLYPHS[up[ci]] ?? GLYPHS["?"];
      const ox = x + ci * 6 * scale;
      for (let row = 0; row < 7; row++)
        for (let col = 0; col < 5; col++)
          if (g[row][col] === "#") this.rect(ox + col * scale, y + row * scale, scale, scale, c);
    }
  }

  drawTextCentred(cx: number, y: number, s: string, scale: number, c: RGB): void {
    this.drawText(cx - Math.floor(this.textWidth(s, scale) / 2), y, s, scale, c);
  }

  // Word-wrap into lines of at most maxW pixels; returns the lines.
  wrap(s: string, scale: number, maxW: number): string[] {
    const words = s.toUpperCase().split(" ");
    const lines: string[] = [];
    let cur = "";
    for (const w of words) {
      const trial = cur === "" ? w : cur + " " + w;
      if (this.textWidth(trial, scale) <= maxW || cur === "") cur = trial;
      else {
        lines.push(cur);
        cur = w;
      }
    }
    if (cur !== "") lines.push(cur);
    return lines;
  }

  drawWrapped(x: number, y: number, s: string, scale: number, maxW: number, c: RGB, lh: number): number {
    const lines = this.wrap(s, scale, maxW);
    lines.forEach((ln, i) => this.drawText(x, y + i * lh, ln, scale, c));
    return lines.length;
  }
}

// ---------------------------------------------------------------------------
// Scenes: one small drawn picture per story. All coordinates are local to a
// box (x, y, w, h) and use only the helpers above, so every run is identical.
// ---------------------------------------------------------------------------

// 1. Bitcoin: a candlestick-free line chart plunging off a cliff, red.
function sceneBitcoin(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [232, 240, 244]);
  cv.frame(x, y, w, h, INK);
  // Grid lines.
  for (let i = 1; i < 4; i++) cv.line(x + 8, y + Math.floor((h * i) / 4), x + w - 8, y + Math.floor((h * i) / 4), LIGHT_GREY);
  // The $50,000 line, dashed.
  const fiftyY = y + Math.floor(h * 0.62);
  for (let px = x + 8; px < x + w - 8; px += 12) cv.line(px, fiftyY, Math.min(px + 6, x + w - 8), fiftyY, RED);
  cv.drawText(x + 12, fiftyY - 16, "$50,000", 2, RED);
  // Falling price line.
  const pts: [number, number][] = [
    [0.04, 0.18], [0.14, 0.22], [0.24, 0.16], [0.34, 0.28], [0.44, 0.26],
    [0.54, 0.42], [0.62, 0.40], [0.70, 0.58], [0.78, 0.66], [0.86, 0.80], [0.96, 0.92],
  ];
  for (let i = 0; i + 1 < pts.length; i++) {
    cv.thickLine(
      x + Math.floor(w * pts[i][0]), y + Math.floor(h * pts[i][1]),
      x + Math.floor(w * pts[i + 1][0]), y + Math.floor(h * pts[i + 1][1]),
      5, RED,
    );
  }
  // Down arrow at the end.
  const ax = x + Math.floor(w * 0.96);
  const ay = y + Math.floor(h * 0.92);
  cv.thickLine(ax, ay - 26, ax, ay, 5, DARK_RED);
  cv.thickLine(ax - 12, ay - 14, ax, ay, 5, DARK_RED);
  cv.thickLine(ax + 12, ay - 14, ax, ay, 5, DARK_RED);
  // A gold coin with a B.
  cv.disc(x + Math.floor(w * 0.16), y + Math.floor(h * 0.30), 22, GOLD);
  cv.ring(x + Math.floor(w * 0.16), y + Math.floor(h * 0.30), 22, [120, 88, 20]);
  cv.drawText(x + Math.floor(w * 0.16) - 8, y + Math.floor(h * 0.30) - 14, "B", 4, [255, 244, 200]);
}

// 2. Sarov blast: a starburst explosion over a fenced research site.
// The box is a wide short strip, so every radius is a fraction of its height.
function sceneBlast(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [40, 38, 44]);
  cv.frame(x, y, w, h, INK);
  const cx = x + Math.floor(w / 2);
  const cy = y + Math.floor(h * 0.52);
  const reach = Math.floor(h * 0.42);
  // Explosion rays.
  for (let a = 0; a < 360; a += 18) {
    const rad = (a * Math.PI) / 180;
    const len = a % 36 === 0 ? reach : Math.floor(reach * 0.68);
    cv.thickLine(cx, cy, Math.round(cx + len * Math.cos(rad)), Math.round(cy + len * Math.sin(rad)), 4, GOLD);
  }
  cv.disc(cx, cy, Math.floor(h * 0.20), [240, 170, 40]);
  cv.disc(cx, cy, Math.floor(h * 0.13), [250, 220, 120]);
  cv.disc(cx, cy, Math.floor(h * 0.06), [255, 250, 230]);
  // Ground and fence posts.
  cv.rect(x, y + h - 8, w, 8, [24, 24, 28]);
  for (let px = x + 14; px < x + w - 6; px += 30) cv.rect(px, y + h - 16, 3, 8, GREY);
  // Smoke puffs.
  cv.disc(x + 46, y + 12, 6, [150, 148, 140]);
  cv.disc(x + 60, y + 8, 4, [170, 168, 160]);
  cv.disc(x + w - 52, y + 11, 5, [150, 148, 140]);
}

// 3. Kyiv strikes: a city skyline at night with smoke and a warning flash.
function sceneKyiv(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [24, 32, 54]);
  cv.frame(x, y, w, h, INK);
  // Stars.
  const stars: [number, number][] = [[0.08, 0.12], [0.2, 0.07], [0.35, 0.15], [0.5, 0.08], [0.66, 0.14], [0.8, 0.07], [0.92, 0.16]];
  for (const [fx, fy] of stars) cv.disc(x + Math.floor(w * fx), y + Math.floor(h * fy), 2, [220, 220, 200]);
  // Buildings: widths are clamped so nothing spills past the box.
  const b: [number, number, number][] = [
    [0.02, 0.12, 0.55], [0.16, 0.12, 0.42], [0.30, 0.12, 0.62], [0.44, 0.12, 0.48],
    [0.58, 0.12, 0.58], [0.70, 0.12, 0.40], [0.84, 0.12, 0.54],
  ];
  for (const [fx, fw, fh] of b) {
    const bx = x + Math.floor(w * fx);
    const bw = Math.min(Math.floor(w * fw), x + w - bx);
    const bh = Math.floor(h * fh);
    cv.rect(bx, y + h - bh, bw, bh, [52, 62, 88]);
    // Lit windows.
    for (let wy = y + h - bh + 6; wy < y + h - 8; wy += 12)
      for (let wx = bx + 5; wx < bx + bw - 5; wx += 12)
        if ((wx + wy) % 24 === 0) cv.rect(wx, wy, 4, 5, [250, 210, 110]);
  }
  // Smoke column and flash over the tallest block.
  const sx = x + Math.floor(w * 0.36);
  cv.disc(sx, y + 12, 6, [140, 140, 135]);
  cv.disc(sx + 10, y + 7, 5, [165, 165, 158]);
  cv.disc(sx + 18, y + 12, 4, [140, 140, 135]);
  cv.disc(sx + 6, y + 22, 3, [255, 190, 60]);
  cv.disc(sx + 6, y + 22, 1, [255, 240, 180]);
}

// 4. Bolton jailed: a courthouse front with columns and a gavel, drawn
// flat for a short strip: pediment, four columns, steps, small gavel.
function sceneCourt(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [228, 224, 210]);
  cv.frame(x, y, w, h, INK);
  // Pediment.
  cv.line(x + Math.floor(w * 0.5), y + 5, x + 14, y + 18, INK);
  cv.line(x + Math.floor(w * 0.5), y + 5, x + w - 14, y + 18, INK);
  cv.line(x + 14, y + 18, x + w - 14, y + 18, INK);
  cv.disc(x + Math.floor(w * 0.5), y + 13, 3, BLUE);
  // Columns.
  for (let i = 0; i < 4; i++) {
    const cx0 = x + 34 + i * Math.floor((w - 68) / 3);
    cv.rect(cx0, y + 22, 10, h - 34, [250, 248, 240]);
    cv.rect(cx0 - 2, y + 20, 14, 3, INK);
  }
  // Steps.
  cv.rect(x + 10, y + h - 8, w - 20, 3, INK);
  cv.rect(x + 20, y + h - 4, w - 40, 3, GREY);
  // Gavel at the base right, resting on its block.
  const gx = x + Math.floor(w * 0.82);
  const gy = y + h - 16;
  cv.thickLine(gx - 16, gy - 5, gx + 4, gy + 4, 5, [110, 70, 30]);
  cv.thickLine(gx - 1, gy + 1, gx + 16, gy + 10, 3, [110, 70, 30]);
  cv.rect(gx - 18, gy + 9, 22, 3, [90, 60, 25]);
}

// 5. RBI rate rise: a bank building with a rising arrow and a big 6%.
function sceneBank(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [214, 228, 222]);
  cv.frame(x, y, w, h, INK);
  // Bank front.
  cv.rect(x + 24, y + 16, w - 48, h - 26, [245, 242, 232]);
  cv.rect(x + 24, y + 16, w - 48, 5, BLUE);
  for (let i = 0; i < 3; i++) {
    const cx0 = x + 44 + i * Math.floor((w - 88) / 2);
    cv.rect(cx0, y + 24, 10, h - 34, [200, 196, 184]);
  }
  cv.rect(x + 18, y + h - 8, w - 36, 4, BLUE);
  // Rising arrow, drawn over the building.
  cv.thickLine(x + Math.floor(w * 0.10), y + Math.floor(h * 0.78), x + Math.floor(w * 0.46), y + Math.floor(h * 0.44), 4, GREEN);
  cv.thickLine(x + Math.floor(w * 0.46), y + Math.floor(h * 0.44), x + Math.floor(w * 0.58), y + Math.floor(h * 0.52), 4, GREEN);
  cv.thickLine(x + Math.floor(w * 0.46), y + Math.floor(h * 0.44), x + Math.floor(w * 0.80), y + Math.floor(h * 0.18), 4, GREEN);
  cv.thickLine(x + Math.floor(w * 0.80), y + Math.floor(h * 0.18), x + Math.floor(w * 0.70), y + Math.floor(h * 0.16), 4, GREEN);
  cv.thickLine(x + Math.floor(w * 0.80), y + Math.floor(h * 0.18), x + Math.floor(w * 0.78), y + Math.floor(h * 0.30), 4, GREEN);
  // "6%" sits top-left, clear of the arrow's rising line.
  cv.drawText(x + 10, y + 4, "6%", 3, GREEN);
}

// 6. Kim's China trip: a train crossing a bridge between two flags.
function sceneTrain(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [206, 226, 214]);
  cv.frame(x, y, w, h, INK);
  // Sky band and hills.
  cv.rect(x, y, w, Math.floor(h * 0.42), [176, 206, 228]);
  cv.disc(x + Math.floor(w * 0.82), y + 22, 12, [250, 220, 110]);
  // Two flags on poles, pole length a fraction of the strip height.
  const flag = (fx: number, c: RGB) => {
    const poleH = Math.floor(h * 0.60);
    cv.rect(x + Math.floor(w * fx), y + 8, 3, poleH, INK);
    cv.rect(x + Math.floor(w * fx) + 3, y + 8, 26, 15, c);
  };
  flag(0.10, RED); // China
  flag(0.72, BLUE); // North Korea (blue band)
  // Bridge.
  cv.rect(x + 8, y + Math.floor(h * 0.66), w - 16, 8, [120, 90, 60]);
  for (let px = x + 24; px < x + w - 16; px += 30) cv.rect(px, y + Math.floor(h * 0.66) + 8, 5, 12, [120, 90, 60]);
  // Train: engine + two cars.
  const ty = y + Math.floor(h * 0.50);
  cv.rect(x + Math.floor(w * 0.30), ty, Math.floor(w * 0.40), 18, [30, 90, 50]);
  cv.rect(x + Math.floor(w * 0.30), ty - 6, Math.floor(w * 0.14), 6, [30, 90, 50]);
  cv.rect(x + Math.floor(w * 0.30) + 6, ty + 4, 14, 8, [220, 235, 245]);
  cv.rect(x + Math.floor(w * 0.30) + 28, ty + 4, 14, 8, [220, 235, 245]);
  cv.rect(x + Math.floor(w * 0.30) + 50, ty + 4, 14, 8, [220, 235, 245]);
  cv.disc(x + Math.floor(w * 0.36), ty + 20, 4, INK);
  cv.disc(x + Math.floor(w * 0.60), ty + 20, 4, INK);
  // Smoke.
  cv.disc(x + Math.floor(w * 0.32), ty - 12, 6, [200, 200, 195]);
  cv.disc(x + Math.floor(w * 0.30), ty - 20, 5, [215, 215, 210]);
}

// 7. Chess: a board mid-game, white king against black knight.
function sceneChess(cv: Canvas, x: number, y: number, w: number, h: number): void {
  cv.rect(x, y, w, h, [232, 222, 200]);
  cv.frame(x, y, w, h, INK);
  const bs = Math.floor(Math.min(w, h) * 0.78);
  const bx = x + Math.floor((w - bs) / 2);
  const by = y + Math.floor((h - bs) / 2);
  const sq = Math.floor(bs / 8);
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++)
      cv.rect(bx + c * sq, by + r * sq, sq, sq, (r + c) % 2 === 0 ? [245, 240, 225] : [60, 48, 38]);
  cv.frame(bx, by, sq * 8, sq * 8, INK);
  // White king (crown + cross) on e1, black knight (N) on f6. The N is
  // drawn at scale 1 so it fits inside its square.
  const kx = bx + 4 * sq + Math.floor(sq / 2);
  const ky = by + 7 * sq + Math.floor(sq / 2);
  cv.disc(kx, ky, Math.floor(sq * 0.45), [255, 255, 255]);
  cv.ring(kx, ky, Math.floor(sq * 0.45), INK);
  cv.rect(kx - 1, ky - Math.floor(sq * 0.45), 2, 5, INK);
  cv.rect(kx - 3, ky - Math.floor(sq * 0.32), 6, 2, INK);
  const nx = bx + 5 * sq + Math.floor(sq / 2);
  const ny = by + 2 * sq + Math.floor(sq / 2);
  cv.disc(nx, ny, Math.floor(sq * 0.45), [25, 25, 25]);
  cv.ring(nx, ny, Math.floor(sq * 0.45), [200, 200, 200]);
  cv.drawText(nx - 2, ny - 3, "N", 1, [255, 255, 255]);
}

// ---------------------------------------------------------------------------
// Layout: the front page itself.
// ---------------------------------------------------------------------------

const W = 1024;
const H = 1024;
const MARGIN = 36;

interface Story {
  tag: string;
  headline: string;
  standfirst: string;
  scene: (cv: Canvas, x: number, y: number, w: number, h: number) => void;
}

const STORIES: Story[] = [
  {
    tag: "RUSSIA",
    headline: "BLAST AT RUSSIAN NUCLEAR CENTRE KILLS FIVE",
    standfirst: "Munitions blast at Sarov; officials say no radiation risk.",
    scene: sceneBlast,
  },
  {
    tag: "UKRAINE",
    headline: "RUSSIAN STRIKES KILL 25 IN KYIV",
    standfirst: "German embassy damaged as attacks on the capital intensify.",
    scene: sceneKyiv,
  },
  {
    tag: "UNITED STATES",
    headline: "BOLTON JAILED FOR SIX MONTHS",
    standfirst: "Ex-Trump adviser sentenced for mishandling classified files.",
    scene: sceneCourt,
  },
  {
    tag: "INDIA",
    headline: "INDIA RAISES RATES TO 6 PERCENT",
    standfirst: "Reserve Bank lifts its repo rate by 50 points to tame prices.",
    scene: sceneBank,
  },
  {
    tag: "ASIA",
    headline: "KIM RETURNS HOME AFTER CHINA TRIP",
    standfirst: "North Korean leader ends his first state visit to Beijing.",
    scene: sceneTrain,
  },
  {
    tag: "SPORT",
    headline: "GUKESH HELD IN GAME 9",
    standfirst: "World champion draws with Sindarov in Geneva; challenger leads.",
    scene: sceneChess,
  },
];

function drawFrontPage(): Canvas {
  const cv = new Canvas(W, H, PAPER);
  const inner = W - 2 * MARGIN;

  // --- Masthead ------------------------------------------------------------
  cv.rect(MARGIN, 30, inner, 4, INK);
  cv.drawTextCentred(W / 2, 48, "THE WORLD TODAY", 8, INK);
  cv.rect(MARGIN, 118, inner, 2, INK);
  cv.drawTextCentred(W / 2, 132, "SATURDAY 5 DECEMBER 2026", 3, RED);
  cv.drawTextCentred(W / 2, 158, "ONE DAY'S WORLD NEWS - IN ONE PICTURE", 2, GREY);
  cv.rect(MARGIN, 184, inner, 2, INK);

  // --- Lead story: Bitcoin -------------------------------------------------
  const leadY = 198;
  const leadH = 196;
  const chartW = 360;
  const chartX = W - MARGIN - chartW;
  const textW = chartX - MARGIN - 24;
  cv.drawText(MARGIN, leadY, "MARKETS", 2, RED);
  cv.drawWrapped(MARGIN, leadY + 26, "BITCOIN CRASHES BELOW $50,000", 4, textW, INK, 36);
  cv.drawWrapped(
    MARGIN, leadY + 112,
    "Encryption-security fears spark a sell-off as the world's biggest cryptocurrency slides under $50,000.",
    2, textW, INK, 20,
  );
  cv.drawText(MARGIN, leadY + 182, "REPORTED 5 DECEMBER - WSJ, DECRYPT", 2, GREY);
  sceneBitcoin(cv, chartX, leadY, chartW, leadH);
  cv.rect(MARGIN, leadY + leadH + 14, inner, 2, INK);

  // --- Grid: six stories, two columns, three rows --------------------------
  // Row budget: scene 56 + tag 18 + headline 2 lines (52) + standfirst
  // 2 lines (32) + padding = 170. The standfirst is capped at two lines
  // so no cell ever spills into the row below it.
  const gridY = leadY + leadH + 30;
  const colW = Math.floor((inner - 24) / 2);
  const rowH = 170;
  const sceneH = 56;
  STORIES.forEach((s, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = MARGIN + col * (colW + 24);
    const y = gridY + row * (rowH + 12);
    // Thin frame around the cell.
    cv.frame(x, y, colW, rowH, LIGHT_GREY);
    s.scene(cv, x + 8, y + 8, colW - 16, sceneH);
    cv.drawText(x + 10, y + sceneH + 14, s.tag, 2, RED);
    const lines = cv.wrap(s.headline, 3, colW - 20);
    lines.slice(0, 2).forEach((ln, li) => cv.drawText(x + 10, y + sceneH + 36 + li * 26, ln, 3, INK));
    const standY = y + sceneH + 36 + Math.min(lines.length, 2) * 26 + 2;
    const standLines = cv.wrap(s.standfirst, 2, colW - 20).slice(0, 2);
    standLines.forEach((ln, li) => cv.drawText(x + 10, standY + li * 16, ln, 2, GREY));
  });

  // --- Footer --------------------------------------------------------------
  const footY = gridY + 3 * rowH + 2 * 12 + 14;
  cv.rect(MARGIN, footY, inner, 2, INK);
  cv.drawTextCentred(
    W / 2, footY + 12,
    "SOURCES: AP - AFP - BBC - WSJ - THE HINDU - AL JAZEERA",
    2, GREY,
  );
  cv.drawTextCentred(
    W / 2, footY + 34,
    "ALL STORIES FIRST REPORTED SATURDAY 5 DECEMBER 2026",
    2, GREY,
  );
  return cv;
}

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const cv = drawFrontPage();
  const png = encodePng(W, H, cv.px);
  writeFileSync(join(outDir, "entry.png"), png);
}

main();
