const FONT = '"Space Grotesk Variable", sans-serif';
/** Looser than print: the dye needs room between letters and between lines. */
const TRACKING = -0.02;
const LEADING = 1.04;
/** Longest side of a distance field. The shader only needs soft distances, not sharp pixels. */
const FIELD = 900;

/** Resolves even when the face can't load: the lettering then uses the fallback. */
export async function font() {
  await Promise.race([
    document.fonts.load(`700 100px ${FONT}`).catch(() => []),
    new Promise((r) => setTimeout(r, 2500)),
  ]);
}

function context(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("No 2D canvas");
  return c;
}

function setFont(c: CanvasRenderingContext2D, size: number) {
  c.font = `700 ${size}px ${FONT}`;
  // Not in older Safari, where the letters just sit a little wider.
  if ("letterSpacing" in c) c.letterSpacing = `${size * TRACKING}px`;
}

/** Squared distance to the nearest zero, one row or column at a time (Felzenszwalb and Huttenlocher). */
function sweep(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = 0;
    do {
      const r = v[k];
      s = (f[q] + q * q - f[r] - r * r) / (2 * (q - r));
    } while (s <= z[k] && --k >= 0);
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}

function distance(inside: (i: number) => boolean, w: number, h: number) {
  const g = new Float64Array(w * h);
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let i = 0; i < w * h; i++) g[i] = inside(i) ? 0 : 1e9;
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = g[y * w + x];
    sweep(f, h, d, v, z);
    for (let y = 0; y < h; y++) g[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = g[y * w + x];
    sweep(f, w, d, v, z);
    for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]);
  }
  return g;
}

/** Turns what `draw` paints into a distance field: 0.5 on the outline, 1 deep inside, 0 one reach away. */
function field(width: number, height: number, draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const k = FIELD / Math.max(width, height);
  const w = Math.round(width * k);
  const h = Math.round(height * k);
  const c = context(w, h);
  draw(c, w, h);
  const image = c.getImageData(0, 0, w, h);
  const solid = Uint8Array.from({ length: w * h }, (_, i) => (image.data[i * 4 + 3] > 127 ? 1 : 0));
  const out = distance((i) => solid[i] === 1, w, h);
  const within = distance((i) => solid[i] === 0, w, h);
  const reach = Math.min(w, h) * 0.17;
  for (let i = 0; i < w * h; i++) {
    const s = 255 * Math.min(1, Math.max(0, 0.5 + (within[i] - out[i]) / (2 * reach)));
    image.data.fill(s, i * 4, i * 4 + 3);
    image.data[i * 4 + 3] = 255;
  }
  c.putImageData(image, 0, 0);
  return c.canvas;
}

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Writes the lines as large as the box allows, centred in it. */
function write(c: CanvasRenderingContext2D, lines: string[], box: Box) {
  c.textAlign = "center";
  c.fillStyle = "#fff";
  setFont(c, 100);
  const widest = Math.max(...lines.map((l) => c.measureText(l).width));
  const size = Math.min((box.width / widest) * 100, box.height / (lines.length * LEADING));
  setFont(c, size);
  const top = box.y + (box.height - lines.length * size * LEADING) / 2;
  lines.forEach((l, i) => {
    c.fillText(l, box.x + box.width / 2 + (size * TRACKING) / 2, top + size * (0.8 + i * LEADING));
  });
}

/** Lettering alone on the cloth, a little above the middle of the screen. */
export function lettering(lines: string[], width: number, height: number) {
  return field(width, height, (c, w, h) => {
    const tall = h > w;
    const share = tall ? 0.88 : 0.84;
    const tallest = h * Math.min(0.5, 0.4 * lines.length);
    write(c, lines, {
      x: (w * (1 - share)) / 2,
      y: h * 0.36 - tallest / 2,
      width: w * share,
      height: tallest,
    });
  });
}

/** Beside the portrait on a wide screen, across the chest on a tall one. */
function beside(w: number, h: number): Box {
  if (h > w) return { x: w * 0.06, y: h * 0.47, width: w * 0.88, height: h * 0.19 };
  return { x: w * 0.045, y: h * 0.2, width: w * 0.5, height: h * 0.44 };
}

/** Where the cut-out stands: on the right of a wide screen, at the top of a tall one. */
function stand(c: CanvasRenderingContext2D, cut: HTMLImageElement, w: number, h: number) {
  const tall = h > w;
  const side = tall ? Math.min(w * 1.06, h * 0.5) : Math.min(h * 0.9, w * 0.56);
  const x = w * (tall ? 0.5 : 0.765) - side / 2;
  const y = tall ? h * 0.085 : h - side;
  c.imageSmoothingQuality = "high";
  c.drawImage(cut, x, y, side, side);
  // The photo ends at the chest; its last row runs on to the edge of the screen.
  const end = Math.floor(y + side) - 1;
  if (end < h) c.drawImage(cut, 0, cut.naturalHeight - 2, cut.naturalWidth, 1, x, end, side, h - end);
}

/** The opening: the photo, the name, and the one shape the two of them make for the rings to follow. */
export function opening(cut: HTMLImageElement, name: string[], width: number, height: number, sharp: number) {
  const k = Math.min(sharp, 1800 / Math.max(width, height));
  const c = context(Math.round(width * k), Math.round(height * k));
  const ready = cut.naturalWidth > 0;
  if (ready) stand(c, cut, c.canvas.width, c.canvas.height);
  return {
    photo: c.canvas,
    name: field(width, height, (f, w, h) => write(f, name, beside(w, h))),
    shape: field(width, height, (f, w, h) => {
      if (ready) stand(f, cut, w, h);
      write(f, name, beside(w, h));
    }),
  };
}
