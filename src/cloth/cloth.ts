import cutout from "../assets/portrait-cut.webp?url";
import { font, lettering, opening } from "./paint";
import { FRAGMENT, VERTEX } from "./shader";

/** Width of a thread in CSS pixels. */
const THREAD = 2.6;
const INTRO = 2600;
const TEXTURES = ["uName", "uPhoto", "uShape", "uCraft", "uLast"] as const;
const VALUES = ["uRes", "uMouse", "uTime", "uPress", "uPanel", "uThreads", "uIn"] as const;
type Slot = (typeof TEXTURES)[number];
type Value = (typeof VALUES)[number];

export interface Words {
  name: string[];
  craft: string[];
  last: string[];
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));

function link(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.warn("The cloth can't be drawn:", gl.getProgramInfoLog(program));
  return null;
}

/** Draws the cloth into `canvas`. Returns null when the browser can't. */
export function createCloth(canvas: HTMLCanvasElement, words: Words, still: boolean) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false });
  const program = gl && link(gl);
  if (!gl || !program) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const at = Object.fromEntries(VALUES.map((n) => [n, gl.getUniformLocation(program, n)])) as Record<
    Value,
    WebGLUniformLocation | null
  >;
  for (const [unit, slot] of TEXTURES.entries()) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.uniform1i(gl.getUniformLocation(program, slot), unit);
  }
  const upload = (slot: Slot, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + TEXTURES.indexOf(slot));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };

  const started = performance.now();
  const coarse = matchMedia("(pointer: coarse)").matches;
  let sharp = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
  let width = 0;
  let height = 0;
  let weaving = Infinity;
  let panel = 0;
  let target = 0;
  let frame = 0;
  let last = 0;
  let slow = 0;
  let turn = 0;
  const mouse = { x: 0.5, y: 0.5, toX: 0.5, toY: 0.5, press: 0, until: 0 };

  const size = () => {
    canvas.width = Math.round(width * sharp);
    canvas.height = Math.round(height * sharp);
    gl.viewport(0, 0, canvas.width, canvas.height);
  };

  function draw(now: number) {
    frame = requestAnimationFrame(draw);
    if (!width) return;
    const dt = Math.min(64, now - last);
    last = now;
    // Frames that keep coming late: draw fewer pixels.
    slow = slow * 0.95 + (dt > 24 ? 0.05 : 0);
    if (slow > 0.6 && sharp > 0.8 && now - weaving > INTRO) {
      sharp = Math.max(0.8, sharp * 0.8);
      slow = 0;
      size();
    }
    panel = still ? Math.round(target) : panel + (target - panel) * (1 - Math.exp(-dt / 110));
    const ease = 1 - Math.exp(-dt / 140);
    mouse.x += (mouse.toX - mouse.x) * ease;
    mouse.y += (mouse.toY - mouse.y) * ease;
    mouse.press += ((now < mouse.until ? 1 : 0) - mouse.press) * ease * 0.5;
    gl?.uniform2f(at.uRes, canvas.width, canvas.height);
    gl?.uniform2f(at.uMouse, mouse.x, mouse.y);
    gl?.uniform1f(at.uTime, still ? 4 : (now - started) / 1000);
    gl?.uniform1f(at.uPress, still ? 0 : mouse.press);
    gl?.uniform1f(at.uPanel, panel);
    gl?.uniform1f(at.uThreads, Math.round(width / THREAD));
    gl?.uniform1f(at.uIn, still ? 1 : clamp((now - weaving) / INTRO));
    gl?.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const face = new Image();
  face.src = cutout;

  return {
    /** Slides towards a panel: 0 the portrait, 1 the craft, 2 the farewell. */
    slide(to: number) {
      target = to;
    },
    /** Puts an empty loom on a panel and weaves it in from the top. */
    weave(on: number) {
      panel = target = on;
      weaving = performance.now();
    },
    point(x: number, up: number) {
      mouse.toX = x;
      mouse.toY = up;
      mouse.until = performance.now() + 900;
    },
    /** Dyes every panel for this size of screen. */
    async dress() {
      const mine = ++turn;
      await Promise.all([font(), face.decode().catch(() => console.warn("The portrait didn't load."))]);
      if (mine !== turn) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      size();
      const { photo, name, shape } = opening(face, words.name, width, height, sharp);
      upload("uPhoto", photo);
      upload("uName", name);
      upload("uShape", shape);
      upload("uCraft", lettering(words.craft, width, height));
      upload("uLast", lettering(words.last, width, height));
      if (weaving === Infinity) weaving = performance.now();
    },
    /** Nothing is drawn while the page covers the cloth. */
    run(on: boolean) {
      if (on === Boolean(frame)) return;
      if (on) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
  };
}
