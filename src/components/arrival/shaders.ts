/** Soft toys in warm light, and the sky behind them. */

export const SKY_V = `#version 300 es
layout(location = 0) in vec3 at;
void main() { gl_Position = vec4(at.xy, .9999, 1.); }`;

const NOISE = `
float hash(ivec3 c) {
  uvec3 v = uvec3(c + 32768) * uvec3(1597334673u, 3812015801u, 2798796415u);
  uint n = (v.x ^ v.y ^ v.z) * 1597334673u;
  n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return float(n >> 8) / 16777215.;
}
float noise(vec3 p) {
  ivec3 i = ivec3(floor(p));
  vec3 f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(
    mix(mix(hash(i), hash(i + ivec3(1, 0, 0)), f.x), mix(hash(i + ivec3(0, 1, 0)), hash(i + ivec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + ivec3(0, 0, 1)), hash(i + ivec3(1, 0, 1)), f.x), mix(hash(i + ivec3(0, 1, 1)), hash(i + ivec3(1, 1, 1)), f.x), f.y),
    f.z);
}`;

export const SKY_F = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 size;
uniform vec3 globe;   // middle and radius, in pixels
uniform vec2 sunAt;   // from the middle of the planet, in radii
uniform float dawn, blaze, time, px;
out vec4 color;
${NOISE}
/** A bank of round clouds: how far this point is inside it. */
float bank(vec2 p, float scale, float seed, float drift) {
  float x = p.x / scale + drift, best = -9.;
  for (int i = -1; i <= 1; i++) {
    float c = floor(x) + float(i);
    float r = .62 + .42 * hash(ivec3(int(c), int(seed), 1));
    vec2 o = vec2(c + .5 + .3 * (hash(ivec3(int(c), int(seed), 2)) - .5), .22 * hash(ivec3(int(c), int(seed), 3)) - .2);
    best = max(best, r - length(vec2(x, p.y / scale) - o));
  }
  return best * scale;
}
float sparkle(vec2 p, float cell, float few) {
  vec2 g = floor(p / cell), f = fract(p / cell) - .5;
  float a = hash(ivec3(g, 3));
  if (a < few) return 0.;
  vec2 o = (vec2(hash(ivec3(g, 8)), hash(ivec3(g, 15))) - .5) * .6;
  vec2 d = abs(f - o) * cell / px;
  float r = mix(2.4, 7., pow((a - few) / (1. - few), 3.)) * (.82 + .18 * sin(time * (1. + a * 2.) + a * 50.));
  // A star with four soft points.
  float s = pow(d.x / r, .55) + pow(d.y / r, .55);
  return smoothstep(1.06, .86, s);
}
void main() {
  vec2 f = gl_FragCoord.xy, s = f / size;
  vec3 night = mix(vec3(.035, .030, .125), vec3(.075, .055, .225), s.y);
  vec3 day = mix(vec3(.230, .190, .640), vec3(.480, .400, .940), smoothstep(0., 1., s.y));
  vec3 c = mix(night, day, dawn);
  vec2 p = (f - globe.xy) / globe.z;
  // The morning, all around the planet and strongest where the sun is.
  float d = length(p - sunAt * .75);
  c = mix(c, vec3(1., .56, .58), exp(-d * d * .20) * .62 * mix(.35, 1., dawn) * clamp(blaze + dawn * .5, 0., 1.));
  c = mix(c, vec3(1., .80, .52), exp(-d * d * .62) * .75 * clamp(blaze * .9 + dawn * .2, 0., 1.));
  float halo = length(p);
  c += vec3(1., .85, .70) * exp(-max(halo - 1., 0.) * 3.2) * .10 * dawn;
  float sun = length(p - sunAt);
  c = mix(c, vec3(1., .93, .70), smoothstep(.34, .30, sun) * blaze);
  c += vec3(1., .75, .42) * exp(-max(sun - .3, 0.) * 3.5) * .5 * blaze;
  float few = (sparkle(f, 62. * px, .66) * .8 + sparkle(f + 300., 128. * px, .5)) * smoothstep(.5, 1.5, length(p) / 1.15);
  c = mix(c, vec3(1., .96, .80), few * mix(.85, .55 * smoothstep(.42, .60, s.y), dawn));
  // Far clouds along the bottom.
  float u = min(size.x, size.y);
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    float b = bank(f - vec2(0., u * (.055 - .075 * k)), u * (.17 + .05 * k), 4. + k * 9., time * (.010 + .012 * k));
    vec3 puff = mix(mix(vec3(.10, .085, .29), vec3(.13, .11, .34), k), mix(vec3(.46, .38, .90), vec3(.66, .56, .97), k), dawn);
    puff += .16 * dawn * smoothstep(.10 * u, 0., b);
    c = mix(c, puff, smoothstep(0., 1.6 * px, b));
  }
  c = pow(c, vec3(1. / 1.35));
  color = vec4(c + (hash(ivec3(f, 1)) - .5) / 220., 1.);
}`;

export const TOY_V = `#version 300 es
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 tint;
layout(location = 3) in float shade;
layout(location = 4) in vec3 letter;
uniform mat4 model, sunView;
uniform vec4 lens;   // middle on screen, zoom across and up
uniform float far;
out vec3 P, N, T, Q, L;
out float S;
void main() {
  vec4 p = model * vec4(at, 1.);
  P = p.xyz; N = mat3(model) * normal; T = tint; S = shade; L = letter; Q = at;
  float w = far - p.z;
  gl_Position = vec4(p.xy * lens.zw + lens.xy * w, (.5 - p.z * .12) * w, w);
}`;

export const SHADE_V = `#version 300 es
layout(location = 0) in vec3 at;
uniform mat4 model, sunView;
void main() { gl_Position = sunView * model * vec4(at, 1.); }`;
export const SHADE_F = `#version 300 es
precision mediump float;
void main() {}`;

export const TOY_F = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2DShadow;
in vec3 P, N, T, Q, L;
in float S;
uniform mat4 sunView;
uniform sampler2DShadow shadows;
uniform sampler2D letters;
uniform vec3 sun;
uniform float far, dawn, day;
uniform int kind;     // 0 a toy, 1 the planet, 2 polished, 3 a cloud
uniform vec4 face;    // eyes open, smile, looking across and up
uniform vec4 feet[16];
uniform float grown[16];
out vec4 color;
${NOISE}
float oval(vec2 p, vec2 r) {
  float k = length(p / r);
  return (k - 1.) * min(r.x, r.y);
}
float ink(float d) { float w = fwidth(d) * .8; return smoothstep(w, -w, d); }
/** A stroke along a smile: y = lift * x^2, for |x| < half. */
float curve(vec2 p, float half_, float lift, float thick) {
  float x = clamp(p.x, -half_, half_);
  float slope = 2. * lift * x;
  float d = abs(p.y - lift * x * x) / sqrt(1. + slope * slope);
  return max(abs(p.x) > half_ ? length(p - vec2(x, lift * x * x)) : d, 0.) - thick;
}
float coast(vec3 q) {
  float h = noise(q * 2.1 + 4.7) * .7 + noise(q * 4.6 + 9.2) * .22;
  // Sea where the face is, land where things stand.
  float f = smoothstep(.95, .45, length((q.xy - vec2(0., .10)) * vec2(.98, 1.18)) + step(q.z, 0.) * 2.);
  return h - .37 + .33 * smoothstep(.30, .90, q.y) + .10 * smoothstep(-.35, -.9, q.y) - f * .62;
}
void main() {
  vec3 n = normalize(N), v = normalize(vec3(0., 0., far) - P);
  vec3 base = T;
  float gloss = .18, sharp = 26., ao = min(S, 1.), lift = 0.;
  vec3 over = vec3(0.);
  float ink_ = 0.;
  if (kind == 1) {
    vec3 q = normalize(Q);
    float h = coast(q);
    vec3 e = vec3(.012, 0., 0.);
    vec3 slope = vec3(coast(q + e.xyy), coast(q + e.yxy), coast(q + e.yyx)) - h;
    float land = smoothstep(-.004, .010, h);
    float bank_ = smoothstep(.055, .0, abs(h - .012));
    vec3 sea = mix(vec3(.030, .400, .470), vec3(.075, .610, .580), smoothstep(-.32, 0., h));
    sea = mix(sea, vec3(.36, .86, .76), smoothstep(-.050, -.008, h) * .7);
    vec3 grass = mix(vec3(.190, .560, .150), vec3(.400, .740, .190), noise(q * 5. + 2.));
    base = mix(sea, grass, land);
    // The land stands up from the sea like a layer of clay.
    vec3 tilt = mat3(1.) * (slope - q * dot(slope, q)) / e.x;
    n = normalize(n - tilt * bank_ * .55);
    gloss = mix(.40, .10, land); sharp = mix(130., 18., land);
    for (int i = 0; i < 16; i++) ao *= 1. - .42 * grown[i] * exp(-dot(q - feet[i].xyz, q - feet[i].xyz) / (feet[i].w * feet[i].w));
    if (q.z > 0.) {
      // The face from the app's own picture.
      vec2 p = q.xy;
      float open = face.x;
      for (int i = 0; i < 2; i++) {
        float side = i == 0 ? -1. : 1.;
        vec2 c = p - vec2(side * .315, .275);
        vec2 cheek = p - vec2(side * .565, .045);
        base = mix(base, vec3(1., .30, .38), .62 * smoothstep(1.25, .25, length(cheek / vec2(.155, .105))));
        vec2 r = vec2(.118, .150 * max(open, .02));
        float lid = ink(curve(c - vec2(0., -.03), .105, 2.6, .017)) * smoothstep(.22, .06, open);
        float eye = ink(oval(c, r)) * smoothstep(.06, .20, open);
        vec2 g = c - face.zw * .030;
        vec3 iris = mix(vec3(.030, .018, .075), vec3(.150, .085, .330), smoothstep(.02, -.15, g.y));
        float shine = ink(oval(g - vec2(.036, .056 * open), vec2(.040, .044 * open))) + .75 * ink(oval(g - vec2(-.040, -.062 * open), vec2(.020, .022 * open)));
        over = mix(over, mix(iris, vec3(1.), clamp(shine, 0., 1.) * eye), max(eye, lid));
        ink_ = max(ink_, max(eye, lid));
      }
      // Closed it is a sleepy curve, and awake a big open smile.
      vec2 m = p - vec2(0., .045);
      float wide = mix(.085, .172, face.y), deep = .200 * face.y;
      float line = ink(curve(m, wide, mix(1.8, .9, face.y), .016));
      float upper = m.y - .9 * m.x * m.x;
      float mouth = ink(max(upper, oval(m - vec2(0., .03), vec2(wide, max(deep, .01))))) * smoothstep(.1, .35, face.y);
      float tongue = ink(oval(m - vec2(0., -.165), vec2(.105, .085))) * mouth;
      vec3 inside = mix(vec3(.260, .030, .075), vec3(.960, .250, .330), tongue);
      float all = max(line * (1. - mouth) * smoothstep(.5, .2, face.y), mouth);
      over = mix(over, mix(vec3(.030, .018, .075), inside, mouth), all);
      ink_ = max(ink_, all);
    }
  } else if (L.z >= 0.) {
    vec2 uv = vec2((L.x + L.z) / 3., 1. - L.y);
    base = mix(base, vec3(1., .97, .90), texture(letters, uv).r);
  }
  if (kind == 2) { gloss = .85; sharp = 70.; }

  float facing = dot(n, sun);
  vec4 s4 = sunView * vec4(P + n * .018, 1.);
  vec3 s3 = s4.xyz * .5 + .5;
  float lit = 0.;
  for (int i = 0; i < 4; i++) lit += texture(shadows, vec3(s3.xy + (vec2(i & 1, i >> 1) - .5) * .0026, s3.z - .004));
  lit = mix(1., lit * .25, step(s3.z, 1.));
  float wrap = kind == 3 ? .55 : .28;
  float key = clamp((facing + wrap) / (1. + wrap), 0., 1.);
  key *= mix(1., lit, smoothstep(-.05, .2, facing) * .78 + .0);
  vec3 warm = mix(vec3(1., .62, .36), vec3(1., .95, .85), day);
  vec3 above = mix(vec3(.13, .12, .36), vec3(.66, .66, .98), dawn);
  vec3 below = mix(vec3(.07, .05, .20), vec3(.72, .46, .66), dawn);
  vec3 fill = mix(below, above, n.y * .5 + .5) * .62;
  vec3 c = base * (fill * ao + warm * key * 1.12 * mix(.72, 1., ao));
  // Light that soaks in and comes out redder, as in wax or a child's cheek.
  c += base * vec3(1., .36, .22) * smoothstep(.34, 0., abs(facing + .04)) * .20 * mix(.5, 1., day);
  if (S > 1.5) c = mix(c, base * 1.25, mix(.95, .55, dawn));
  float edge = 1. - max(dot(n, v), 0.);
  float back = smoothstep(.25, -.6, sun.z);
  c += mix(vec3(.50, .56, 1.) * .22 * dawn, vec3(1., .62, .36) * .95, back) * pow(edge, 3.) * mix(1., smoothstep(-.3, .9, dot(normalize(n.xy + 1e-4), normalize(sun.xy))), back);
  c = mix(c, over * mix(.55, 1., dawn), ink_);
  vec3 h = normalize(sun + v);
  c += warm * pow(max(dot(n, h), 0.), sharp) * gloss * lit * (1. - ink_ * .6);
  c = c / (1. + max(max(c.r, c.g), c.b) * .16);
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.);
}`;
