export interface ShaderOptions {
  fragment: string;
  period: number;
  seed?: number;
  speed?: number;
  maxDpr?: number;
  still?: number;
}

export interface ShaderHandle {
  setSpeed(speed: number): void;
  setProgress(progress: number | null): void;
  stop(): void;
}

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

function build(gl: WebGL2RenderingContext, fragment: string) {
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      const lines = src.split('\n').map((l, i) => `${String(i + 1).padStart(4)}| ${l}`).join('\n');
      throw new Error(`${gl.getShaderInfoLog(s)}\n${lines}`);
    }
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS) && !gl.isContextLost()) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'shader program failed to link');
  }
  const at = (name: string) => gl.getUniformLocation(program, name);
  return {
    program,
    resolution: at('u_resolution'),
    time: at('u_time'),
    progress: at('u_progress'),
    period: at('u_period'),
    seed: at('u_seed'),
  };
}

export function mountShader(canvas: HTMLCanvasElement, options: ShaderOptions): ShaderHandle | null {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;

  const { fragment, period, seed = 1, maxDpr = 2, still = 0.18 } = options;
  let speed = options.speed ?? 1;
  let pinned: number | null = null;
  let prog: ReturnType<typeof build> | null = null;
  let elapsed = 0;
  let last = -1;
  let raf = 0;
  let onScreen = false;
  let stopped = false;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const draw = (progress: number) => {
    if (!prog || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(prog.program);
    gl.uniform2f(prog.resolution, canvas.width, canvas.height);
    gl.uniform1f(prog.time, progress * period);
    gl.uniform1f(prog.progress, progress);
    gl.uniform1f(prog.period, period);
    gl.uniform1i(prog.seed, seed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const animating = () =>
    !stopped && pinned === null && onScreen && !document.hidden && !reduced.matches;

  const frame = (now: number) => {
    raf = 0;
    if (!animating()) return;
    if (last >= 0) elapsed = (elapsed + (now - last) * 0.001 * speed) % period;
    last = now;
    resize();
    draw(elapsed / period);
    raf = requestAnimationFrame(frame);
  };

  const refresh = () => {
    if (stopped) return;
    cancelAnimationFrame(raf);
    raf = 0;
    last = -1;
    if (!onScreen && pinned === null) return;
    if (!prog && !gl.isContextLost()) {
      try {
        prog = build(gl, fragment);
      } catch (err) {
        console.warn('[Shader] WebGL2 build error:', err);
        return;
      }
    }
    resize();
    if (pinned !== null) draw(pinned);
    else if (reduced.matches) draw(still);
    else if (animating()) raf = requestAnimationFrame(frame);
    else draw(elapsed / period);
  };

  const io = new IntersectionObserver(
    (entries) => {
      onScreen = entries[entries.length - 1].isIntersecting;
      refresh();
    },
    { rootMargin: '300px 0px' },
  );
  io.observe(canvas);
  const ro = new ResizeObserver(refresh);
  ro.observe(canvas);
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', refresh);

  const lost = (e: Event) => {
    e.preventDefault();
    prog = null;
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const restored = () => {
    prog = null;
    refresh();
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);

  // 立即初始化尺寸与首帧绘制，避免首屏或跳滚定位时停留在默认 300x150
  resize();
  if (!gl.isContextLost()) {
    try {
      prog = build(gl, fragment);
      draw(still);
    } catch (err) {
      console.warn('[Shader] WebGL2 init error:', err);
    }
  }
  refresh();

  return {
    setSpeed(s) {
      speed = s;
    },
    setProgress(p) {
      pinned = p === null ? null : ((p % 1) + 1) % 1;
      refresh();
    },
    stop() {
      stopped = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      reduced.removeEventListener('change', refresh);
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', restored);
    },
  };
}
