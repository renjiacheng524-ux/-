/*!
 * robot-stage.js — 任嘉诚个人主页
 * Hero 主角：Three.js r149 摄影棚级 3D 互动机械小人 RJC-01（第 2 轮精修版）
 * 优化项：修正面罩与眼球景深避免裁剪、优化相机构图确保拆解模式完整入画、新增瞳孔追视与工业精密结构细节。
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var reduceQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  var MOOD_META = {
    curious: { label: 'CURIOUS · 巡视待命', color: '#FF4D1C' },
    happy: { label: 'HAPPY · 开心点头', color: '#FF4D1C' },
    playful: { label: 'PLAYFUL · 好奇歪头', color: '#14B881' },
    excited: { label: 'EXCITED · 能量充沛', color: '#FF4D1C' },
    dizzy: { label: 'DIZZY · 晕头转向啦', color: '#F59E0B' },
    explode: { label: 'CAD · 精密拆解视图', color: '#FF4D1C' },
    wave: { label: 'WAVE · 挥手问好', color: '#14B881' },
    sync: { label: 'SYNC · 神经共振中', color: '#FF4D1C' }
  };

  var POKE_LINES = [
    '你好呀！试着拖我旋转，或者点「拆解」看内部结构',
    '咔哒！伺服关节校准完成，欢迎探索展馆',
    '我是 RJC-01，石铁大 AI Lab 首席桌面小助手',
    '机械电子 × AI：把灵感接进真实硬件！',
    '哇哦！再连戳就要晕头转向啦～'
  ];

  function prefersReduced() {
    return !!(reduceQuery && reduceQuery.matches);
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function pad2(n) {
    return (n < 10 ? '0' : '') + n;
  }

  function hasWebGL() {
    try {
      var probe = doc.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (probe.getContext('webgl2') || probe.getContext('webgl') || probe.getContext('experimental-webgl'))
      );
    } catch (e) {
      return false;
    }
  }

  var host = doc.getElementById('robotCanvasHost');
  var canvas = doc.getElementById('robotCanvas');
  var wrap = doc.getElementById('robotStageWrap');
  var moodDot = doc.getElementById('robotMoodDot');
  var moodText = doc.getElementById('robotMoodText');
  var bubble = doc.getElementById('robotReactionBubble');
  var pokeCountEl = doc.getElementById('pokeCountVal');

  var state = {
    mode: 'watch',
    mood: 'curious',
    pokes: 0,
    recentPokes: [],
    dizzyUntil: 0,
    lastPokeAt: 0,
    pointer: { x: 0, y: 0 },
    lookOverride: null,
    dragging: false,
    dragMoved: false,
    dragStart: { x: 0, y: 0 },
    dragYaw: 0,
    dragPitch: 0,
    targetDragYaw: 0,
    targetDragPitch: 0,
    hopY: 0,
    hopVel: 0,
    wobble: 0,
    pulse: 0,
    explodeMix: 0,
    waveMix: 0,
    syncMix: 0,
    blinkTimer: 2.2,
    blinkAmount: 0,
    inView: true,
    bubbleTimer: null,
    reduced: prefersReduced()
  };

  function setMoodUI(key) {
    var meta = MOOD_META[key] || MOOD_META.curious;
    state.mood = key;
    if (moodText) moodText.textContent = meta.label;
    if (moodDot) moodDot.style.backgroundColor = meta.color;
  }

  function showBubble(msg, duration) {
    if (!bubble || !msg) return;
    bubble.textContent = msg;
    bubble.classList.add('is-visible');
    if (state.bubbleTimer) window.clearTimeout(state.bubbleTimer);
    state.bubbleTimer = window.setTimeout(function () {
      bubble.classList.remove('is-visible');
    }, duration || 2800);
  }

  function updateModeButtons(mode) {
    var buttons = doc.querySelectorAll('[data-robot-mode]');
    for (var i = 0; i < buttons.length; i += 1) {
      var btn = buttons[i];
      var active = btn.getAttribute('data-robot-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
  }

  function triggerPoke() {
    var now = performance.now();
    state.pokes += 1;
    state.lastPokeAt = now;
    if (pokeCountEl) pokeCountEl.textContent = pad2(state.pokes);

    state.recentPokes = state.recentPokes.filter(function (t) {
      return now - t < 5500;
    });
    state.recentPokes.push(now);

    state.hopVel = 3.8;
    state.wobble = 1.0;
    state.pulse = 1.0;

    if (state.recentPokes.length >= 5) {
      state.dizzyUntil = now + 4500;
      setMoodUI('dizzy');
      showBubble('连戳太快啦，RJC-01 晕头转向中（5 秒恢复）', 3200);
    } else {
      var moodCycle = ['happy', 'playful', 'excited'];
      var nextMood = moodCycle[(state.pokes - 1) % moodCycle.length];
      setMoodUI(nextMood);
      showBubble(POKE_LINES[(state.pokes - 1) % POKE_LINES.length], 2800);
    }
  }

  function setMode(mode) {
    var valid = ['watch', 'wave', 'explode', 'sync'];
    var next = valid.indexOf(mode) >= 0 ? mode : 'watch';
    state.mode = next;
    state.pulse = 0.85;
    updateModeButtons(next);

    if (next === 'explode') {
      setMoodUI('explode');
      showBubble('CAD 精密拆解视图：展示外壳、钛骨架与神经核心', 3000);
    } else if (next === 'wave') {
      setMoodUI('wave');
      showBubble('你好！我是任嘉诚的机电伙伴 RJC-01', 2600);
    } else if (next === 'sync') {
      setMoodUI('sync');
      showBubble('神经核心共振启动，伴飞无人机进入高频巡航', 2800);
    } else {
      setMoodUI('curious');
      showBubble('巡视模式已就位 · 移动鼠标我会一直看着你', 2400);
    }
  }

  function enableSvgFallback() {
    if (host) host.classList.add('is-fallback');
    var svgEyeL = host ? host.querySelector('.svg-eye-l') : null;
    var svgEyeR = host ? host.querySelector('.svg-eye-r') : null;
    window.addEventListener(
      'pointermove',
      function (ev) {
        if (!svgEyeL || !svgEyeR || state.reduced) return;
        var nx = clamp((ev.clientX / (window.innerWidth || 1)) * 2 - 1, -1, 1);
        var ny = clamp((ev.clientY / (window.innerHeight || 1)) * 2 - 1, -1, 1);
        var tx = nx * 5.5;
        var ty = ny * 4.5;
        svgEyeL.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
        svgEyeR.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
      },
      { passive: true }
    );
    if (host) {
      host.addEventListener('click', function () {
        triggerPoke();
      });
    }
  }

  function makeShadowTexture() {
    var c = doc.createElement('canvas');
    c.width = 256;
    c.height = 256;
    var ctx = c.getContext('2d');
    var grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(17, 17, 19, 0.34)');
    grad.addColorStop(0.55, 'rgba(17, 17, 19, 0.13)');
    grad.addColorStop(1, 'rgba(17, 17, 19, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildStudioEnv(renderer) {
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      var envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0xf2efe9);

      var topLight = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 11),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      topLight.position.set(0, 5.8, 0);
      topLight.rotation.x = Math.PI / 2;
      envScene.add(topLight);

      var leftWarm = new THREE.Mesh(
        new THREE.PlaneGeometry(6.5, 6.5),
        new THREE.MeshBasicMaterial({ color: 0xffeede })
      );
      leftWarm.position.set(-5.5, 1.8, 2.8);
      leftWarm.lookAt(0, 0, 0);
      envScene.add(leftWarm);

      var rightCool = new THREE.Mesh(
        new THREE.PlaneGeometry(6.5, 6.5),
        new THREE.MeshBasicMaterial({ color: 0xe6effa })
      );
      rightCool.position.set(5.5, 2.0, 2.4);
      rightCool.lookAt(0, 0, 0);
      envScene.add(rightCool);

      var accentStrip = new THREE.Mesh(
        new THREE.PlaneGeometry(4.5, 1.2),
        new THREE.MeshBasicMaterial({ color: 0xff5a2c })
      );
      accentStrip.position.set(0, -3.6, -3.2);
      accentStrip.lookAt(0, 0, 0);
      envScene.add(accentStrip);

      var rt = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return rt.texture;
    } catch (err) {
      return null;
    }
  }

  function initThreeRobot() {
    if (!canvas || !host || typeof window.THREE === 'undefined' || !hasWebGL()) {
      enableSvgFallback();
      return;
    }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      enableSvgFallback();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    var scene = new THREE.Scene();
    var envTex = buildStudioEnv(renderer);
    if (envTex) scene.environment = envTex;

    // 平衡相机距离与高度：模型饱满立体，且拆解模式上下全留白
    var camera = new THREE.PerspectiveCamera(35, 1, 0.1, 45);
    camera.position.set(0, 0.2, 6.35);

    var hemi = new THREE.HemisphereLight(0xfffdf8, 0xd4cec2, 0.92);
    scene.add(hemi);

    var keyLight = new THREE.DirectionalLight(0xfffdf5, 1.4);
    keyLight.position.set(3.4, 5.2, 4.8);
    scene.add(keyLight);

    var rimLight = new THREE.DirectionalLight(0xdce8fa, 0.78);
    rimLight.position.set(-4.5, 2.6, -2.5);
    scene.add(rimLight);

    var accentPoint = new THREE.PointLight(0xff4d1c, 0.9, 9);
    accentPoint.position.set(2.0, -0.3, 2.6);
    scene.add(accentPoint);

    // 物理材质
    var matCeramic = new THREE.MeshPhysicalMaterial({
      color: 0xf8f5ee,
      roughness: 0.22,
      metalness: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.14
    });

    var matSand = new THREE.MeshPhysicalMaterial({
      color: 0xe3ddd0,
      roughness: 0.36,
      metalness: 0.08,
      clearcoat: 0.3
    });

    var matTitanium = new THREE.MeshStandardMaterial({
      color: 0x26282e,
      roughness: 0.3,
      metalness: 0.84
    });

    var matSapphire = new THREE.MeshPhysicalMaterial({
      color: 0x0b0c10,
      roughness: 0.05,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });

    var matAccent = new THREE.MeshStandardMaterial({
      color: 0xff4d1c,
      emissive: 0xff3b0a,
      emissiveIntensity: 0.42,
      roughness: 0.24,
      metalness: 0.2
    });

    var matEyeBase = new THREE.MeshBasicMaterial({ color: 0xfffdf8 });
    var colorEyeIdle = new THREE.Color(0xfffdf8);
    var colorEyeActive = new THREE.Color(0xff5a2c);
    var matPupil = new THREE.MeshBasicMaterial({ color: 0x111113 });
    var matCoreGlow = new THREE.MeshStandardMaterial({
      color: 0xff5a2c,
      emissive: 0xff4d1c,
      emissiveIntensity: 1.35,
      roughness: 0.18
    });

    var rootGroup = new THREE.Group();
    rootGroup.position.y = -0.18;
    scene.add(rootGroup);

    // 地板投影与建筑标尺环
    var shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 2.8),
      new THREE.MeshBasicMaterial({
        map: makeShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.86
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.56;
    rootGroup.add(shadowPlane);

    var floorReticle = new THREE.Mesh(
      new THREE.RingGeometry(0.92, 0.945, 64),
      new THREE.MeshBasicMaterial({ color: 0x111113, transparent: true, opacity: 0.1, side: THREE.DoubleSide })
    );
    floorReticle.rotation.x = -Math.PI / 2;
    floorReticle.position.y = -1.55;
    rootGroup.add(floorReticle);

    var pulseRingMat = new THREE.MeshBasicMaterial({
      color: 0xff4d1c,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide
    });
    var pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.46, 0.56, 48), pulseRingMat);
    pulseRing.rotation.x = -Math.PI / 2;
    pulseRing.position.y = -1.54;
    rootGroup.add(pulseRing);

    var botRig = new THREE.Group();
    rootGroup.add(botRig);

    // 内部精密脊柱与散热鳍片（拆解模式展示）
    var spineGroup = new THREE.Group();
    botRig.add(spineGroup);

    var spineMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.38, 24), matTitanium);
    spineMesh.position.y = -0.14;
    spineGroup.add(spineMesh);

    var spineCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.08, 24), matAccent);
    spineCollar.position.y = -0.02;
    spineGroup.add(spineCollar);

    // 1. 头部组
    var headGroup = new THREE.Group();
    headGroup.position.set(0, 0.66, 0);
    botRig.add(headGroup);

    var helmetMesh = new THREE.Mesh(new THREE.SphereGeometry(0.6, 44, 34), matCeramic);
    helmetMesh.scale.set(1.08, 0.86, 0.92);
    headGroup.add(helmetMesh);

    var crestMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 0.5), matSand);
    crestMesh.position.set(0, 0.49, -0.02);
    headGroup.add(crestMesh);

    // 蓝宝石高光面罩组：加平缓前移景深，保证眼球零穿模
    var visorGroup = new THREE.Group();
    headGroup.add(visorGroup);

    var visorBacking = new THREE.Mesh(new THREE.SphereGeometry(0.51, 36, 28), matSapphire);
    visorBacking.scale.set(1.0, 0.72, 0.36);
    visorBacking.position.set(0, -0.02, 0.34);
    visorGroup.add(visorBacking);

    var visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.026, 14, 52), matTitanium);
    visorRim.scale.set(1.08, 0.75, 1.0);
    visorRim.position.set(0, -0.02, 0.52);
    visorGroup.add(visorRim);

    // 对称双眸 + 可动瞳孔（前置 z = 0.618 彻底清晰零遮挡）
    var eyeLGroup = new THREE.Group();
    eyeLGroup.position.set(-0.18, 0.0, 0.618);
    var eyeL = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.115, 10, 18), matEyeBase);
    var pupilL = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), matPupil);
    pupilL.position.set(0, 0, 0.056);
    eyeLGroup.add(eyeL, pupilL);
    visorGroup.add(eyeLGroup);

    var eyeRGroup = new THREE.Group();
    eyeRGroup.position.set(0.18, 0.0, 0.618);
    var eyeR = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.115, 10, 18), matEyeBase);
    var pupilR = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 12), matPupil);
    pupilR.position.set(0, 0, 0.056);
    eyeRGroup.add(eyeR, pupilR);
    visorGroup.add(eyeRGroup);

    // 开心微笑弧线（happy / playful / wave 时点亮）
    var smileArc = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.013, 10, 24, Math.PI), matAccent);
    smileArc.rotation.z = Math.PI;
    smileArc.position.set(0, -0.095, 0.612);
    smileArc.visible = false;
    visorGroup.add(smileArc);

    var cheekL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), matAccent);
    cheekL.position.set(-0.24, -0.145, 0.56);
    var cheekR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), matAccent);
    cheekR.position.set(0.24, -0.145, 0.56);
    visorGroup.add(cheekL, cheekR);

    // 耳部旋钮
    var earGeo = new THREE.CylinderGeometry(0.155, 0.155, 0.11, 28);
    var earCapGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.13, 24);

    var earLGroup = new THREE.Group();
    earLGroup.position.set(-0.66, 0.0, 0);
    var earLBase = new THREE.Mesh(earGeo, matTitanium);
    earLBase.rotation.z = Math.PI / 2;
    var earLCap = new THREE.Mesh(earCapGeo, matAccent);
    earLCap.rotation.z = Math.PI / 2;
    earLGroup.add(earLBase, earLCap);
    headGroup.add(earLGroup);

    var earRGroup = new THREE.Group();
    earRGroup.position.set(0.66, 0.0, 0);
    var earRBase = new THREE.Mesh(earGeo, matTitanium);
    earRBase.rotation.z = Math.PI / 2;
    var earRCap = new THREE.Mesh(earCapGeo, matAccent);
    earRCap.rotation.z = Math.PI / 2;
    earRGroup.add(earRBase, earRCap);
    headGroup.add(earRGroup);

    // 天线（紧凑高度确保完全不超出视口）
    var antennaGroup = new THREE.Group();
    antennaGroup.position.set(0, 0.52, -0.02);
    headGroup.add(antennaGroup);

    var antennaRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, 0.25, 14), matTitanium);
    antennaRod.position.y = 0.12;
    antennaGroup.add(antennaRod);

    var antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 22, 18), matAccent);
    antennaTip.position.y = 0.27;
    antennaGroup.add(antennaTip);

    // 2. 颈环与躯干 + 背包电源模块
    var neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 16, 40), matTitanium);
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 0.13;
    botRig.add(neckRing);

    var torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -0.34, 0);
    botRig.add(torsoGroup);

    var torsoShell = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.36, 0.7, 36), matCeramic);
    torsoGroup.add(torsoShell);

    var shoulderCap = new THREE.Mesh(new THREE.SphereGeometry(0.44, 32, 18), matCeramic);
    shoulderCap.scale.set(1, 0.32, 1);
    shoulderCap.position.y = 0.33;
    torsoGroup.add(shoulderCap);

    var pelvisCap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 18), matSand);
    pelvisCap.scale.set(1, 0.34, 1);
    pelvisCap.position.y = -0.33;
    torsoGroup.add(pelvisCap);

    // 背部电源舱（侧面旋转时可见工业细节）
    var backpack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.24), matTitanium);
    backpack.position.set(0, 0.02, -0.36);
    torsoGroup.add(backpack);

    // 胸口神经能量核心 + 遥测读数面板
    var coreGroup = new THREE.Group();
    coreGroup.position.set(0, 0.04, 0.36);
    torsoGroup.add(coreGroup);

    var coreBezel = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.032, 16, 36), matTitanium);
    coreGroup.add(coreBezel);

    var coreCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 1), matCoreGlow);
    coreGroup.add(coreCrystal);

    // 3. 左右机械臂（带肩甲与双指夹爪）
    function makeArm(side) {
      var arm = new THREE.Group();
      arm.position.set(side * 0.56, -0.09, 0);

      var pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.13, 20, 16), matSand);
      pauldron.scale.set(1, 0.82, 1);
      arm.add(pauldron);

      var joint = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), matTitanium);
      joint.position.set(side * 0.03, -0.05, 0);
      arm.add(joint);

      var upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.23, 8, 16), matCeramic);
      upper.position.set(side * 0.04, -0.22, 0.02);
      upper.rotation.z = side * -0.14;
      arm.add(upper);

      var cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.074, 0.11, 20), matSand);
      cuff.position.set(side * 0.07, -0.39, 0.04);
      arm.add(cuff);

      var clawA = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.105, 0.04), matTitanium);
      clawA.position.set(side * 0.04, -0.49, 0.06);
      clawA.rotation.z = side * 0.22;
      arm.add(clawA);

      var clawB = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.105, 0.04), matAccent);
      clawB.position.set(side * 0.11, -0.49, 0.06);
      clawB.rotation.z = side * -0.22;
      arm.add(clawB);

      return arm;
    }

    var leftArm = makeArm(-1);
    var rightArm = makeArm(1);
    botRig.add(leftArm, rightArm);

    // 4. 悬浮磁力底环 & 陀螺仪外环
    var baseRingGroup = new THREE.Group();
    baseRingGroup.position.y = -0.9;
    botRig.add(baseRingGroup);

    var hoverRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.042, 16, 48), matTitanium);
    hoverRing.rotation.x = Math.PI / 2;
    baseRingGroup.add(hoverRing);

    var hoverGlow = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 12, 48), matAccent);
    hoverGlow.rotation.x = Math.PI / 2;
    hoverGlow.position.y = -0.02;
    baseRingGroup.add(hoverGlow);

    var orbitGimbal = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, 0.013, 12, 72),
      new THREE.MeshStandardMaterial({ color: 0x8f8a81, roughness: 0.38, metalness: 0.68 })
    );
    orbitGimbal.position.y = -0.36;
    orbitGimbal.rotation.set(1.28, 0.18, 0);
    rootGroup.add(orbitGimbal);

    // 5. 伴飞无人机 MINI-BOT
    var droneGroup = new THREE.Group();
    rootGroup.add(droneGroup);

    var droneBody = new THREE.Mesh(new THREE.SphereGeometry(0.135, 24, 18), matCeramic);
    var droneVisor = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 14), matSapphire);
    droneVisor.position.z = 0.072;
    var droneEye = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), matAccent);
    droneEye.position.z = 0.14;
    var droneRing = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.013, 10, 32), matTitanium);
    droneRing.rotation.x = Math.PI / 2.2;
    droneGroup.add(droneBody, droneVisor, droneEye, droneRing);

    function resize() {
      if (!host) return;
      var w = host.clientWidth || 440;
      var h = host.clientHeight || 380;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener(
      'pointermove',
      function (ev) {
        if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
        var nx = clamp((ev.clientX / (window.innerWidth || 1)) * 2 - 1, -1, 1);
        var ny = clamp((ev.clientY / (window.innerHeight || 1)) * 2 - 1, -1, 1);
        state.pointer.x = nx;
        state.pointer.y = ny;

        if (state.dragging) {
          var dx = ev.clientX - state.dragStart.x;
          var dy = ev.clientY - state.dragStart.y;
          if (Math.abs(dx) > 5 || Math.abs(dy) > 5) state.dragMoved = true;
          state.targetDragYaw = clamp(dx * 0.012, -Math.PI, Math.PI);
          state.targetDragPitch = clamp(dy * 0.008, -0.55, 0.55);
        }
      },
      { passive: true }
    );

    canvas.addEventListener('pointerdown', function (ev) {
      state.dragging = true;
      state.dragMoved = false;
      state.dragStart.x = ev.clientX;
      state.dragStart.y = ev.clientY;
    });

    window.addEventListener('pointerup', function () {
      if (state.dragging) {
        state.dragging = false;
        state.targetDragYaw = 0;
        state.targetDragPitch = 0;
      }
    });

    canvas.addEventListener('click', function () {
      if (state.dragMoved) return;
      triggerPoke();
    });

    var lookEls = doc.querySelectorAll('[data-robot-look]');
    for (var i = 0; i < lookEls.length; i += 1) {
      lookEls[i].addEventListener('mouseenter', function () {
        state.lookOverride = { x: -0.92, y: 0.18 };
        state.wobble = Math.max(state.wobble, 0.45);
      });
      lookEls[i].addEventListener('mouseleave', function () {
        state.lookOverride = null;
      });
    }

    if (typeof IntersectionObserver === 'function' && wrap) {
      var observer = new IntersectionObserver(
        function (entries) {
          for (var j = 0; j < entries.length; j += 1) {
            state.inView = entries[j].isIntersecting;
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(wrap);
    }

    var clock = new THREE.Clock();
    var smoothHeadYaw = 0;
    var smoothHeadPitch = 0;

    function tick() {
      window.requestAnimationFrame(tick);
      if (!state.inView) return;

      var dt = Math.min(clock.getDelta(), 0.05);
      var elapsed = clock.elapsedTime;
      var now = performance.now();

      if (state.reduced) {
        renderer.render(scene, camera);
        return;
      }

      if (state.mood === 'dizzy' && now > state.dizzyUntil) {
        setMoodUI(state.mode === 'watch' ? 'curious' : state.mode);
        showBubble('恢复元气！随时响应你的下一个指令', 2000);
      }

      if (state.mode === 'watch' && state.mood !== 'curious' && state.mood !== 'dizzy' && now - state.lastPokeAt > 5200) {
        setMoodUI('curious');
      }

      if (state.hopY > 0 || state.hopVel !== 0) {
        state.hopVel -= 18 * dt;
        state.hopY += state.hopVel * dt;
        if (state.hopY <= 0) {
          state.hopY = 0;
          state.hopVel = Math.abs(state.hopVel) > 1.2 ? Math.abs(state.hopVel) * 0.34 : 0;
        }
      }

      state.wobble = Math.max(0, state.wobble - dt * 1.9);
      state.pulse = Math.max(0, state.pulse - dt * 1.4);

      var targetExplode = state.mode === 'explode' ? 1 : 0;
      var targetWave = state.mode === 'wave' ? 1 : 0;
      var targetSync = state.mode === 'sync' ? 1 : 0;
      state.explodeMix = lerp(state.explodeMix, targetExplode, dt * 6);
      state.waveMix = lerp(state.waveMix, targetWave, dt * 6);
      state.syncMix = lerp(state.syncMix, targetSync, dt * 6);

      state.dragYaw = lerp(state.dragYaw, state.targetDragYaw, dt * (state.dragging ? 14 : 6));
      state.dragPitch = lerp(state.dragPitch, state.targetDragPitch, dt * (state.dragging ? 14 : 6));

      var scrollFactor = clamp((window.scrollY || 0) / 560, 0, 1);

      var aim = state.lookOverride || state.pointer;
      var targetYaw = aim.x * 0.56;
      var targetPitch = -aim.y * 0.3 - scrollFactor * 0.22;

      if (state.mood === 'dizzy') {
        targetYaw += Math.sin(elapsed * 14) * 0.5;
        targetPitch += Math.cos(elapsed * 12) * 0.24;
      }

      smoothHeadYaw = lerp(smoothHeadYaw, targetYaw, dt * 7.5);
      smoothHeadPitch = lerp(smoothHeadPitch, targetPitch, dt * 7.5);

      var floatY = Math.sin(elapsed * 2.1) * 0.055;
      botRig.position.y = floatY + state.hopY - scrollFactor * 0.14;
      botRig.rotation.y = state.dragYaw + smoothHeadYaw * 0.28 + Math.sin(elapsed * 0.8) * 0.04;
      botRig.rotation.x = state.dragPitch;
      botRig.rotation.z = Math.sin(elapsed * 18) * 0.09 * state.wobble;

      // 拆解位移控制在安全视框内
      headGroup.position.y = 0.66 + state.explodeMix * 0.28;
      headGroup.rotation.y = smoothHeadYaw * 0.66;
      headGroup.rotation.x = smoothHeadPitch;
      headGroup.rotation.z =
        (state.mood === 'playful' ? 0.14 : 0) +
        Math.sin(elapsed * 2.4) * 0.04 +
        Math.sin(elapsed * 16) * 0.08 * state.wobble;

      visorGroup.position.z = state.explodeMix * 0.28;
      earLGroup.position.x = -0.66 - state.explodeMix * 0.26;
      earRGroup.position.x = 0.66 + state.explodeMix * 0.26;
      torsoGroup.position.y = -0.34 - state.explodeMix * 0.12;
      coreGroup.position.z = 0.36 + state.explodeMix * 0.32;
      coreCrystal.rotation.y += dt * (1.2 + state.syncMix * 4.5 + state.explodeMix * 2.2);
      coreCrystal.rotation.x += dt * (0.7 + state.syncMix * 2.4);
      matCoreGlow.emissiveIntensity = 1.2 + Math.sin(elapsed * 4.2) * 0.3 + state.syncMix * 1.4 + state.pulse * 1.2;

      baseRingGroup.position.y = -0.9 - state.explodeMix * 0.24;
      hoverRing.rotation.z += dt * (0.6 + state.syncMix * 3.0);

      antennaGroup.rotation.z = -smoothHeadYaw * 0.22 + Math.sin(elapsed * 14) * 0.2 * state.wobble;
      antennaGroup.rotation.x = smoothHeadPitch * 0.28;

      var waveSwing = Math.sin(elapsed * 7.2) * 0.35 * state.waveMix;
      leftArm.position.x = -0.56 - state.explodeMix * 0.28;
      leftArm.rotation.z = -0.06 - state.explodeMix * 0.16 - state.hopY * 0.85;
      leftArm.rotation.x = Math.sin(elapsed * 2.1 + 1) * 0.08;

      rightArm.position.x = 0.56 + state.explodeMix * 0.28;
      rightArm.rotation.z =
        0.06 +
        state.explodeMix * 0.16 +
        state.waveMix * 1.82 +
        waveSwing +
        state.hopY * 1.05;
      rightArm.rotation.x = Math.cos(elapsed * 2.1) * 0.08 - state.waveMix * 0.3;

      state.blinkTimer -= dt;
      if (state.blinkTimer <= 0) {
        state.blinkAmount = 1;
        state.blinkTimer = 2.4 + Math.random() * 2.8;
      }
      state.blinkAmount = Math.max(0, state.blinkAmount - dt * 7.2);

      var eyeScaleY = 1 - Math.sin(state.blinkAmount * Math.PI) * 0.88;
      if (state.mood === 'happy' || state.waveMix > 0.4) {
        eyeLGroup.scale.set(1.15, 0.58 * eyeScaleY, 1);
        eyeRGroup.scale.set(1.15, 0.58 * eyeScaleY, 1);
      } else if (state.mood === 'dizzy') {
        eyeLGroup.scale.set(0.85, 0.85, 1);
        eyeRGroup.scale.set(1.22, 0.38, 1);
      } else {
        eyeLGroup.scale.set(1, eyeScaleY, 1);
        eyeRGroup.scale.set(1, eyeScaleY, 1);
      }

      var isEyeActive =
        state.mood === 'happy' ||
        state.mood === 'excited' ||
        state.waveMix > 0.4 ||
        state.syncMix > 0.4 ||
        state.explodeMix > 0.4;
      matEyeBase.color.lerp(isEyeActive ? colorEyeActive : colorEyeIdle, dt * 10);
      smileArc.visible = state.mood === 'happy' || state.mood === 'playful' || state.waveMix > 0.4;

      var eyeOffsetX = clamp(aim.x * 0.028, -0.032, 0.032);
      var eyeOffsetY = clamp(-aim.y * 0.022, -0.022, 0.022);
      eyeLGroup.position.x = -0.18 + eyeOffsetX;
      eyeLGroup.position.y = eyeOffsetY;
      eyeRGroup.position.x = 0.18 + eyeOffsetX;
      eyeRGroup.position.y = eyeOffsetY;

      var orbitSpeed = 0.75 + state.syncMix * 2.4;
      orbitGimbal.rotation.z += dt * orbitSpeed * 0.55;
      orbitGimbal.rotation.y = 0.18 + Math.sin(elapsed * 0.6) * 0.12;

      var droneAngle = elapsed * (1.25 + state.syncMix * 2.6);
      var droneR = 1.2 + state.explodeMix * 0.22;
      droneGroup.position.set(
        Math.cos(droneAngle) * droneR,
        0.54 + Math.sin(droneAngle * 1.6) * 0.22,
        Math.sin(droneAngle) * 0.65
      );
      droneGroup.lookAt(camera.position.x * 0.2, droneGroup.position.y, camera.position.z);

      var shadowScale = clamp(1 - (floatY + state.hopY) * 0.4, 0.55, 1.05);
      shadowPlane.scale.set(shadowScale, shadowScale, 1);
      shadowPlane.material.opacity = clamp(0.84 - state.hopY * 0.48, 0.32, 0.88);

      if (state.pulse > 0.01) {
        var ringS = 1 + (1 - state.pulse) * 2.2;
        pulseRing.scale.set(ringS, ringS, 1);
        pulseRingMat.opacity = state.pulse * 0.52;
      } else {
        pulseRingMat.opacity = 0;
      }

      camera.position.x = lerp(camera.position.x, aim.x * 0.15, dt * 3.5);
      camera.position.y = lerp(camera.position.y, 0.2 - aim.y * 0.1 - scrollFactor * 0.15, dt * 3.5);
      camera.lookAt(0, -0.06, 0);

      renderer.render(scene, camera);
    }

    tick();
    window.setTimeout(function () {
      showBubble('你好！点我试试，或切换下方「拆解」视图', 3000);
    }, 800);
  }

  var modeBtns = doc.querySelectorAll('[data-robot-mode]');
  for (var k = 0; k < modeBtns.length; k += 1) {
    modeBtns[k].addEventListener('click', function () {
      var m = this.getAttribute('data-robot-mode');
      setMode(m);
    });
  }

  setMoodUI('curious');
  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initThreeRobot, { once: true });
  } else {
    initThreeRobot();
  }

  window.RJCRobot = {
    setMode: setMode,
    poke: triggerPoke,
    getState: function () {
      return { mode: state.mode, mood: state.mood, pokes: state.pokes };
    }
  };
})();
