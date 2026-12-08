/*!
 * open-kit.js — 任嘉诚个人主页 v3 · 开源动效组件实验室运行时
 *
 * 组件与来源（全部按 MIT / ISC / Apache-2.0 许可使用，样式已从暗黑霓虹改写成
 * 珍珠白 + 多巴胺明亮配色）：
 *   · Aurora Background      — 改写自 Aceternity UI（ui.aceternity.com）
 *   · Marquee                — 改写自 Magic UI（magicui.design）
 *   · Spotlight / Glow Card  — Aceternity Spotlight + 21st.dev Glow Card
 *   · Blur Fade 逐字浮现      — Magic UI Blur Fade + Aceternity Text Generate Effect
 *   · Dock 磁吸导航           — 改写自 21st.dev Dock
 *   · Three.js 3D 场景        — mrdoob/three.js（MIT），原创场景代码
 *   · GLSL 波纹着色器         — 原创代码（Shadertoy 风格），MIT
 *
 * 设计约束：库缺失 / 无 WebGL / prefers-reduced-motion / 页面不可见时全部优雅降级，
 * 且任何动画只在组件进入视口时运行，保证主线程与 GPU 不空转。
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var root = doc.documentElement;

  var reduceQuery =
    typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function prefersReduced() {
    return !!(reduceQuery && reduceQuery.matches);
  }

  function qs(sel, scope) {
    return (scope || doc).querySelector(sel);
  }

  function qsa(sel, scope) {
    return Array.prototype.slice.call((scope || doc).querySelectorAll(sel));
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function onVisible(el, callback, options) {
    if (typeof IntersectionObserver !== 'function') {
      callback(true);
      return function () {};
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          callback(entry.isIntersecting, entry);
        });
      },
      options || { rootMargin: '120px 0px', threshold: 0.02 }
    );
    io.observe(el);
    return function () {
      io.disconnect();
    };
  }

  /* ------------------------------------------------------------------ *
   * 主题色板：与 styles.css 的 4 套多巴胺主题保持一致
   * ------------------------------------------------------------------ */

  var PALETTES = {
    sky: ['#2997FF', '#FF5E93', '#14D38B', '#FFB02E', '#976BFF'],
    coral: ['#FF5C8D', '#FF9E3D', '#2997FF', '#14D38B', '#A174FF'],
    mint: ['#10CC82', '#2997FF', '#FF6495', '#FFB433', '#7C6BFF'],
    mango: ['#FF9B24', '#FF5A8A', '#9268FF', '#14D38B', '#FFC24B']
  };

  function currentTheme() {
    var name = root.dataset.theme;
    return PALETTES[name] ? name : 'sky';
  }

  function palette() {
    return PALETTES[currentTheme()];
  }

  var themeListeners = [];

  function onThemeChange(fn) {
    themeListeners.push(fn);
  }

  function notifyTheme() {
    var colors = palette();
    themeListeners.forEach(function (fn) {
      try {
        fn(colors);
      } catch (err) {
        /* noop */
      }
    });
  }

  if (typeof MutationObserver === 'function') {
    var mo = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].attributeName === 'data-theme') {
          notifyTheme();
          return;
        }
      }
    });
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  }

  /* ------------------------------------------------------------------ *
   * 1. Spotlight / Glow Card：指针跟随柔光 + 渐变描边
   * ------------------------------------------------------------------ */

  function initSpotlights() {
    var cards = qsa('.ok-spot-card');
    if (!cards.length) return;

    var coarse = typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches;
    if (coarse) return;

    cards.forEach(function (card) {
      var raf = 0;
      var pending = null;

      function paint() {
        raf = 0;
        if (!pending) return;
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((pending.x - rect.left) / rect.width) * 100 + '%');
        card.style.setProperty('--my', ((pending.y - rect.top) / rect.height) * 100 + '%');
        pending = null;
      }

      card.addEventListener(
        'pointermove',
        function (event) {
          pending = { x: event.clientX, y: event.clientY };
          if (!raf) raf = window.requestAnimationFrame(paint);
        },
        { passive: true }
      );

      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '0%');
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 2. Blur Fade 逐字浮现（Magic UI Blur Fade / Aceternity Text Generate）
   * ------------------------------------------------------------------ */

  function initBlurFade() {
    var lines = qsa('[data-ok-blurfade]');
    if (!lines.length) return;

    lines.forEach(function (line) {
      if (line.dataset.okReady === '1') return;
      line.dataset.okReady = '1';

      // 保留原有的强调片段（带 .dopamine-hl / data-ok-hl），其余按字符切分
      var nodes = Array.prototype.slice.call(line.childNodes);
      var words = [];

      // 中文按字、英文按词切分，保证逐字浮现的节奏感
      function pushText(text, hl) {
        var tokens = text.match(/[\u4e00-\u9fa5\u3000-\u303f\uff00-\uffef]|[A-Za-z0-9+\-#._]+|\s+/g) || [];
        tokens.forEach(function (token) {
          if (!token) return;
          if (/^\s+$/.test(token)) words.push({ space: true });
          else words.push({ text: token, hl: hl });
        });
      }

      nodes.forEach(function (node) {
        if (node.nodeType === 3) {
          pushText(node.textContent, false);
        } else if (node.nodeType === 1) {
          pushText(node.textContent, node.classList.contains('dopamine-hl') || node.hasAttribute('data-ok-hl'));
        }
      });

      line.textContent = '';
      var spans = [];

      words.forEach(function (item) {
        if (item.space) {
          line.appendChild(doc.createTextNode(' '));
          return;
        }
        var span = doc.createElement('span');
        span.className = 'ok-word' + (item.hl ? ' ok-word--hl' : '');
        span.textContent = item.text;
        line.appendChild(span);
        spans.push(span);
        line.appendChild(doc.createTextNode(' '));
      });

      var reveal = function () {
        spans.forEach(function (span, index) {
          window.setTimeout(
            function () {
              span.classList.add('is-in');
            },
            prefersReduced() ? 0 : index * 34
          );
        });
      };

      if (prefersReduced()) {
        reveal();
        return;
      }

      onVisible(line, function (visible) {
        if (visible) reveal();
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 3. Dock 磁吸放大（21st.dev Dock 的明亮改写）
   * ------------------------------------------------------------------ */

  function initDock() {
    var docks = qsa('[data-ok-dock]');
    if (!docks.length) return;

    var coarse = typeof window.matchMedia === 'function' && window.matchMedia('(hover: none)').matches;

    docks.forEach(function (dock) {
      var items = qsa('.ok-dock-item', dock);

      items.forEach(function (item) {
        item.addEventListener('click', function () {
          var target = item.getAttribute('data-ok-target');
          if (!target) return;
          var el = qs(target);
          if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: prefersReduced() ? 'auto' : 'smooth', block: 'start' });
          }
        });
      });

      if (coarse) return;

      dock.addEventListener(
        'pointermove',
        function (event) {
          items.forEach(function (item) {
            var rect = item.getBoundingClientRect();
            var center = rect.left + rect.width / 2;
            var distance = Math.abs(event.clientX - center);
            var falloff = clamp(1 - distance / 150, 0, 1);
            item.style.transform = 'translateY(' + (-6 * falloff).toFixed(2) + 'px) scale(' + (1 + 0.16 * falloff).toFixed(3) + ')';
          });
        },
        { passive: true }
      );

      dock.addEventListener('pointerleave', function () {
        items.forEach(function (item) {
          item.style.transform = '';
        });
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 4. GLSL 波纹着色器（原创 Shadertoy 风格代码，MIT）
   * ------------------------------------------------------------------ */

  var SHADER_VERT = [
    'attribute vec2 aPos;',
    'void main() {',
    '  gl_Position = vec4(aPos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var SHADER_FRAG = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform vec2 uMouse;',
    'uniform vec3 uC0;',
    'uniform vec3 uC1;',
    'uniform vec3 uC2;',
    'uniform vec3 uC3;',
    'uniform vec3 uC4;',
    '',
    '// 细环：只在周期边界处亮起，形成真正的窄环带',
    'float ring(float d, float freq, float phase, float width) {',
    '  float v = fract(d * freq - phase);',
    '  float w = min(v, 1.0 - v);',
    '  return 1.0 - smoothstep(0.0, width, w);',
    '}',
    '',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  vec2 p = uv - 0.5;',
    '  p.x *= uRes.x / uRes.y;',
    '  vec2 m = uMouse - 0.5;',
    '  m.x *= uRes.x / uRes.y;',
    '',
    '  float t = uTime * 0.30;',
    '',
    '  // 四个波纹中心：中心固定，指针一个，另两个缓慢漂移',
    '  vec2 c0 = vec2(0.0, 0.02);',
    '  vec2 c1 = m * 1.05;',
    '  vec2 c2 = vec2(sin(t * 0.85) * 0.30, cos(t * 0.72) * 0.22);',
    '  vec2 c3 = vec2(cos(t * 0.58) * -0.32, sin(t * 0.50) * 0.24);',
    '',
    '  float d0 = length(p - c0);',
    '  float d1 = length(p - c1);',
    '  float d2 = length(p - c2);',
    '  float d3 = length(p - c3);',
    '',
    '  // 窄环，越靠外越淡',
    '  float b0 = ring(d0, 2.3, t * 1.5, 0.055) * exp(-d0 * 1.0);',
    '  float b1 = ring(d1, 3.0, t * 1.9 + 0.3, 0.042) * exp(-d1 * 1.25);',
    '  float b2 = ring(d2, 2.0, t * 1.2 + 0.6, 0.07) * exp(-d2 * 1.05);',
    '  float b3 = ring(d3, 2.6, t * 1.7 + 0.15, 0.05) * exp(-d3 * 1.15);',
    '',
    '  // 珍珠白底：整块面板永不压黑',
    '  vec3 col = vec3(1.0, 0.997, 0.988);',
    '',
    '  // 极淡的单色晕，给环带一点落点感（只用一层，避免混成灰）',
    '  float halo = 1.0 - smoothstep(0.0, 0.62, d0);',
    '  col = mix(col, mix(vec3(1.0), uC0, 0.5), halo * 0.10);',
    '',
    '  // 亮环：直接用高饱和多巴胺色，环与环之间留白',
    '  col = mix(col, uC0, clamp(b0 * 1.25, 0.0, 0.82));',
    '  col = mix(col, uC1, clamp(b1 * 1.15, 0.0, 0.76));',
    '  col = mix(col, uC2, clamp(b2 * 1.05, 0.0, 0.7));',
    '  col = mix(col, uC4, clamp(b3 * 1.0, 0.0, 0.66));',
    '',
    '  // 环心高光：玻璃反光',
    '  col = mix(col, vec3(1.0), clamp(b0 * exp(-d0 * 4.5) * 1.6, 0.0, 0.9));',
    '',
    '  // 上下边缘融进页面',
    '  float vign = smoothstep(0.0, 0.26, uv.y) * (1.0 - smoothstep(0.72, 1.0, uv.y));',
    '  col = mix(vec3(0.999, 0.996, 0.988), col, 0.72 + 0.28 * vign);',
    '',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  function hexToRgb(hex) {
    var value = hex.replace('#', '');
    if (value.length === 3) {
      value = value[0] + value[0] + value[1] + value[1] + value[2] + value[2];
    }
    return [
      parseInt(value.slice(0, 2), 16) / 255,
      parseInt(value.slice(2, 4), 16) / 255,
      parseInt(value.slice(4, 6), 16) / 255
    ];
  }

  function initShader() {
    var stage = qs('[data-ok-shader]');
    if (!stage) return;
    var canvas = qs('.ok-shader-canvas', stage);
    if (!canvas) return;

    var gl = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power'
      });
    } catch (err) {
      gl = null;
    }

    if (!gl) {
      stage.classList.add('is-fallback');
      return;
    }

    function compile(type, source) {
      var shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        return null;
      }
      return shader;
    }

    var vs = compile(gl.VERTEX_SHADER, SHADER_VERT);
    var fs = compile(gl.FRAGMENT_SHADER, SHADER_FRAG);
    if (!vs || !fs) {
      stage.classList.add('is-fallback');
      return;
    }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      stage.classList.add('is-fallback');
      return;
    }
    gl.useProgram(program);

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    var uRes = gl.getUniformLocation(program, 'uRes');
    var uTime = gl.getUniformLocation(program, 'uTime');
    var uMouse = gl.getUniformLocation(program, 'uMouse');
    var uColorLocs = [
      gl.getUniformLocation(program, 'uC0'),
      gl.getUniformLocation(program, 'uC1'),
      gl.getUniformLocation(program, 'uC2'),
      gl.getUniformLocation(program, 'uC3'),
      gl.getUniformLocation(program, 'uC4')
    ];

    function pushPalette(colors) {
      var picks = [colors[0], colors[1], colors[2], colors[3], colors[4] || colors[0]];
      picks.forEach(function (hex, index) {
        var rgb = hexToRgb(hex);
        gl.uniform3f(uColorLocs[index], rgb[0], rgb[1], rgb[2]);
      });
    }
    pushPalette(palette());
    onThemeChange(pushPalette);

    var mouse = { x: 0.5, y: 0.5 };
    var target = { x: 0.5, y: 0.5 };

    stage.addEventListener(
      'pointermove',
      function (event) {
        var rect = stage.getBoundingClientRect();
        target.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
        target.y = clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1);
      },
      { passive: true }
    );

    function resize() {
      var rect = stage.getBoundingClientRect();
      // 柔光面板 1x 足够，高 DPI 屏上省掉一半像素填充
      var dpr = Math.min(window.devicePixelRatio || 1, 1);
      var width = Math.max(1, Math.floor(rect.width * dpr));
      var height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      gl.uniform2f(uRes, width, height);
    }

    var running = false;
    var rafId = 0;
    var start = performance.now();

    function frame(now) {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);
      mouse.x += (target.x - mouse.x) * 0.06;
      mouse.y += (target.y - mouse.y) * 0.06;
      gl.uniform1f(uTime, (now - start) / 1000);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function startLoop() {
      if (running || prefersReduced()) {
        if (prefersReduced()) {
          resize();
          gl.uniform1f(uTime, 6.0);
          gl.uniform2f(uMouse, 0.5, 0.5);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        return;
      }
      running = true;
      resize();
      rafId = window.requestAnimationFrame(frame);
    }

    function stopLoop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    resize();
    onVisible(stage, function (visible) {
      if (visible && !doc.hidden) startLoop();
      else stopLoop();
    });

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stopLoop();
      else startLoop();
    });

    window.addEventListener('resize', function () {
      resize();
      if (!running) {
        gl.uniform1f(uTime, 6.0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 5. Three.js 3D 糖果玻璃机械环
   * ------------------------------------------------------------------ */

  function initThree() {
    var stage = qs('[data-ok-3d]');
    if (!stage) return;
    var canvas = qs('.ok-3d-canvas', stage);
    if (!canvas) return;

    if (typeof THREE === 'undefined' || !THREE) {
      stage.classList.add('is-fallback');
      return;
    }

    // 先探测 WebGL 能力，避免直接构造渲染器在控制台留下报错
    var probe = null;
    try {
      probe = document.createElement('canvas').getContext('webgl') ||
        document.createElement('canvas').getContext('experimental-webgl');
    } catch (err) {
      probe = null;
    }
    if (!probe) {
      stage.classList.add('is-fallback');
      return;
    }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      stage.classList.add('is-fallback');
      return;
    }

    renderer.setClearColor(0xffffff, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.55, 7.4);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xffe4ef, 0.75));

    var keyLight = new THREE.DirectionalLight(0xffffff, 0.85);
    keyLight.position.set(3.4, 5.2, 5.6);
    scene.add(keyLight);

    var fillSky = new THREE.PointLight(0x2997ff, 8, 20, 2);
    fillSky.position.set(-4.4, 1.6, 3.6);
    scene.add(fillSky);

    var fillCoral = new THREE.PointLight(0xff5e93, 7, 20, 2);
    fillCoral.position.set(4.2, -1.8, 3.2);
    scene.add(fillCoral);

    var fillMint = new THREE.PointLight(0x14d38b, 5, 18, 2);
    fillMint.position.set(0.6, -3.4, -1.8);
    scene.add(fillMint);

    var world = new THREE.Group();
    scene.add(world);

    var colors = palette();
    var colorObjects = colors.map(function (hex) {
      return new THREE.Color(hex);
    });

    // 三层倾斜的糖果玻璃环（TorusGeometry + 物理材质高光）
    var rings = [];
    var ringConfig = [
      { radius: 1.94, tube: 0.17, color: 0, tilt: [0.42, 0.18, 0.1], spin: [0.16, 0.3, 0.06] },
      { radius: 1.5, tube: 0.13, color: 1, tilt: [-0.62, -0.3, 0.46], spin: [-0.22, 0.26, -0.12] },
      { radius: 1.08, tube: 0.095, color: 2, tilt: [1.02, 0.5, -0.32], spin: [0.26, -0.34, 0.16] }
    ];

    ringConfig.forEach(function (cfg, index) {
      var geometry = new THREE.TorusGeometry(cfg.radius, cfg.tube, 20, 128);
      var material = new THREE.MeshPhysicalMaterial({
        color: colorObjects[cfg.color].clone(),
        roughness: 0.3,
        metalness: 0.0,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18,
        transparent: true,
        opacity: 1,
        emissive: colorObjects[cfg.color].clone(),
        emissiveIntensity: 0.3
      });
      var mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.set(cfg.tilt[0], cfg.tilt[1], cfg.tilt[2]);
      mesh.userData.spin = cfg.spin;
      mesh.userData.baseTilt = cfg.tilt.slice();
      mesh.userData.index = index;
      world.add(mesh);
      rings.push(mesh);
    });

    // 中心多面体：明亮糖果核
    var coreGeometry = new THREE.IcosahedronGeometry(0.95, 0);
    var coreMaterial = new THREE.MeshPhysicalMaterial({
      color: colorObjects[4].clone().lerp(new THREE.Color('#FFFFFF'), 0.1),
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
      flatShading: true,
      transparent: true,
      opacity: 1,
      emissive: colorObjects[4].clone(),
      emissiveIntensity: 0.28
    });
    var core = new THREE.Mesh(coreGeometry, coreMaterial);
    world.add(core);

    // 核心外圈细网线：给多面体勾边，保证在珍珠白底上看得清
    var coreEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(coreGeometry),
      new THREE.LineBasicMaterial({
        color: colorObjects[4].clone(),
        transparent: true,
        opacity: 0.62
      })
    );
    core.add(coreEdges);

    // 环绕的实例化糖果小球（InstancedMesh：一次 draw call）
    var orbCount = 90;
    var orbGeometry = new THREE.SphereGeometry(0.052, 10, 10);
    var orbMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.3,
      metalness: 0.0,
      transparent: true,
      opacity: 1
    });
    var orbs = new THREE.InstancedMesh(orbGeometry, orbMaterial, orbCount);
    orbs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    var orbData = [];
    for (var i = 0; i < orbCount; i++) {
      orbData.push({
        radius: 1.15 + Math.random() * 1.05,
        angle: Math.random() * Math.PI * 2,
        speed: 0.06 + Math.random() * 0.18,
        tiltX: (Math.random() - 0.5) * 1.7,
        tiltZ: (Math.random() - 0.5) * 1.7,
        bob: Math.random() * Math.PI * 2,
        scale: 0.6 + Math.random() * 0.95
      });
      orbs.setColorAt(i, colorObjects[i % colorObjects.length]);
    }
    if (orbs.instanceColor) orbs.instanceColor.needsUpdate = true;
    world.add(orbs);

    // 自适应画质：先按 1.25 上限渲染，实测掉帧就再降，保证 60fps 手感
    var qualityDpr = 1.25;
    var fpsSamples = [];
    var lastFrameAt = 0;
    var qualityLocked = false;

    var dummy = new THREE.Object3D();
    var pointer = { x: 0, y: 0 };
    var smoothPointer = { x: 0, y: 0 };
    var dragging = false;
    var lastX = 0;
    var lastY = 0;
    var velocity = { x: 0, y: 0 };
    var pulse = 0;
    var running = false;
    var rafId = 0;
    var clockStart = performance.now();

    function updateOrbs(time) {
      for (var i = 0; i < orbCount; i++) {
        var d = orbData[i];
        var angle = d.angle + time * d.speed;
        var x = Math.cos(angle) * d.radius;
        var z = Math.sin(angle) * d.radius;
        var y = Math.sin(angle * 1.4 + d.bob) * 0.42;
        dummy.position.set(
          x,
          y * Math.cos(d.tiltX) - z * Math.sin(d.tiltX) * 0.35,
          z * Math.cos(d.tiltZ) + y * Math.sin(d.tiltZ) * 0.35
        );
        var s = d.scale * (1 + pulse * 0.5);
        dummy.scale.setScalar(s);
        dummy.rotation.set(angle, angle * 0.6, 0);
        dummy.updateMatrix();
        orbs.setMatrixAt(i, dummy.matrix);
      }
      orbs.instanceMatrix.needsUpdate = true;
    }

    function resize() {
      var rect = stage.getBoundingClientRect();
      var width = Math.max(1, rect.width);
      var height = Math.max(1, rect.height);
      var dpr = Math.min(window.devicePixelRatio || 1, qualityDpr);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    function frame(now) {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);
      var time = (now - clockStart) / 1000;

      // 每 40 帧采样一次：连续两轮低于 45fps 就降分辨率，只降一次
      if (lastFrameAt) {
        fpsSamples.push(now - lastFrameAt);
        if (fpsSamples.length >= 40) {
          var avg = fpsSamples.reduce(function (a, b) { return a + b; }, 0) / fpsSamples.length;
          if (!qualityLocked && avg > 1000 / 45 && qualityDpr > 0.85) {
            qualityDpr = 0.85;
            resize();
          }
          qualityLocked = true;
          fpsSamples = [];
        }
      }
      lastFrameAt = now;

      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.055;
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.055;

      velocity.x *= 0.94;
      velocity.y *= 0.94;

      world.rotation.y += 0.0022 + velocity.x * 0.02;
      world.rotation.x = clamp(world.rotation.x + velocity.y * 0.02, -0.7, 0.7);

      world.rotation.y += smoothPointer.x * 0.006;
      world.position.y = Math.sin(time * 0.7) * 0.055 + smoothPointer.y * 0.16;

      rings.forEach(function (ring, index) {
        var spin = ring.userData.spin;
        ring.rotation.x += spin[0] * 0.01;
        ring.rotation.y += spin[1] * 0.01;
        ring.rotation.z += spin[2] * 0.01;
        var target = 1 + pulse * 0.22 + Math.sin(time * 1.1 + index) * 0.012;
        ring.scale.setScalar(target);
      });

      core.rotation.x += 0.0042;
      core.rotation.y += 0.0062;
      core.scale.setScalar(1 + pulse * 0.16 + Math.sin(time * 1.6) * 0.02);

      updateOrbs(time);

      pulse *= 0.93;
      if (pulse < 0.001) pulse = 0;

      renderer.render(scene, camera);
    }

    function startLoop() {
      if (running) return;
      if (prefersReduced()) {
        resize();
        updateOrbs(0);
        renderer.render(scene, camera);
        return;
      }
      running = true;
      rafId = window.requestAnimationFrame(frame);
    }

    function stopLoop() {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = 0;
    }

    // 拖拽旋转 + 点击脉冲
    stage.addEventListener('pointerdown', function (event) {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      stage.setPointerCapture && stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener('pointermove', function (event) {
      var rect = stage.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      if (!dragging) return;
      velocity.x = (event.clientX - lastX) * 0.06;
      velocity.y = (event.clientY - lastY) * 0.06;
      lastX = event.clientX;
      lastY = event.clientY;
    });

    function endDrag() {
      dragging = false;
    }
    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);
    stage.addEventListener('pointerleave', function () {
      endDrag();
      pointer.x = 0;
      pointer.y = 0;
    });

    stage.addEventListener('click', function () {
      pulse = 1;
    });

    // 键盘可访问：Enter / 空格 触发脉冲
    stage.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        pulse = 1;
      }
    });

    onThemeChange(function (nextColors) {
      nextColors.forEach(function (hex, index) {
        var color = new THREE.Color(hex);
        if (rings[index]) {
          rings[index].material.color.copy(color);
          rings[index].material.emissive.copy(color);
        }
        if (index === 3) {
          core.material.emissive.copy(color);
        }
        if (index === 4) {
          core.material.color.copy(color).lerp(new THREE.Color('#FFFFFF'), 0.1);
          core.material.emissive.copy(color);
          if (core.children[0]) core.children[0].material.color.copy(color);
        }
        for (var i = index; i < orbCount; i += 5) {
          orbs.setColorAt(i, color);
        }
      });
      if (orbs.instanceColor) orbs.instanceColor.needsUpdate = true;
    });

    resize();
    onVisible(stage, function (visible) {
      if (visible && !doc.hidden) startLoop();
      else stopLoop();
    });

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) stopLoop();
      else startLoop();
    });

    window.addEventListener('resize', function () {
      resize();
      if (!running) {
        updateOrbs(0);
        renderer.render(scene, camera);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 启动
   * ------------------------------------------------------------------ */

  function boot() {
    if (!qs('.open-kit')) return;
    initSpotlights();
    initBlurFade();
    initDock();
    initShader();
    initThree();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
