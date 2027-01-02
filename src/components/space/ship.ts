import { Clay, STRIDE, chain, move, size, turnX, turnY, type Mat, type Vec } from '../arrival/clay';

/** The rocket, modelled in the round so that it can turn in flight. Its nose is up, its windows face us. */

const WHITE = '#eef0f2';
const RED = '#c9372a';
const STEEL = '#5a616b';
const still = size(1);

/** From the tip to the nozzle, in the model's own measure. */
export const LONG = 0.398;
export const NOZZLE = -0.198;

function model(): Float32Array {
  const ship = new Clay()
    .turned([[0, -0.15], [0.04, -0.15], [0.046, -0.135], [0.05, -0.06], [0.05, 0.045], [0.0475, 0.085]], still, { color: WHITE }, 40)
    .turned([[0.0476, 0.085], [0.043, 0.118], [0.034, 0.152], [0.022, 0.18], [0.01, 0.196], [0, 0.2]], still, { color: RED }, 40)
    .turned([[0.0502, -0.118], [0.0512, -0.116], [0.0512, -0.088], [0.0502, -0.086]], still, { color: RED }, 40)
    .turned([[0.048, 0.078], [0.0492, 0.08], [0.049, 0.088], [0.047, 0.09]], still, { color: STEEL }, 40)
    .turned([[0.0503, -0.03], [0.0508, -0.0295], [0.0508, -0.0275], [0.0503, -0.027]], still, { color: '#9aa2ab' }, 40)
    .turned([[0, -0.152], [0.02, -0.152], [0.022, -0.16], [0.03, -0.18], [0.036, -0.198], [0.033, -0.198], [0.018, -0.16]], still, { color: '#3b4048' }, 32);
  for (const y of [0.05, 0.012]) {
    ship
      .ball(chain(move(0, y, 0.0485), size(0.015, 0.015, 0.0045)), { color: '#8c949e' }, 20)
      .ball(chain(move(0, y, 0.0505), size(0.011, 0.011, 0.0045)), { color: '#16324f' }, 20);
  }
  const swept: Mat = [1, -0.62, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (let i = 0; i < 4; i++) {
    ship.box([0.027, 0.046, 0.0035], 0.003, chain(turnY((i * Math.PI) / 2 + 0.62), move(0.06, -0.132, 0), swept), { color: RED });
  }
  // The two little engines that steer it.
  for (const side of [-1, 1]) ship.ball(chain(turnX(0), move(side * 0.049, -0.055, 0), size(0.006, 0.012, 0.009)), { color: STEEL }, 12);
  return new Float32Array(ship.points);
}

const VERTEX = `#version 300 es
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 tint;
uniform mat3 body;
uniform vec2 middle, screen;
uniform float long_;
out vec3 n, paint;
out float foot;
void main() {
  vec3 p = body * at;
  n = body * normal;
  paint = tint;
  foot = at.y;
  // A little perspective, so that the end nearest us is bigger.
  vec2 px = middle + p.xy * long_ / (1. - p.z * .9);
  gl_Position = vec4(px / screen * 2. - 1., -p.z * 2., 1.);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec3 n, paint;
in float foot;
uniform vec3 sun;
uniform float lit, burn, fade;
out vec4 color;
void main() {
  vec3 m = normalize(n);
  vec3 c = paint * (vec3(1., .975, .94) * max(dot(m, sun), 0.) * 1.5 * lit + vec3(.06, .075, .13));
  c += pow(max(dot(m, normalize(sun + vec3(0., 0., 1.))), 0.), 60.) * .55 * lit;
  c += vec3(.25, .34, .6) * .3 * pow(1. - max(m.z, 0.), 3.) * mix(.35, 1., lit);
  // Its own fire shines on the fins.
  c += paint * vec3(1., .55, .2) * burn * smoothstep(-.06, -.2, foot) * .9;
  c = 1. - exp(-c * 1.2);
  color = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.) * fade;
}`;

/** Light that adds to what is behind it: the flame, the engine's glow, and far planets that are only dots. */
const LIGHT_VERTEX = `#version 300 es
layout(location = 0) in vec2 at;
uniform vec2 middle, along, across, screen;
out vec2 q;
void main() {
  q = at;
  gl_Position = vec4((middle + along * at.y + across * at.x) / screen * 2. - 1., 0., 1.);
}`;

const LIGHT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 q;
uniform vec3 tint;
uniform float power, time;
uniform bool flame;
out vec4 color;
void main() {
  if (flame) {
    // q.y goes from just inside the nozzle to the tip of the fire.
    float t = q.y * .5 + .5;
    float lick = sin(time * 31. + t * 9.) * .05 + sin(time * 47. - t * 15.) * .035;
    float wide = mix(.42, .05, pow(t, .8)) * (1. + lick * 2.);
    float d = abs(q.x + lick * t) / wide;
    float body = exp(-d * d * 1.6) * smoothstep(0., .1, t) * pow(1. - t, 1.15 - lick * 2.);
    float core = exp(-d * d * 6.) * smoothstep(0., .06, t) * pow(1. - t, 3.);
    vec3 c = mix(vec3(1., .32, .05), vec3(1., .72, .28), pow(1. - t, 1.5)) * body * 1.5 + vec3(1., .95, .8) * core * 1.3;
    color = vec4(c * power, 0.);
  } else {
    float d = length(q);
    float glow = exp(-d * d * 7.) * .7 + exp(-d * d * 60.);
    color = vec4(tint * glow * power * smoothstep(1., .6, d), 0.);
  }
}`;

export const program = (gl: WebGL2RenderingContext, vertex: string, fragment: string) => {
  const made = gl.createProgram()!;
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(made, shader);
  }
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error((gl.getAttachedShaders(made) ?? []).map((s) => gl.getShaderInfoLog(s)).join('\n') || 'Space could not be drawn');
  }
  const places = new Map<string, WebGLUniformLocation | null>();
  return {
    made,
    at: (name: string) => {
      if (!places.has(name)) places.set(name, gl.getUniformLocation(made, name));
      return places.get(name)!;
    },
  };
};
export type Program = ReturnType<typeof program>;

export const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (v: Vec): Vec => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export interface Flying {
  /** In pixels of the canvas, up from its foot. */
  x: number;
  y: number;
  /** From tip to nozzle when seen from the side. */
  long: number;
  /** Where its nose points and where its windows face; z is towards us. */
  nose: Vec;
  top: Vec;
  burn: number;
  lit: number;
  fade: number;
}

export class Ship {
  private body: Program;
  private light: Program;
  private shape: WebGLVertexArrayObject;
  private quad: WebGLVertexArrayObject;
  private count: number;

  constructor(private gl: WebGL2RenderingContext) {
    this.body = program(gl, VERTEX, FRAGMENT);
    this.light = program(gl, LIGHT_VERTEX, LIGHT_FRAGMENT);
    const points = model();
    this.count = points.length / STRIDE;
    this.shape = gl.createVertexArray()!;
    gl.bindVertexArray(this.shape);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    for (const i of [0, 1, 2]) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, STRIDE * 4, i * 12);
    }
    this.quad = gl.createVertexArray()!;
    gl.bindVertexArray(this.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }

  private shine(middle: [number, number], along: [number, number], across: [number, number], power: number, tint: Vec, flame: boolean, time: number) {
    const { gl, light } = this;
    gl.useProgram(light.made);
    gl.bindVertexArray(this.quad);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform2f(light.at('screen'), gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(light.at('middle'), ...middle);
    gl.uniform2f(light.at('along'), ...along);
    gl.uniform2f(light.at('across'), ...across);
    gl.uniform3f(light.at('tint'), ...tint);
    gl.uniform1f(light.at('power'), power);
    gl.uniform1f(light.at('time'), time);
    gl.uniform1i(light.at('flame'), flame ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /** A soft round light. */
  glow(x: number, y: number, size: number, tint: Vec, power: number) {
    this.shine([x, y], [0, size], [size, 0], power, tint, false, 0);
  }

  draw({ x, y, long, nose, top, burn, lit, fade }: Flying, sun: Vec, time: number) {
    const { gl, body } = this;
    const scale = long / LONG;
    const h = unit(nose);
    const face = unit([0, 1, 2].map((i) => top[i] - h[i] * dot(h, top)) as Vec);
    const side = cross(h, face);

    const fire = () => {
      if (burn * fade < 0.02) return;
      const near = 1 / (1 - h[2] * NOZZLE * 0.9);
      const [nx, ny] = [x + h[0] * NOZZLE * scale * near, y + h[1] * NOZZLE * scale * near];
      const seen = Math.hypot(h[0], h[1]);
      const [ax, ay] = seen > 0.02 ? [-h[0] / seen, -h[1] / seen] : [0, -1];
      const wide = long * 0.24 * near;
      // Seen from behind, a flame is round rather than long.
      const half = Math.max(long * (0.34 + burn * 0.3) * seen, wide * 0.7) * near;
      this.shine([nx, ny], [0, long * 0.5], [long * 0.5, 0], burn * fade * 0.42, [1, 0.5, 0.16], false, time);
      this.shine([nx + ax * half * 0.84, ny + ay * half * 0.84], [ax * half, ay * half], [-ay * wide, ax * wide], (0.35 + burn * 0.75) * fade, [1, 1, 1], true, time);
      if (h[2] < 0) this.shine([nx, ny], [0, wide * 0.55], [wide * 0.55, 0], burn * fade * -h[2], [1, 0.9, 0.7], false, time);
    };

    // Its flame is behind it, unless its tail is towards us.
    if (h[2] >= 0) fire();
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(body.made);
    gl.bindVertexArray(this.shape);
    gl.uniform2f(body.at('screen'), gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.uniform2f(body.at('middle'), x, y);
    gl.uniform1f(body.at('long_'), scale);
    gl.uniformMatrix3fv(body.at('body'), false, [...side, ...h, ...face]);
    gl.uniform3f(body.at('sun'), ...sun);
    gl.uniform1f(body.at('lit'), lit);
    gl.uniform1f(body.at('burn'), burn);
    gl.uniform1f(body.at('fade'), fade);
    gl.drawArrays(gl.TRIANGLES, 0, this.count);
    gl.disable(gl.DEPTH_TEST);
    if (h[2] < 0) fire();
  }
}
