/**
 * Weaves the ikat of the page, every column a warp thread 2.6 CSS px wide, the pattern dyed on the
 * threads and bleeding along them:
 * - public/woven-band.webp, a ribbon between sections whose threads end loose at both edges;
 * - public/woven-tile.webp, two rows of the same cloth with no edges, the fill of the farewell letters.
 * Both repeat seamlessly across, and the tile down as well.
 * Run: node scripts/weave-band.mjs
 */
import sharp from "sharp";

const SCALE = 2; // drawn for screens with two pixels to a CSS pixel
const THREAD = 2.6 * SCALE;
const THREADS = 460; // threads in one repeat
const W = Math.round(THREAD * THREADS);

const COBALT = [0.02, 0.15, 0.6];
const INK = [0.015, 0.025, 0.12];
const IVORY = [0.93, 0.96, 1];
const SKY = [0.28, 0.66, 1];
const AZURE = [0.03, 0.36, 0.86];

const fract = (x) => x - Math.floor(x);
const hash = (n) => fract(Math.sin(n * 127.1) * 43758.5453);
// Noise over thread ids that wraps after THREADS, so the repeat has no seam.
const noise = (id, period, seed) => {
  const cells = Math.max(1, Math.round(THREADS / period));
  const x = (id / THREADS) * cells;
  const i = Math.floor(x);
  const f = x - i;
  const a = hash((i % cells) + seed);
  const b = hash(((i + 1) % cells) + seed);
  return a + (b - a) * f * f * (3 - 2 * f);
};
const tri = (x) => Math.abs(fract(x) - 0.5) * 2;
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Across, a whole number of pairs of tulips fits the repeat.
const TULIP = 0.92;
const PAIRS = 10;
const perPixel = (PAIRS * 2 * TULIP) / W;

/*
 * The tulips (lola) of Uzbek ikat, one 1.3 high, standing and hanging by turns, ringed in ivory and
 * ink. Nothing here is a ring around a centre, on purpose: in these colours that reads as an eye
 * bead (ko'zmunchoq).
 */
function ikat(qx, qy) {
  const column = Math.floor(qx / TULIP);
  const x = Math.abs(fract(qx / TULIP) - 0.5);
  const up = (fract(qy / 1.3 + 0.5) - 0.5) * (column % 2 ? 1 : -1);
  // The flower: three points above, a round cup below. `d` is how deep inside it the thread is.
  const crown = 0.2 + 0.24 * tri(x / 0.27) - x * 0.1;
  const cup = -0.13 + 1.7 * x * x;
  const d = Math.min(crown - up, up - cup, (0.42 - x) * 1.1);
  if (d > 0.115) return x < 0.075 && up < 0.2 ? IVORY : SKY;
  if (d > 0.075) return AZURE;
  if (d > 0.04) return INK;
  if (d > -0.02) return IVORY;
  // The stem and a pair of leaves rising from its foot.
  if (up < 0 && up > -0.48 && x < 0.035) return IVORY;
  const leaf = up + 0.44 - x * 0.85;
  if (x < 0.41 && leaf > 0 && leaf < 0.115) return leaf < 0.045 ? IVORY : SKY;
  return COBALT;
}

/**
 * `core` pixels of woven cloth holding `rows` rows of tulips, centred in `height`; with `fringe`
 * the threads run on loose above and below it, without it the cloth fills the height and wraps.
 */
async function weave(file, { height: H, core: CORE, rows, fringe }) {
  const rowScale = (1.3 * rows) / CORE;
  const out = Buffer.alloc(W * H * 4);
  for (let id = 0; id < THREADS; id++) {
    const own = hash(id + 0.5);
    const bunch = noise(id, 9, 3) * 0.55 + noise(id, 41, 17) * 0.45;
    // Where the loose ends stop, in clumps the way a fringe hangs.
    const loose = (seed) => (1 + (noise(id, 6, seed) * 0.55 + hash(id + seed * 0.37) ** 2 * 0.45) * 15) * SCALE;
    const top = fringe ? (H - CORE) / 2 - loose(29) : 0;
    const bottom = fringe ? (H + CORE) / 2 + loose(41) : H;
    const bleed = (own - 0.5) * 0.07 + (bunch - 0.5) * 0.2;
    const qx = (id + 0.5) * THREAD * perPixel;
    const shade = 0.86 + 0.14 * Math.sin((id / THREADS) * Math.PI * 2 * 5 + 1.3) * (0.6 + 0.4 * bunch);
    const x0 = Math.round(id * THREAD);
    const x1 = Math.round((id + 1) * THREAD);
    for (let x = x0; x < x1; x++) {
      const th = (x + 0.5 - id * THREAD) / THREAD - 0.5;
      const rib = 1 - th * th * 1.15;
      for (let y = 0; y < H; y++) {
        const inside = y >= top && y < bottom;
        const o = (y * W + x) * 4;
        if (!inside) {
          out[o + 3] = 0;
          continue;
        }
        const qy = (y - H / 2) * rowScale + bleed;
        const k = ikat(qx, qy);
        // The loose threads darken towards their ends, as the cloth does at its edges.
        const edge = Math.min(y - top, bottom - y) / SCALE;
        const fade = fringe ? 0.45 + 0.55 * smooth(0, 10, edge) : 1;
        const weft = 0.965 + 0.035 * Math.sin(y * 1.6 + id * Math.PI);
        const tone = rib * weft * (0.94 + 0.12 * own) * shade * fade;
        for (let c = 0; c < 3; c++) out[o + c] = Math.round(255 * Math.min(1, (k[c] * tone) ** 0.94));
        out[o + 3] = 255;
      }
    }
  }

  await sharp(out, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 100, effort: 6 })
    .toFile(new URL(`../public/${file}`, import.meta.url).pathname);
  console.log(`public/${file} ${W}x${H}`);
}

await weave("woven-band.webp", { height: 96 * SCALE, core: 58 * SCALE, rows: 1, fringe: true });
await weave("woven-tile.webp", { height: 200 * SCALE, core: 200 * SCALE, rows: 2, fringe: false });
