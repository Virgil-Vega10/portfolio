// Plays the portrait as a drawing timelapse.
//
// portrait-timing.webp says when each spot gets drawn, from 0 (first) to
// 1 (last): red for pencil lines, green for shading, blue for coloring in
// (one pencil color after another).
// A small shader shows each spot once its time has come.
// A second one turns blotches of the finished photo back into the drawing.

import { BLOTCHES } from './blotches';

const VERTEX = `
attribute vec2 corner; varying vec2 uv;
void main() { uv = vec2(corner.x, 1.0 - corner.y); gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0); }`;

const FRAGMENT = `
precision mediump float;
varying vec2 uv;
uniform sampler2D pencil, color, timing;
uniform float pencilTime, colorTime;
float drawn(float at, float now) { return clamp((now - at) / 0.012, 0.0, 1.0); }
void main() {
  vec3 at = texture2D(timing, uv).rgb;
  // Lines go down lightly, then shading darkens them.
  float strength = 0.6 * drawn(at.r, pencilTime) + 0.4 * drawn(at.g * 0.6 + 0.4, pencilTime);
  vec4 line = texture2D(pencil, uv) * strength;
  vec4 fill = texture2D(color, uv) * drawn(at.b, colorTime);
  gl_FragColor = fill + line * (1.0 - fill.a);
}`;

// Each blotch is a scribble: slanted pencil strokes, back and forth from top to
// bottom, with ragged ends. More of it is drawn as its level goes from 0 to 1.
// Paper goes underneath to hide the photo.
const BLOTCH_FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D pencil, color;
uniform vec3 paper;
uniform vec3 blotches[${BLOTCHES.length}];
uniform float levels[${BLOTCHES.length}];
const float STROKE = 0.0145;
float random(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float scribble(float id, vec3 blotch, float level) {
  float angle = -0.65 + 0.35 * (random(vec2(id, 3.0)) - 0.5);
  vec2 at = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * (uv - blotch.xy);
  at.y += 0.004 * sin(at.x * 38.0 + id * 2.0) + 0.05 * at.x * at.x / blotch.z;
  float row = floor(at.y / STROKE);
  float across = abs(fract(at.y / STROKE) - 0.5) * 2.0;
  float height = (row + 0.5) * STROKE / blotch.z;
  if (abs(height) > 1.0) return 0.0;
  // Every stroke has its own length and starts a little off-center.
  float reach = blotch.z * sqrt(1.0 - height * height) * (0.72 + 0.6 * random(vec2(row, id)));
  float along = (at.x + 0.035 * (random(vec2(id, row + 7.0)) - 0.5)) / reach;
  if (abs(along) > 1.0) return 0.0;
  // Strokes overlap in the middle and thin out into separate lines at the ends.
  float thickness = mix(1.25, 0.35, smoothstep(0.45, 1.0, abs(along)));
  float grain = 0.35 * (random(floor(uv * 520.0)) - 0.5);
  float direction = mod(row, 2.0) < 1.0 ? along : -along;
  float order = ((height * 0.5 + 0.5) * 0.94) + 0.03 * (direction + 1.0);
  return smoothstep(0.0, 0.25, thickness - across + grain) * step(order, level * 1.01);
}
void main() {
  float shown = 0.0;
  for (int i = 0; i < ${BLOTCHES.length}; i++) {
    if (levels[i] > 0.0) shown = max(shown, scribble(float(i), blotches[i], levels[i]));
  }
  vec4 line = texture2D(pencil, uv);
  vec4 fill = texture2D(color, uv);
  vec4 drawing = fill + line * (1.0 - fill.a);
  gl_FragColor = vec4(drawing.rgb + paper * (1.0 - drawing.a), 1.0) * shown;
}`;

export const FRAMES_PER_SECOND = 18; // Slightly choppy on purpose, like a timelapse.

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export interface Timings {
  pencilStart: number;
  pencilLength: number;
  colorStart: number;
  colorLength: number;
}

export interface Drawing {
  /** Plays the timelapse. */
  play(timings: Timings): void;
  /** Shows only the given blotches, each from 0 (hidden) to 1 (fully drawn). */
  showBlotches(levels: number[]): void;
}

function createProgram(gl: WebGLRenderingContext, fragment: string): WebGLProgram | null {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'corner');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  ['pencil', 'color', 'timing'].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));
  return program;
}

/** Loads the drawing, or returns null if it can't be shown. */
export async function prepareDrawing(canvas: HTMLCanvasElement): Promise<Drawing | null> {
  const { pencil, color, timing } = canvas.dataset;
  if (!pencil || !color || !timing) return null;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const images = await Promise.all([pencil, color, timing].map(loadImage));

  const blotchProgram = createProgram(gl, BLOTCH_FRAGMENT);
  const program = createProgram(gl, FRAGMENT);
  if (!program || !blotchProgram) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  ['pencil', 'color', 'timing'].forEach((name, unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, images[unit]);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    // Blending two times would invent a third, showing a spot too early or late.
    if (name === 'timing') gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  });
  const pencilTime = gl.getUniformLocation(program, 'pencilTime');
  const colorTime = gl.getUniformLocation(program, 'colorTime');

  const play = ({ pencilStart, pencilLength, colorStart, colorLength }: Timings) => {
    const progress = (now: number, start: number, length: number) => Math.min(1, Math.max(0, (now - start) / length)) * 1.02;
    const started = performance.now();
    let lastFrame = -1;
    const tick = () => {
      const frame = Math.floor(((performance.now() - started) / 1000) * FRAMES_PER_SECOND);
      const now = frame / FRAMES_PER_SECOND;
      if (frame !== lastFrame) {
        lastFrame = frame;
        gl.uniform1f(pencilTime, progress(now, pencilStart, pencilLength));
        gl.uniform1f(colorTime, progress(now, colorStart, colorLength));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (now < colorStart + colorLength) requestAnimationFrame(tick);
    };
    tick();
  };

  const levelsUniform = gl.getUniformLocation(blotchProgram, 'levels');
  let isShowingBlotches = false;
  const showBlotches = (levels: number[]) => {
    if (!isShowingBlotches) {
      isShowingBlotches = true;
      gl.useProgram(blotchProgram);
      const paper = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)!.slice(0, 3).map((c) => Number(c) / 255);
      gl.uniform3fv(gl.getUniformLocation(blotchProgram, 'paper'), paper);
      gl.uniform3fv(gl.getUniformLocation(blotchProgram, 'blotches'), BLOTCHES.flat());
    }
    gl.uniform1fv(levelsUniform, levels);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  return { play, showBlotches };
}
