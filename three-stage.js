/*!
 * three-stage.js — 任嘉诚个人主页 v3
 * WebGL 柔光多巴胺丝绸背景 + Hero 彩虹折射玻璃机械雕塑
 * 依赖：window.THREE（Three.js r149，缺失时自动降级为 2D 光晕）
 * 对外接口：window.RJCStage.setTheme / setSculptureMode / triggerPulse
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  /* ------------------------------------------------------------------ *
   * 0. 基础工具与主题色板
   * ------------------------------------------------------------------ */

  var THEMES = {
    sky: {
      bg: ['#2997FF', '#FF5E93', '#14D38B', '#FFB02E'],
      core: '#7CC8FF',
      glow: '#FF5E93'
    },
    coral: {
      bg: ['#FF5C8D', '#FF9E3D', '#2997FF', '#14D38B'],
      core: '#FFB3C8',
      glow: '#FF9E3D'
    },
    mint: {
      bg: ['#10CC82', '#2997FF', '#FF6495', '#FFB433'],
      core: '#9BF0D2',
      glow: '#2997FF'
    },
    mango: {
      bg: ['#FF9B24', '#FF5A8A', '#9268FF', '#14D38B'],
      core: '#FFD9A1',
      glow: '#FF5A8A'
    }
  };

  var CANDY = ['#2997FF', '#FF5E93', '#14D38B', '#FFB02E', '#976BFF'];

  var THEME_NAMES = ['sky', 'coral', 'mint', 'mango'];
  var MODE_NAMES = ['orbit', 'morph', 'pulse'];

  var reduceQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  function prefersReduced() {
    return !!(reduceQuery && reduceQuery.matches);
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function createColor(hex, fallback) {
    if (typeof THREE !== 'undefined' && THREE && THREE.Color) {
      try {
        return new THREE.Color(hex);
      } catch (err) {
        /* noop */
      }
    }
    return String(hex || fallback || '#FFFFFF');
  }

  function hexToRgb(hex) {
    var value = String(hex || '').replace('#', '');
    if (value.length === 3) {
      value = value.charAt(0) + value.charAt(0) + value.charAt(1) + value.charAt(1) + value.charAt(2) + value.charAt(2);
    }
    var num = parseInt(value, 16);
    if (!isFinite(num)) return { r: 41, g: 151, b: 255 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgba(hex, alpha) {
    var rgb = hexToRgb(hex);
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + alpha + ')';
  }

  function normalizeTheme(name) {
    return THEME_NAMES.indexOf(name) >= 0 ? name : 'sky';
  }

  function normalizeMode(name) {
    return MODE_NAMES.indexOf(name) >= 0 ? name : 'orbit';
  }

  function webglSupported() {
    try {
      var probe = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'))
      );
    } catch (err) {
      return false;
    }
  }

  /* ------------------------------------------------------------------ *
   * 1. 主题状态（供背景与雕塑共同使用）
   * ------------------------------------------------------------------ */

  var state = {
    theme: 'sky',
    mode: 'orbit',
    pointer: { x: 0.5, y: 0.5 },
    scroll: 0,
    pulse: 0,
    reduced: prefersReduced()
  };

  var themeTargets = {
    bg: THEMES.sky.bg.map(function (hex) {
      return createColor(hex);
    }),
    core: createColor(THEMES.sky.core),
    glow: createColor(THEMES.sky.glow)
  };

  var themeCurrent = {
    bg: THEMES.sky.bg.map(function (hex) {
      return createColor(hex);
    }),
    core: createColor(THEMES.sky.core),
    glow: createColor(THEMES.sky.glow)
  };

  var fallbackPainters = [];

  function lerpColor(current, target, alpha) {
    if (current && typeof current.lerp === 'function' && target && target.isColor) {
      current.lerp(target, alpha);
      return current;
    }
    return target;
  }

  function applyTheme(name, instant) {
    var key = normalizeTheme(name);
    state.theme = key;
    var palette = THEMES[key];
    themeTargets.bg = palette.bg.map(function (hex) {
      return createColor(hex);
    });
    themeTargets.core = createColor(palette.core);
    themeTargets.glow = createColor(palette.glow);
    if (instant) {
      for (var i = 0; i < themeCurrent.bg.length; i += 1) {
        if (themeCurrent.bg[i] && themeTargets.bg[i] && themeCurrent.bg[i].copy) {
          themeCurrent.bg[i].copy(themeTargets.bg[i]);
        } else {
          themeCurrent.bg[i] = themeTargets.bg[i];
        }
      }
      if (themeCurrent.core && themeCurrent.core.copy) themeCurrent.core.copy(themeTargets.core);
      else themeCurrent.core = themeTargets.core;
      if (themeCurrent.glow && themeCurrent.glow.copy) themeCurrent.glow.copy(themeTargets.glow);
      else themeCurrent.glow = themeTargets.glow;
    }
    fallbackPainters.forEach(function (paint) {
      try {
        paint();
      } catch (err) {
        /* noop */
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 2. 全屏柔光多巴胺丝绸背景（#bgShaderCanvas）
   * ------------------------------------------------------------------ */

  var BG_VERTEX = [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = vec4(position.xy, 0.0, 1.0);',
    '}'
  ].join('\n');

  var BG_FRAGMENT = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform float uTime;',
    'uniform vec2 uRes;',
    'uniform vec2 uMouse;',
    'uniform float uScroll;',
    'uniform vec3 uC1;',
    'uniform vec3 uC2;',
    'uniform vec3 uC3;',
    'uniform vec3 uC4;',
    '',
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    '',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p);',
    '  vec2 f = fract(p);',
    '  vec2 u = f * f * (3.0 - 2.0 * f);',
    '  float a = hash21(i);',
    '  float b = hash21(i + vec2(1.0, 0.0));',
    '  float c = hash21(i + vec2(0.0, 1.0));',
    '  float d = hash21(i + vec2(1.0, 1.0));',
    '  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);',
    '}',
    '',
    'float fbm(vec2 p) {',
    '  float value = 0.0;',
    '  float amp = 0.55;',
    '  for (int i = 0; i < 4; i++) {',
    '    value += amp * vnoise(p);',
    '    p = p * 2.03 + vec2(11.7, 5.3);',
    '    amp *= 0.5;',
    '  }',
    '  return value;',
    '}',
    '',
    'void main() {',
    '  float aspect = uRes.x / max(uRes.y, 1.0);',
    '  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);',
    '  vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);',
    '  float t = uTime * 0.085;',
    '  p.y += uScroll * 0.00042;',
    '',
    '  vec2 q = vec2(fbm(p * 1.45 + vec2(t, -t)), fbm(p * 1.45 + vec2(4.2 - t, t * 0.8)));',
    '  vec2 r = vec2(',
    '    fbm(p * 2.05 + q * 1.7 + vec2(1.7, 9.2) + t * 0.7),',
    '    fbm(p * 2.05 + q * 1.7 + vec2(8.3, 2.8) - t * 0.55)',
    '  );',
    '  float f = fbm(p * 1.55 + r * 1.85 + vec2(m.x * 0.42, m.y * 0.3));',
    '',
    '  float band1 = 0.5 + 0.5 * sin((p.x * 1.9 + p.y * 1.15) * 2.15 + f * 4.2 + t * 2.1);',
    '  float band2 = 0.5 + 0.5 * sin((p.x * 3.1 - p.y * 2.1) * 2.55 - f * 3.5 - t * 1.65 + 1.35);',
    '  float band3 = 0.5 + 0.5 * sin((p.y * 3.3 + p.x * 1.05) * 3.05 + f * 4.9 + t * 1.25 + 3.1);',
    '  float band4 = 0.5 + 0.5 * cos((p.x * 2.4 + p.y * 2.7) * 2.35 + f * 4.4 - t * 1.5);',
    '',
    '  float a1 = smoothstep(0.46, 1.0, band1) * 0.5;',
    '  float a2 = smoothstep(0.5, 1.0, band2) * 0.45;',
    '  float a3 = smoothstep(0.52, 1.0, band3) * 0.4;',
    '  float a4 = smoothstep(0.48, 1.0, band4) * 0.36;',
    '  float veil = smoothstep(0.25, 0.95, f);',
    '',
    '  vec3 col = vec3(0.985, 0.985, 0.995);',
    '  vec3 warm = vec3(1.0, 0.975, 0.94);',
    '  col = mix(col, warm, veil * 0.42);',
    '  col = mix(col, uC1, a1 * 0.46);',
    '  col = mix(col, uC2, a2 * 0.4);',
    '  col = mix(col, uC3, a3 * 0.36);',
    '  col = mix(col, uC4, a4 * 0.3);',
    '',
    '  float halo = smoothstep(0.95, 0.0, length(p - m * 0.85));',
    '  col += uC2 * halo * 0.055;',
    '  col += uC1 * smoothstep(0.7, 0.0, length(p + vec2(0.42, 0.3))) * 0.05;',
    '',
    '  float sheen = 0.5 + 0.5 * sin((p.x * 0.7 + p.y * 1.2 + f) * 3.14159 + t * 0.6);',
    '  col = mix(col, vec3(1.0), 0.08 + sheen * 0.05);',
    '  col = max(col, vec3(0.87, 0.87, 0.9));',
    '  col = min(col, vec3(1.0));',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var bgStage = null;

  function initBackground() {
    var canvas = document.getElementById('bgShaderCanvas');
    if (!canvas) return null;

    var status = {
      canvas: canvas,
      renderer: null,
      scene: null,
      camera: null,
      material: null,
      fallback: null,
      width: 0,
      height: 0
    };

    function paintFallback() {
      var ctx = status.fallback;
      if (!ctx) return;
      var width = status.width || canvas.clientWidth || window.innerWidth || 1;
      var height = status.height || canvas.clientHeight || window.innerHeight || 1;
      var palette = themeCurrent.bg.map(function (color) {
        if (color && typeof color.getHexString === 'function') return '#' + color.getHexString();
        return String(color || '#ffffff');
      });
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#FDFCFA';
      ctx.fillRect(0, 0, width, height);

      var blobs = [
        [0.22, 0.28, 0.62, palette[0], 0.38],
        [0.78, 0.24, 0.58, palette[1], 0.32],
        [0.68, 0.76, 0.66, palette[2], 0.3],
        [0.28, 0.78, 0.5, palette[3], 0.28]
      ];
      var time = state.reduced ? 0 : performance.now() * 0.00012;
      blobs.forEach(function (blob, index) {
        var cx = (blob[0] + Math.sin(time * 1.3 + index) * 0.05) * width;
        var cy = (blob[1] + Math.cos(time * 1.1 + index * 1.7) * 0.05) * height;
        var radius = blob[2] * Math.max(width, height) * 0.6;
        var gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, rgba(blob[3], blob[4]));
        gradient.addColorStop(1, rgba(blob[3], 0));
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      });

      var white = ctx.createRadialGradient(width * 0.5, height * 0.36, 0, width * 0.5, height * 0.36, Math.max(width, height) * 0.65);
      white.addColorStop(0, 'rgba(255,255,255,0.62)');
      white.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = white;
      ctx.fillRect(0, 0, width, height);
    }

    function resize() {
      var width = Math.max(1, canvas.clientWidth || window.innerWidth || 1);
      var height = Math.max(1, canvas.clientHeight || window.innerHeight || 1);
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      status.width = width;
      status.height = height;

      if (status.renderer) {
        status.renderer.setPixelRatio(dpr);
        status.renderer.setSize(width, height, false);
        if (status.material) {
          status.material.uniforms.uRes.value.set(width * dpr, height * dpr);
        }
      } else if (status.fallback) {
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
      }
      paintFallback();
    }
    status.resize = resize;

    if (!webglSupported()) {
      var ctx = canvas.getContext('2d');
      if (!ctx) return null;
      status.fallback = ctx;
      status.paintFallback = paintFallback;
      fallbackPainters.push(paintFallback);
      resize();
      return status;
    }

    try {
      var renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance'
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setClearColor(0xffffff, 0);
      if (THREE.sRGBEncoding !== undefined && 'outputEncoding' in renderer) {
        renderer.outputEncoding = THREE.sRGBEncoding;
      }

      var scene = new THREE.Scene();
      var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      var material = new THREE.ShaderMaterial({
        vertexShader: BG_VERTEX,
        fragmentShader: BG_FRAGMENT,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uRes: { value: new THREE.Vector2(1, 1) },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uScroll: { value: 0 },
          uC1: { value: themeCurrent.bg[0].clone ? themeCurrent.bg[0].clone() : createColor(THEMES.sky.bg[0]) },
          uC2: { value: themeCurrent.bg[1].clone ? themeCurrent.bg[1].clone() : createColor(THEMES.sky.bg[1]) },
          uC3: { value: themeCurrent.bg[2].clone ? themeCurrent.bg[2].clone() : createColor(THEMES.sky.bg[2]) },
          uC4: { value: themeCurrent.bg[3].clone ? themeCurrent.bg[3].clone() : createColor(THEMES.sky.bg[3]) }
        }
      });

      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      status.renderer = renderer;
      status.scene = scene;
      status.camera = camera;
      status.material = material;
      status.mesh = mesh;

      resize();
      return status;
    } catch (err) {
      var fallbackCtx = canvas.getContext('2d');
      if (!fallbackCtx) return null;
      status.fallback = fallbackCtx;
      status.paintFallback = paintFallback;
      fallbackPainters.push(paintFallback);
      resize();
      return status;
    }
  }

  function renderBackground(dt, elapsed) {
    if (!bgStage) return;

    var alpha = state.reduced ? 1 : 1 - Math.pow(0.0015, dt);
    for (var i = 0; i < 4; i += 1) {
      themeCurrent.bg[i] = lerpColor(themeCurrent.bg[i], themeTargets.bg[i], alpha);
    }
    themeCurrent.core = lerpColor(themeCurrent.core, themeTargets.core, alpha);
    themeCurrent.glow = lerpColor(themeCurrent.glow, themeTargets.glow, alpha);

    if (bgStage.renderer && bgStage.material) {
      var uniforms = bgStage.material.uniforms;
      uniforms.uTime.value = elapsed;
      uniforms.uScroll.value = state.scroll;
      uniforms.uMouse.value.x += (state.pointer.x - uniforms.uMouse.value.x) * Math.min(1, dt * 3.2);
      uniforms.uMouse.value.y += (state.pointer.y - uniforms.uMouse.value.y) * Math.min(1, dt * 3.2);
      uniforms.uC1.value.copy(themeCurrent.bg[0]);
      uniforms.uC2.value.copy(themeCurrent.bg[1]);
      uniforms.uC3.value.copy(themeCurrent.bg[2]);
      uniforms.uC4.value.copy(themeCurrent.bg[3]);
      bgStage.renderer.render(bgStage.scene, bgStage.camera);
    } else if (bgStage.fallback && bgStage.paintFallback && !state.reduced) {
      bgStage.fallbackElapsed = (bgStage.fallbackElapsed || 0) + dt;
      if (bgStage.fallbackElapsed > 0.09) {
        bgStage.fallbackElapsed = 0;
        bgStage.paintFallback();
      }
    }
  }

  /* ------------------------------------------------------------------ *
   * 3. Hero 3D 彩虹折射玻璃机械雕塑（#hero3dCanvas）
   * ------------------------------------------------------------------ */

  function buildEnvironment(renderer) {
    try {
      var size = 512;
      var canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size / 2;
      var ctx = canvas.getContext('2d');
      if (!ctx) return null;

      var gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.34, '#EAF7FF');
      gradient.addColorStop(0.52, '#FFF4F8');
      gradient.addColorStop(0.7, '#F2FFF9');
      gradient.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      var bands = [
        ['#2997FF', 0.12, 0.045],
        ['#FF5E93', 0.3, 0.05],
        ['#14D38B', 0.48, 0.04],
        ['#FFB02E', 0.66, 0.045],
        ['#976BFF', 0.82, 0.035]
      ];
      bands.forEach(function (band) {
        var g = ctx.createLinearGradient(0, canvas.height * band[1], 0, canvas.height * (band[1] + band[2]));
        g.addColorStop(0, rgba(band[0], 0));
        g.addColorStop(0.5, rgba(band[0], 0.55));
        g.addColorStop(1, rgba(band[0], 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      });

      var sun = ctx.createRadialGradient(canvas.width * 0.3, canvas.height * 0.24, 0, canvas.width * 0.3, canvas.height * 0.24, canvas.width * 0.28);
      sun.addColorStop(0, 'rgba(255,255,255,1)');
      sun.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      var texture = new THREE.CanvasTexture(canvas);
      texture.mapping = THREE.EquirectangularReflectionMapping;
      texture.encoding = THREE.sRGBEncoding !== undefined ? THREE.sRGBEncoding : texture.encoding;

      var pmrem = new THREE.PMREMGenerator(renderer);
      if (pmrem.compileEquirectangularShader) pmrem.compileEquirectangularShader();
      var target = pmrem.fromEquirectangular(texture);
      pmrem.dispose();
      texture.dispose();
      return target ? target.texture : null;
    } catch (err) {
      return null;
    }
  }

  function paintHeroFallback(canvas, ctx) {
    if (!ctx) return;
    var width = Math.max(1, canvas.width || 600);
    var height = Math.max(1, canvas.height || 600);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    var palette = [
      ['#2997FF', 0.28, 0.26, 0.34],
      ['#FF5E93', 0.42, 0.4, 0.3],
      ['#14D38B', 0.3, 0.52, 0.26],
      ['#FFB02E', 0.4, 0.58, 0.22],
      ['#976BFF', 0.52, 0.3, 0.24]
    ];
    var time = state.reduced ? 0 : performance.now() * 0.00016;
    palette.forEach(function (item, index) {
      var cx = (item[1] + Math.sin(time + index) * 0.04) * width;
      var cy = (item[2] + Math.cos(time * 1.2 + index) * 0.04) * height;
      var radius = item[3] * Math.min(width, height);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, rgba(item[0], 0.55));
      g.addColorStop(0.55, rgba(item[0], 0.2));
      g.addColorStop(1, rgba(item[0], 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    });
    var ring = ctx.createRadialGradient(width / 2, height / 2, width * 0.1, width / 2, height / 2, width * 0.42);
    ring.addColorStop(0, 'rgba(255,255,255,0)');
    ring.addColorStop(0.66, 'rgba(255,255,255,0.34)');
    ring.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = ring;
    ctx.fillRect(0, 0, width, height);
  }

  function createIridescentTexture() {
    try {
      var canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 64;
      var ctx = canvas.getContext('2d');
      if (!ctx) return null;
      var gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      var stops = [
        [0.0, '#3FA9FF'],
        [0.16, '#8FD9FF'],
        [0.3, '#FF6FA5'],
        [0.45, '#FFC15E'],
        [0.6, '#4FE0B0'],
        [0.74, '#6FB4FF'],
        [0.88, '#B48CFF'],
        [1.0, '#3FA9FF']
      ];
      stops.forEach(function (stop) {
        gradient.addColorStop(stop[0], stop[1]);
      });
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      var shine = ctx.createLinearGradient(0, 0, 0, canvas.height);
      shine.addColorStop(0, 'rgba(255,255,255,0.32)');
      shine.addColorStop(0.45, 'rgba(255,255,255,0.03)');
      shine.addColorStop(1, 'rgba(255,255,255,0.22)');
      ctx.fillStyle = shine;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      var texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(2, 1);
      if (THREE.sRGBEncoding !== undefined) texture.encoding = THREE.sRGBEncoding;
      return texture;
    } catch (err) {
      return null;
    }
  }

  function createSculpture(canvas) {
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    if (THREE.sRGBEncoding !== undefined && 'outputEncoding' in renderer) {
      renderer.outputEncoding = THREE.sRGBEncoding;
    }

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.15, 8.4);

    var env = buildEnvironment(renderer);
    if (env) scene.environment = env;

    var root = new THREE.Group();
    scene.add(root);

    var lightGroup = new THREE.Group();
    scene.add(lightGroup);

    var ambient = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambient);
    var hemi = new THREE.HemisphereLight(0xffffff, 0xdcefff, 0.55);
    scene.add(hemi);
    var key = new THREE.DirectionalLight(0xfff6ea, 0.8);
    key.position.set(4.4, 6.2, 6.4);
    scene.add(key);
    var fill = new THREE.DirectionalLight(0xe8f5ff, 0.55);
    fill.position.set(-5.2, 1.4, 4.6);
    scene.add(fill);

    var skyLight = new THREE.PointLight(0x2997ff, 1.25, 22, 2);
    skyLight.position.set(-4.2, 3.6, 3.2);
    lightGroup.add(skyLight);
    var coralLight = new THREE.PointLight(0xff5e93, 1.25, 22, 2);
    coralLight.position.set(4.4, -2.6, 3.6);
    lightGroup.add(coralLight);
    var mintLight = new THREE.PointLight(0x14d38b, 0.8, 20, 2);
    mintLight.position.set(0.6, 4.6, -3.4);
    lightGroup.add(mintLight);
    var warmLight = new THREE.PointLight(0xffe9c9, 1.0, 18, 2);
    warmLight.position.set(1.2, 2.2, 4.6);
    lightGroup.add(warmLight);

    var coreTexture = createIridescentTexture();
    var coreMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: coreTexture,
      metalness: 0.08,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      iridescence: 1,
      iridescenceIOR: 1.34,
      iridescenceThicknessRange: [100, 860],
      envMapIntensity: 0.95,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: coreTexture,
      emissiveIntensity: 0.48
    });
    var core = new THREE.Mesh(new THREE.TorusKnotGeometry(1.02, 0.33, 220, 36, 2, 3), coreMaterial);
    core.rotation.set(0.35, 0.2, 0.1);
    root.add(core);

    var latticeMaterial = new THREE.LineBasicMaterial({
      color: 0x8fc6ff,
      transparent: true,
      opacity: 0.48
    });
    var latticeGeometry = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.52, 1), 18);
    var lattice = new THREE.LineSegments(latticeGeometry, latticeMaterial);
    lattice.rotation.set(0.4, 0.15, 0.2);
    root.add(lattice);

    var pearlMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfffdf7,
      metalness: 0.3,
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.2
    });

    var ringA = new THREE.Group();
    var ringB = new THREE.Group();
    var ringMeshA = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.048, 24, 220), pearlMaterial);
    var ringMeshB = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.036, 20, 220), pearlMaterial.clone());
    ringMeshB.material.color = new THREE.Color(0xf5fbff);
    ringA.add(ringMeshA);
    ringB.add(ringMeshB);

    var nodeGeometry = new THREE.SphereGeometry(0.072, 18, 18);
    var nodeMaterials = CANDY.map(function (hex) {
      return new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        metalness: 0.45,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        emissive: new THREE.Color(hex),
        emissiveIntensity: 0.16
      });
    });

    var ringNodes = [];
    for (var n = 0; n < 6; n += 1) {
      var node = new THREE.Mesh(nodeGeometry, nodeMaterials[n % nodeMaterials.length]);
      var angle = (n / 6) * Math.PI * 2;
      node.position.set(Math.cos(angle) * 1.78, Math.sin(angle) * 1.78, 0);
      ringA.add(node);
      ringNodes.push(node);
    }
    for (var k = 0; k < 8; k += 1) {
      var nodeB = new THREE.Mesh(nodeGeometry, nodeMaterials[(k + 2) % nodeMaterials.length]);
      var angleB = (k / 8) * Math.PI * 2;
      nodeB.position.set(Math.cos(angleB) * 2.12, Math.sin(angleB) * 2.12, 0);
      ringB.add(nodeB);
      ringNodes.push(nodeB);
    }

    ringA.rotation.set(0.42, 0.28, 0.24);
    ringB.rotation.set(-0.68, -0.15, 0.52);
    root.add(ringA);
    root.add(ringB);

    var satellites = [];
    var satGeometry = new THREE.SphereGeometry(0.175, 32, 32);
    CANDY.forEach(function (hex, index) {
      var material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(hex),
        metalness: 0.25,
        roughness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        emissive: new THREE.Color(hex),
        emissiveIntensity: 0.55,
        envMapIntensity: 1.1
      });
      var mesh = new THREE.Mesh(satGeometry, material);
      var halo = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 20, 20),
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex),
          transparent: true,
          opacity: 0.18,
          depthWrite: false
        })
      );
      var group = new THREE.Group();
      group.add(mesh);
      group.add(halo);
      root.add(group);
      satellites.push({
        group: group,
        mesh: mesh,
        halo: halo,
        color: new THREE.Color(hex),
        baseAngle: (index / CANDY.length) * Math.PI * 2 + 0.4,
        speed: 0.42 + index * 0.075,
        direction: index % 2 === 0 ? 1 : -1,
        radius: 2.55 + (index % 3) * 0.16,
        phase: index * 1.37,
        tilt: new THREE.Euler(0.42 + index * 0.13, 0.2 * index, index % 2 === 0 ? 0.24 : -0.3),
        position: new THREE.Vector3(),
        orbit: new THREE.Vector3(),
        morph: new THREE.Vector3()
      });
    });

    var echoRingMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xff5e93),
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var echoRings = [];

    var modeWeights = { orbit: 1, morph: 0, pulse: 0 };
    var modeTargets = { orbit: 1, morph: 0, pulse: 0 };
    var drag = {
      active: false,
      pointerId: null,
      lastX: 0,
      lastY: 0,
      rotationX: -0.08,
      rotationY: 0,
      velocityX: 0,
      velocityY: 0,
      startX: 0,
      startY: 0,
      startTime: 0,
      moved: 0
    };
    var pointerTarget = { x: 0, y: 0 };
    var clock = new THREE.Clock();
    var visible = true;
    var pulseValue = 0;
    var pulsePhase = 0;
    var tempEuler = new THREE.Euler();
    var whiteColor = new THREE.Color(0xffffff);

    function resize() {
      var width = Math.max(1, canvas.clientWidth || canvas.parentNode && canvas.parentNode.clientWidth || 1);
      var height = Math.max(1, canvas.clientHeight || canvas.parentNode && canvas.parentNode.clientHeight || 1);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    function setPointer(clientX, clientY) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerTarget.x = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
      pointerTarget.y = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
      state.pointer.x = clamp((clientX - rect.left) / rect.width, 0, 1);
      state.pointer.y = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    }

    function onPointerDown(event) {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      drag.active = true;
      drag.pointerId = event.pointerId;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.startX = event.clientX;
      drag.startY = event.clientY;
      drag.startTime = performance.now();
      drag.moved = 0;
      drag.velocityX = 0;
      drag.velocityY = 0;
      setPointer(event.clientX, event.clientY);
      if (canvas.setPointerCapture) {
        try {
          canvas.setPointerCapture(event.pointerId);
        } catch (err) {
          /* noop */
        }
      }
    }

    function onPointerMove(event) {
      setPointer(event.clientX, event.clientY);
      if (!drag.active || (drag.pointerId !== null && event.pointerId !== drag.pointerId)) return;
      var dx = event.clientX - drag.lastX;
      var dy = event.clientY - drag.lastY;
      drag.lastX = event.clientX;
      drag.lastY = event.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.rotationY += dx * 0.0065;
      drag.rotationX = clamp(drag.rotationX + dy * 0.005, -0.85, 0.85);
      drag.velocityY = dx * 0.0065;
      drag.velocityX = dy * 0.005;
      if (event.cancelable && Math.abs(dx) > Math.abs(dy)) event.preventDefault();
    }

    function endDrag(event) {
      if (!drag.active) return;
      drag.active = false;
      drag.pointerId = null;
      var duration = performance.now() - drag.startTime;
      if (drag.moved < 8 && duration < 650) {
        trigger(0.75);
      }
      if (canvas.releasePointerCapture && event && event.pointerId !== undefined) {
        try {
          canvas.releasePointerCapture(event.pointerId);
        } catch (err) {
          /* noop */
        }
      }
    }

    function onPointerLeave() {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    }

    function trigger(strength) {
      pulseValue = Math.max(pulseValue, strength === undefined ? 1 : strength);
      if (state.reduced) return;
      var material = echoRingMaterial.clone();
      material.color.copy(themeCurrent.glow);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.028, 12, 160), material);
      ring.rotation.x = Math.PI / 2.05;
      ring.rotation.z = 0.28;
      root.add(ring);
      echoRings.push({
        mesh: ring,
        material: material,
        age: 0,
        life: 1.15,
        axis: new THREE.Vector3(
          Math.sin(state.pointer.y * 3) * 0.4,
          Math.cos(state.pointer.x * 3) * 0.5,
          0.4
        )
      });
    }

    function updateEchoRings(dt) {
      for (var i = echoRings.length - 1; i >= 0; i -= 1) {
        var item = echoRings[i];
        item.age += dt;
        var progress = item.age / item.life;
        var scale = 1 + progress * 1.9;
        item.mesh.scale.setScalar(scale);
        item.mesh.rotation.x += item.axis.x * dt * 0.4;
        item.mesh.rotation.y += item.axis.y * dt * 0.4;
        item.material.opacity = Math.max(0, 0.85 * (1 - progress));
        if (progress >= 1) {
          root.remove(item.mesh);
          item.mesh.geometry.dispose();
          item.material.dispose();
          echoRings.splice(i, 1);
        }
      }
    }

    function update(dt, elapsed) {
      var blend = state.reduced ? 1 : 1 - Math.pow(0.002, dt);
      themeCurrent.core = lerpColor(themeCurrent.core, themeTargets.core, blend);
      themeCurrent.glow = lerpColor(themeCurrent.glow, themeTargets.glow, blend);

      for (var key in modeTargets) {
        if (Object.prototype.hasOwnProperty.call(modeTargets, key)) {
          modeWeights[key] += (modeTargets[key] - modeWeights[key]) * Math.min(1, dt * 5);
        }
      }

      pulseValue *= Math.pow(0.0035, dt);
      pulsePhase += dt * 9;
      var spring = Math.sin(pulsePhase) * pulseValue * 0.09;

      if (!drag.active) {
        drag.rotationY += drag.velocityY;
        drag.rotationX = clamp(drag.rotationX + drag.velocityX, -0.85, 0.85);
        drag.velocityY *= Math.pow(0.0025, dt);
        drag.velocityX *= Math.pow(0.0025, dt);
      }

      var targetX = drag.rotationX + pointerTarget.y * 0.17;
      var targetY = drag.rotationY + pointerTarget.x * 0.34;
      root.rotation.x += (targetX - root.rotation.x) * Math.min(1, dt * 8);
      root.rotation.y += (targetY - root.rotation.y) * Math.min(1, dt * 8);

      var morph = modeWeights.morph;
      var pulseMode = modeWeights.pulse;
      var orbit = modeWeights.orbit;

      core.rotation.y += dt * (0.22 + morph * 1.35 + orbit * 0.1);
      core.rotation.x += dt * (0.08 + morph * 0.42);
      core.rotation.z += dt * (0.03 + morph * 0.22);
      var coreScale = 1 + Math.sin(elapsed * 1.1) * 0.012 + morph * Math.sin(elapsed * 3.6) * 0.055 + pulseMode * Math.sin(elapsed * 2.4) * 0.04 + spring;
      core.scale.setScalar(coreScale * (1 + pulseValue * 0.06));
      core.material.emissive.copy(whiteColor);
      core.material.emissiveIntensity = 0.46 + pulseValue * 0.24 + morph * 0.08;

      latticeMaterial.color.copy(themeCurrent.core);
      lattice.rotation.y -= dt * (0.18 + morph * 0.9);
      lattice.rotation.z += dt * (0.06 + pulseMode * 0.25);
      lattice.scale.setScalar(1 + Math.sin(elapsed * 1.4) * 0.015 + pulseValue * 0.05);

      ringA.rotation.z += dt * (0.15 + orbit * 0.22 + morph * 0.26 + pulseMode * 0.05);
      ringA.rotation.x = 0.42 + Math.sin(elapsed * 0.7) * 0.04;
      ringB.rotation.z -= dt * (0.11 + orbit * 0.15 + morph * 0.16 + pulseMode * 0.04);
      ringB.rotation.x = -0.68 + Math.cos(elapsed * 0.6) * 0.05;
      var ringBreath = 1 + Math.sin(elapsed * 1.2) * 0.012 + pulseMode * Math.sin(elapsed * 2.2) * 0.035 + spring * 0.4;
      ringA.scale.setScalar(ringBreath);
      ringB.scale.setScalar(1 + Math.cos(elapsed * 1.05) * 0.014 + pulseMode * Math.sin(elapsed * 2.6 + 1) * 0.04 + spring * 0.4);

      ringNodes.forEach(function (node, index) {
        var scale = 1 + Math.sin(elapsed * 2.2 + index) * 0.08 * (0.3 + pulseMode);
        node.scale.setScalar(scale);
      });

      for (var s = 0; s < satellites.length; s += 1) {
        var sat = satellites[s];
        var angle = sat.baseAngle + elapsed * sat.speed * sat.direction;
        var radius = sat.radius;

        var ox = Math.cos(angle) * radius;
        var oz = Math.sin(angle) * radius;
        var oy = Math.sin(angle * 2 + sat.phase) * 0.22;
        tempEuler.copy(sat.tilt);
        sat.orbit.set(ox, oy, oz).applyEuler(tempEuler);

        var morphAngle = sat.baseAngle * 2 + elapsed * 1.55;
        var helixRadius = 2.16 + Math.sin(elapsed * 1.3 + sat.phase) * 0.22;
        sat.morph.set(
          Math.cos(morphAngle + s * 1.25) * helixRadius,
          Math.sin(elapsed * 1.7 + s * 1.25) * 1.12 + (s % 2 === 0 ? 0.16 : -0.16),
          Math.sin(morphAngle + s * 1.25) * helixRadius
        );

        sat.position.copy(sat.orbit).lerp(sat.morph, morph);
        var breath = 1 + pulseMode * Math.sin(elapsed * 2.3 + s * 1.1) * 0.16 + pulseValue * 0.45;
        sat.position.multiplyScalar(breath);
        sat.group.position.copy(sat.position);
        var satScale = 1 + pulseMode * Math.sin(elapsed * 2.6 + s) * 0.28 + morph * 0.08 + pulseValue * 0.3;
        sat.group.scale.setScalar(satScale);
        sat.mesh.rotation.y += dt * (0.8 + s * 0.2);
        sat.halo.material.opacity = 0.18 + pulseMode * 0.08 + pulseValue * 0.14;
        sat.halo.scale.setScalar(1 + Math.sin(elapsed * 1.8 + s) * 0.08);
      }

      skyLight.color.copy(themeCurrent.bg[0]);
      coralLight.color.copy(themeCurrent.bg[1]);
      mintLight.color.copy(themeCurrent.bg[2]);
      warmLight.color.copy(themeCurrent.bg[3]).lerp(whiteColor, 0.55);
      skyLight.intensity = 1.15 + Math.sin(elapsed * 0.8) * 0.16 + pulseValue * 0.7;
      coralLight.intensity = 1.1 + Math.cos(elapsed * 0.9) * 0.16 + pulseValue * 0.65;

      updateEchoRings(dt);
      renderer.render(scene, camera);
    }

    canvas.style.touchAction = 'pan-y';
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointermove', onPointerMove, { passive: false });
    canvas.addEventListener('pointerup', endDrag, { passive: true });
    canvas.addEventListener('pointercancel', endDrag, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });

    resize();

    return {
      update: update,
      resize: resize,
      trigger: trigger,
      dispose: function () {
        try {
          renderer.dispose();
          scene.traverse(function (object) {
            if (object.geometry && object.geometry.dispose) object.geometry.dispose();
            if (object.material) {
              if (Array.isArray(object.material)) {
                object.material.forEach(function (m) {
                  if (m.dispose) m.dispose();
                });
              } else if (object.material.dispose) {
                object.material.dispose();
              }
            }
          });
        } catch (err) {
          /* noop */
        }
      }
    };
  }

  var heroStage = null;

  function initSculpture() {
    var canvas = document.getElementById('hero3dCanvas');
    if (!canvas) return null;

    if (!webglSupported()) {
      var ctx = canvas.getContext('2d');
      if (!ctx) return null;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      function resizeFallback() {
        var width = Math.max(1, canvas.clientWidth || (canvas.parentNode && canvas.parentNode.clientWidth) || 640);
        var height = Math.max(1, canvas.clientHeight || (canvas.parentNode && canvas.parentNode.clientHeight) || 640);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        paintHeroFallback(canvas, ctx);
      }
      resizeFallback();
      var fallbackState = { canvas: canvas, ctx: ctx, resize: resizeFallback, paint: function () { paintHeroFallback(canvas, ctx); }, trigger: function () {} };
      fallbackPainters.push(function () {
        paintHeroFallback(canvas, ctx);
      });
      window.addEventListener('resize', resizeFallback, { passive: true });
      return fallbackState;
    }

    try {
      var stage = createSculpture(canvas);
      var resizeTimer = 0;
      function handleResize() {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(function () {
          try {
            stage.resize();
          } catch (err) {
            /* noop */
          }
        }, 120);
      }
      window.addEventListener('resize', handleResize, { passive: true });
      window.addEventListener('orientationchange', handleResize, { passive: true });
      stage.visible = true;

      if (typeof IntersectionObserver === 'function') {
        var target = document.getElementById('hero3dWrap') || canvas;
        try {
          var io = new IntersectionObserver(
            function (entries) {
              var entry = entries && entries[0];
              if (entry) stage.visible = entry.isIntersecting;
            },
            { threshold: 0.02 }
          );
          io.observe(target);
        } catch (err) {
          /* noop */
        }
      }

      return stage;
    } catch (err) {
      var fallbackCtx = canvas.getContext('2d');
      if (!fallbackCtx) return null;
      var dpr2 = Math.min(window.devicePixelRatio || 1, 2);
      var width = Math.max(1, canvas.clientWidth || 640);
      var height = Math.max(1, canvas.clientHeight || 640);
      canvas.width = Math.floor(width * dpr2);
      canvas.height = Math.floor(height * dpr2);
      paintHeroFallback(canvas, fallbackCtx);
      fallbackPainters.push(function () {
        paintHeroFallback(canvas, fallbackCtx);
      });
      return { canvas: canvas, ctx: fallbackCtx, resize: function () {}, trigger: function () {} };
    }
  }

  /* ------------------------------------------------------------------ *
   * 4. 主循环
   * ------------------------------------------------------------------ */

  var rafId = 0;
  var lastTime = 0;
  var elapsed = 0;
  var running = false;

  function frame(now) {
    if (!running) return;
    var dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
    lastTime = now;
    elapsed += dt;

    try {
      renderBackground(dt, elapsed);
      if (heroStage && heroStage.update && heroStage.visible !== false) {
        heroStage.update(dt, elapsed);
      } else if (heroStage && heroStage.paint && heroStage.visible !== false && !state.reduced) {
        heroStage.fallbackElapsed = (heroStage.fallbackElapsed || 0) + dt;
        if (heroStage.fallbackElapsed > 0.08) {
          heroStage.fallbackElapsed = 0;
          heroStage.paint();
        }
      }
    } catch (err) {
      /* 渲染异常不应中断页面 */
    }

    rafId = window.requestAnimationFrame(frame);
  }

  function startLoop() {
    if (state.reduced || running) return;
    running = true;
    lastTime = 0;
    rafId = window.requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
  }

  function renderStatic() {
    try {
      renderBackground(0.016, 0.8);
      if (heroStage && heroStage.update) heroStage.update(0.016, 0.8);
    } catch (err) {
      /* noop */
    }
  }

  function refreshFallbacks() {
    fallbackPainters.forEach(function (paint) {
      try {
        paint();
      } catch (err) {
        /* noop */
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 5. 对外接口
   * ------------------------------------------------------------------ */

  var api = {
    setTheme: function (name) {
      applyTheme(name, false);
      if (state.reduced) {
        renderStatic();
        refreshFallbacks();
      }
    },
    setSculptureMode: function (mode) {
      var next = normalizeMode(mode);
      state.mode = next;
      Object.keys(modeTargets).forEach(function (key) {
        modeTargets[key] = key === next ? 1 : 0;
      });
      if (state.reduced) renderStatic();
    },
    triggerPulse: function () {
      state.pulse = 1;
      if (heroStage && heroStage.trigger) {
        try {
          heroStage.trigger(1);
        } catch (err) {
          /* noop */
        }
      }
      if (state.reduced) renderStatic();
    },
    getState: function () {
      return { theme: state.theme, mode: state.mode, reduced: state.reduced };
    }
  };

  window.RJCStage = api;

  /* ------------------------------------------------------------------ *
   * 6. 初始化
   * ------------------------------------------------------------------ */

  function boot() {
    state.reduced = prefersReduced();
    applyTheme('sky', true);

    try {
      bgStage = initBackground();
    } catch (err) {
      bgStage = null;
    }
    try {
      heroStage = initSculpture();
    } catch (err) {
      heroStage = null;
    }

    if (state.reduced) {
      renderStatic();
      refreshFallbacks();
    } else {
      startLoop();
    }

    var scrollTick = false;
    function readScroll() {
      state.scroll = window.pageYOffset || document.documentElement.scrollTop || 0;
      scrollTick = false;
    }
    window.addEventListener(
      'scroll',
      function () {
        if (scrollTick) return;
        scrollTick = true;
        if (window.requestAnimationFrame) window.requestAnimationFrame(readScroll);
        else readScroll();
      },
      { passive: true }
    );
    readScroll();

    window.addEventListener(
      'pointermove',
      function (event) {
        state.pointer.x = clamp(event.clientX / Math.max(1, window.innerWidth), 0, 1);
        state.pointer.y = clamp(1 - event.clientY / Math.max(1, window.innerHeight), 0, 1);
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopLoop();
      } else if (!state.reduced) {
        startLoop();
      }
    });

    if (reduceQuery) {
      var onChange = function () {
        state.reduced = prefersReduced();
        if (state.reduced) {
          stopLoop();
          renderStatic();
          refreshFallbacks();
        } else {
          startLoop();
        }
      };
      if (typeof reduceQuery.addEventListener === 'function') {
        reduceQuery.addEventListener('change', onChange);
      } else if (typeof reduceQuery.addListener === 'function') {
        reduceQuery.addListener(onChange);
      }
    }

    window.addEventListener('resize', function () {
      if (bgStage && bgStage.resize) bgStage.resize();
    }, { passive: true });

    function lateResize() {
      try {
        if (bgStage && bgStage.resize) bgStage.resize();
        if (heroStage && heroStage.resize) heroStage.resize();
        if (state.reduced) renderStatic();
      } catch (err) {
        /* noop */
      }
    }
    window.setTimeout(lateResize, 280);
    window.addEventListener('load', lateResize);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
