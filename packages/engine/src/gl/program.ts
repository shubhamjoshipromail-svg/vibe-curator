/** Small WebGL2 helpers: compile, link, and look up uniforms by name. */

export interface CompileResult { ok: boolean; log: string }

export function compileShader(gl: WebGL2RenderingContext, type: number, source: string): { shader: WebGLShader | null; log: string } {
  const shader = gl.createShader(type);
  if (!shader) return { shader: null, log: 'Could not create a shader (the graphics context may be lost).' };
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) ?? 'Unknown compile error.';
    gl.deleteShader(shader);
    return { shader: null, log };
  }
  return { shader, log: '' };
}

/** Compile a fragment shader only to learn whether it is valid. */
export function compileFragment(gl: WebGL2RenderingContext, source: string): CompileResult {
  const { shader, log } = compileShader(gl, gl.FRAGMENT_SHADER, source);
  if (shader) gl.deleteShader(shader);
  return { ok: shader !== null, log };
}

export interface Program {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation>;
}

/** Link a program. Throws with the log on failure; callers that expect failure compile first. */
export function linkProgram(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string): Program {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  if (!vs.shader) throw new Error(`Vertex shader failed: ${vs.log}`);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!fs.shader) { gl.deleteShader(vs.shader); throw new Error(`Fragment shader failed: ${fs.log}`); }
  const program = gl.createProgram()!;
  gl.attachShader(program, vs.shader);
  gl.attachShader(program, fs.shader);
  gl.bindAttribLocation(program, 0, 'aPos');
  gl.linkProgram(program);
  gl.deleteShader(vs.shader);
  gl.deleteShader(fs.shader);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) ?? 'Unknown link error.';
    gl.deleteProgram(program);
    throw new Error(`Program failed to link: ${log}`);
  }
  const uniforms: Record<string, WebGLUniformLocation> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, '');
    const loc = gl.getUniformLocation(program, info.name);
    if (loc) uniforms[name] = loc;
  }
  return { program, uniforms };
}
