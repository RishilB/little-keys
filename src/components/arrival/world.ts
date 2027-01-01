import { STRIDE, chain, move, size, turnX, turnY, turnZ, type Clay, type Mat } from './clay';
import { LETTERS } from './letters';
import { SHADE_F, SHADE_V, SKY_F, SKY_V, TOY_F, TOY_V } from './shaders';
import { BALLOON, CLOUD, FEET, GLOBE, PUFF, RING, ROCKET, TOYS } from './toys';

/** What one frame shows. Lengths are in CSS pixels, from the top left. */
export interface Shot {
  x: number;
  y: number;
  radius: number;
  /** The sun's angle: -1.57 is straight behind the planet, 1.57 is behind us. */
  sun: number;
  /** Where the sun is seen, in radii from the middle of the planet, and how bright. */
  sunAt: number;
  blaze: number;
  /** Night to morning, 0 to 1. */
  dawn: number;
  /** How much has popped up on the planet, and how awake it is, 0 to 1. */
  grow: number;
  wake: number;
  time: number;
}

type Draw = [clay: Clay, model: Mat, kind: 0 | 1 | 2 | 3];

/** More than this only makes phones hot. */
const MOST_PIXELS = 1_700_000;
const FAR = 9;
const SHADOW = 1024;
const REACH = 2.1;
/** Seconds of joy after a tap. */
const HOP_S = 0.9;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Grows a little too far, then settles. */
const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2);

export class World {
  private gl: WebGL2RenderingContext;
  private sky: WebGLProgram;
  private toy: WebGLProgram;
  private shade: WebGLProgram;
  private places = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  private ranges = new Map<Clay, [from: number, count: number]>();
  private shadows: WebGLFramebuffer;
  private quality = 1;
  private width = 1;
  private height = 1;
  private slow = 0;
  private gaze = [0, 0];
  private pointer: [number, number] | null = null;
  private hopAt = -9;
  private clock = 0;

  /** Throws where the device can't draw it: show the still picture there. */
  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
    if (!gl) throw new Error('No WebGL here');
    this.gl = gl;
    this.sky = this.program(SKY_V, SKY_F);
    this.toy = this.program(TOY_V, TOY_F);
    this.shade = this.program(SHADE_V, SHADE_F);

    const points: number[] = [-1, -1, 0, 3, -1, 0, -1, 3, 0];
    points.length = STRIDE * 3;
    points.fill(0, 9);
    // The sky's one big triangle first.
    [[-1, -1], [3, -1], [-1, 3]].forEach(([x, y], i) => points.splice(i * STRIDE, 3, x, y, 0));
    for (const clay of new Set([GLOBE, RING, CLOUD, ROCKET, BALLOON, PUFF, ...TOYS.map((t) => t.clay)])) {
      this.ranges.set(clay, [points.length / STRIDE, clay.points.length / STRIDE]);
      for (const n of clay.points) points.push(n);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    let from = 0;
    [3, 3, 3, 1, 3].forEach((count, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, count, gl.FLOAT, false, STRIDE * 4, from * 4);
      from += count;
    });

    const depth = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, depth);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW, SHADOW, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    this.shadows = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadows);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, this.letters());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);

    gl.useProgram(this.toy);
    gl.uniform1i(this.at(this.toy, 'shadows'), 0);
    gl.uniform1i(this.at(this.toy, 'letters'), 1);
    gl.uniform4fv(this.at(this.toy, 'feet'), FEET);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
  }

  private program(vertex: string, fragment: string): WebGLProgram {
    const { gl } = this;
    const made = gl.createProgram()!;
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, text);
      gl.compileShader(shader);
      gl.attachShader(made, shader);
    }
    gl.linkProgram(made);
    if (!gl.getProgramParameter(made, gl.LINK_STATUS)) {
      throw new Error((gl.getAttachedShaders(made) ?? []).map((s) => gl.getShaderInfoLog(s)).join('\n') || 'The world could not be drawn');
    }
    this.places.set(made, new Map());
    return made;
  }

  private at(program: WebGLProgram, name: string) {
    const known = this.places.get(program)!;
    if (!known.has(name)) known.set(name, this.gl.getUniformLocation(program, name));
    return known.get(name)!;
  }

  /** A, B and C for the toy blocks. */
  private letters(): HTMLCanvasElement {
    const sheet = document.createElement('canvas');
    sheet.width = 768;
    sheet.height = 256;
    const pen = sheet.getContext('2d')!;
    pen.strokeStyle = '#fff';
    pen.lineWidth = 22;
    pen.lineCap = pen.lineJoin = 'round';
    ['A', 'B', 'C'].forEach((letter, i) => {
      const [wide, d] = LETTERS[letter];
      pen.setTransform(1.25, 0, 0, 1.25, i * 256 + 128 - wide * 0.625, 128 - 62.5);
      pen.stroke(new Path2D(d));
    });
    return sheet;
  }

  resize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    const sharp = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (this.width * this.height))) * this.quality;
    const w = Math.round(this.width * sharp);
    const h = Math.round(this.height * sharp);
    if (this.canvas.width !== w) this.canvas.width = w;
    if (this.canvas.height !== h) this.canvas.height = h;
  }

  /** Tell it how long frames take, and it draws a little softer on a phone that can't keep up. */
  pace(ms: number): void {
    this.slow = ms > 26 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow < 7 || this.quality < 0.5) return;
    this.slow = 0;
    this.quality *= 0.78;
    this.resize(this.width, this.height);
  }

  /** Where a finger or the mouse is, in CSS pixels: the planet looks at it. */
  look(x: number, y: number): void {
    this.pointer = [x, y];
  }

  /** A tap on the planet makes it jump for joy. */
  poke(): void {
    if (this.clock - this.hopAt > HOP_S) this.hopAt = this.clock;
  }

  private scene(shot: Shot): Draw[] {
    const t = shot.time;
    const hop = clamp((t - this.hopAt) / HOP_S);
    const leap = hop < 1 ? Math.sin(hop * Math.PI) * 0.16 : 0;
    const squash = hop < 1 ? 1 + 0.07 * Math.sin(hop * Math.PI * 4) * (1 - hop) : 1;
    const [lookX, lookY] = this.gaze;
    const body = chain(
      move(0, leap + Math.sin(t * 1.1) * 0.012, 0),
      turnZ(Math.sin(t * 0.7) * 0.025),
      turnY(lookX * 0.13),
      turnX(-lookY * 0.09),
      size(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash)),
    );
    const draws: Draw[] = [[GLOBE, body, 1]];
    TOYS.forEach(({ clay, place }, i) => {
      const g = this.grown(shot.grow, i);
      if (g <= 0) return;
      const sway = Math.sin(t * 1.7 + i * 1.9) * 0.022;
      draws.push([clay, chain(body, place, turnZ(sway), size(0.6 * g + 0.4 * Math.min(g, 1), g, 0.6 * g + 0.4 * Math.min(g, 1))), 0]);
    });
    draws.push([RING, chain(move(0, leap * 0.4, 0), turnZ(0.279 + Math.sin(t * 0.8) * 0.012), turnX(0.3 + (hop < 1 ? Math.sin(hop * Math.PI * 3) * 0.05 : 0))), 2]);

    const [bx, by] = [1.3 + Math.sin(t * 0.5) * 0.04, 1.0 + Math.sin(t * 0.9) * 0.035];
    const late = spring(clamp((shot.grow - 0.62) / 0.3));
    if (late > 0) draws.push([BALLOON, chain(move(bx, by, -0.1), turnZ(Math.sin(t * 0.7) * 0.05), size(0.86 * late)), 0]);

    const clouds: [number, number, number, number][] = [[-1.28, 0.66, 0.1, 1.05], [1.16, -0.56, 0.75, 1.15], [-0.95, -0.9, 0.7, 0.95], [-0.62, 1.52, -0.5, 0.8]];
    clouds.forEach(([x, y, z, big], i) => draws.push([CLOUD, chain(move(x + Math.sin(t * 0.23 + i * 2) * 0.07, y + Math.sin(t * 0.6 + i) * 0.012, z), size(big)), 3]));

    // The rocket goes round on a path of its own, with a trail of puffs.
    const orbit = chain(turnZ(-0.36), turnX(0.42));
    const point = (a: number, r = 1.72): [number, number, number] => {
      const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
      return [orbit[0] * x + orbit[8] * z, orbit[1] * x + orbit[9] * z, orbit[2] * x + orbit[10] * z];
    };
    const a = 2.5 - t * 0.62;
    const [p, q] = [point(a), point(a - 0.02)];
    const y = q.map((v, i) => v - p[i]);
    const l = Math.hypot(...y);
    const [ux, uy, uz] = y.map((v) => v / l);
    // Its window faces us.
    let [zx, zy, zz] = [-uz * ux, -uz * uy, 1 - uz * uz];
    const zl = Math.hypot(zx, zy, zz) || 1;
    [zx, zy, zz] = [zx / zl, zy / zl, zz / zl];
    draws.push([ROCKET, chain([uy * zz - uz * zy, uz * zx - ux * zz, ux * zy - uy * zx, 0, ux, uy, uz, 0, zx, zy, zz, 0, ...p, 1], turnY(Math.sin(t * 2) * 0.35), size(1.18)), 0]);
    for (let i = 0; i < 7; i++) {
      // Each puff stays where it was let go, and shrinks.
      const age = (i + ((t * 0.62) / 0.085) % 1) * 0.085;
      draws.push([PUFF, chain(move(...point(a + 0.2 + age, 1.72 + Math.sin(i * 9) * 0.01)), size(0.05 * (1 - age / 0.62) + 0.006)), 3]);
    }
    return draws;
  }

  private grown(grow: number, i: number): number {
    return spring(clamp((grow - TOYS[i].born * 0.66) / 0.34));
  }

  draw(shot: Shot): void {
    const { gl } = this;
    this.clock = shot.time;
    const k = this.canvas.width / this.width;
    const [w, h] = [this.canvas.width, this.canvas.height];
    const cos = Math.cos(shot.sun);
    const sun = [-0.8 * cos, 0.6 * cos, Math.sin(shot.sun)];

    const aim = this.pointer ? [(this.pointer[0] - shot.x) / shot.radius / 2.2, -(this.pointer[1] - shot.y) / shot.radius / 2.2] : [Math.sin(shot.time * 0.45) * 0.6, 0.15 + Math.sin(shot.time * 0.3) * 0.3];
    this.gaze = this.gaze.map((g, i) => g + (Math.max(-1, Math.min(1, aim[i])) * shot.wake - g) * 0.07);

    const hopping = shot.time - this.hopAt < HOP_S;
    const blink = shot.time % 3.9;
    // Opens a little, droops, then wide awake.
    const waking = shot.wake < 0.45 ? Math.sin((shot.wake / 0.45) * Math.PI) * 0.42 : clamp((shot.wake - 0.45) / 0.3);
    const eyes = shot.wake >= 1 && blink < 0.16 ? Math.abs(blink / 0.08 - 1) : hopping ? 0.02 : waking;
    const smile = clamp((shot.wake - 0.4) / 0.5);

    // Where the sun looks from, for the shadows.
    const right = [sun[2], 0, -sun[0]];
    const rl = Math.hypot(...right) || 1;
    const [rx, rz] = [right[0] / rl, right[2] / rl];
    const up = [sun[1] * rz, sun[2] * rx - sun[0] * rz, -sun[1] * rx];
    const view = [rx, up[0], -sun[0], 0, 0, up[1], -sun[1], 0, rz, up[2], -sun[2], 0, 0, 0, 0, 1].map((v, i) => (i === 15 ? 1 : v / REACH));
    const draws = this.scene(shot);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadows);
    gl.viewport(0, 0, SHADOW, SHADOW);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.shade);
    gl.uniformMatrix4fv(this.at(this.shade, 'sunView'), false, view);
    for (const [clay, model, kind] of draws) {
      if (kind === 3) continue;
      gl.uniformMatrix4fv(this.at(this.shade, 'model'), false, model);
      gl.drawArrays(gl.TRIANGLES, ...this.ranges.get(clay)!);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(this.toy);
    const set = (name: string) => this.at(this.toy, name);
    gl.uniformMatrix4fv(set('sunView'), false, view);
    gl.uniform4f(set('lens'), (shot.x / this.width) * 2 - 1, 1 - (shot.y / this.height) * 2, ((2 * shot.radius) / this.width) * FAR, ((2 * shot.radius) / this.height) * FAR);
    gl.uniform1f(set('far'), FAR);
    gl.uniform3f(set('sun'), sun[0], sun[1], sun[2]);
    gl.uniform1f(set('dawn'), shot.dawn);
    gl.uniform1f(set('day'), clamp((shot.sun + 0.1) / 0.7));
    gl.uniform4f(set('face'), eyes, smile, this.gaze[0], this.gaze[1]);
    gl.uniform1fv(set('grown'), TOYS.slice(0, 16).map((_, i) => Math.min(1, this.grown(shot.grow, i))));
    for (const [clay, model, kind] of draws) {
      gl.uniformMatrix4fv(set('model'), false, model);
      gl.uniform1i(set('kind'), kind);
      gl.drawArrays(gl.TRIANGLES, ...this.ranges.get(clay)!);
    }

    gl.useProgram(this.sky);
    const sky = (name: string) => this.at(this.sky, name);
    gl.uniform2f(sky('size'), w, h);
    gl.uniform3f(sky('globe'), shot.x * k, h - shot.y * k, shot.radius * k);
    gl.uniform2f(sky('sunAt'), -0.8 * shot.sunAt, 0.6 * shot.sunAt);
    gl.uniform1f(sky('dawn'), shot.dawn);
    gl.uniform1f(sky('blaze'), shot.blaze);
    gl.uniform1f(sky('time'), shot.time);
    gl.uniform1f(sky('px'), k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Gives the memory back. */
  close(): void {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}
