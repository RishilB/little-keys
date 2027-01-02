import { STOPS, type MoonId, type StopId } from '../../data/space';
import type { Vec } from '../arrival/clay';
import { AHEAD, clamp, ease, journey, journeyTime, mix, type Moment } from './journey';
import { Planets, SUN, newPose, type Ball, type Pose, type Stand } from './planets';
import { Ship, dot, program, unit, type Program } from './ship';
import { picture } from './skins';

/**
 * The window of the rocket: one picture of space that stays open from the map to the last planet.
 * Sky, dust, planets and rocket are all drawn here, so that flying on never needs a new screen.
 */

/** The room a planet has on the screen, in CSS pixels from the top left of the window. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Spot {
  x: number;
  y: number;
  r: number;
}

/** On phones, and tablets held upright, the planet takes the width of the screen and the words float over space. */
export const fills = (): boolean => window.matchMedia('(orientation: portrait), (max-height: 500px)').matches;
/** There, Saturn leans over further, so that its rings fit from corner to corner. */
export const LEANS_ON = 0.5;

/** As big as a planet can be, with its rings, its moons' names and the rocket's circle on the screen. */
export function radiusIn(w: number, h: number, stop: StopId): number {
  if (fills()) {
    if (stop === 'saturn') return Math.min((w / 2 - 6) / 1.68, (h / 2 + 8) / 1.72);
    if (stop === 'uranus') return Math.min(w * 0.39, h / 2 / 1.5);
    if (STOPS.find((s) => s.id === stop)!.moons.length) return Math.min(w * 0.39, (h / 2 - 8) / 1.12);
    return Math.min(w * 0.41, h * 0.47);
  }
  let r = Math.min(h * 0.42, w * 0.38, (w / 2 - 24) / 1.3, 230);
  if (STOPS.find((s) => s.id === stop)!.moons.length) r = Math.min(r, (h / 2 - 34) / 1.34);
  if (stop === 'saturn') r = Math.min(r, (w / 2 - 6) / 2.19);
  if (stop === 'uranus') r = Math.min(r, (h / 2 - 4) / 1.9);
  return Math.max(r, 34);
}

/** Close to a moon, in a room of this size: the moon in front, and its planet large behind it. */
export function closeUp(w: number, h: number, stop: StopId): { moon: Spot; planet: Spot } {
  const r = radiusIn(w, h, stop);
  if (fills()) {
    return {
      moon: { x: w * 0.44, y: h * 0.57, r: Math.min(w * 0.34, h * 0.42) },
      planet: { x: w * 0.84, y: h * 0.12, r: r * (stop === 'saturn' ? 1.3 : 1.25) },
    };
  }
  return { moon: { x: w * 0.42, y: h * 0.57, r: Math.min(w * 0.32, h * 0.37, 260) }, planet: { x: w * 0.78, y: h * 0.2, r: r * 1.15 } };
}

/** The rocket's circle, in planets, and how it leans: round Saturn it goes over the rings rather than through them. */
const CIRCLE = 1.3;
const LEAN: Partial<Record<StopId, [roll: number, tip: number]>> = { saturn: [1.22, 0.32], uranus: [0.12, 0.42] };
const USUAL: [number, number] = [0.16, 0.36];
/** Radians a second, going round quietly. */
const ROUND = 0.42;
const DRIFT = 0.1;
/** Where on its circle it may set off: in front of the planet, so that it never flies through it. */
const DOOR: [number, number] = [0.12 * Math.PI, 0.62 * Math.PI];
/** Where it is on its circle when it has arrived. */
const MET = 0.74 * Math.PI;
const ZOOM_S = 1;
const MOON_S = 1.5;
/** Behind the moon, so that the rocket comes out from there soon after we arrive. */
const HIDDEN = -1.5;
/** How much softer and darker the planet behind a moon is. */
const BEHIND = { soft: 2.2, dim: 0.5 };
/** Calm: one picture fades into the other. */
const FADE_S = 0.8;
const PARKED = 0.32 * Math.PI;
/** How long it waits for a planet that is still being fetched. */
const PATIENCE_S = 8;
/** More pixels than this only make a phone hot. */
const MOST_PIXELS = 2.3e6;

const SKY_FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 screen;
uniform float shift;
uniform sampler2D sky;
out vec4 color;
void main() {
  float most = max(screen.x, screen.y);
  vec2 uv = (gl_FragCoord.xy - screen * .5) / most + .5;
  color = vec4(texture(sky, uv + vec2(shift, 0.)).rgb, 1.);
}`;
const WHOLE_VERTEX = `#version 300 es
layout(location = 0) in vec2 at;
void main() { gl_Position = vec4(at, 0., 1.); }`;

/** Specks of dust close by. They are what makes speed something you can see. */
const DUST_VERTEX = `#version 300 es
layout(location = 0) in vec2 at;
layout(location = 1) in vec3 seed;
uniform vec3 gone, rush;
uniform vec2 screen, middle;
uniform float speed, sharp;
out float glow;
out vec2 q;
vec2 see(vec3 p) { return middle + p.xy / max(p.z, .06) * max(screen.x, screen.y) * .62; }
void main() {
  // Each speck comes round again when it has gone by.
  vec3 f = fract(seed + gone);
  vec3 p = vec3((f.xy - .5) * 2.2, f.z);
  vec2 head = see(p), tail = see(p - rush * .05 * speed);
  vec2 line = tail - head;
  float far = length(line);
  vec2 dir = far > .5 ? line / far : vec2(1., 0.);
  float size = sharp * clamp(.20 / (p.z + .12), .5, 1.6);
  vec2 corner = mix(head, tail, at.y * .5 + .5) + dir * at.y * size + vec2(-dir.y, dir.x) * at.x * size;
  q = at;
  vec3 edge = smoothstep(vec3(0.), vec3(.12), f) * smoothstep(vec3(1.), vec3(.8), f);
  glow = edge.x * edge.y * edge.z * speed * mix(1., .35, clamp(far / (sharp * 90.), 0., 1.));
  gl_Position = vec4(corner / screen * 2. - 1., 0., 1.);
}`;
const DUST_FRAGMENT = `#version 300 es
precision highp float;
in float glow;
in vec2 q;
out vec4 color;
void main() { color = vec4(vec3(.82, .88, 1.) * glow * .75 * (1. - q.x * q.x), 0.); }`;
const SPECKS = 220;

type Doing =
  | { name: 'map' }
  | { name: 'rest' }
  | { name: 'zoom'; out: boolean; at: number; waited: number; spot: Spot; done: () => void }
  | { name: 'moon'; moon: MoonId; from: () => Spot | null; spot: Spot; k: number; out: boolean; done: (() => void) | null }
  | { name: 'fly'; to: StopId; passes: StopId[]; off: boolean; s: number; waited: number; ask?: () => void; asking: boolean; arrived: () => void; begun: number }
  | { name: 'fade'; to: StopId; at: number; ask?: () => void; asking: boolean; arrived: () => void };

interface Craft {
  x: number;
  y: number;
  long: number;
  nose: Vec;
  top: Vec;
  burn: number;
  lit: number;
  behind: boolean;
}

export class SpaceWindow {
  private gl: WebGL2RenderingContext;
  private planets: Planets;
  private ship: Ship;
  private backdrop: Program;
  private dust: Program;
  private specks: WebGLVertexArrayObject;
  private sky: WebGLTexture | null = null;
  private frame = 0;
  private last = performance.now();
  private time = 0;
  private w = 1;
  private h = 1;
  private sharp = 1;
  private quality = 1;
  private slow = 0;

  private doing: Doing = { name: 'map' };
  private stop: StopId = 'earth';
  private boxes = new Map<StopId, Box>();
  private lastBox: Box | null = null;
  private shown = new Map<StopId, Spot>();
  private poses = new Map<Ball, Pose>();
  /** Whoever plays with a planet moves it; otherwise it only drifts. */
  private played: Ball | null = null;
  private round = PARKED;
  /** The same, round a moon. */
  private moonRound = 0;
  private speed = ROUND;
  private burn = 0;
  /** Full turns of the sky, in pictures. */
  private turned = 0;
  private rate = 1;
  private hurried = false;
  private asked = 0;
  private gone: Vec = [0, 0, 0];
  private craft: Craft | null = null;
  private dirty = true;

  /** Called while the map grows into a planet, or shrinks from one: 0 is the map, 1 the planet. */
  onZoom: (k: number, x: number, y: number, scale: number) => void = () => undefined;

  /** Throws where the device can't draw it. */
  constructor(private canvas: HTMLCanvasElement, private calm: boolean) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!gl) throw new Error('No WebGL here');
    this.gl = gl;
    this.planets = new Planets(gl);
    this.ship = new Ship(gl);
    this.backdrop = program(gl, WHOLE_VERTEX, SKY_FRAGMENT);
    this.dust = program(gl, DUST_VERTEX, DUST_FRAGMENT);
    this.specks = gl.createVertexArray()!;
    gl.bindVertexArray(this.specks);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: SPECKS * 3 }, () => Math.random()), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(1, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0.085, 0.095, 0.16, 1);

    const image = new Image();
    image.src = picture('sky');
    void image.decode().then(() => {
      if (gl.isContextLost()) return;
      this.sky = this.planets.texture(image, false);
      // Mirrored where it meets itself, so that there is no seam to see as we turn.
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      this.dirty = true;
      canvas.style.opacity = '1';
    }, () => undefined);
    this.frame = requestAnimationFrame(this.tick);
  }

  close(): void {
    cancelAnimationFrame(this.frame);
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  // ---------- What the screens tell it ----------

  resize(w: number, h: number): void {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    const sharp = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (this.w * this.h))) * this.quality;
    const [pw, ph] = [Math.round(this.w * sharp), Math.round(this.h * sharp)];
    this.sharp = pw / this.w;
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.dirty = true;
  }

  /** The room a planet will have, or has. */
  place(stop: StopId, box: Box): void {
    if (box.w < 1 || box.h < 1) return;
    this.boxes.set(stop, box);
    this.lastBox = box;
  }

  poseOf(stop: Ball): Pose {
    if (!this.poses.has(stop)) this.poses.set(stop, newPose(stop));
    return this.poses.get(stop)!;
  }

  play(stop: Ball | null): void {
    this.played = stop;
  }

  get busy(): boolean {
    return this.doing.name !== 'map' && this.doing.name !== 'rest';
  }
  get at(): StopId | null {
    return this.doing.name === 'rest' ? this.stop : null;
  }

  isReady(stop: Ball): boolean {
    return this.planets.isDressed(stop);
  }
  prepare(stop: Ball): Promise<void> {
    return this.planets.dress(stop);
  }

  /** From the map to a planet: both grow together. */
  zoomIn(stop: StopId, spot: Spot, done: () => void): void {
    this.stop = stop;
    this.round = PARKED;
    this.speed = ROUND;
    this.poses.delete(stop);
    this.shown.delete(stop);
    void this.prepare(stop).catch(() => undefined);
    this.doing = { name: 'zoom', out: false, at: 0, waited: 0, spot, done };
  }
  zoomOut(spot: Spot, done: () => void): void {
    this.doing = { name: 'zoom', out: true, at: 0, waited: 0, spot, done };
  }

  /** `ask` is called when there is a question to answer on the way; then it waits for goOn(). */
  fly(to: StopId, arrived: () => void, ask?: () => void): void {
    const order = STOPS.map((s) => s.id);
    const [a, b] = [order.indexOf(this.stop), order.indexOf(to)];
    const passes = order.slice(Math.min(a, b) + 1, Math.max(a, b));
    if (b < a) passes.reverse();
    this.poses.delete(to);
    this.shown.delete(to);
    void this.prepare(to).catch(() => undefined);
    this.hurried = false;
    if (this.calm) {
      this.doing = { name: 'fade', to, at: 0, ask, asking: false, arrived };
      return;
    }
    // One after another, while nothing is near yet.
    void passes.reduce<Promise<void>>((done, stop) => done.then(() => this.prepare(stop)).catch(() => undefined), Promise.resolve());
    this.doing = { name: 'fly', to, passes, off: false, s: 0, waited: 0, ask, asking: false, arrived, begun: this.turned };
  }

  /** Closer, to one of its moons. `from` says where that is on the screen. */
  toMoon(moon: MoonId, from: () => Spot | null, done: () => void): void {
    const spot = from();
    if (this.doing.name !== 'rest' || !spot) return done();
    this.poses.delete(moon);
    this.moonRound = HIDDEN;
    this.doing = { name: 'moon', moon, from, spot, k: 0, out: false, done };
  }
  leaveMoon(done: () => void): void {
    if (this.doing.name !== 'moon') return done();
    this.doing.out = true;
    this.doing.done = done;
  }

  goOn(): void {
    if (this.doing.name === 'fly' || this.doing.name === 'fade') this.doing.asking = false;
  }
  /** Small travellers can't always wait. */
  hurry(): void {
    this.hurried = true;
  }

  /** A tap on the rocket makes it dash round. */
  tapRocket(x: number, y: number): boolean {
    const c = this.craft;
    const { doing } = this;
    if (!(doing.name === 'rest' || (doing.name === 'moon' && !doing.done)) || !c || c.behind || Math.hypot(x - c.x, y - c.y) > Math.max(34, c.long * 0.55)) return false;
    this.speed = this.calm ? ROUND : 4.6;
    this.burn = 1;
    return true;
  }

  // ---------- Every frame ----------

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    const ms = now - this.last;
    this.last = now;
    if (this.gl.isContextLost()) return;
    if (this.doing.name === 'map' && !this.dirty) return;
    const dt = Math.min(ms, 60) / 1000;
    this.time += dt;
    if (this.doing.name !== 'map') this.pace(ms);
    this.dirty = false;
    this.draw(dt);
  };

  /** Draws a little softer on a phone that can't keep up. */
  private pace(ms: number): void {
    if (ms > 200) return;
    this.slow = ms > 26 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow < 9 || this.quality < 0.5) return;
    this.slow = 0;
    this.quality *= 0.8;
    this.resize(this.w, this.h);
  }

  /** A planet at rest, gliding to its place when that moves. */
  private spotOf(stop: StopId, dt: number): Spot {
    const box = this.boxes.get(stop) ?? this.lastBox ?? { x: 0, y: this.h * 0.14, w: this.w, h: this.h * 0.44 };
    const want = { x: box.x + box.w / 2, y: box.y + box.h / 2, r: radiusIn(box.w, box.h, stop) };
    const is = this.shown.get(stop);
    if (!is) {
      this.shown.set(stop, want);
      return want;
    }
    const k = 1 - Math.exp(-dt * 9);
    const next = { x: mix(is.x, want.x, k), y: mix(is.y, want.y, k), r: mix(is.r, want.r, k) };
    this.shown.set(stop, next);
    return next;
  }

  /** The rocket on its circle round a planet. */
  private circling(stop: Ball, { x, y, r }: Spot, whole: number, wide = this.boxes.get(stop as StopId)?.w ?? this.w, round = this.round): Craft {
    const [usual, tip] = LEAN[stop as StopId] ?? USUAL;
    const big = fills();
    const roll = usual - (big && stop === 'saturn' ? LEANS_ON : 0);
    // Closer in where the planet nearly fills the screen, so that it stays in sight.
    const moon = round !== this.round;
    const reach = moon || (big && stop !== 'saturn') ? clamp((wide / 2 - (big ? 30 : 56)) / whole, 1.05, CIRCLE) : CIRCLE;
    const lean = (a: number, b: number, c: number): Vec => [a * Math.cos(roll) - b * Math.sin(roll), a * Math.sin(roll) + b * Math.cos(roll), c];
    const [s, c] = [Math.sin(round), Math.cos(round)];
    const at = lean(-c * reach, -s * Math.sin(tip) * reach, s * Math.cos(tip) * reach);
    const nose = lean(s, -c * Math.sin(tip), c * Math.cos(tip));
    const near = 1 / (1 - at[2] * 0.1);
    // Dark where the planet keeps the Sun off it.
    const along = dot(at, SUN);
    const aside = Math.hypot(...(at.map((v, i) => v - SUN[i] * along) as Vec));
    const lit = along < 0 && stop !== 'sun' ? clamp((aside - 0.85) / 0.3, 0.06, 1) : 1;
    const long = (big ? clamp(whole * 0.52, 56, 120) : clamp(whole * 0.62, 60, 132)) * (r / whole);
    return { x: x + at[0] * r * near, y: y - at[1] * r * near, long: long * near, nose, top: at, burn: this.burn, lit, behind: at[2] < 0 };
  }

  private draw(dt: number): void {
    const { doing, gl } = this;
    for (const [stop, p] of this.poses) {
      if (stop === this.played && (doing.name === 'rest' || doing.name === 'moon')) continue;
      p.turn += this.calm ? 0 : DRIFT * dt;
      p.play *= Math.exp(-dt * 1.5);
    }

    // Round and round, settling down after a dash.
    const leaving = doing.name === 'fly' && !doing.off;
    if (!this.calm && !(doing.name === 'fly' && doing.off)) {
      if (!leaving) this.speed = mix(this.speed, ROUND, 1 - Math.exp(-dt * 0.9));
      this.round = (this.round + this.speed * dt) % (Math.PI * 2);
      this.moonRound += this.speed * dt;
    }
    if (doing.name === 'rest' || doing.name === 'zoom' || doing.name === 'moon') this.burn *= Math.exp(-dt * 1.4);

    this.leaning = doing.name === 'zoom' ? ease(clamp(doing.out ? 1 - doing.at : doing.at)) : 1;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    if (doing.name === 'map') return this.paintSky();
    if (doing.name === 'fly') return this.flying(doing, dt);
    if (doing.name === 'moon') return this.nearMoon(doing, dt);

    if (doing.name === 'rest') {
      const spot = this.spotOf(this.stop, dt);
      this.paintSky();
      this.around(this.stop, spot, this.circling(this.stop, spot, spot.r), 1);
      return;
    }

    if (doing.name === 'zoom') {
      // Waits until it knows where to, and has the planet.
      if (this.lastBox && (doing.out || this.isReady(this.stop) || doing.waited > PATIENCE_S)) doing.at += dt / (this.calm ? 0.5 : ZOOM_S);
      else doing.waited += dt;
      const t = clamp(doing.at);
      const k = doing.out ? 1 - t : t;
      const rest = this.spotOf(this.stop, 1);
      const e = this.calm ? Number(k > 0.5) : ease(k);
      const { spot } = doing;
      const r = spot.r * (rest.r / spot.r) ** e;
      const now = { x: mix(spot.x, rest.x, e), y: mix(spot.y, rest.y, e), r };
      this.paintSky();
      const fade = this.calm ? k : clamp(k * 3.2);
      this.around(this.stop, now, this.circling(this.stop, now, rest.r), fade);
      this.onZoom(k, now.x - (this.calm ? now.x - spot.x : 0), now.y - (this.calm ? now.y - spot.y : 0), this.calm ? 1 : r / spot.r);
      if (t < 1) return;
      this.doing = { name: doing.out ? 'map' : 'rest' };
      this.dirty = true;
      doing.done();
      return;
    }

    // Calm: fade out, wait for the question and the next planet, fade in.
    const half = doing.at < 1;
    if (half) doing.at = Math.min(1, doing.at + dt / FADE_S);
    if (doing.at === 1 && doing.ask) {
      doing.asking = true;
      doing.ask();
      doing.ask = undefined;
    }
    if (!half && !doing.asking) {
      if (this.stop !== doing.to) {
        this.poses.delete(this.stop);
        this.stop = doing.to;
        this.round = PARKED;
      }
      doing.at = Math.min(2, doing.at + dt / FADE_S);
    }
    const spot = this.spotOf(this.stop, dt);
    this.paintSky();
    this.around(this.stop, spot, this.circling(this.stop, spot, spot.r), this.stop === doing.to ? doing.at - 1 : 1 - doing.at);
    if (doing.at < 2) return;
    this.doing = { name: 'rest' };
    doing.arrived();
  }

  /** Gliding up to a moon, resting there, or gliding back. */
  private nearMoon(doing: Extract<Doing, { name: 'moon' }>, dt: number): void {
    const { calm, stop } = this;
    doing.k = clamp(doing.k + ((doing.out ? -1 : 1) * dt) / (calm ? FADE_S : MOON_S));
    const { k } = doing;
    const e = calm ? Number(k > 0.5) : ease(k);
    const fade = calm ? Math.abs(k * 2 - 1) : 1;

    const rest = this.spotOf(stop, dt);
    const box = this.boxes.get(stop) ?? { x: 0, y: 0, w: this.w, h: this.h };
    const close = closeUp(box.w, box.h, stop);
    if (k < 1) doing.spot = doing.from() ?? doing.spot;
    const between = (a: Spot, b: Spot): Spot => ({ x: mix(a.x, box.x + b.x, e), y: mix(a.y, box.y + b.y, e), r: a.r * (b.r / a.r) ** e });
    const planet = between(rest, close.planet);
    const moon = between(doing.spot, close.moon);

    if (doing.out) {
      // Turns back to how it looked from further away.
      const pose = this.poseOf(doing.moon);
      const back = 1 - Math.exp(-dt * 5);
      pose.turn -= Math.sin(pose.turn) * back;
      pose.nod -= pose.nod * back;
      if (e < 0.06) pose.turn = pose.nod = 0;
    }

    this.aside = calm ? 0 : e * 0.05;
    this.paintSky();
    // The rocket stays behind with the planet, and then is there again, coming round the moon.
    const far = this.circling(stop, planet, rest.r);
    const near = this.circling(doing.moon, moon, close.moon.r, close.moon.x * 2, this.moonRound);
    const [farFade, nearFade] = [clamp(1 - e / 0.4) * fade, clamp((e - 0.45) / 0.3) * fade];
    if (far.behind && farFade > 0) this.paintShip(far, farFade);
    this.paintPlanet(stop, planet, fade, { soft: BEHIND.soft * e, dim: mix(1, BEHIND.dim, e) });
    if (!far.behind && farFade > 0) this.paintShip(far, farFade);
    if (near.behind && nearFade > 0) this.paintShip(near, nearFade);
    this.paintBall(doing.moon, moon, fade, this.poseOf(doing.moon));
    if (!near.behind && nearFade > 0) this.paintShip(near, nearFade);
    this.craft = e > 0.5 ? near : far;

    if (!doing.done || k !== Number(!doing.out)) return;
    const { done } = doing;
    doing.done = null;
    if (doing.out) {
      this.aside = 0;
      this.doing = { name: 'rest' };
    }
    done();
  }
  /** The sky moves a little too as we get closer. */
  private aside = 0;

  /** One moment of the flight. */
  private flying(doing: Extract<Doing, { name: 'fly' }>, dt: number): void {
    const { w, h } = this;
    this.rate = mix(this.rate, this.hurried ? 2.6 : 1, 1 - Math.exp(-dt * 4));
    const step = dt * this.rate;
    const passes = doing.passes.length;

    if (!doing.off) {
      // The engine lights, and it hurries round to the near side before it sets off.
      this.burn = Math.min(1, this.burn + step * 1.8);
      this.speed = mix(this.speed, 4.2, 1 - Math.exp(-step * 2.2));
      const a = (this.round + Math.PI * 2) % (Math.PI * 2);
      if (a > DOOR[0] && a < DOOR[1]) {
        doing.off = true;
        this.speed = clamp(this.speed, 0.9, 2.2);
      }
    }
    if (doing.off) {
      const wait = (doing.ask || doing.asking) && doing.s + step >= AHEAD;
      const fetching = !this.isReady(doing.to) && doing.waited < PATIENCE_S;
      if (wait) {
        doing.s = AHEAD;
        if (doing.ask) {
          doing.asking = true;
          this.hurried = false;
          doing.ask();
          doing.ask = undefined;
        }
      } else if (fetching && doing.s >= AHEAD) doing.waited += dt;
      else doing.s += step;
    }
    this.asked = mix(this.asked, doing.asking ? 1 : 0, 1 - Math.exp(-dt * 2.4));

    const end = journeyTime(passes);
    const m: Moment = journey(doing.s, passes);
    const from = this.spotOf(this.stop, dt);
    const to = this.spotOf(doing.to, 1);
    const upright = h > w;

    // Ahead is where the next planet will be; on the way we look from nearer the middle.
    const away = ease(doing.s / 1.6) * (1 - ease((doing.s - (end - 2.6)) / 2.4));
    const look = { x: mix(w * 0.5, upright ? w * 0.5 : w * 0.46, 1), y: h * (upright ? 0.36 : 0.42) };
    const ahead = { x: mix(m.there || doing.s > 1.6 ? to.x : from.x, look.x, away), y: mix(m.there || doing.s > 1.6 ? to.y : from.y, look.y, away) };
    const most = Math.max(w, h);
    this.turned = doing.begun + m.turned;

    this.drift(m, doing.s, dt);
    this.paintSky();
    this.paintDust(ahead, m.speed);

    // Planets slide with the sky as we turn: by one whole picture of it.
    const old: Spot = { x: ahead.x - m.turned * most, y: ahead.y, r: from.r / m.behind };
    const next: Spot = { x: ahead.x + (1 - m.turned) * most, y: ahead.y, r: to.r / m.ahead };
    const craft = this.steer(doing, m, old, next, from.r, to.r, step);
    this.craft = craft;
    if (craft.behind) this.paintShip(craft, 1);
    if (m.turned < 1) this.dotOrPlanet(this.stop, old, 1);
    this.dotOrPlanet(doing.to, next, clamp(m.turned * 3 - 1.4));

    // The furthest first, so that near ones go in front.
    for (let i = passes - 1; i >= 0; i--) {
      const { near, clear } = m.passing[i];
      if (near <= 0) continue;
      const r = Math.min(near, 9) * Math.min(w, h) * 0.34;
      const side = i % 2 ? -1 : 1;
      this.dotOrPlanet(doing.passes[i], { x: ahead.x + side * r * 2.5, y: ahead.y - r * (i % 2 ? 0.5 : 0.9), r }, clear);
    }

    if (!craft.behind) this.paintShip(craft, 1);

    if (doing.s < end) return;
    this.poses.delete(this.stop);
    this.stop = doing.to;
    this.turned = Math.round(this.turned);
    this.asked = 0;
    this.burn = 0;
    this.doing = { name: 'rest' };
    const order = STOPS.map((s) => s.id);
    const i = order.indexOf(this.stop);
    this.planets.keep(order.slice(Math.max(0, i - 1), i + 2));
    doing.arrived();
  }

  /** From its circle, out towards us, round, and away into the distance; then the same in the other order. */
  private steer(doing: Extract<Doing, { name: 'fly' }>, m: Moment, old: Spot, next: Spot, fromR: number, toR: number, step: number): Craft {
    const { w, h, time } = this;
    const { s } = doing;
    const end = journeyTime(doing.passes.length);
    const small = Math.min(w, h);
    const upright = h > w;

    if (doing.off) {
      if (m.there) {
        // So that it meets its circle in front of the planet, already going round.
        const left = Math.max(0, end - s);
        this.round = MET - (ROUND * left + 0.28 * left * left);
        this.speed = ROUND;
      } else this.round += this.speed * step * 0.6;
    }
    const circle = m.there ? this.circling(doing.to, next, toR) : this.circling(this.stop, old, fromR);

    const turn = mix(0.55, Math.PI - 0.16, ease((s - 0.7) / 2));
    const climb = mix(0.16, 0.5, ease((s - 0.9) / 1.8));
    const sway = Math.sin(time * 0.9) * 0.05;
    const nose: Vec = unit([Math.sin(turn + sway) * Math.cos(climb), Math.sin(climb + Math.sin(time * 0.7) * 0.04), Math.cos(turn + sway) * Math.cos(climb)]);
    // Leans into the turn, as anything that flies does.
    const bank = Math.sin(Math.PI * ease((s - 0.6) / 2.4)) * 0.7 + Math.sin(time * 0.5) * 0.16;
    const top: Vec = [Math.sin(bank), Math.cos(bank), 0.15];
    const ask = this.asked;
    const free = {
      x: mix(w * (upright ? 0.5 : 0.52), w * (upright ? 0.76 : 0.14), ask) + Math.sin(time * 0.8) * small * 0.014,
      y: mix(h * (upright ? 0.66 : 0.72), h * (upright ? 0.8 : 0.84), ask) + Math.sin(time * 1.1) * small * 0.012,
      long: small * mix(upright ? 0.46 : 0.4, upright ? 0.3 : 0.24, ask),
    };

    const c = m.circling;
    this.burn = mix(m.burn, m.burn * 0.8, ask);
    return {
      x: mix(free.x, circle.x, c),
      y: mix(free.y, circle.y, c),
      long: free.long * (circle.long / free.long) ** c,
      nose: unit([0, 1, 2].map((i) => mix(nose[i], circle.nose[i], c)) as Vec),
      top: unit([0, 1, 2].map((i) => mix(top[i], unit(circle.top)[i], c)) as Vec),
      burn: this.burn,
      lit: mix(1, circle.lit, c),
      // Until it sets off it can still be on the far side.
      behind: !doing.off && circle.behind,
    };
  }

  private drift(m: Moment, s: number, dt: number): void {
    const turn = mix(0.55, Math.PI, ease((s - 0.7) / 2));
    this.rush = [-Math.sin(turn), 0, Math.cos(turn)];
    const far = m.speed * dt * this.rate * 0.62;
    this.gone = [this.gone[0] + this.rush[0] * far * 0.6, this.gone[1], this.gone[2] + this.rush[2] * far];
  }
  private rush: Vec = [0, 0, 1];
  /** On the map Saturn lies flatter, and it leans over as it grows. */
  private leaning = 1;

  // ---------- Painting ----------

  private paintSky(): void {
    const { gl, backdrop } = this;
    if (!this.sky) return;
    gl.useProgram(backdrop.made);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sky);
    gl.uniform1i(backdrop.at('sky'), 0);
    gl.uniform2f(backdrop.at('screen'), this.canvas.width, this.canvas.height);
    gl.uniform1f(backdrop.at('shift'), (this.turned + this.aside) % 2);
    this.planets.cover();
  }

  private paintDust({ x, y }: { x: number; y: number }, speed: number): void {
    const { gl, dust } = this;
    if (speed < 0.01) return;
    gl.useProgram(dust.made);
    gl.bindVertexArray(this.specks);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform3f(dust.at('gone'), ...this.gone);
    gl.uniform3f(dust.at('rush'), ...this.rush);
    gl.uniform2f(dust.at('screen'), this.canvas.width, this.canvas.height);
    gl.uniform2f(dust.at('middle'), x * this.sharp, (this.h - y) * this.sharp);
    gl.uniform1f(dust.at('speed'), speed * Math.min(1.5, this.rate));
    gl.uniform1f(dust.at('sharp'), this.sharp);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, SPECKS);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  private paintPlanet(stop: StopId, spot: Spot, fade: number, stand?: Stand): void {
    const pose = this.poseOf(stop);
    const roll = stop === 'saturn' && fills() ? pose.roll - LEANS_ON * this.leaning : pose.roll;
    this.paintBall(stop, spot, fade, { ...pose, roll }, stand);
  }

  private paintBall(ball: Ball, { x, y, r }: Spot, fade: number, pose: Pose, stand?: Stand): void {
    this.planets.draw(ball, pose, x * this.sharp, (this.h - y) * this.sharp, r * this.sharp, fade, this.time, stand);
  }

  /** Too small to see as a ball, a planet shines like a star. */
  private dotOrPlanet(stop: StopId, spot: Spot, fade: number): void {
    if (fade <= 0) return;
    this.paintPlanet(stop, spot, fade);
    const shine = clamp(1 - (spot.r - 1.5) / 9) * fade;
    if (shine > 0) this.ship.glow(spot.x * this.sharp, (this.h - spot.y) * this.sharp, (13 + spot.r * 2) * this.sharp, TINT[stop] ?? [0.8, 0.88, 1], shine);
  }

  private paintShip(c: Craft, fade: number): void {
    this.ship.draw({ ...c, x: c.x * this.sharp, y: (this.h - c.y) * this.sharp, long: c.long * this.sharp, fade }, SUN, this.time);
  }

  private around(stop: StopId, spot: Spot, craft: Craft, fade: number): void {
    this.craft = craft;
    if (craft.behind) this.paintShip(craft, fade);
    this.paintPlanet(stop, spot, fade);
    if (!craft.behind) this.paintShip(craft, fade);
  }
}

/** The colour of each planet as a dot. */
const TINT: Partial<Record<StopId, Vec>> = {
  sun: [1, 0.75, 0.35], venus: [1, 0.9, 0.68], earth: [0.55, 0.78, 1], mars: [1, 0.58, 0.38],
  jupiter: [1, 0.86, 0.7], saturn: [1, 0.88, 0.62], uranus: [0.68, 0.95, 1], neptune: [0.45, 0.65, 1],
};
