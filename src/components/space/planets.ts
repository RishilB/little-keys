import { roomOf, type StopId } from '../../data/space';
import { program, type Program } from './ship';
import { loadSkin, type Skin } from './skins';

/**
 * Lights and spins the planets. What it is made of was painted beforehand and waits in
 * public/space: here it is only wrapped round a ball and lit, which is little work for a phone.
 */

export interface Pose {
  /** Turned round its own axis, and tipped towards us, in radians. */
  turn: number;
  nod: number;
  /** Rolled over sideways: only Uranus does that. */
  roll: number;
  /** Where the Sun is, going round the planet: 0 is the usual place, and pi the far side. */
  sun: number;
  /** What the child set off, from 0 to 1 and back: a glow, clear clouds, a stirred storm, or a ring that rings. */
  play: number;
}

interface Looks {
  lean: [roll: number, nod: number];
  air?: [red: number, green: number, blue: number, amount: number];
  /** How gently day turns into night. */
  dusk: number;
  rich: number;
  /** Bumps in the ground. */
  rough?: number;
  /** Thick air: the edge is darker. */
  deep?: boolean;
  rings?: 1 | 2;
}

const LOOKS: Record<StopId, Looks> = {
  sun: { lean: [-0.12, 0.1], dusk: 1, rich: 1 },
  mercury: { lean: [-0.12, 0.1], dusk: 0.1, rich: 1.22, rough: 1 },
  venus: { lean: [-0.12, 0.1], air: [1, 0.82, 0.52, 0.5], dusk: 0.16, rich: 1.08 },
  earth: { lean: [-0.38, 0.18], air: [0.28, 0.55, 1, 0.85], dusk: 0.16, rich: 1.04, rough: 0.18 },
  mars: { lean: [-0.4, 0.16], air: [1, 0.62, 0.42, 0.28], dusk: 0.16, rich: 1.08, rough: 1 },
  jupiter: { lean: [-0.05, 0.05], dusk: 0.1, rich: 1.22, deep: true },
  saturn: { lean: [-0.3, 0.36], dusk: 0.1, rich: 1.22, deep: true, rings: 1 },
  uranus: { lean: [-1.44, 0.5], air: [0.55, 0.92, 1, 0.5], dusk: 0.16, rich: 1.22, deep: true, rings: 2 },
  neptune: { lean: [-0.12, 0.1], air: [0.3, 0.52, 1, 0.5], dusk: 0.16, rich: 1.22, deep: true },
};

const KINDS: StopId[] = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

const VERTEX = `#version 300 es
layout(location = 0) in vec2 at;
void main() { gl_Position = vec4(at, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform float radius, edge, fade, dusk, rich, rough, play, time, wide;
uniform vec2 middle;
uniform int kind, rings;
uniform bool deep;
uniform vec3 sun;
uniform vec4 air;
uniform mat3 body;
uniform sampler2D skin, slope, extra, ringed;
out vec4 color;
float hash(ivec2 c) {
  uvec2 v = uvec2(c + 4096) * uvec2(1597334673u, 3812015801u);
  uint n = (v.x ^ v.y) * 1597334673u;
  n ^= n >> 15; n *= 2246822519u; n ^= n >> 13;
  return float(n >> 8) / 16777215.;
}
float noise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + ivec2(1, 0)), f.x), mix(hash(i + ivec2(0, 1)), hash(i + ivec2(1, 1)), f.x), f.y);
}
vec2 place(vec3 q) { return vec2(atan(q.x, q.z) / 6.2831853 + .5, asin(clamp(q.y, -1., 1.)) / 3.1415927 + .5); }
/** The rings at this many radii from the middle: their colour, and how much they hide. */
vec4 band(float r) {
  if (rings == 1) {
    float u = (r - 1.2) / 1.1;
    if (u < .005 || u > .995) return vec4(0.);
    return vec4(pow(textureLod(ringed, vec2(u, .25), 0.).rgb, vec3(2.2)), textureLod(ringed, vec2(u, .75), 0.).r);
  }
  return vec4(.42, .52, .55, smoothstep(.014, .004, abs(r - 1.64)) * .25 + smoothstep(.018, .007, abs(r - 1.95)) * .5);
}
void main() {
  vec2 p = (gl_FragCoord.xy - middle) / radius;
  float far = length(p), px = 1. / radius;
  vec3 axis = body[1];
  vec4 o = vec4(0.);
  float z = far < 1. ? sqrt(1. - far * far) : -9.;
  if (far < 1.) {
    vec3 n = vec3(p, z), q = transpose(body) * n;
    if (kind == 5 && play > 0.) {
      // Stirs the red spot round and round.
      vec3 s = normalize(vec3(.34, -.385, .86));
      float a = play * 10. * smoothstep(.78, .05, length(q - s));
      q = q * cos(a) + cross(s, q) * sin(a) + s * dot(s, q) * (1. - cos(a));
    }
    float lod = max(0., log2(wide / 6.2831853 * px));
    vec2 uv = place(q);
    vec3 base = textureLod(skin, uv, lod).rgb, c;
    if (kind == 0) {
      // The surface simmers.
      base = mix(base, textureLod(skin, place(normalize(q + .030 * sin(q.yzx * 9. + time * .5))), lod).rgb, .6) * 2.;
      c = base * mix(.55, 1.45, pow(z, .45)) + vec3(1., .30, .03) * pow(1. - z, 3.) * .55;
      c *= 1.25 + play * 1.1;
      c = 1. - exp(-c * 1.18);
    } else {
      if (kind == 2 && play > 0.) {
        float cloud = dot(base, vec3(.33));
        base = mix(base, textureLod(extra, uv, lod).rgb, smoothstep(0., .35, play * 1.35 - cloud));
      }
      vec3 m = n;
      if (rough > 0.) {
        float up = max(0., lod - .58);
        vec2 half_ = vec2(uv.x, uv.y * .5);
        vec2 g = vec2(textureLod(slope, half_ + vec2(0., .5), up).r, textureLod(slope, half_, up).r) * 2. - 1.;
        vec3 east = normalize(vec3(q.z, 0., -q.x) + 1e-5);
        m = normalize(n - body * (east * g.x + cross(q, east) * g.y) * rough);
      }
      float lit = 1.;
      if (rings == 1) {
        float t = -dot(n, axis) / dot(sun, axis);
        if (t > 0.) lit = 1. - band(length(n + sun * t)).a * .72;
      }
      float facing = dot(n, sun);
      float key = max(dot(m, sun), 0.) * smoothstep(-dusk * .4, dusk, facing);
      if (kind == 1) key = pow(key, .85);
      c = base * (vec3(1., .975, .94) * key * lit * 1.42 + vec3(.022, .027, .046));
      c = mix(c, air.rgb * smoothstep(-.18, .35, facing) * .95, pow(1. - z, 3.4) * air.a);
      if (kind == 3) {
        float sea = smoothstep(.02, .10, base.b - base.r) * smoothstep(.55, .30, base.g);
        c += vec3(1., .93, .80) * pow(max(dot(n, normalize(sun + vec3(0., 0., 1.))), 0.), 70.) * sea * .55;
        c += textureLod(extra, uv, max(0., lod - .6)).rgb * smoothstep(.08, -.16, facing) * 1.6;
      }
      if (deep) c *= mix(.60, 1., pow(z, .45));
      c = 1. - exp(-c * 1.18);
      c = max(mix(vec3(dot(c, vec3(.3, .59, .11))), c, rich), 0.);
    }
    o = vec4(c, 1.) * smoothstep(1., 1. - px * 1.5, far);
  }
  if (far > 1. - px * 2.) {
    float d = max(far - 1., 0.), fade = smoothstep(edge, edge - .25, far);
    vec4 h = vec4(0.);
    if (kind == 0) {
      float a = atan(p.y, p.x), ray = noise(vec2(cos(a), sin(a)) * 7. + vec2(d * 2. - time * .15, 3.));
      float s = exp(-d * mix(4.2, 2.6, play)) * mix(.45, 1., ray) * (.75 + play * .35) + exp(-d * 19.) * .6;
      h = vec4(1., .55, .132, 1.) * clamp(s, 0., 1.) * fade;
    } else if (air.a > 0.) {
      float side = smoothstep(-.35, .6, dot(normalize(p), normalize(sun.xy + 1e-4)) * .75 + sun.z * .35);
      h = vec4(air.rgb, 1.) * exp(-d * 30.) * (kind == 3 ? .75 : .30) * side * fade;
    }
    o += h * (1. - o.a);
  }
  if (rings > 0 && abs(axis.z) > .01) {
    vec3 r = vec3(p, -dot(p, axis.xy) / axis.z);
    float across = length(r);
    vec4 b = band(across);
    if (b.a > 0. && (r.z > z || far >= 1.)) {
      float s = dot(r, sun), sh = s < 0. ? smoothstep(1.015, .985, length(r - sun * s)) : 0.;
      vec3 c = b.rgb * mix(1.55, .035, sh);
      // A bright wave runs outwards when the rings are rung.
      if (rings == 1 && play > 0.) c += vec3(1., .86, .55) * exp(-pow((across - mix(1.2, 2.5, 1. - play)) / .09, 2.)) * 1.6;
      c = 1. - exp(-c * 1.18);
      o = vec4(c * b.a, b.a) + o * (1. - b.a);
    }
  }
  vec3 c = o.a > 0. ? o.rgb / o.a : vec3(0.);
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)) * o.a, o.a) * fade;
}`;

type Mat3 = number[];
const mul = (a: Mat3, b: Mat3): Mat3 =>
  Array.from({ length: 9 }, (_, i) => [0, 1, 2].reduce((sum, k) => sum + a[k * 3 + (i % 3)] * b[Math.floor(i / 3) * 3 + k], 0));
const aboutX = (a: number): Mat3 => [1, 0, 0, 0, Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a)];
const aboutY = (a: number): Mat3 => [Math.cos(a), 0, -Math.sin(a), 0, 1, 0, Math.sin(a), 0, Math.cos(a)];
const aboutZ = (a: number): Mat3 => [Math.cos(a), Math.sin(a), 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 1];

/** Where the light comes from, seen from any planet at rest. */
export const SUN = [-0.62, 0.36, 0.72].map((v) => v / Math.hypot(0.62, 0.36, 0.72)) as [number, number, number];

interface Dressed {
  textures: Partial<Record<keyof Skin, WebGLTexture>>;
  wide: number;
}
const PARTS: (keyof Skin)[] = ['skin', 'slope', 'extra', 'ringed'];

export const newPose = (stop: StopId): Pose => ({ turn: stop === 'earth' ? -0.6 : 0, nod: 0, roll: 0, sun: 0, play: 0 });

/** Draws any planet, anywhere on the screen. */
export class Planets {
  private paint: Program;
  private whole: WebGLVertexArrayObject;
  private dressed = new Map<StopId, Dressed>();
  private dressing = new Map<StopId, Promise<void>>();

  constructor(private gl: WebGL2RenderingContext) {
    this.paint = program(gl, VERTEX, FRAGMENT);
    this.whole = gl.createVertexArray()!;
    gl.bindVertexArray(this.whole);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  /** Covers the whole canvas with whatever program is in use. */
  cover(): void {
    this.gl.bindVertexArray(this.whole);
    this.gl.drawArrays(this.gl.TRIANGLES, 0, 3);
  }

  isDressed(stop: StopId): boolean {
    return this.dressed.has(stop);
  }

  /** Fetches a planet's pictures; rejects when one is missing. */
  dress(stop: StopId): Promise<void> {
    const known = this.dressing.get(stop);
    if (known) return known;
    const ready = loadSkin(stop).then((pictures) => {
      const { gl } = this;
      if (gl.isContextLost()) throw new Error('The drawing was lost');
      const textures: Dressed['textures'] = {};
      for (const part of PARTS) {
        const picture = pictures[part];
        if (!picture) continue;
        textures[part] = this.texture(picture, part === 'skin' || part === 'extra');
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, part === 'ringed' ? gl.CLAMP_TO_EDGE : gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      this.dressed.set(stop, { textures, wide: pictures.skin.naturalWidth });
    });
    this.dressing.set(stop, ready);
    ready.catch(() => this.dressing.delete(stop));
    return ready;
  }

  /** `light` turns its colours into light, for the sums that are done with them. */
  texture(picture: HTMLImageElement, light: boolean): WebGLTexture {
    const { gl } = this;
    const made = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, light ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, picture);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    return made;
  }

  /** Gives back the memory of all but these. */
  keep(stops: StopId[]): void {
    for (const [stop, { textures }] of this.dressed) {
      if (stops.includes(stop)) continue;
      Object.values(textures).forEach((t) => this.gl.deleteTexture(t));
      this.dressed.delete(stop);
      this.dressing.delete(stop);
    }
  }

  /** x, y and r are in pixels of the canvas, up from its foot. */
  draw(stop: StopId, { turn, nod, roll, sun, play }: Pose, x: number, y: number, r: number, fade: number, time: number): void {
    const { gl, paint } = this;
    const dressed = this.dressed.get(stop);
    if (!dressed || r < 0.4 || fade <= 0) return;
    const room = roomOf(stop);
    const reach = Math.ceil(r * room) + 1;
    const [w, h] = [gl.drawingBufferWidth, gl.drawingBufferHeight];
    const [x0, y0, x1, y1] = [Math.max(0, x - reach), Math.max(0, y - reach), Math.min(w, x + reach), Math.min(h, y + reach)].map(Math.round);
    if (x1 <= x0 || y1 <= y0) return;

    const { lean, air = [0, 0, 0, 0], dusk, rich, rough = 0, deep, rings = 0 } = LOOKS[stop];
    gl.useProgram(paint.made);
    PARTS.forEach((part, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, dressed.textures[part] ?? dressed.textures.skin!);
      gl.uniform1i(paint.at(part), i);
    });
    gl.uniform1i(paint.at('kind'), KINDS.indexOf(stop));
    gl.uniform1i(paint.at('rings'), rings);
    gl.uniform1i(paint.at('deep'), deep ? 1 : 0);
    gl.uniform4f(paint.at('air'), ...air);
    gl.uniform2f(paint.at('middle'), x, y);
    for (const [name, value] of Object.entries({ dusk, rich, rough, play, time, fade, radius: r, edge: room, wide: dressed.wide })) gl.uniform1f(paint.at(name), value);
    gl.uniform3f(paint.at('sun'), SUN[0] * Math.cos(sun) - SUN[2] * Math.sin(sun), SUN[1], SUN[0] * Math.sin(sun) + SUN[2] * Math.cos(sun));
    gl.uniformMatrix3fv(paint.at('body'), false, mul(mul(aboutZ(lean[0] + roll), aboutX(lean[1] + nod)), aboutY(turn)));
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(x0, y0, x1 - x0, y1 - y0);
    this.cover();
    gl.disable(gl.SCISSOR_TEST);
  }
}
