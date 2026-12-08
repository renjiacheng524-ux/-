/*!
 * shader-bg.js — 任嘉诚个人主页
 * 深暖墨对比剧场背景：原创 MIT 无缝循环地形等高线 + 胶片颗粒片元着色器
 * 参考 Scrolltide shaders-skill 工艺标准：克制低噪、平滑周期闭环、离屏自动停帧、静态降级。
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var canvas = doc.getElementById('shaderBgCanvas');
  var section = doc.getElementById('squadSection');
  if (!canvas || !section) return;

  var reduceQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduced = !!(reduceQuery && reduceQuery.matches);

  var gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' }) ||
      canvas.getContext('experimental-webgl');
  } catch (err) {
    gl = null;
  }

  if (!gl) {
    canvas.style.display = 'none';
    return;
  }

  var VERT = [
    'attribute vec2 a_pos;',
    'void main() {',
    '  gl_Position = vec4(a_pos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision mediump float;',
    'uniform vec2 u_res;',
    'uniform float u_time;',
    'uniform vec2 u_mouse;',
    '',
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    '',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  float a = hash21(i);',
    '  float b = hash21(i + vec2(1.0, 0.0));',
    '  float c = hash21(i + vec2(0.0, 1.0));',
    '  float d = hash21(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);',
    '}',
    '',
    'float fbm(vec2 p) {',
    '  float sum = 0.0;',
    '  float amp = 0.5;',
    '  for (int i = 0; i < 4; i++) {',
    '    sum += amp * noise(p);',
    '    p = p * 2.02 + vec2(3.1, 1.7);',
    '    amp *= 0.5;',
    '  }',
    '  return sum;',
    '}',
    '',
    'void main() {',
    '  vec2 frag = gl_FragCoord.xy;',
    '  vec2 uv = (frag - 0.5 * u_res) / min(u_res.x, u_res.y);',
    '  float loop = u_time * 0.42;',
    '  vec2 drift = vec2(cos(loop), sin(loop)) * 0.35;',
    '  vec2 ptr = (u_mouse - 0.5) * 0.18;',
    '  float field = fbm(uv * 2.15 + drift + ptr);',
    '  field += 0.35 * sin(uv.x * 2.4 - uv.y * 1.8 + loop);',
    '',
    '  // 等高线：严格保证 smoothstep 下限 < 上限',
    '  float lines = abs(fract(field * 6.5) - 0.5);',
    '  float contour = 1.0 - smoothstep(0.02, 0.07, lines);',
    '',
    '  // 高光朱红脉冲条带',
    '  float pulseBand = smoothstep(0.55, 0.92, sin(field * 6.2831 - loop * 2.0) * 0.5 + 0.5);',
    '',
    '  vec3 baseInk = vec3(0.067, 0.067, 0.075);',
    '  vec3 warmStone = vec3(0.24, 0.225, 0.205);',
    '  vec3 signalRed = vec3(1.0, 0.302, 0.11);',
    '',
    '  vec3 col = baseInk;',
    '  col = mix(col, warmStone, contour * 0.42);',
    '  col += signalRed * contour * pulseBand * 0.18;',
    '',
    '  // 柔和暗角与细微胶片颗粒',
    '  float vig = smoothstep(1.35, 0.25, length(uv));',
    '  col *= mix(0.75, 1.0, vig);',
    '  float grain = (hash21(frag + fract(u_time)) - 0.5) * 0.022;',
    '  col += grain;',
    '',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  var vs = compile(gl.VERTEX_SHADER, VERT);
  var fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    canvas.style.display = 'none';
    return;
  }

  var prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.style.display = 'none';
    return;
  }

  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  var aPos = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, 'u_res');
  var uTime = gl.getUniformLocation(prog, 'u_time');
  var uMouse = gl.getUniformLocation(prog, 'u_mouse');

  var mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  var inView = false;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.floor((section.clientWidth || 1200) * dpr * 0.72));
    var h = Math.max(1, Math.floor((section.clientHeight || 720) * dpr * 0.72));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  resize();
  window.addEventListener('resize', resize);

  section.addEventListener(
    'pointermove',
    function (ev) {
      var r = section.getBoundingClientRect();
      if (!r.width || !r.height) return;
      mouse.tx = (ev.clientX - r.left) / r.width;
      mouse.ty = 1.0 - (ev.clientY - r.top) / r.height;
    },
    { passive: true }
  );

  if (typeof IntersectionObserver === 'function') {
    var obs = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          inView = entries[i].isIntersecting;
        }
      },
      { threshold: 0.02 }
    );
    obs.observe(section);
  } else {
    inView = true;
  }

  var start = performance.now();
  function draw(now) {
    if (!reduced) window.requestAnimationFrame(draw);
    if (!inView && !reduced) return;

    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, reduced ? 0.0 : (now - start) * 0.001);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  inView = true;
  draw(start);
})();
