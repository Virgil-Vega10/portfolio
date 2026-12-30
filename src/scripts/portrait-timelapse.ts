// Plays the portrait as a drawing timelapse.
//
// portrait-timing.webp says when each spot gets drawn, from 0 (first) to
// 1 (last): red for pencil lines, green for shading, blue for coloring in
// (one pencil color after another).
// A small shader shows each spot once its time has come.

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

const FRAMES_PER_SECOND = 18; // Slightly choppy on purpose, like a timelapse.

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

  const program = createProgram(gl, FRAGMENT);
  if (!program) return null;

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

  return { play };
}
