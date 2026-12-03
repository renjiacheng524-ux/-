'use strict';

/* =============================================================================
 * rjcdw666.is-a.dev — 任嘉诚个人网站交互引擎
 * 纯原生 ES2022 · 零外部依赖 · 无框架
 *
 * 模块：
 *   A. 2-DOF 解析逆运动学机械臂 + 神经信号场 Canvas 引擎（#ikCanvas）
 *   B. 多智能体工作流沙盒（#workflowStage）
 *   C. 技术探索版图（#exploreGrid）与四年成长路线（#roadmapTrack）
 *   D. 滚动进度、移动端菜单、复制、彩屑彩蛋、⌘K 指令面板
 *
 * 约定：所有 DOM 查询都做空值防护；动态内容一律 createElement + textContent，
 *      绝不使用 innerHTML / insertAdjacentHTML / eval。
 * ========================================================================== */

(() => {
  const doc = document;

  /* --------------------------------------------------------------------- *
   * 0. 基础设施：安全查询、数学工具、颜色工具、Toast
   * --------------------------------------------------------------------- */

  const qs = (selector, root) => {
    try {
      return (root || doc).querySelector(selector);
    } catch (err) {
      return null;
    }
  };

  const qsa = (selector, root) => {
    try {
      return Array.from((root || doc).querySelectorAll(selector));
    } catch (err) {
      return [];
    }
  };

  const clamp = (value, min, max) => (value < min ? min : value > max ? max : value);
  const TAU = Math.PI * 2;
  const DEG = Math.PI / 180;

  const reducedMotionQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;

  const prefersReducedMotion = () => !!(reducedMotionQuery && reducedMotionQuery.matches);

  const onReducedMotionChange = (handler) => {
    if (!reducedMotionQuery) return;
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', handler);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(handler);
    }
  };

  const PALETTE = {
    blue: '#248EFF',
    violet: '#8B5CF6',
    mint: '#0EC578',
    coral: '#FF5A82',
    mango: '#FF9F1C',
    ink: '#18202C',
    muted: '#566376',
    faint: '#7D8B9D',
    line: '#E4EAF2',
    paper: '#FAFBFD',
  };

  const rgbCache = new Map();

  const hexToRgb = (hex) => {
    if (rgbCache.has(hex)) return rgbCache.get(hex);
    let value = String(hex).replace('#', '');
    if (value.length === 3) {
      value = value
        .split('')
        .map((ch) => ch + ch)
        .join('');
    }
    const number = Number.parseInt(value, 16);
    const rgb = Number.isFinite(number)
      ? { r: (number >> 16) & 255, g: (number >> 8) & 255, b: number & 255 }
      : { r: 24, g: 32, b: 44 };
    rgbCache.set(hex, rgb);
    return rgb;
  };

  const rgba = (hex, alpha) => {
    const c = hexToRgb(hex);
    return 'rgba(' + c.r + ',' + c.g + ',' + c.b + ',' + alpha + ')';
  };

  const mixHex = (from, to, t) => {
    const a = hexToRgb(from);
    const b = hexToRgb(to);
    const k = clamp(t, 0, 1);
    const r = Math.round(a.r + (b.r - a.r) * k);
    const g = Math.round(a.g + (b.g - a.g) * k);
    const bl = Math.round(a.b + (b.b - a.b) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  };

  const setText = (node, text) => {
    if (node && node.textContent !== text) node.textContent = text;
  };

  const createEl = (tag, className, text) => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };

  const safe = (label, fn) =>
    function guarded(...args) {
      try {
        return fn.apply(this, args);
      } catch (err) {
        console.warn('[rjcdw666] ' + label + ' 运行出错：', err);
        return undefined;
      }
    };

  const safeInit = (label, fn) => {
    try {
      fn();
    } catch (err) {
      console.warn('[rjcdw666] ' + label + ' 初始化失败：', err);
    }
  };

  const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

  const scrollToSection = (targets) => {
    const list = Array.isArray(targets) ? targets : [targets];
    for (let i = 0; i < list.length; i += 1) {
      const key = list[i];
      if (!key) continue;
      let node = null;
      if (typeof key === 'string') {
        node = doc.getElementById(key) || qs(key.charAt(0) === '#' ? key : '#' + key);
      } else if (key instanceof Element) {
        node = key;
      }
      if (node && typeof node.scrollIntoView === 'function') {
        node.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
        return true;
      }
    }
    return false;
  };

  /* --------------------------------- Toast -------------------------------- */

  const toast = (message) => {
    const region = qs('#toastRegion');
    if (!region) return;
    const node = createEl('div', 'toast');
    node.setAttribute('role', 'status');
    node.textContent = message;
    region.appendChild(node);

    // 最多保留 3 条，避免连续点击时刷屏。
    const all = Array.from(region.children);
    while (all.length > 3) {
      const oldest = all.shift();
      if (oldest && oldest.parentNode === region) region.removeChild(oldest);
    }

    // 下一帧再加可见态，兼容依赖 transition 的样式。
    requestAnimationFrame(() => {
      if (node.isConnected) node.classList.add('is-visible');
    });

    const remove = () => {
      if (!node.isConnected) return;
      node.classList.remove('is-visible');
      setTimeout(() => {
        if (node.parentNode) node.parentNode.removeChild(node);
      }, 320);
    };
    setTimeout(remove, 3000);
  };

  /* --------------------------------------------------------------------- *
   * 1. 顶栏阅读进度
   * --------------------------------------------------------------------- */

  const initScrollProgress = () => {
    const bar = qs('#scrollProgressBar');
    if (!bar) return;
    let frame = 0;

    const paint = () => {
      frame = 0;
      const root = doc.documentElement;
      const max = (root.scrollHeight || 0) - (window.innerHeight || 0);
      const ratio = max > 0 ? clamp((window.scrollY || window.pageYOffset || 0) / max, 0, 1) : 0;
      bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(paint);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('orientationchange', schedule, { passive: true });
    paint();
  };

  /* --------------------------------------------------------------------- *
   * 2. 移动端菜单
   * --------------------------------------------------------------------- */

  const initMobileMenu = () => {
    const button = qs('#mobileMenuBtn');
    const nav = qs('#navLinks');
    if (!button || !nav) return;

    const isOpen = () => nav.classList.contains('is-open');

    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    button.addEventListener(
      'click',
      safe('mobileMenu.toggle', (event) => {
        event.preventDefault();
        setOpen(!isOpen());
      })
    );

    nav.addEventListener(
      'click',
      safe('mobileMenu.link', (event) => {
        const link = event.target && event.target.closest ? event.target.closest('a') : null;
        if (link) setOpen(false);
      })
    );

    doc.addEventListener(
      'pointerdown',
      safe('mobileMenu.outside', (event) => {
        if (!isOpen()) return;
        const target = event.target;
        if (target === button || button.contains(target)) return;
        if (target === nav || nav.contains(target)) return;
        setOpen(false);
      }),
      { passive: true }
    );

    doc.addEventListener(
      'keydown',
      safe('mobileMenu.escape', (event) => {
        if (event.key === 'Escape' && isOpen()) setOpen(false);
      })
    );
  };

  /* --------------------------------------------------------------------- *
   * 3. 模块 A：逆运动学机械臂 + 神经信号场
   * --------------------------------------------------------------------- */

  const createIkEngine = () => {
    const stage = qs('#ikStage');
    const canvas = qs('#ikCanvas');
    if (!canvas || typeof canvas.getContext !== 'function') return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const badge = qs('#ikStationBadge');
    const telemetry = {
      theta1: qs('#ikTelemetryTheta1'),
      theta2: qs('#ikTelemetryTheta2'),
      xy: qs('#ikTelemetryXY'),
    };
    const modeButtons = qsa('button[data-ik-mode]');

    const STATIONS = [
      {
        id: 'llm',
        label: 'LLM 大模型',
        color: PALETTE.blue,
        angle: 20,
        ratio: 0.68,
        insight: '把中文需求拆成清晰提示，再用代码与数据逐条验证。',
      },
      {
        id: 'agent',
        label: 'AI Agent',
        color: PALETTE.violet,
        angle: 47,
        ratio: 0.84,
        insight: '让大模型自主拆解任务、调用工具，多智能体协同交付。',
      },
      {
        id: 'python',
        label: 'Python 自动化',
        color: PALETTE.mint,
        angle: 92,
        ratio: 0.71,
        insight: '用脚本接管重复劳动，把校园事务串成稳定工作流。',
      },
      {
        id: 'vision',
        label: '机器视觉',
        color: PALETTE.coral,
        angle: 128,
        ratio: 0.59,
        insight: '摄像头加 OpenCV，把画面变成小车能直接使用的判断。',
      },
      {
        id: 'mech',
        label: '机电 × 控制',
        color: PALETTE.mango,
        angle: 156,
        ratio: 0.55,
        insight: 'SolidWorks 建模、STM32 与 PLC 联动，让结构真正动起来。',
      },
    ];

    const MODE_LABELS = {
      follow: '指针跟随',
      autopilot: 'AI 自主巡航',
      resonance: '机电共振',
    };

    const MODE_BADGES = {
      follow: '机械臂待命：把指针移入画布，机械臂会平滑追踪并靠近任一技术工位。',
      tracking: '自由追踪：机械臂正在跟随你的指针，靠近工位即可读取该方向的洞察。',
      autopilot: 'AI 自主巡航：机械臂正依次巡览 5 大技术工位，每到一站会停留解读。',
      resonance: '机电共振：机械臂沿谐振轨迹摆动，神经信号网络随末端高亮。',
    };

    const state = {
      mode: 'follow',
      width: 0,
      height: 0,
      dpr: 1,
      baseX: 0,
      baseY: 0,
      reach: 0,
      l1: 0,
      l2: 0,
      t1: -0.95,
      t2: -1.2,
      v1: 0,
      v2: 0,
      time: 0,
      pointerActive: false,
      pointerX: 0,
      pointerY: 0,
      targetX: 0,
      targetY: 0,
      trail: [],
      ripples: [],
      snap: null,
      nearId: '',
      autopilot: { index: 0, phase: 'travel', elapsed: 0 },
      lastTelemetry: 0,
      lastBadge: '',
      hasDrawn: false,
    };

    let rafId = 0;
    let lastTimestamp = 0;
    let resizeFrame = 0;
    let visible = true;
    let disposed = false;

    const computeLayout = () => {
      const canvasRect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
      const stageRect = stage && stage.getBoundingClientRect ? stage.getBoundingClientRect() : null;
      let width = Math.round(canvas.clientWidth || (canvasRect ? canvasRect.width : 0) || 0);
      let height = Math.round(canvas.clientHeight || (canvasRect ? canvasRect.height : 0) || 0);
      if (!width || !height) {
        width = Math.round(stageRect ? stageRect.width : 0);
        height = Math.round(stageRect ? stageRect.height : 0);
      }
      if (!width || !height) return false;

      width = Math.max(width, 240);
      height = Math.max(height, 200);
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      if (typeof ctx.setTransform === 'function') ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      state.width = width;
      state.height = height;
      state.dpr = dpr;
      state.baseX = width * 0.42;
      state.baseY = height * 0.88;
      state.reach = Math.min(width * 0.45, height * 0.68);
      state.l1 = state.reach * 0.56;
      state.l2 = state.reach * 0.44;

      STATIONS.forEach((station) => {
        const angle = station.angle * DEG;
        const distance = state.reach * station.ratio;
        station.x = state.baseX + Math.cos(angle) * distance;
        station.y = state.baseY - Math.sin(angle) * distance;
        station.radius = Math.max(8, state.reach * 0.028);
      });

      return true;
    };

    const nearestStation = (x, y) => {
      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < STATIONS.length; i += 1) {
        const station = STATIONS[i];
        if (typeof station.x !== 'number') continue;
        const distance = Math.hypot(station.x - x, station.y - y);
        if (distance < bestDist) {
          bestDist = distance;
          best = station;
        }
      }
      return best ? { station: best, distance: bestDist } : null;
    };

    const solveIk = (targetX, targetY) => {
      let dx = targetX - state.baseX;
      let dy = state.baseY - targetY; // 数学坐标 y 轴向上
      let distance = Math.hypot(dx, dy);
      const minReach = Math.max(1, Math.abs(state.l1 - state.l2)) * 1.02;
      const maxReach = (state.l1 + state.l2) * 0.985;

      if (!Number.isFinite(distance) || distance < 0.001) {
        dx = 0;
        dy = Math.max(minReach, 1);
        distance = Math.max(minReach, 1);
      }
      distance = clamp(distance, minReach, maxReach);

      const baseAngle = Math.atan2(dy, dx);
      const cosElbow = clamp(
        (distance * distance - state.l1 * state.l1 - state.l2 * state.l2) /
          (2 * state.l1 * state.l2),
        -1,
        1
      );
      const elbow = Math.acos(cosElbow);
      const offset = Math.atan2(
        state.l2 * Math.sin(elbow),
        state.l1 + state.l2 * Math.cos(elbow)
      );
      const candidates = [
        { t1: baseAngle - offset, t2: elbow },
        { t1: baseAngle + offset, t2: -elbow },
      ];

      const score = (candidate) => {
        const elbowX = state.baseX + state.l1 * Math.cos(candidate.t1);
        const elbowY = state.baseY - state.l1 * Math.sin(candidate.t1);
        let value = elbowY; // 屏幕坐标下 y 越小越靠上
        const margin = 12;
        if (elbowX < margin) value += (margin - elbowX) * 6;
        if (elbowX > state.width - margin) value += (elbowX - (state.width - margin)) * 6;
        if (elbowY < margin) value += (margin - elbowY) * 6;
        if (elbowY > state.height - margin) value += (elbowY - (state.height - margin)) * 6;
        // 轻微偏好保持当前肘部朝向，避免两个解在临界点反复翻转
        if (Math.sign(candidate.t2) !== Math.sign(state.t2 || -1)) value += 30;
        return value;
      };

      const chosen = score(candidates[0]) <= score(candidates[1]) ? candidates[0] : candidates[1];

      return {
        t1: chosen.t1,
        t2: chosen.t2,
        x: state.baseX + Math.cos(baseAngle) * distance,
        y: state.baseY - Math.sin(baseAngle) * distance,
      };
    };

    const forwardKinematics = () => {
      const elbowX = state.baseX + state.l1 * Math.cos(state.t1);
      const elbowY = state.baseY - state.l1 * Math.sin(state.t1);
      const tipX = elbowX + state.l2 * Math.cos(state.t1 + state.t2);
      const tipY = elbowY - state.l2 * Math.sin(state.t1 + state.t2);
      return { elbowX, elbowY, tipX, tipY };
    };

    const normalizeAngle = (angle) => {
      let value = angle;
      while (value > Math.PI) value -= TAU;
      while (value < -Math.PI) value += TAU;
      return value;
    };

    const wrapToward = (target, current) => {
      let value = target;
      while (value - current > Math.PI) value -= TAU;
      while (value - current < -Math.PI) value += TAU;
      return value;
    };

    const defaultPose = () => {
      const angle = 41 * DEG + Math.sin(state.time * 0.35) * 0.08;
      const distance = state.reach * 0.55 + Math.sin(state.time * 0.5) * state.reach * 0.026;
      return {
        x: state.baseX + Math.cos(angle) * distance,
        y: state.baseY - Math.sin(angle) * distance,
      };
    };

    const resonancePose = () => {
      const t = state.time;
      return {
        x: state.baseX + Math.sin(t * 0.72) * state.reach * 0.44,
        y: state.baseY - state.reach * 0.4 - Math.sin(t * 1.13 + 1.15) * state.reach * 0.27,
      };
    };

    const activeSnap = () => {
      const snap = state.snap;
      if (!snap) return null;
      if (state.time >= snap.until) {
        state.snap = null;
        return null;
      }
      return snap;
    };

    const computeTarget = () => {
      const snap = activeSnap();
      if (snap) return { x: snap.station.x, y: snap.station.y };
      if (state.mode === 'resonance') return resonancePose();
      if (state.mode === 'autopilot') {
        const station = STATIONS[state.autopilot.index] || STATIONS[0];
        return { x: station.x, y: station.y };
      }
      if (state.pointerActive) return { x: state.pointerX, y: state.pointerY };
      return defaultPose();
    };

    const stepAutopilot = (dt) => {
      const ap = state.autopilot;
      ap.elapsed += dt;
      if (ap.phase === 'travel' && ap.elapsed > 1.45) {
        ap.phase = 'dwell';
        ap.elapsed = 0;
      } else if (ap.phase === 'dwell' && ap.elapsed > 1.2) {
        ap.phase = 'travel';
        ap.elapsed = 0;
        ap.index = (ap.index + 1) % STATIONS.length;
      }
    };

    const springAngles = (target, dt) => {
      const stiffness = 150;
      const damping = 26;
      let remaining = Math.min(dt, 0.045);
      while (remaining > 0.00001) {
        const step = Math.min(remaining, 1 / 240);
        state.v1 += (stiffness * (target.t1 - state.t1) - damping * state.v1) * step;
        state.v2 += (stiffness * (target.t2 - state.t2) - damping * state.v2) * step;
        state.v1 = clamp(state.v1, -14, 14);
        state.v2 = clamp(state.v2, -14, 14);
        state.t1 += state.v1 * step;
        state.t2 += state.v2 * step;
        remaining -= step;
      }
    };

    const snapAngles = (target) => {
      state.t1 = target.t1;
      state.t2 = target.t2;
      state.v1 = 0;
      state.v2 = 0;
    };

    const pushTrail = (x, y) => {
      const trail = state.trail;
      const last = trail[trail.length - 1];
      if (last && Math.hypot(last.x - x, last.y - y) < 1.6) return;
      trail.push({ x, y });
      while (trail.length > 24) trail.shift();
    };

    const updateBadge = (station, snapped) => {
      let text;
      if (station) {
        text = '已停靠：' + station.label + ' 工位 — ' + station.insight;
      } else if (state.mode === 'autopilot') {
        text = MODE_BADGES.autopilot;
      } else if (state.mode === 'resonance') {
        text = MODE_BADGES.resonance;
      } else if (state.pointerActive) {
        text = MODE_BADGES.tracking;
      } else {
        text = MODE_BADGES.follow;
      }
      if (snapped && station) {
        text = '已停靠：' + station.label + ' 工位 — ' + station.insight;
      }
      if (text !== state.lastBadge) {
        state.lastBadge = text;
        setText(badge, text);
      }
    };

    const updateTelemetry = (force) => {
      const now = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
      if (!force && now - state.lastTelemetry < 90) return;
      state.lastTelemetry = now;
      const fk = forwardKinematics();
      const deg1 = normalizeAngle(state.t1) / DEG;
      const deg2 = normalizeAngle(state.t2) / DEG;
      setText(telemetry.theta1, deg1.toFixed(1) + '°');
      setText(telemetry.theta2, deg2.toFixed(1) + '°');
      setText(
        telemetry.xy,
        '(' + Math.round(fk.tipX - state.baseX) + ', ' + Math.round(state.baseY - fk.tipY) + ')'
      );
    };

    /* ------------------------------ 绘制层 ------------------------------ */

    const roundRectPath = (x, y, width, height, radius) => {
      const r = Math.min(radius, width / 2, height / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + width - r, y);
      ctx.quadraticCurveTo(x + width, y, x + width, y + r);
      ctx.lineTo(x + width, y + height - r);
      ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
      ctx.lineTo(x + r, y + height);
      ctx.quadraticCurveTo(x, y + height, x, y + height - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
    };

    const drawBackdrop = () => {
      const width = state.width;
      const height = state.height;

      const wash = ctx.createLinearGradient(0, 0, width, height);
      wash.addColorStop(0, rgba(PALETTE.blue, 0.045));
      wash.addColorStop(0.55, rgba(PALETTE.violet, 0.03));
      wash.addColorStop(1, rgba(PALETTE.mint, 0.035));
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, width, height);

      // 工程图纸点阵
      ctx.fillStyle = 'rgba(125,139,157,0.17)';
      ctx.beginPath();
      const gap = 28;
      for (let x = 18; x < width; x += gap) {
        for (let y = 18; y < height; y += gap) {
          ctx.rect(x, y, 1, 1);
        }
      }
      ctx.fill();

      // 四角定位角标
      ctx.strokeStyle = rgba(PALETTE.faint, 0.28);
      ctx.lineWidth = 1;
      const margin = 12;
      const tick = 12;
      const corners = [
        [margin, margin, 1, 1],
        [width - margin, margin, -1, 1],
        [margin, height - margin, 1, -1],
        [width - margin, height - margin, -1, -1],
      ];
      corners.forEach((corner) => {
        const x = corner[0];
        const y = corner[1];
        ctx.beginPath();
        ctx.moveTo(x + corner[2] * tick, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + corner[3] * tick);
        ctx.stroke();
      });
    };

    const drawPolarField = () => {
      const bx = state.baseX;
      const by = state.baseY;
      const reach = state.reach;

      ctx.save();
      ctx.strokeStyle = rgba(PALETTE.line, 0.95);
      ctx.lineWidth = 1;
      for (let i = 1; i <= 4; i += 1) {
        const radius = (reach * i) / 4;
        ctx.beginPath();
        ctx.arc(bx, by, radius, Math.PI, TAU);
        ctx.stroke();
      }

      ctx.strokeStyle = rgba(PALETTE.faint, 0.14);
      ctx.setLineDash([2, 7]);
      for (let deg = 0; deg <= 180; deg += 15) {
        const angle = deg * DEG;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(angle) * reach, by - Math.sin(angle) * reach);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      const maxRing = (state.l1 + state.l2) * 0.985;
      ctx.strokeStyle = rgba(PALETTE.blue, 0.32);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(bx, by, maxRing, 0, TAU);
      ctx.stroke();

      const minRing = Math.abs(state.l1 - state.l2) * 1.02;
      ctx.strokeStyle = rgba(PALETTE.coral, 0.24);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.arc(bx, by, minRing, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);

      // 基座处的角度基准线
      ctx.strokeStyle = rgba(PALETTE.mango, 0.35);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + reach, by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };

    const drawNerveNet = () => {
      const t = state.time;
      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < STATIONS.length; i += 1) {
        const a = STATIONS[i];
        const b = STATIONS[(i + 1) % STATIONS.length];
        if (typeof a.x !== 'number' || typeof b.x !== 'number') continue;
        const resonance = state.mode === 'resonance';
        const alpha = resonance ? 0.18 + 0.1 * Math.sin(t * 2 + i) : 0.08;
        const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        gradient.addColorStop(0, rgba(a.color, alpha));
        gradient.addColorStop(1, rgba(b.color, alpha));
        ctx.strokeStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        if (resonance) {
          const k = (Math.sin(t * 1.4 + i * 1.7) + 1) / 2;
          const px = a.x + (b.x - a.x) * k;
          const py = a.y + (b.y - a.y) * k;
          ctx.fillStyle = rgba(b.color, 0.7);
          ctx.beginPath();
          ctx.arc(px, py, 2.1, 0, TAU);
          ctx.fill();
        }
      }

      // 基座到各工位的细信号线
      ctx.strokeStyle = rgba(PALETTE.faint, 0.06);
      for (let i = 0; i < STATIONS.length; i += 1) {
        const station = STATIONS[i];
        if (typeof station.x !== 'number') continue;
        ctx.beginPath();
        ctx.moveTo(state.baseX, state.baseY);
        ctx.lineTo(station.x, station.y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawStation = (station) => {
      if (typeof station.x !== 'number') return;
      const active = state.nearId === station.id;
      const pulse = 1 + (active ? Math.sin(state.time * 7) * 0.12 : 0);
      const radius = station.radius * (active ? 1.35 : 1) * pulse;

      const halo = ctx.createRadialGradient(
        station.x,
        station.y,
        0,
        station.x,
        station.y,
        radius * 3.4
      );
      halo.addColorStop(0, rgba(station.color, active ? 0.34 : 0.2));
      halo.addColorStop(0.6, rgba(station.color, active ? 0.12 : 0.06));
      halo.addColorStop(1, rgba(station.color, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(station.x, station.y, radius * 3.4, 0, TAU);
      ctx.fill();

      ctx.strokeStyle = rgba(station.color, active ? 0.95 : 0.6);
      ctx.lineWidth = active ? 2.4 : 1.6;
      ctx.beginPath();
      ctx.arc(station.x, station.y, radius, 0, TAU);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(station.x, station.y, radius * 0.56, 0, TAU);
      ctx.fill();

      ctx.fillStyle = rgba(station.color, 0.95);
      ctx.beginPath();
      ctx.arc(station.x, station.y, radius * 0.3, 0, TAU);
      ctx.fill();

      if (active) {
        const orbit = state.time * 2.1;
        ctx.fillStyle = rgba(station.color, 0.85);
        ctx.beginPath();
        ctx.arc(
          station.x + Math.cos(orbit) * radius * 1.9,
          station.y + Math.sin(orbit) * radius * 1.9,
          1.9,
          0,
          TAU
        );
        ctx.fill();
      }
    };

    const drawStationLabel = (station) => {
      if (typeof station.x !== 'number') return;
      const active = state.nearId === station.id;
      const text = station.label;
      ctx.font =
        '600 12px "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif';
      const textWidth = ctx.measureText(text).width;
      const pillWidth = textWidth + 22;
      const pillHeight = 22;
      const rightSide = Math.cos(station.angle * DEG) >= 0;
      let pillX = rightSide ? station.x + 15 : station.x - 15 - pillWidth;
      pillX = clamp(pillX, 6, Math.max(6, state.width - pillWidth - 6));
      const pillY = clamp(station.y - 34, 6, state.height - pillHeight - 6);

      ctx.save();
      roundRectPath(pillX, pillY, pillWidth, pillHeight, 11);
      ctx.fillStyle = active ? 'rgba(255,255,255,0.97)' : 'rgba(255,255,255,0.82)';
      ctx.fill();
      ctx.strokeStyle = rgba(station.color, active ? 0.65 : 0.28);
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = rgba(station.color, 0.95);
      ctx.beginPath();
      ctx.arc(pillX + 11, pillY + pillHeight / 2, 3, 0, TAU);
      ctx.fill();

      ctx.fillStyle = active ? PALETTE.ink : PALETTE.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, pillX + 18, pillY + pillHeight / 2 + 0.5);
      ctx.restore();
    };

    const drawTrail = () => {
      const trail = state.trail;
      if (trail.length < 2) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 1; i < trail.length; i += 1) {
        const ratio = i / (trail.length - 1);
        const from = trail[i - 1];
        const to = trail[i];
        ctx.strokeStyle = mixHex(PALETTE.blue, PALETTE.violet, ratio);
        ctx.globalAlpha = 0.05 + ratio * 0.34;
        ctx.lineWidth = 1 + ratio * 3.6;
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    };

    const drawTarget = () => {
      const x = state.targetX;
      const y = state.targetY;
      if (!Number.isFinite(x) || !Number.isFinite(y)) return;
      const snap = activeSnap();
      const color = snap ? snap.station.color : PALETTE.blue;
      const pulse = 1 + Math.sin(state.time * 4.6) * 0.14;
      const radius = 9 * pulse;

      ctx.save();
      ctx.strokeStyle = rgba(color, 0.65);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.stroke();

      ctx.strokeStyle = rgba(color, 0.85);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x - radius - 6, y);
      ctx.lineTo(x - radius + 2, y);
      ctx.moveTo(x + radius - 2, y);
      ctx.lineTo(x + radius + 6, y);
      ctx.moveTo(x, y - radius - 6);
      ctx.lineTo(x, y - radius + 2);
      ctx.moveTo(x, y + radius - 2);
      ctx.lineTo(x, y + radius + 6);
      ctx.stroke();

      ctx.fillStyle = rgba(color, 0.9);
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, TAU);
      ctx.fill();
      ctx.restore();
    };

    const drawBase = () => {
      const x = state.baseX;
      const y = state.baseY;
      const baseRadius = clamp(state.reach * 0.095, 18, 30);

      ctx.save();
      ctx.fillStyle = 'rgba(24,32,44,0.07)';
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 7, baseRadius * 1.15, baseRadius * 0.38, 0, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, baseRadius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.line, 1);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.strokeStyle = rgba(PALETTE.faint, 0.35);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, baseRadius * 0.72, 0, TAU);
      ctx.stroke();

      const bolts = 6;
      for (let i = 0; i < bolts; i += 1) {
        const angle = (i / bolts) * TAU + Math.PI / 6;
        ctx.fillStyle = rgba(PALETTE.faint, 0.45);
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(angle) * baseRadius * 0.86,
          y + Math.sin(angle) * baseRadius * 0.86,
          baseRadius * 0.055,
          0,
          TAU
        );
        ctx.fill();
      }

      const rotor = ctx.createRadialGradient(x, y, 1, x, y, baseRadius * 0.46);
      rotor.addColorStop(0, '#FFFFFF');
      rotor.addColorStop(0.55, rgba(PALETTE.blue, 0.85));
      rotor.addColorStop(1, rgba(PALETTE.violet, 0.9));
      ctx.fillStyle = rotor;
      ctx.beginPath();
      ctx.arc(x, y, baseRadius * 0.46, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };

    const drawJoint = (x, y, radius, color) => {
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.line, 1);
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const gradient = ctx.createRadialGradient(x - radius * 0.3, y - radius * 0.3, 0, x, y, radius * 0.62);
      gradient.addColorStop(0, '#FFFFFF');
      gradient.addColorStop(0.4, rgba(color, 0.95));
      gradient.addColorStop(1, rgba(color, 0.8));
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, radius * 0.6, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.4, radius * 0.17), 0, TAU);
      ctx.fill();
      ctx.restore();
    };

    const drawLink = (x1, y1, x2, y2, width) => {
      const length = Math.hypot(x2 - x1, y2 - y1);
      if (!length) return;
      const nx = -(y2 - y1) / length;
      const ny = (x2 - x1) / length;

      ctx.save();
      ctx.lineCap = 'round';

      // 白色外壳，让连杆在图纸背景上更轻盈
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = width + 7;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
      gradient.addColorStop(0, rgba(PALETTE.blue, 0.96));
      gradient.addColorStop(0.55, mixHex(PALETTE.blue, PALETTE.violet, 0.5));
      gradient.addColorStop(1, rgba(PALETTE.violet, 0.95));
      ctx.strokeStyle = gradient;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // 高光
      const offset = width * 0.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = Math.max(1.6, width * 0.22);
      ctx.beginPath();
      ctx.moveTo(x1 + nx * offset, y1 + ny * offset);
      ctx.lineTo(x2 + nx * offset, y2 + ny * offset);
      ctx.stroke();
      ctx.restore();
    };

    const drawEffector = (x, y, angle, color) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-angle);

      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 26);
      glow.addColorStop(0, rgba(color, 0.34));
      glow.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, TAU);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      roundRectPath(-4, -7, 16, 14, 5);
      ctx.fill();
      ctx.strokeStyle = rgba(PALETTE.line, 1);
      ctx.lineWidth = 1.3;
      ctx.stroke();

      const gradient = ctx.createLinearGradient(-4, 0, 14, 0);
      gradient.addColorStop(0, rgba(PALETTE.blue, 0.95));
      gradient.addColorStop(1, rgba(PALETTE.violet, 0.9));
      ctx.fillStyle = gradient;
      roundRectPath(-1, -4.5, 10, 9, 3);
      ctx.fill();

      ctx.strokeStyle = rgba(PALETTE.ink, 0.55);
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(11, -5.5);
      ctx.lineTo(18, -7.5);
      ctx.moveTo(11, 5.5);
      ctx.lineTo(18, 7.5);
      ctx.stroke();

      ctx.fillStyle = rgba(color, 0.95);
      ctx.beginPath();
      ctx.arc(19.5, 0, 2.6, 0, TAU);
      ctx.fill();
      ctx.restore();
    };

    const drawArm = () => {
      const fk = forwardKinematics();
      drawBase();
      drawLink(state.baseX, state.baseY, fk.elbowX, fk.elbowY, clamp(state.reach * 0.052, 10, 17));
      drawLink(
        fk.elbowX,
        fk.elbowY,
        fk.tipX,
        fk.tipY,
        clamp(state.reach * 0.043, 8, 14)
      );
      drawJoint(state.baseX, state.baseY, clamp(state.reach * 0.05, 10, 16), PALETTE.blue);
      drawJoint(fk.elbowX, fk.elbowY, clamp(state.reach * 0.04, 8, 13), PALETTE.violet);

      const snap = activeSnap();
      const tipColor = snap ? snap.station.color : PALETTE.mango;
      drawEffector(fk.tipX, fk.tipY, state.t1 + state.t2, tipColor);

      // 角度弧线，强化工程读数感
      ctx.save();
      ctx.strokeStyle = rgba(PALETTE.mango, 0.4);
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      const baseArc = clamp(state.reach * 0.13, 20, 34);
      ctx.beginPath();
      ctx.arc(state.baseX, state.baseY, baseArc, 0, -state.t1, state.t1 > 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      return fk;
    };

    const drawActiveLink = (fk) => {
      const station = STATIONS.find((item) => item.id === state.nearId);
      if (!station || typeof station.x !== 'number') return;
      ctx.save();
      ctx.strokeStyle = rgba(station.color, 0.55);
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -state.time * 26;
      ctx.beginPath();
      ctx.moveTo(fk.tipX, fk.tipY);
      ctx.lineTo(station.x, station.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    };

    const updateRipples = (dt) => {
      for (let i = state.ripples.length - 1; i >= 0; i -= 1) {
        const ripple = state.ripples[i];
        ripple.radius += 150 * dt;
        ripple.alpha -= 1.15 * dt;
        if (ripple.alpha <= 0) state.ripples.splice(i, 1);
      }
    };

    const drawRipples = () => {
      ctx.save();
      for (let i = 0; i < state.ripples.length; i += 1) {
        const ripple = state.ripples[i];
        ctx.strokeStyle = rgba(ripple.color, ripple.alpha * 0.8);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, TAU);
        ctx.stroke();
        ctx.strokeStyle = rgba(ripple.color, ripple.alpha * 0.35);
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius * 0.62, 0, TAU);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawFrame = () => {
      if (!state.width || !state.height) return;
      ctx.clearRect(0, 0, state.width, state.height);
      drawBackdrop();
      drawPolarField();
      drawNerveNet();

      for (let i = 0; i < STATIONS.length; i += 1) drawStation(STATIONS[i]);

      drawTrail();
      drawTarget();

      const fk = drawArm();
      drawActiveLink(fk);

      for (let i = 0; i < STATIONS.length; i += 1) drawStationLabel(STATIONS[i]);

      drawRipples();
      state.hasDrawn = true;
    };

    /* ------------------------------ 状态更新 ---------------------------- */

    const updateNearState = (fk) => {
      const snap = activeSnap();
      if (snap) {
        state.nearId = snap.station.id;
        return snap.station;
      }
      if (state.mode === 'autopilot' && state.autopilot.phase === 'dwell') {
        const station = STATIONS[state.autopilot.index];
        state.nearId = station ? station.id : '';
        return station || null;
      }
      const threshold = clamp(state.reach * 0.15, 32, 60);
      const nearest = nearestStation(fk.tipX, fk.tipY);
      if (nearest && nearest.distance <= threshold) {
        state.nearId = nearest.station.id;
        return nearest.station;
      }
      state.nearId = '';
      return null;
    };

    const update = (dt) => {
      state.time += dt;
      if (state.mode === 'autopilot') {
        stepAutopilot(dt);
      }

      const target = computeTarget();
      const solved = solveIk(target.x, target.y);
      solved.t1 = wrapToward(solved.t1, state.t1);
      solved.t2 = wrapToward(solved.t2, state.t2);
      state.targetX = solved.x;
      state.targetY = solved.y;
      springAngles(solved, dt);

      const fk = forwardKinematics();
      const station = updateNearState(fk);
      const snap = activeSnap();
      updateBadge(station, !!snap);
      pushTrail(fk.tipX, fk.tipY);
      updateRipples(dt);
      updateTelemetry(false);
    };

    const renderStatic = () => {
      if (!computeLayout()) return;
      if (state.mode === 'autopilot') {
        const station = STATIONS[state.autopilot.index] || STATIONS[0];
        state.targetX = station.x;
        state.targetY = station.y;
      } else if (state.mode === 'resonance') {
        const pose = resonancePose();
        state.targetX = pose.x;
        state.targetY = pose.y;
      } else if (state.pointerActive) {
        state.targetX = state.pointerX;
        state.targetY = state.pointerY;
      } else {
        const pose = defaultPose();
        state.targetX = pose.x;
        state.targetY = pose.y;
      }

      const solved = solveIk(state.targetX, state.targetY);
      state.targetX = solved.x;
      state.targetY = solved.y;
      snapAngles(solved);
      state.trail.length = 0;

      const fk = forwardKinematics();
      pushTrail(fk.tipX, fk.tipY);
      const station = updateNearState(fk);
      updateBadge(station, !!activeSnap());
      drawFrame();
      updateTelemetry(true);
    };

    /* ------------------------------ 循环 ------------------------------- */

    const stop = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      lastTimestamp = 0;
    };

    const tick = (timestamp) => {
      rafId = 0;
      try {
        if (!state.width || !state.height) {
          if (!computeLayout()) {
            schedule();
            return;
          }
        }
        if (!lastTimestamp) lastTimestamp = timestamp;
        let dt = (timestamp - lastTimestamp) / 1000;
        lastTimestamp = timestamp;
        dt = clamp(dt, 0.001, 0.05);
        update(dt);
        drawFrame();
        if (visible && !prefersReducedMotion() && !doc.hidden) {
          rafId = requestAnimationFrame(tick);
        }
      } catch (err) {
        console.warn('[rjcdw666] 机械臂渲染循环已暂停：', err);
        stop();
      }
    };

    const schedule = () => {
      if (rafId || !visible || disposed) return;
      if (prefersReducedMotion()) {
        renderStatic();
        return;
      }
      lastTimestamp = 0;
      rafId = requestAnimationFrame(tick);
    };

    const refreshLayout = () => {
      resizeFrame = 0;
      if (disposed) return;
      computeLayout();
      if (prefersReducedMotion()) {
        renderStatic();
      }
    };

    const scheduleLayout = () => {
      if (resizeFrame || disposed) return;
      resizeFrame = requestAnimationFrame(refreshLayout);
    };

    /* ------------------------------ 交互 ------------------------------- */

    const updateModeButtons = () => {
      modeButtons.forEach((button) => {
        const mode = button.getAttribute('data-ik-mode');
        const active = mode === state.mode;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    };

    const setMode = (mode) => {
      const next = mode === 'autopilot' || mode === 'resonance' ? mode : 'follow';
      if (state.mode !== next) {
        state.mode = next;
        state.autopilot.index = 0;
        state.autopilot.phase = 'travel';
        state.autopilot.elapsed = 0;
        state.trail.length = 0;
        state.snap = null;
      }
      updateModeButtons();
      state.nearId = '';
      updateBadge(null, false);
      if (prefersReducedMotion()) {
        renderStatic();
      } else {
        schedule();
      }
      return MODE_LABELS[state.mode] || MODE_LABELS.follow;
    };

    const toCanvasPoint = (event) => {
      const rect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
      if (!rect || !rect.width || !rect.height) {
        return { x: state.width / 2, y: state.height / 2 };
      }
      return {
        x: ((event.clientX - rect.left) / rect.width) * state.width,
        y: ((event.clientY - rect.top) / rect.height) * state.height,
      };
    };

    const handlePointerMove = safe('ik.pointermove', (event) => {
      if (state.mode !== 'follow') return;
      const point = toCanvasPoint(event);
      state.pointerX = point.x;
      state.pointerY = point.y;
      state.pointerActive = true;
      state.snap = null;
      if (prefersReducedMotion()) renderStatic();
    });

    const addRipple = (x, y, color) => {
      state.ripples.push({ x, y, radius: 6, alpha: 1, color });
      while (state.ripples.length > 8) state.ripples.shift();
    };

    const handleTap = safe('ik.tap', (event) => {
      const point = toCanvasPoint(event);
      const nearest = nearestStation(point.x, point.y);
      const station = nearest ? nearest.station : null;
      const color = station ? station.color : PALETTE.blue;

      addRipple(point.x, point.y, color);
      if (station) {
        state.snap = { station, until: state.time + 2.6 };
        addRipple(station.x, station.y, station.color);
        updateBadge(station, true);
      }

      if (state.mode === 'follow') {
        state.pointerX = point.x;
        state.pointerY = point.y;
        state.pointerActive = true;
      }

      if (prefersReducedMotion()) renderStatic();
      else if (!rafId && visible) schedule();
    });

    if (modeButtons.length) {
      modeButtons.forEach((button) => {
        button.addEventListener(
          'click',
          safe('ik.mode', () => {
            setMode(button.getAttribute('data-ik-mode') || 'follow');
          })
        );
      });
    }

    canvas.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerdown', handleTap, { passive: true });
    canvas.style.cursor = 'crosshair';
    canvas.style.touchAction = 'pan-y';

    onReducedMotionChange(() => {
      stop();
      if (prefersReducedMotion()) renderStatic();
      else schedule();
    });

    doc.addEventListener('visibilitychange', () => {
      if (doc.hidden) stop();
      else schedule();
    });

    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(scheduleLayout);
      if (stage) observer.observe(stage);
      observer.observe(canvas);
    }
    window.addEventListener('resize', scheduleLayout, { passive: true });
    window.addEventListener('orientationchange', scheduleLayout, { passive: true });

    if (typeof IntersectionObserver === 'function' && stage) {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries && entries[0];
          visible = !entry || entry.isIntersecting;
          if (visible) schedule();
          else stop();
        },
        { threshold: 0.05 }
      );
      io.observe(stage);
    }

    computeLayout();
    updateModeButtons();
    updateBadge(null, false);
    if (prefersReducedMotion()) renderStatic();
    else schedule();

    return {
      setMode,
      refresh: () => {
        if (prefersReducedMotion()) renderStatic();
        else schedule();
      },
      destroy: () => {
        disposed = true;
        stop();
      },
      getMode: () => state.mode,
    };
  };

  /* --------------------------------------------------------------------- *
   * 4. 模块 B：多智能体工作流沙盒
   * --------------------------------------------------------------------- */

  const SCENARIOS = {
    'lab-recruit': {
      name: '策划石铁大 AI Lab 招新与破冰',
      summary:
        '从 0 到 1 办一场 120+ 人的校园 AI 招新：目标人群、宣传节奏、现场演示与部门分工全部提前排好。',
      steps: [
        {
          node: 'brain',
          sender: '任务规划师 · LLM',
          detail:
            '把「招新 + 破冰」拆成目标人群、时间线、宣传渠道、现场流程四块，先产出一页活动蓝图与验收标准。',
        },
        {
          node: 'mech',
          sender: '机电工程师 · 硬件与控制',
          detail:
            '规划破冰现场的机械臂 / 小车演示台：电源与走线、安全围挡、3 分钟 Demo 脚本，确保现场能稳定跑起来。',
        },
        {
          node: 'code',
          sender: '开发执行体 · Python & MCP',
          detail:
            '用 Python 汇总报名表并自动分班，按意向把 120+ 位同学分配到人力部、AI 活动部与 AI 媒体部。',
        },
        {
          node: 'ship',
          sender: '产品验证官 · 落地交付',
          detail:
            '产出招新推文、现场流程卡与复盘清单，明确三个部门在活动当天各自的负责人和交接时间点。',
        },
      ],
      outcome: {
        title: '招新与破冰可执行方案',
        desc: '4 个 Agent 推演出一套可落地的招新流程：宣传 → 报名汇总 → 现场演示 → 部门分工 → 复盘沉淀，全部对齐 AI Lab 现有的 3 个部门与 3 条技术路线。',
        tags: ['活动蓝图', 'Python 名单自动化', '3 部门分工', 'Demo 演示台', '复盘清单'],
      },
    },
    'vision-car': {
      name: '设计机器视觉自主分拣小车',
      summary:
        '用摄像头看懂物料、用结构件完成抓取、用单片机把动作跑稳，把 05-machine-vision 的练习变成一台能分拣的小车。',
      steps: [
        {
          node: 'brain',
          sender: '任务规划师 · LLM',
          detail:
            '锁定目标：识别 3 类物料、输出抓取点坐标、把判断交给运动控制，先定义成功标准与允许的误差范围。',
        },
        {
          node: 'mech',
          sender: '机电工程师 · 硬件与控制',
          detail:
            '在 SolidWorks 里排布两轴机械臂与传送带，确定舵机安装位、限位与走线，输出结构件清单。',
        },
        {
          node: 'code',
          sender: '开发执行体 · Python & MCP',
          detail:
            'Python + OpenCV 做颜色与轮廓识别，标定像素坐标到机械坐标的映射，并留出手动纠偏接口。',
        },
        {
          node: 'ship',
          sender: '产品验证官 · 落地交付',
          detail:
            '在 05-machine-vision 跑通识别 Demo，记录误检案例与光照条件，给出下一版 ROS 2 迁移计划。',
        },
      ],
      outcome: {
        title: '视觉分拣小车技术方案',
        desc: '推演出一条从结构到视觉再到控制的完整链路：SolidWorks 结构件 → STM32 舵机控制 → OpenCV 识别 → 手眼标定 → ROS 2 迁移，每一步都有可复现的验证点。',
        tags: ['OpenCV 轮廓识别', 'SolidWorks 结构', 'STM32 舵机控制', '手眼标定', '误检记录'],
      },
    },
    'campus-auto': {
      name: '校园事务 Python 智能工作流',
      summary:
        '把社团每周重复的签到汇总、周报草稿与通知发布串成一条 Python 工作流，让琐事自动跑。',
      steps: [
        {
          node: 'brain',
          sender: '任务规划师 · LLM',
          detail:
            '梳理每周重复事务，按输入 / 处理 / 输出拆成三段，标出最适合自动化的 6 个环节和需要人工复核的点。',
        },
        {
          node: 'mech',
          sender: '机电工程师 · 硬件与控制',
          detail:
            '评估需要接入的硬件：签到二维码、打印设备与活动现场终端，先保证纯软件路径可以独立跑通。',
        },
        {
          node: 'code',
          sender: '开发执行体 · Python & MCP',
          detail:
            '写 Python 脚本汇总签到表、生成周报草稿与通知文案，用统一模板输出，异常数据单独列一份待核对清单。',
        },
        {
          node: 'ship',
          sender: '产品验证官 · 落地交付',
          detail:
            '拿一周真实社团数据试跑，统计节省的整理时间并记录失败案例，把脚本整理成下一届可直接复用的模板。',
        },
      ],
      outcome: {
        title: '校园事务自动化模板',
        desc: '把签到汇总、周报草稿、通知文案与异常核对串成一条可复用流水线，交接给下一届时只需要替换数据源，不必重写流程。',
        tags: ['签到表汇总', '周报草稿生成', '异常数据清单', '可复用模板'],
      },
    },
  };

  const WF_NODE_ORDER = ['brain', 'mech', 'code', 'ship'];

  const createWorkflow = () => {
    const stage = qs('#workflowStage');
    const runButton = qs('#wfRunBtn');
    const resetButton = qs('#wfResetBtn');
    const statusBadge = qs('#wfStatusBadge');
    const logList = qs('#wfLogList');
    const outcomeCard = qs('#wfOutcomeCard');
    const scenarioButtons = qsa('button[data-wf-scenario]');
    const nodeMap = new Map();
    WF_NODE_ORDER.forEach((key) => nodeMap.set(key, qs('[data-wf-node="' + key + '"]')));
    const wireMap = new Map();
    for (let i = 0; i < 3; i += 1) wireMap.set(i, qs('[data-wf-wire="' + i + '"]'));

    if (!stage && !runButton && scenarioButtons.length === 0) return null;

    let currentKey = 'lab-recruit';
    let timers = [];
    let running = false;
    let freshTimer = 0;

    const scenarios = Object.keys(SCENARIOS);

    const clearTimers = () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers = [];
    };

    const later = (fn, delay) => {
      const timer = setTimeout(() => {
        timers = timers.filter((item) => item !== timer);
        try {
          fn();
        } catch (err) {
          console.warn('[rjcdw666] 工作流步骤出错：', err);
        }
      }, delay);
      timers.push(timer);
      return timer;
    };

    const setStatus = (text, mode) => {
      setText(statusBadge, text);
      if (!stage) return;
      stage.classList.toggle('is-running', mode === 'running');
      stage.classList.toggle('is-done', mode === 'done');
    };

    const clearNodeStates = () => {
      nodeMap.forEach((node) => {
        if (!node) return;
        node.classList.remove('is-running', 'is-done');
      });
      wireMap.forEach((wire) => {
        if (wire) wire.classList.remove('is-active');
      });
    };

    const scrollLogToEnd = () => {
      if (!logList) return;
      logList.scrollTop = logList.scrollHeight;
    };

    const appendLog = (sender, detail, tone) => {
      if (!logList) return;
      const item = createEl('li', 'wf-log');
      if (tone) item.classList.add('is-' + tone);

      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');

      const meta = createEl('div', 'wf-log-meta');
      meta.appendChild(createEl('span', 'wf-log-time', hours + ':' + minutes + ':' + seconds));
      meta.appendChild(createEl('span', 'wf-log-sender', sender));

      const text = createEl('p', 'wf-log-text', detail);
      item.appendChild(meta);
      item.appendChild(text);
      logList.appendChild(item);

      while (logList.children.length > 40) {
        logList.removeChild(logList.firstElementChild);
      }
      scrollLogToEnd();
    };

    const renderPlaceholderLog = () => {
      if (!logList) return;
      logList.replaceChildren();
      const item = createEl('li', 'wf-log is-ghost');
      item.appendChild(createEl('p', 'wf-log-text', '待命：选择一套剧本后点击「运行协同推演」，4 个 Agent 的日志会在这里实时流入。'));
      logList.appendChild(item);
    };

    const findOutcomeParts = () => {
      if (!outcomeCard) return null;
      const kickerNode = qs('.wf-outcome-kicker', outcomeCard);
      const titleNode =
        qs('[data-wf-outcome-title]', outcomeCard) || qs('h3, h4', outcomeCard) || null;
      const descNode = qs('[data-wf-outcome-desc]', outcomeCard) || qs('p', outcomeCard) || null;
      let tagsHost =
        qs('[data-wf-outcome-tags]', outcomeCard) ||
        qs('.wf-outcome-tags, .outcome-tags, .wf-tags, ul', outcomeCard);
      if (tagsHost === descNode) tagsHost = null;
      return { kickerNode, titleNode, descNode, tagsHost };
    };

    const renderTags = (host, tags) => {
      if (!host) return;
      const isList = host.tagName === 'UL' || host.tagName === 'OL';
      host.replaceChildren();
      tags.forEach((tag) => {
        host.appendChild(createEl(isList ? 'li' : 'span', 'wf-outcome-tag', tag));
      });
    };

    const renderOutcome = (key, fresh) => {
      const scenario = SCENARIOS[key];
      if (!scenario || !outcomeCard) return;
      const parts = findOutcomeParts();

      if (parts && parts.titleNode && parts.descNode) {
        if (parts.kickerNode) setText(parts.kickerNode, fresh ? '推演交付成果' : '场景预览');
        setText(parts.titleNode, scenario.outcome.title);
        setText(parts.descNode, scenario.outcome.desc);
        if (!parts.tagsHost) {
          const host = createEl('div', 'wf-outcome-tags');
          renderTags(host, scenario.outcome.tags);
          outcomeCard.appendChild(host);
        } else {
          renderTags(parts.tagsHost, scenario.outcome.tags);
        }
      } else {
        outcomeCard.replaceChildren();
        const head = createEl('div', 'wf-outcome-head');
        head.appendChild(createEl('span', 'wf-outcome-kicker', '推演产出'));
        head.appendChild(createEl('span', 'wf-outcome-state', fresh ? '刚刚更新' : '待命预览'));
        const title = createEl('h3', 'wf-outcome-title', scenario.outcome.title);
        const desc = createEl('p', 'wf-outcome-desc', scenario.outcome.desc);
        const tags = createEl('div', 'wf-outcome-tags');
        renderTags(tags, scenario.outcome.tags);
        outcomeCard.appendChild(head);
        outcomeCard.appendChild(title);
        outcomeCard.appendChild(desc);
        outcomeCard.appendChild(tags);
      }

      if (fresh) {
        outcomeCard.classList.remove('is-fresh');
        // 强制重排，让高亮动画可以重复触发。
        void outcomeCard.offsetWidth;
        outcomeCard.classList.add('is-fresh');
        clearTimeout(freshTimer);
        freshTimer = setTimeout(() => {
          if (outcomeCard) outcomeCard.classList.remove('is-fresh');
        }, 1800);
      }
    };

    const resetVisuals = (options) => {
      clearTimers();
      running = false;
      clearNodeStates();
      setStatus('待命', 'idle');
      if (options && options.clearLogs) renderPlaceholderLog();
      if (outcomeCard) outcomeCard.classList.remove('is-fresh');
    };

    const applyScenario = (key, options) => {
      if (!SCENARIOS[key]) return;
      currentKey = key;
      scenarioButtons.forEach((button) => {
        const active = button.getAttribute('data-wf-scenario') === key;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      resetVisuals({ clearLogs: true });
      renderOutcome(key, false);
      if (options && options.announce) {
        toast('已切换剧本：' + SCENARIOS[key].name);
      }
    };

    const run = () => {
      const scenario = SCENARIOS[currentKey];
      if (!scenario) return;
      clearTimers();
      running = true;
      clearNodeStates();
      if (logList) logList.replaceChildren();
      if (stage) {
        stage.classList.remove('is-done');
        stage.classList.add('is-running');
      }
      setText(statusBadge, '协同推演中…');

      appendLog('协同总线 · Orchestrator', '已载入「' + scenario.name + '」，4 个 Agent 正在读取同一份任务上下文。', 'system');

      const stepGap = 950;
      const flash = 540;

      scenario.steps.forEach((step, index) => {
        later(() => {
          const node = nodeMap.get(step.node);
          if (node) node.classList.add('is-running');
          const wire = wireMap.get(index - 1);
          if (index > 0 && wire) wire.classList.add('is-active');
          appendLog(step.sender, step.detail, 'step');
        }, index * stepGap + 280);

        later(() => {
          const node = nodeMap.get(step.node);
          if (!node) return;
          node.classList.remove('is-running');
          node.classList.add('is-done');
        }, index * stepGap + 280 + flash);
      });

      const finishAt = scenario.steps.length * stepGap + 500;
      later(() => {
        running = false;
        clearNodeStates();
        nodeMap.forEach((node) => {
          if (!node) return;
          node.classList.remove('is-running');
          node.classList.add('is-done');
        });
        wireMap.forEach((wire) => {
          if (wire) wire.classList.add('is-active');
        });
        if (stage) {
          stage.classList.remove('is-running');
          stage.classList.add('is-done');
        }
        setText(statusBadge, '协同完成');
        appendLog('产品验证官 · 落地交付', '推演完成：' + scenario.outcome.title + '，可交付成果已写入右侧产出卡。', 'done');
        renderOutcome(currentKey, true);
        toast('协同推演完成：' + scenario.outcome.title);
      }, finishAt);
    };

    const reset = (announce) => {
      resetVisuals({ clearLogs: true });
      renderOutcome(currentKey, false);
      if (announce) toast('推演已重置，等待下一次运行');
    };

    if (scenarioButtons.length) {
      scenarioButtons.forEach((button) => {
        button.addEventListener(
          'click',
          safe('workflow.scenario', () => {
            applyScenario(button.getAttribute('data-wf-scenario') || scenarios[0], { announce: true });
          })
        );
      });
    }

    if (runButton) {
      runButton.addEventListener(
        'click',
        safe('workflow.run', () => {
          run();
        })
      );
    }

    if (resetButton) {
      resetButton.addEventListener(
        'click',
        safe('workflow.reset', () => {
          reset(true);
        })
      );
    }

    // 初始状态：保留 HTML 预设文案，只同步按钮状态与占位日志。
    scenarioButtons.forEach((button) => {
      const active = button.getAttribute('data-wf-scenario') === currentKey;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (logList && logList.children.length === 0) renderPlaceholderLog();
    setStatus('待命', 'idle');

    return {
      run: () => run(),
      reset: () => reset(false),
      select: (key) => {
        if (SCENARIOS[key]) applyScenario(key, { announce: false });
      },
      isRunning: () => running,
    };
  };

  /* --------------------------------------------------------------------- *
   * 5. 模块 C：技术探索版图
   * --------------------------------------------------------------------- */

  const PILLARS = {
    llm: {
      title: '大语言模型与生成式 AI',
      tag: '人工智能 · 大模型',
      desc: '关注大模型如何理解中文语境、拆解复杂需求，并把自然语言变成可执行的步骤。日常用它做资料整理、代码草稿与想法验证。',
      tags: ['提示词工程', '上下文设计', 'RAG 思路', '模型评测'],
      practice:
        '在石铁大 AI Lab 的「大模型」技术路线里，和同学一起做提示词实验，把模型接进社团的日常流程与内容生产。',
    },
    agent: {
      title: 'AI Agent 与多智能体协作',
      tag: '智能体 · Agent',
      desc: '把一个大目标拆给分工明确的 Agent：规划、执行、验证各司其职，让工具调用真正跑通，而不是停在演示。',
      tags: ['任务拆解', '工具调用', '多智能体协作', 'MCP 思路'],
      practice:
        '本页的工作流沙盒就是按「规划 → 机电 → 代码 → 交付」四角色推演的缩影，也对应 AI Lab 三个协作部门的真实分工。',
    },
    python: {
      title: 'Python 与软件工程',
      tag: '编程开发 · Python',
      desc: '用 Python 写脚本、做数据处理、连接工具；重视可读性、可复用，以及出错时能够恢复的稳健性。',
      tags: ['Python 基础', '脚本自动化', '数据处理', '版本管理'],
      practice:
        '社团的报名汇总、周报草稿、签到统计等重复事务优先用脚本解决，把省下的时间留给真正需要思考的部分。',
    },
    automation: {
      title: '工作流设计与智能化办公',
      tag: '自动化 · 工作流',
      desc: '先把流程画清楚，再决定哪一步交给机器：输入、处理、输出三段拆解，避免为了自动化而自动化。',
      tags: ['流程拆解', '文档自动化', '表单汇总', '可复用模板'],
      practice:
        '把 AI Lab 的招新、活动报名与复盘沉淀成模板，让下一届同学可以直接接手，而不是从零再摸索一遍。',
    },
    mechatronics: {
      title: '机械电子工程与 AI 融合',
      tag: '工程方向 · 机电',
      desc: '机械结构、电气控制与感知算法是同一条链路：设计能装、装完能动、动起来能看懂环境，才算真正闭环。',
      tags: ['SolidWorks', '西门子 PLC', 'STM32 / C', 'ROS 2', '机器视觉'],
      practice:
        '对应仓库 01-solidworks → 02-plc-siemens → 03-stm32-c → 04-ros2 → 05-machine-vision 五级练手路径，一级一级把硬件跑通。',
    },
  };

  const initExplore = () => {
    const grid = qs('#exploreGrid');
    if (!grid) return;
    const buttons = qsa('button[data-pillar]', grid);
    if (!buttons.length) return;

    const detail = {
      title: qs('#pillarDetailTitle'),
      tag: qs('#pillarDetailTag'),
      desc: qs('#pillarDetailDesc'),
      tags: qs('#pillarDetailTags'),
      practice: qs('#pillarDetailPractice'),
    };

    const render = (key) => {
      const data = PILLARS[key];
      if (!data) return;
      setText(detail.title, data.title);
      setText(detail.tag, data.tag);
      setText(detail.desc, data.desc);
      setText(detail.practice, data.practice);
      if (detail.tags) {
        detail.tags.replaceChildren();
        data.tags.forEach((tag) => {
          detail.tags.appendChild(createEl('span', 'pillar-tag', tag));
        });
      }
    };

    const activate = (button, focus) => {
      const key = button.getAttribute('data-pillar');
      if (!PILLARS[key]) return;
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      render(key);
      if (focus) button.focus();
    };

    buttons.forEach((button) => {
      button.addEventListener(
        'click',
        safe('explore.click', () => activate(button, false))
      );
    });

    grid.addEventListener(
      'keydown',
      safe('explore.keydown', (event) => {
        const key = event.key;
        const direction =
          key === 'ArrowRight' || key === 'ArrowDown' ? 1 : key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 0;
        if (!direction) return;
        event.preventDefault();
        const activeElement = doc.activeElement;
        let index = buttons.indexOf(activeElement);
        if (index < 0) {
          index = buttons.findIndex((item) => item.getAttribute('aria-selected') === 'true');
        }
        if (index < 0) index = 0;
        const next = buttons[(index + direction + buttons.length) % buttons.length];
        activate(next, true);
      })
    );

    // 首次只同步选中态，详情保留 HTML 预设文案。
    buttons.forEach((button) => {
      const active = button.getAttribute('aria-selected') === 'true' || button.classList.contains('is-active');
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.classList.toggle('is-active', active);
    });
  };

  /* --------------------------------------------------------------------- *
   * 6. 模块 C：大学四年成长路线
   * --------------------------------------------------------------------- */

  const ROADMAP = {
    1: {
      stage: '大一 · 当前阶段',
      title: '打地基：把基础课与建模手感练稳',
      desc: '先把高数、线代、英语与工程表达打牢，同时把石铁大 AI Lab 从零建起来，让兴趣有落脚点。',
      milestones: [
        '高数、线代与英语基础打牢，保持稳定节奏',
        'SolidWorks 建模练到能独立出图',
        '从零发起 AI Lab：120+ 同学、3 个协作部门、3 条技术路线',
        '把大模型用进日常学习与社团事务',
      ],
    },
    2: {
      stage: '大二 · 机电合流',
      title: '机电合流：让结构、电控与代码接上',
      desc: '从建模走向控制，把 PLC、STM32 与 ROS 2 逐步补齐，让做出来的东西真的能按指令动作。',
      milestones: [
        '西门子 PLC 与 STM32 / C 重点攻坚',
        'ROS 2 入门，让小车先跑起来',
        '机器视觉补上环境感知能力',
        '社团项目开始有沉淀与传承',
      ],
    },
    3: {
      stage: '大三 · 做出代表作',
      title: '做出代表作：把一个完整项目跑通',
      desc: '把分散的技能收束到一个完整作品里：结构、控制、视觉与软件全部亲手打通，并留下可展示的过程。',
      milestones: [
        '完成一个完整的机器人 / 视觉项目',
        '争取第一段对口实习，验证工程能力',
        '把 04-ros2 与 05-machine-vision 的练习变成作品',
        '开始系统整理作品集与技术笔记',
      ],
    },
    4: {
      stage: '大四 · 走向下一站',
      title: '走向下一站：就业或深造，带着作品出发',
      desc: '根据前三年的成长决定方向，用一份扎实的作品集和简历，把机电 × AI 的积累带到下一段旅程。',
      milestones: [
        '根据成长选择就业或考研方向',
        '机械设计与机电控制方向冲刺',
        '完成作品集与简历，准备面试项目讲解',
        '把 AI Lab 交给下一届，留下可复用的流程',
      ],
    },
  };

  const initRoadmap = () => {
    const track = qs('#roadmapTrack');
    if (!track) return;
    const buttons = qsa('button[data-year]', track);
    if (!buttons.length) return;

    const detail = {
      stage: qs('#roadmapDetailStage'),
      title: qs('#roadmapDetailTitle'),
      desc: qs('#roadmapDetailDesc'),
      milestones: qs('#roadmapDetailMilestones'),
    };

    const render = (year) => {
      const data = ROADMAP[year];
      if (!data) return;
      setText(detail.stage, data.stage);
      setText(detail.title, data.title);
      setText(detail.desc, data.desc);
      if (detail.milestones) {
        detail.milestones.replaceChildren();
        data.milestones.forEach((text) => {
          detail.milestones.appendChild(createEl('li', 'roadmap-milestone', text));
        });
      }
    };

    const activate = (button, focus) => {
      const year = button.getAttribute('data-year');
      if (!ROADMAP[year]) return;
      buttons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      render(year);
      if (focus) button.focus();
    };

    buttons.forEach((button) => {
      button.addEventListener(
        'click',
        safe('roadmap.click', () => activate(button, false))
      );
    });

    track.addEventListener(
      'keydown',
      safe('roadmap.keydown', (event) => {
        const key = event.key;
        const direction =
          key === 'ArrowRight' || key === 'ArrowDown' ? 1 : key === 'ArrowLeft' || key === 'ArrowUp' ? -1 : 0;
        if (!direction) return;
        event.preventDefault();
        const activeElement = doc.activeElement;
        let index = buttons.indexOf(activeElement);
        if (index < 0) {
          index = buttons.findIndex((item) => item.getAttribute('aria-selected') === 'true');
        }
        if (index < 0) index = 0;
        const next = buttons[(index + direction + buttons.length) % buttons.length];
        activate(next, true);
      })
    );

    buttons.forEach((button) => {
      const active = button.getAttribute('aria-selected') === 'true' || button.classList.contains('is-active');
      button.setAttribute('aria-selected', active ? 'true' : 'false');
      button.classList.toggle('is-active', active);
    });
  };

  /* --------------------------------------------------------------------- *
   * 7. 复制 GitHub、彩屑彩蛋
   * --------------------------------------------------------------------- */

  const GITHUB_URL = 'https://github.com/renjiacheng524-ux';

  const fallbackCopy = (text) => {
    try {
      const area = createEl('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      doc.body.appendChild(area);
      area.select();
      if (typeof area.setSelectionRange === 'function') area.setSelectionRange(0, text.length);
      const ok = typeof doc.execCommand === 'function' ? doc.execCommand('copy') : false;
      if (area.parentNode) area.parentNode.removeChild(area);
      return !!ok;
    } catch (err) {
      return false;
    }
  };

  const copyGithub = () => {
    const done = () => toast('已复制 GitHub 主页链接');
    const fail = () => toast('复制失败，请手动打开 github.com/renjiacheng524-ux');
    const fallback = () => {
      if (fallbackCopy(GITHUB_URL)) done();
      else fail();
    };

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        const task = navigator.clipboard.writeText(GITHUB_URL);
        if (task && typeof task.then === 'function') task.then(done, fallback);
        else fallback();
        return;
      } catch (err) {
        fallback();
        return;
      }
    }
    fallback();
  };

  const initCopy = () => {
    const button = qs('#copyGithubBtn');
    if (!button) return;
    button.addEventListener(
      'click',
      safe('copy.github', () => copyGithub())
    );
  };

  const createConfetti = () => {
    const canvas = qs('#confettiCanvas');
    if (!canvas || typeof canvas.getContext !== 'function') {
      return { burst: () => toast('石铁大 AI Lab：120+ 同学一起把 AI 用起来。') };
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return { burst: () => toast('石铁大 AI Lab：120+ 同学一起把 AI 用起来。') };
    }

    let particles = [];
    let rafId = 0;
    let lastTimestamp = 0;
    let width = 0;
    let height = 0;

    const syncCanvas = () => {
      width = Math.max(320, window.innerWidth || 320);
      height = Math.max(320, window.innerHeight || 320);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      if (typeof ctx.setTransform === 'function') ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const update = (dt) => {
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life -= dt;
        p.vy += 760 * dt;
        p.vx *= 0.995;
        p.vy *= 0.997;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.spin * dt;
        p.vx += Math.sin((p.y + p.seed) * 0.01) * 12 * dt;
        if (p.life <= 0 || p.y > height + 60) particles.splice(i, 1);
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const alpha = clamp(p.life / p.fade, 0, 1);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, TAU);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.25, p.size, p.size * 0.5);
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    };

    const loop = (timestamp) => {
      rafId = 0;
      if (!lastTimestamp) lastTimestamp = timestamp;
      const dt = clamp((timestamp - lastTimestamp) / 1000, 0.001, 0.05);
      lastTimestamp = timestamp;
      update(dt);
      draw();
      if (particles.length) {
        rafId = requestAnimationFrame(loop);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    const burst = () => {
      if (prefersReducedMotion()) {
        toast('石铁大 AI Lab：120+ 同学一起把 AI 用起来。');
        return;
      }
      syncCanvas();
      const colors = [PALETTE.blue, PALETTE.violet, PALETTE.mint, PALETTE.coral, PALETTE.mango];
      const origins = [
        { x: width * 0.5, y: height * 0.34 },
        { x: width * 0.3, y: height * 0.48 },
        { x: width * 0.7, y: height * 0.48 },
      ];
      origins.forEach((origin, originIndex) => {
        for (let i = 0; i < 40; i += 1) {
          const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
          const speed = 240 + Math.random() * 420;
          const life = 1.5 + Math.random() * 1.1;
          particles.push({
            x: origin.x + (Math.random() - 0.5) * 26,
            y: origin.y + (Math.random() - 0.5) * 16,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 5 + Math.random() * 7,
            rotation: Math.random() * TAU,
            spin: (Math.random() - 0.5) * 12,
            color: colors[(i + originIndex) % colors.length],
            shape: Math.random() > 0.35 ? 'rect' : 'circle',
            life: life + 0.8,
            fade: life,
            seed: Math.random() * 1000,
          });
        }
      });
      while (particles.length > 260) particles.shift();
      if (!rafId) {
        lastTimestamp = 0;
        rafId = requestAnimationFrame(loop);
      }
      toast('石铁大 AI Lab：120+ 同学一起把 AI 用起来。');
    };

    window.addEventListener(
      'resize',
      safe('confetti.resize', () => {
        if (particles.length) syncCanvas();
      }),
      { passive: true }
    );

    return { burst };
  };

  const initCelebrate = (confetti) => {
    const button = qs('#celebrateLabBtn');
    if (!button) return;
    button.addEventListener(
      'click',
      safe('celebrate', () => {
        if (confetti) confetti.burst();
      })
    );
  };

  /* --------------------------------------------------------------------- *
   * 8. 模块 D：⌘K 探索指令面板
   * --------------------------------------------------------------------- */

  const COMMANDS = [
    {
      id: 'nav-top',
      glyph: '↑',
      shortcut: '顶部',
      title: '回到页面顶部',
      hint: 'Hero · 机电 × AI 机械臂舞台',
      keywords: 'top hero shouye dingbu 顶部 首页 回顶 机械臂',
      run: () => scrollToSection(['top', 'hero']),
    },
    {
      id: 'nav-explore',
      glyph: '◎',
      shortcut: '版图',
      title: '打开技术探索版图',
      hint: '5 大方向 · 点击或方向键切换',
      keywords: 'explore pillar tansuo banbu 探索 版图 方向 技术',
      run: () => scrollToSection(['focus', 'explore']),
    },
    {
      id: 'nav-about',
      glyph: '◈',
      shortcut: '简介',
      title: '了解任嘉诚的实验台身份铭牌',
      hint: '机械电子工程 · 大一 · 石铁大 AI Lab',
      keywords: 'about jianjie geren 关于 简介 个人 身份 铭牌',
      run: () => scrollToSection(['about']),
    },
    {
      id: 'nav-road',
      glyph: '↦',
      shortcut: '路线',
      title: '查看大学四年成长路线',
      hint: '大一 → 大四 · 真正的时间序列',
      keywords: 'roadmap luxian sannian 路线 四年 成长 大一',
      run: () => scrollToSection(['roadmap']),
    },
    {
      id: 'nav-lab',
      glyph: '✦',
      shortcut: '社团',
      title: '了解石铁大 AI Lab',
      hint: '120+ 同学 · 3 个部门 · 3 条技术路线',
      keywords: 'lab shetuan shiteda 社团 石铁大 招新 破冰',
      run: () => scrollToSection(['lab']),
    },
    {
      id: 'nav-contact',
      glyph: '✉',
      shortcut: '联系',
      title: '联系与交流',
      hint: '一起把 AI 带进真实世界',
      keywords: 'contact lianxi jiaoliu 联系 交流 github',
      run: () => scrollToSection(['contact']),
    },
    {
      id: 'ik-follow',
      glyph: '➤',
      shortcut: '模式',
      title: '机械臂：切换为指针跟随',
      hint: '让末端平滑追踪鼠标或触摸位置',
      keywords: 'follow genzong 跟随 指针 机械臂',
      run: () => selectIkMode('follow'),
    },
    {
      id: 'ik-autopilot',
      glyph: '⟳',
      shortcut: '模式',
      title: '机械臂：开启 AI 自主巡航',
      hint: '依次巡览 5 大技术工位并停留解读',
      keywords: 'autopilot xunhang 巡航 自主 机械臂 ai',
      run: () => selectIkMode('autopilot'),
    },
    {
      id: 'ik-resonance',
      glyph: '≈',
      shortcut: '模式',
      title: '机械臂：进入机电共振',
      hint: '李萨如谐振轨迹 + 神经信号高亮',
      keywords: 'resonance gongzhen 共振 机电 谐振',
      run: () => selectIkMode('resonance'),
    },
    {
      id: 'wf-run',
      glyph: '▶',
      shortcut: '运行',
      title: '立即运行多智能体协同推演',
      hint: '4 个 Agent · 实时日志流 · 可交付成果',
      keywords: 'run workflow yunxing tuili 推演 工作流 多智能体 运行',
      run: () => {
        scrollToSection(['workflow', 'workflowStage']);
        if (workflowApi) workflowApi.run();
      },
    },
    {
      id: 'copy-github',
      glyph: '⧉',
      shortcut: '复制',
      title: '复制 GitHub 主页链接',
      hint: GITHUB_URL,
      keywords: 'copy github fuzhi 复制 链接 主页',
      run: () => copyGithub(),
    },
    {
      id: 'celebrate-lab',
      glyph: '✧',
      shortcut: '彩蛋',
      title: '触发石铁大 AI Lab 彩蛋',
      hint: '明快多巴胺彩屑 · 一起把 AI 用起来',
      keywords: 'celebrate caidan confetti 彩蛋 纸屑 石铁大 lab',
      run: () => {
        scrollToSection(['lab']);
        if (confettiApi) confettiApi.burst();
      },
    },
  ];

  const createCommandPalette = () => {
    const overlay = qs('#cmdOverlay');
    const input = qs('#cmdInput');
    const list = qs('#cmdList');
    const openButton = qs('#openCmdBtn');
    const closeButton = qs('#cmdCloseBtn');
    if (!overlay) return null;

    let isOpen = false;
    let activeIndex = 0;
    let filtered = COMMANDS.slice();
    let lastFocused = null;
    let itemNodes = [];

    const setOpenState = (open) => {
      isOpen = open;
      overlay.classList.toggle('is-open', open);
      overlay.hidden = !open;
      if (open) overlay.removeAttribute('aria-hidden');
      else overlay.setAttribute('aria-hidden', 'true');
      if (openButton) openButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    };

    const setActiveIndex = (index, scroll) => {
      if (!filtered.length) {
        activeIndex = 0;
        if (input) input.removeAttribute('aria-activedescendant');
        return;
      }
      activeIndex = (index + filtered.length) % filtered.length;
      itemNodes.forEach((node, i) => {
        const active = i === activeIndex;
        node.classList.toggle('is-active', active);
        node.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active) {
          if (input) input.setAttribute('aria-activedescendant', node.id);
          if (scroll && typeof node.scrollIntoView === 'function') {
            node.scrollIntoView({ block: 'nearest' });
          }
        }
      });
    };

    const setListRole = () => {
      if (!list) return;
      if (!list.getAttribute('role')) list.setAttribute('role', 'listbox');
      if (!list.id) list.id = 'cmdList';
    };

    const render = () => {
      if (!list) return;
      list.replaceChildren();
      itemNodes = [];

      if (!filtered.length) {
        const empty = createEl(
          list.tagName === 'UL' || list.tagName === 'OL' ? 'li' : 'div',
          'cmd-empty',
          '没有匹配的指令，换个关键词试试。'
        );
        list.appendChild(empty);
        if (input) input.removeAttribute('aria-activedescendant');
        return;
      }

      const useListItems = list.tagName === 'UL' || list.tagName === 'OL';

      filtered.forEach((command, index) => {
        const item = doc.createElement(useListItems ? 'li' : 'button');
        if (!useListItems) item.type = 'button';
        item.className = 'cmd-item';
        item.id = 'cmd-option-' + command.id;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', index === activeIndex ? 'true' : 'false');
        item.setAttribute('data-cmd-id', command.id);
        if (index === activeIndex) item.classList.add('is-active');

        const glyph = createEl('span', 'cmd-item-glyph', command.glyph || '›');
        glyph.setAttribute('aria-hidden', 'true');
        const body = createEl('span', 'cmd-item-body');
        body.appendChild(createEl('span', 'cmd-item-title', command.title));
        body.appendChild(createEl('span', 'cmd-item-hint', command.hint));
        const shortcut = createEl('kbd', 'cmd-item-kbd', command.shortcut || '执行');
        item.appendChild(glyph);
        item.appendChild(body);
        item.appendChild(shortcut);

        list.appendChild(item);
        itemNodes.push(item);
      });

      if (itemNodes[activeIndex] && input) {
        input.setAttribute('aria-activedescendant', itemNodes[activeIndex].id);
      }
    };

    const filter = () => {
      const query = input ? input.value.trim().toLowerCase() : '';
      const tokens = query.split(/\s+/).filter(Boolean);
      filtered = tokens.length
        ? COMMANDS.filter((command) => {
            const haystack = (
              command.title +
              ' ' +
              command.hint +
              ' ' +
              command.keywords
            ).toLowerCase();
            return tokens.every((token) => haystack.indexOf(token) !== -1);
          })
        : COMMANDS.slice();
      activeIndex = 0;
      render();
      setActiveIndex(0, false);
    };

    const execute = (command) => {
      if (!command) return;
      close(true);
      try {
        command.run();
      } catch (err) {
        console.warn('[rjcdw666] 指令执行失败：', err);
        toast('这条指令暂时无法执行');
      }
    };

    const open = () => {
      if (isOpen) {
        if (input) {
          input.focus();
          input.select();
        }
        return;
      }
      lastFocused = doc.activeElement;
      if (!lastFocused || lastFocused === doc.body) lastFocused = openButton;
      setOpenState(true);
      if (input) input.value = '';
      filtered = COMMANDS.slice();
      activeIndex = 0;
      setListRole();
      render();
      setActiveIndex(0, false);
      requestAnimationFrame(() => {
        if (input && isOpen) {
          input.focus();
          input.select();
        }
      });
    };

    const close = (restoreFocus) => {
      if (!isOpen) return;
      setOpenState(false);
      if (input) input.removeAttribute('aria-activedescendant');
      if (restoreFocus !== false && lastFocused && typeof lastFocused.focus === 'function') {
        if (lastFocused.isConnected) {
          try {
            lastFocused.focus({ preventScroll: true });
          } catch (err) {
            lastFocused.focus();
          }
        }
      }
    };

    if (openButton) {
      openButton.addEventListener(
        'click',
        safe('cmd.open', () => open())
      );
    }
    if (closeButton) {
      closeButton.addEventListener(
        'click',
        safe('cmd.close', () => close(true))
      );
    }

    if (input) {
      input.addEventListener('input', safe('cmd.filter', () => filter()));
      input.addEventListener(
        'keydown',
        safe('cmd.inputKey', (event) => {
          if (event.isComposing || event.keyCode === 229) return;
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex(activeIndex + 1, true);
          } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex(activeIndex - 1, true);
          } else if (event.key === 'Enter') {
            event.preventDefault();
            execute(filtered[activeIndex]);
          } else if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
          } else if (event.key === 'Home') {
            event.preventDefault();
            setActiveIndex(0, true);
          } else if (event.key === 'End') {
            event.preventDefault();
            setActiveIndex(filtered.length - 1, true);
          }
        })
      );
    }

    if (list) {
      list.addEventListener(
        'click',
        safe('cmd.click', (event) => {
          const target = event.target && event.target.closest ? event.target.closest('[data-cmd-id]') : null;
          if (!target) return;
          const id = target.getAttribute('data-cmd-id');
          const command = filtered.find((item) => item.id === id);
          if (command) execute(command);
        })
      );
      list.addEventListener(
        'mousemove',
        safe('cmd.hover', (event) => {
          const target = event.target && event.target.closest ? event.target.closest('[data-cmd-id]') : null;
          if (!target) return;
          const id = target.getAttribute('data-cmd-id');
          const index = filtered.findIndex((item) => item.id === id);
          if (index >= 0 && index !== activeIndex) setActiveIndex(index, false);
        })
      );
    }

    overlay.addEventListener(
      'click',
      safe('cmd.backdrop', (event) => {
        const target = event.target;
        if (target === overlay || (target && target.getAttribute && target.getAttribute('data-cmd-backdrop') !== null)) {
          close(true);
        }
      })
    );

    doc.addEventListener(
      'keydown',
      safe('cmd.globalKey', (event) => {
        if (event.isComposing || event.keyCode === 229) return;
        const isK = event.key === 'k' || event.key === 'K';
        if (isK && (event.metaKey || event.ctrlKey) && !event.altKey) {
          event.preventDefault();
          if (isOpen) close(true);
          else open();
          return;
        }
        if (event.key === 'Escape' && isOpen) {
          event.preventDefault();
          close(true);
        }
      })
    );

    setOpenState(false);
    setListRole();
    filter();

    return { open, close: () => close(false), isOpen: () => isOpen };
  };

  /* --------------------------------------------------------------------- *
   * 9. 模块编排
   * --------------------------------------------------------------------- */

  let ikApi = null;
  let workflowApi = null;
  let confettiApi = null;

  const selectIkMode = (mode) => {
    if (!ikApi) {
      toast('机械臂舞台尚未就绪');
      return false;
    }
    const label = ikApi.setMode(mode);
    scrollToSection(['top', 'hero']);
    toast('机械臂已切换：' + label);
    return true;
  };

  const boot = () => {
    safeInit('机械臂引擎', () => {
      ikApi = createIkEngine();
    });

    safeInit('工作流沙盒', () => {
      workflowApi = createWorkflow();
    });

    safeInit('技术探索版图', initExplore);
    safeInit('成长路线', initRoadmap);
    safeInit('滚动进度', initScrollProgress);
    safeInit('移动端菜单', initMobileMenu);
    safeInit('复制 GitHub', initCopy);

    safeInit('彩屑彩蛋', () => {
      confettiApi = createConfetti();
      initCelebrate(confettiApi);
    });

    safeInit('⌘K 指令面板', () => {
      createCommandPalette();
    });
  };

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
