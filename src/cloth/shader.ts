/*
 * The cloth: every column of pixels is a warp thread that slides on its own time, so one panel
 * breaks up and the next one locks into place. Three panels: the name, the portrait, the farewell.
 * Based on the landing of target.buzzi.uz.
 */
export const VERTEX = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }";

export const FRAGMENT = `
precision highp float;
uniform vec2 uRes, uMouse;
uniform float uTime, uPress;
uniform float uPanel;   /* panel showing + how far the next one has come */
uniform float uThreads; /* threads across the screen */
uniform float uIn;      /* 0 is an empty loom, 1 a finished cloth */
uniform sampler2D uName, uPhoto, uShape, uLast;

const vec3 RED = vec3(.71,.028,.085), INK = vec3(.05,.032,.16), IVORY = vec3(.98,.91,.79), SAFFRON = vec3(.96,.56,.08), TEAL = vec3(.01,.41,.43);

float hash(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float noise(float x){ float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.), f * f * (3. - 2. * f)); }
float tri(float x){ return abs(fract(x) - .5) * 2.; }

/* Almonds ringed in ivory and indigo, with ram's horns between. */
vec3 ikat(vec2 q){
  vec2 c = vec2(q.x / .92, q.y / 1.3); c.y += mod(floor(c.x + .5), 2.) * .5;
  vec2 f = vec2((fract(c.x + .5) - .5) * .92, (fract(c.y + .5) - .5) * 1.3);
  float z = .035 * tri(q.y * 5.);
  float d = length(vec2(f.x * 1.45, f.y * .86)) + z + .05 * smoothstep(0., .5, abs(f.y));
  float horn = abs(length(vec2(abs(f.x) - .44, abs(f.y) - .325) * vec2(1., .72)) - .13) + z * .5;
  vec3 k = RED;
  k = mix(k, IVORY, step(horn, .052)); k = mix(k, INK, step(horn, .024));
  k = mix(k, IVORY, step(d, .50)); k = mix(k, INK, step(d, .455)); k = mix(k, TEAL, step(d, .37));
  k = mix(k, IVORY, step(d, .30)); k = mix(k, SAFFRON, step(d, .262)); k = mix(k, RED, step(d, .165)); k = mix(k, IVORY, step(d, .065));
  return k;
}
/* A shape dyed like a motif: ringed in indigo, saffron and teal. The textures hold the distance to the shape.
   The rings bleed freely; the shape itself is read at its own, calmer place so that it stays legible. */
vec3 motif(float s, float letter, vec2 q){
  float d = (.5 - s) * 2. + .05 * (tri(q.y * 9.) - .5) * step(s, .49);
  vec3 k = mix(RED * .86, ikat(q * 1.15 + vec2(.46, .2)), step(.985, d));
  k = mix(k, INK, step(d, .80)); k = mix(k, TEAL, step(d, .70)); k = mix(k, INK, step(d, .47)); k = mix(k, SAFFRON, step(d, .39)); k = mix(k, INK, step(d, .20));
  return mix(k, IVORY, step(.5, letter));
}
vec3 portrait(vec2 at, vec2 q){
  vec4 photo = texture2D(uPhoto, at);
  return motif(texture2D(uShape, at).r, 0., q * 1.5) * (1. - photo.a) + photo.rgb * vec3(1.08, 1.03, .97);
}
vec3 strip(float x, float v, float calm){
  float k = floor(v), y = v - k, z = clamp(calm - k, 0., 1.);
  vec2 q = vec2((x - .5) * uRes.x, (y - .5) * uRes.y) / min(uRes.x, uRes.y);
  if (k < .5) return motif(texture2D(uName, vec2(x, y)).r, texture2D(uName, vec2(x, z)).r, q);
  if (k < 1.5) return portrait(vec2(x, y), q);
  return motif(texture2D(uLast, vec2(x, y)).r, texture2D(uLast, vec2(x, z)).r, q);
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y;
  vec2 m = (uv - uMouse) * vec2(asp, 1.); float press = exp(-dot(m, m) * 13.) * uPress;
  float a = uv.x * asp, t = uTime;
  float fold = sin(a * 3.1 + uv.y * 1.3 + t * .33) * .5 + sin(a * 6.7 - uv.y * 2.1 - t * .24) * .26 + sin(a * 1.4 + uv.y * 3.2 + t * .19) * .5;
  float slope = cos(a * 3.1 + uv.y * 1.3 + t * .33) * .62 + cos(a * 6.7 - uv.y * 2.1 - t * .24) * .62 + cos(a * 1.4 + uv.y * 3.2 + t * .19) * .3;
  slope += -m.x * press * 15.; fold -= press * 1.5;
  vec2 w = uv; w.x += slope * .010 / asp; w.y += fold * .010 + m.y * press * .2;

  float id = floor(w.x * uThreads), cx = (id + .5) / uThreads;
  float own = hash(id), bunch = noise(id / 9. + 3.) * .55 + noise(id / 41.) * .45;
  float lag = clamp(bunch * .8 + own * .2, 0., 1.);

  float b = min(floor(uPanel), 2.), f = uPanel - b;
  float go = smoothstep(lag * .46, lag * .46 + .54, f);
  float moving = go * (1. - go) * 4.;
  float at = b + go;
  float loose = clamp(asp * .6, .26, 1.); /* narrow screens have small letters, so the dye bleeds less */
  float photo = smoothstep(.55, .95, at) * (1. - smoothstep(1.05, 1.45, at));
  float dyed = 1. - photo;
  /* the dye bleeds along the threads everywhere but on the face, which stays sharp */
  float drift = (own - .5) * (.003 + .05 * moving);
  float bleed = ((own - .5) + (bunch - .5)) * .030 * loose * dyed;
  float rest = (1. - w.y) * .95 + .025 + at + drift;
  vec3 col = strip(mix(w.x, cx, max(step(.02, moving), dyed)), clamp(rest + bleed, 0., 2.999), rest + bleed * .3);

  float px = uRes.x / uThreads, th = fract(w.x * uThreads) - .5;
  /* a fine rib, the weft and a slow sheen */
  float rib = smoothstep(1.4, 2.6, px);
  vec3 c = col;
  c *= 1. - rib * th * th * mix(1.15, .7, photo * (1. - moving));
  c *= .965 + .035 * sin(uv.y * uRes.y * 1.6 + id * 3.14159);
  c *= .94 + .12 * own;
  float lx = slope * .55 + (uMouse.x - uv.x) * .5 * uPress;
  float sheen = pow(clamp(1. - abs(lx - .18), 0., 1.), 6.);
  float shade = mix(.62, .80, photo) + mix(.42, .22, photo) * smoothstep(-1.5, .8, slope);
  c = c * shade + (c * .55 + vec3(.16,.13,.10)) * sheen * mix(.55, .20, photo);
  c *= 1. + moving * .26;

  float vg = length((uv - .5) * vec2(.8, .9)); c *= 1. - vg * vg * .6;
  c *= 1. - .64 * smoothstep(.82, 1., uv.y) - .88 * smoothstep(mix(.52, .36, clamp(asp, 0., 1.)), .08, uv.y);

  /* threads drop in from the middle outwards */
  float from = abs(uv.x - .5) * .9 + own * .35;
  float arrive = clamp((uIn * 2.1 - from) / .85, 0., 1.); arrive = 1. - pow(1. - arrive, 3.);
  float on = step(1. - uv.y, arrive * 1.02);
  float tip = exp(-abs(1. - uv.y - arrive * 1.02) * 40.) * step(arrive, .999) * step(.001, arrive);
  c = mix(vec3(.012,.006,.008), c, on) + vec3(1.,.8,.55) * tip * on * .8;
  gl_FragColor = vec4(pow(max(c, 0.), vec3(.94)), 1.);
}`;
