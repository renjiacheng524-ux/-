/*!
 * app.js — 任嘉诚个人主页
 * 交互编排：Lenis + GSAP ScrollTrigger + 四小人追视与光束接力 + Bento 聚光弹窗 + AI Lab 礼花 +
 *           成长堆叠卡组 + 页脚巡逻小人 + 满宽测量字标 + ⌘K 指令面板
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var root = doc.documentElement;

  var gsap = typeof window.gsap !== 'undefined' ? window.gsap : null;
  var ScrollTrigger = typeof window.ScrollTrigger !== 'undefined' ? window.ScrollTrigger : null;

  if (gsap && ScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (e) {
      /* noop */
    }
  }

  var reduceQuery = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var state = {
    reduced: !!(reduceQuery && reduceQuery.matches),
    pointerFine: typeof window.matchMedia === 'function' ? window.matchMedia('(pointer: fine)').matches : false,
    lenis: null,
    activeBento: null,
    lastFocus: null,
    cmdOpen: false,
    cmdActive: 0,
    cmdMatches: [],
    beamRunning: false,
    beamTimeline: null,
    beamRunners: [],
    deckBusy: false,
    deckOrder: [0, 1, 2, 3],
    activeNavIndex: 0,
    mobileMenuOpen: false
  };

  var GITHUB_URL = 'https://github.com/renjiacheng524-ux';
  var WECHAT_ID = 'rjc20080525';
  var PHONE_NUMBER = '13373339072';
  var CONFETTI_COLORS = ['#FF4D1C', '#111113', '#E5A93C', '#F2EFE9', '#2563EB'];

  function qs(sel, ctx) {
    try {
      return (ctx || doc).querySelector(sel);
    } catch (e) {
      return null;
    }
  }

  function qsa(sel, ctx) {
    try {
      return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
    } catch (e) {
      return [];
    }
  }

  function safe(label, fn) {
    try {
      return fn();
    } catch (e) {
      if (typeof console !== 'undefined' && console.warn) console.warn('[app] ' + label, e);
      return null;
    }
  }

  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function clearChildren(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function pad2(v) {
    return (v < 10 ? '0' : '') + v;
  }

  function motionOK() {
    return !state.reduced;
  }

  /* ------------------------------------------------------------------ *
   * 1. Toast & Clipboard
   * ------------------------------------------------------------------ */

  function toast(message, opts) {
    var region = qs('#toastRegion');
    if (!region) return;
    var options = opts || {};
    var card = el('div', 'toast' + (options.tone ? ' toast--' + options.tone : ''), message);
    card.setAttribute('role', 'status');
    region.appendChild(card);
    while (region.children.length > 3) {
      region.removeChild(region.firstChild);
    }
    if (gsap && motionOK()) {
      gsap.fromTo(card, { y: 16, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)' });
    }
    window.setTimeout(function () {
      if (!card.parentNode) return;
      if (gsap && motionOK()) {
        gsap.to(card, {
          y: -10,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
          onComplete: function () {
            if (card.parentNode) card.parentNode.removeChild(card);
          }
        });
      } else {
        card.parentNode.removeChild(card);
      }
    }, options.duration || 3200);
  }

  function legacyCopy(text) {
    try {
      var area = el('textarea', '');
      area.value = text;
      area.setAttribute('readonly', 'readonly');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      doc.body.appendChild(area);
      area.select();
      var ok = doc.execCommand('copy');
      doc.body.removeChild(area);
      return ok;
    } catch (e) {
      return false;
    }
  }

  function copyWithFeedback(text, message) {
    var val = String(text || '');
    if (!val) return;
    var finish = function (ok) {
      toast(ok ? message : '复制未成功，请手动选择复制。', { tone: ok ? 'success' : 'warn' });
      if (ok && window.RJCRobot && typeof window.RJCRobot.poke === 'function') {
        /* 轻量呼应，不强行触发晕眩 */
      }
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(val).then(
        function () { finish(true); },
        function () { finish(legacyCopy(val)); }
      );
    } else {
      finish(legacyCopy(val));
    }
  }

  /* ------------------------------------------------------------------ *
   * 2. Scroll, Progress & Shijiazhuang Live Clock
   * ------------------------------------------------------------------ */

  var scrollLocks = 0;
  function lockScroll(lock) {
    if (lock) {
      scrollLocks += 1;
      if (scrollLocks > 1) return;
      if (state.lenis) {
        try { state.lenis.stop(); } catch (e) { /* noop */ }
      }
      doc.body.style.overflow = 'hidden';
    } else {
      scrollLocks = Math.max(0, scrollLocks - 1);
      if (scrollLocks > 0) return;
      if (state.lenis) {
        try { state.lenis.start(); } catch (e) { /* noop */ }
      }
      doc.body.style.overflow = '';
    }
  }

  function scrollToTarget(target) {
    var elTarget = typeof target === 'string' ? qs(target) : target;
    if (!elTarget) return;
    if (state.lenis && typeof state.lenis.scrollTo === 'function') {
      state.lenis.scrollTo(elTarget, { offset: -74, duration: 1.05 });
    } else {
      var top = elTarget.getBoundingClientRect().top + window.scrollY - 74;
      window.scrollTo({ top: Math.max(0, top), behavior: motionOK() ? 'smooth' : 'auto' });
    }
  }

  function initSmoothScroll() {
    var bar = qs('#scrollProgress');
    var header = qs('#siteHeader');

    function updateProgress() {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? clamp(window.scrollY / h, 0, 1) : 0;
      if (bar) bar.style.transform = 'scaleX(' + p + ')';
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    if (!motionOK() || typeof window.Lenis !== 'function' || !gsap) return;
    try {
      var instance = new window.Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.35,
        syncTouch: false
      });
      state.lenis = instance;
      if (ScrollTrigger) {
        ScrollTrigger.config({ ignoreMobileResize: true });
        instance.on('scroll', ScrollTrigger.update);
      }
      gsap.ticker.add(function (time) {
        instance.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } catch (e) {
      /* fallback native scroll */
    }
  }

  function initClock() {
    var elClock = qs('#sjzClock');
    if (!elClock) return;
    function update() {
      try {
        var fmt = new Intl.DateTimeFormat('zh-CN', {
          timeZone: 'Asia/Shanghai',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        });
        elClock.textContent = fmt.format(new Date());
      } catch (e) {
        var d = new Date();
        elClock.textContent = pad2(d.getHours()) + ':' + pad2(d.getMinutes());
      }
    }
    update();
    window.setInterval(update, 15000);
  }

  /* ------------------------------------------------------------------ *
   * 3. Header Nav Indicator & Mobile Drawer
   * ------------------------------------------------------------------ */

  function initNav() {
    var links = qsa('.nav-link');
    var indicator = qs('#navIndicator');
    var track = qs('#navTrack');
    if (!links.length) return;

    function moveIndicator(index, animate) {
      state.activeNavIndex = index;
      links.forEach(function (link, i) {
        link.classList.toggle('is-active', i === index);
      });
      var target = links[index];
      if (!indicator || !target || window.innerWidth <= 780) return;
      var left = target.offsetLeft;
      var width = target.offsetWidth;
      if (!width) return;
      if (animate && gsap && motionOK()) {
        gsap.to(indicator, { x: left - 4, width: width, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      } else {
        indicator.style.width = width + 'px';
        indicator.style.transform = 'translateX(' + (left - 4) + 'px)';
      }
    }

    links.forEach(function (link, idx) {
      link.addEventListener('click', function (ev) {
        var href = link.getAttribute('href');
        if (href && href.charAt(0) === '#') {
          ev.preventDefault();
          scrollToTarget(href);
          moveIndicator(idx, true);
          closeMobileMenu();
        }
      });
    });

    qsa('a[href^="#"]').forEach(function (anchor) {
      if (anchor.classList.contains('nav-link')) return;
      anchor.addEventListener('click', function (ev) {
        var href = anchor.getAttribute('href');
        if (href && href.length > 1) {
          var target = qs(href);
          if (target) {
            ev.preventDefault();
            scrollToTarget(target);
            closeMobileMenu();
          }
        }
      });
    });

    if (ScrollTrigger) {
      links.forEach(function (link, idx) {
        var href = link.getAttribute('href');
        var sec = href ? qs(href) : null;
        if (!sec) return;
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: function () { moveIndicator(idx, true); },
          onEnterBack: function () { moveIndicator(idx, true); }
        });
      });
    }

    var menuBtn = qs('#mobileMenuBtn');
    function closeMobileMenu() {
      if (!state.mobileMenuOpen) return;
      state.mobileMenuOpen = false;
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      if (track) track.classList.remove('is-open');
    }

    if (menuBtn && track) {
      menuBtn.addEventListener('click', function () {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        menuBtn.setAttribute('aria-expanded', state.mobileMenuOpen ? 'true' : 'false');
        track.classList.toggle('is-open', state.mobileMenuOpen);
      });
    }

    window.requestAnimationFrame(function () { moveIndicator(0, false); });
    window.addEventListener('resize', function () { moveIndicator(state.activeNavIndex, false); });
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(function () { moveIndicator(state.activeNavIndex, false); });
    }
  }

  /* ------------------------------------------------------------------ *
   * 4. Custom Cursor & Magnetic Controls
   * ------------------------------------------------------------------ */

  function initCursorAndMagnetic() {
    var cursor = qs('#customCursor');
    var label = qs('#cursorLabel');

    if (cursor && state.pointerFine) {
      var quickX = gsap && motionOK() ? gsap.quickTo(cursor, 'x', { duration: 0.16, ease: 'power3' }) : null;
      var quickY = gsap && motionOK() ? gsap.quickTo(cursor, 'y', { duration: 0.16, ease: 'power3' }) : null;
      if (gsap) gsap.set(cursor, { xPercent: -50, yPercent: -50 });

      window.addEventListener(
        'pointermove',
        function (ev) {
          if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
          cursor.style.opacity = '1';
          if (quickX && quickY) {
            quickX(ev.clientX);
            quickY(ev.clientY);
          } else {
            cursor.style.transform = 'translate3d(' + ev.clientX + 'px,' + ev.clientY + 'px,0) translate(-50%,-50%)';
          }
          var target = ev.target && ev.target.closest ? ev.target.closest('[data-cursor-label]') : null;
          var overInk = !!(ev.target && ev.target.closest && ev.target.closest('#squadSection, #contactSection, #siteFooter'));
          cursor.classList.toggle('is-over-ink', overInk);
          var text = target ? target.getAttribute('data-cursor-label') : '';
          if (label && label.textContent !== text) label.textContent = text;
          cursor.classList.toggle('has-label', !!text);
        },
        { passive: true }
      );
      window.addEventListener(
        'scroll',
        function () {
          cursor.style.opacity = '0';
          cursor.classList.remove('has-label');
          if (label) label.textContent = '';
        },
        { passive: true }
      );
      doc.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });
    }

    if (!gsap || !motionOK()) return;
    qsa('[data-magnetic]').forEach(function (item) {
      item.addEventListener(
        'pointermove',
        function (ev) {
          if (ev.pointerType === 'touch') return;
          var r = item.getBoundingClientRect();
          if (!r.width || !r.height) return;
          var dx = ev.clientX - (r.left + r.width / 2);
          var dy = ev.clientY - (r.top + r.height / 2);
          gsap.to(item, { x: dx * 0.22, y: dy * 0.22, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
        },
        { passive: true }
      );
      item.addEventListener('pointerleave', function () {
        gsap.to(item, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.38)', overwrite: 'auto' });
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 5. Hero Intro & Manifesto Scrub
   * ------------------------------------------------------------------ */

  function initHeroAndManifesto() {
    var lines = qsa('[data-hero-line]');
    var stage = qs('#robotStageWrap');

    if (gsap && motionOK()) {
      if (lines.length) {
        gsap.fromTo(
          lines,
          { y: 34, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.95, ease: 'expo.out', stagger: 0.09, delay: 0.08, clearProps: 'transform,opacity' }
        );
      }
      if (stage) {
        gsap.fromTo(
          stage,
          { y: 24, opacity: 0, scale: 0.97 },
          { y: 0, opacity: 1, scale: 1, duration: 1.1, ease: 'expo.out', delay: 0.2, clearProps: 'transform,opacity' }
        );
      }
    }

    var phrases = qsa('#manifestoText [data-reveal-phrase]');
    if (!phrases.length || !gsap || !ScrollTrigger || !motionOK()) return;

    phrases.forEach(function (phrase) {
      gsap.fromTo(
        phrase,
        { color: '#9E9A91' },
        {
          color: '#111113',
          ease: 'none',
          scrollTrigger: {
            trigger: phrase,
            start: 'top 84%',
            end: 'bottom 58%',
            scrub: 0.5
          }
        }
      );
    });
  }

  /* ------------------------------------------------------------------ *
   * 6. Bento Pavilions Spotlight & Spring Modal
   * ------------------------------------------------------------------ */

  var BENTO = {
    agent: {
      badge: '01 · 智能体协作',
      title: '让多个 AI Agent 像一支小队一样工作',
      lead: '把一个大目标拆成规划、执行与校验，让每个角色都清楚自己该做什么。',
      body: [
        '我在练习用大语言模型充当「规划大脑」：先把目标拆成可验证的小任务，再交给带工具的 Agent 依次执行，最后让校验角色检查结果是否真的满足要求。',
        '从石铁大 AI Lab 的招新策划，到社团每周的活动安排与内容生产，我都会把重复流程拆开，看看哪一段适合交给 AI，哪一段必须留给人来拍板。'
      ],
      tags: ['任务拆解', '工具调用', '角色分工', '结果校验'],
      practice: '实践连接：用多智能体思路推演 AI Lab 招新与破冰流程，把宣传、报名汇总、现场演示与复盘串成一条可执行链路。'
    },
    mech: {
      badge: '02 · 机电 × AI',
      title: '机械电子工程 × AI：让代码真正推动结构',
      lead: '从 SolidWorks 建模到 PLC、STM32 与 ROS 2，把智能能力落到真实硬件上。',
      body: [
        '我的专业是机械电子工程。仓库里的 01-solidworks、02-plc-siemens、03-stm32-c、04-ros2 与 05-machine-vision，就是我一层层补齐的练手路线：先能建模出图，再让电控动起来，最后让视觉与算法参与决策。',
        '我相信 AI 不该只停在聊天框里。它应该能读懂传感器、能驱动机器人、能在一台真实设备上把想法变成动作。'
      ],
      tags: ['SolidWorks', '西门子 PLC', 'STM32 / C', 'ROS 2', '机器视觉'],
      practice: '实践连接：把 05-machine-vision 的识别练习与 03-stm32-c 的控制结合，尝试做一台能自主分拣的小车。'
    },
    python: {
      badge: '03 · Python 工程',
      title: 'Python 是我的工程胶水与自动化引擎',
      lead: '用脚本把数据、文件、通知和重复劳动串起来，让时间回到更重要的事上。',
      body: [
        '从基础语法到数据处理，再到调用系统与第三方工具，我把 Python 当成连接一切的胶水：整理表格、批量处理文件、生成内容草稿、执行定时任务。',
        '写脚本时我会刻意保留异常处理与人工复核入口。自动化不是把风险藏起来，而是让每一次运行都可追踪、可回滚。'
      ],
      tags: ['脚本自动化', '数据处理', 'OpenCV 入门', '异常兜底', '可复用模板'],
      practice: '实践连接：为社团做签到汇总、报名分班与周报草稿生成，把一周的重复整理压缩到几分钟。'
    },
    llm: {
      badge: '04 · 大语言模型',
      title: '大语言模型：从提示词实验到真实工作流',
      lead: '理解模型的能力边界，比记住更多提示词模板更重要。',
      body: [
        '我持续关注大语言模型的推理、上下文与工具使用能力，也在社团的「大模型」技术路线里和同学一起做提示词实验。',
        '我的做法是先定义验收标准，再让模型输出结构化结果，最后用规则或第二个模型做检查。这样既保留生成式 AI 的灵活性，也不会把错误直接交给用户。'
      ],
      tags: ['提示词实验', '结构化输出', '上下文管理', '模型校验', '内容生产'],
      practice: '实践连接：把模型接进社团日常流程与内容生产，先小范围试跑，再逐步扩大自动化比例。'
    },
    workflow: {
      badge: '05 · 自动化工作流',
      title: '自动化工作流：把琐事变成一条安静运行的流水线',
      lead: '从输入、处理到输出，每一段都尽量可复用、可交接。',
      body: [
        '我会先把流程画清楚：数据从哪里来、需要经过哪些处理、最后交给谁。然后用 Python、表格模板和定时任务把它实现，并给异常情况留一份待核对清单。',
        '在 AI Lab 的日常运营里，报名表汇总、部门分班、活动通知与复盘记录都可以沉淀成模板。下一届接手时，只需要替换数据源，不必从零重写。'
      ],
      tags: ['流程拆解', '模板化输出', '异常清单', '交接文档', '效率提升'],
      practice: '实践连接：把签到汇总、周报草稿、通知文案与异常核对串成校园事务自动化模板。'
    }
  };

  function initBento() {
    var grid = qs('#bentoGrid');
    var cards = qsa('#bentoGrid .bento-card');
    var overlay = qs('#bentoModalOverlay');
    var modal = qs('#bentoModalCard');
    var closeBtn = qs('#bentoModalClose');

    cards.forEach(function (card) {
      card.addEventListener(
        'pointermove',
        function (ev) {
          var r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          card.style.setProperty('--spot-x', Math.round(ev.clientX - r.left) + 'px');
          card.style.setProperty('--spot-y', Math.round(ev.clientY - r.top) + 'px');
        },
        { passive: true }
      );
    });

    function openBento(card) {
      var id = card.getAttribute('data-bento-id');
      var data = BENTO[id];
      if (!data || !overlay || !modal) return;
      qs('#bentoModalBadge').textContent = data.badge;
      qs('#bentoModalTitle').textContent = data.title;
      qs('#bentoModalLead').textContent = data.lead;
      var body = qs('#bentoModalBody');
      clearChildren(body);
      data.body.forEach(function (p) { body.appendChild(el('p', '', p)); });
      var tags = qs('#bentoModalTags');
      clearChildren(tags);
      data.tags.forEach(function (t) { tags.appendChild(el('span', 'modal-tag', t)); });
      qs('#bentoModalPractice').textContent = data.practice;

      state.activeBento = id;
      state.lastFocus = doc.activeElement;
      overlay.hidden = false;
      overlay.setAttribute('aria-hidden', 'false');
      lockScroll(true);

      if (gsap && motionOK()) {
        gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: 'power2.out' });
        gsap.fromTo(modal, { y: 24, scale: 0.96, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.42, ease: 'back.out(1.4)', clearProps: 'transform,opacity' });
      }
      if (closeBtn) closeBtn.focus();
    }

    function closeBento() {
      if (!overlay || overlay.hidden) return;
      var done = function () {
        overlay.hidden = true;
        overlay.setAttribute('aria-hidden', 'true');
        lockScroll(false);
        if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
        state.activeBento = null;
      };
      if (gsap && motionOK()) {
        gsap.to(overlay, { opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: done });
      } else {
        done();
      }
    }

    if (grid) {
      grid.addEventListener('click', function (ev) {
        var card = ev.target && ev.target.closest ? ev.target.closest('.bento-card') : null;
        if (card) openBento(card);
      });
      grid.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        var card = ev.target && ev.target.closest ? ev.target.closest('.bento-card') : null;
        if (!card) return;
        ev.preventDefault();
        openBento(card);
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeBento);
    if (overlay) {
      overlay.addEventListener('click', function (ev) {
        if (ev.target === overlay) closeBento();
      });
    }
    window.__rjcdwCloseBento = closeBento;
  }

  /* ------------------------------------------------------------------ *
   * 7. Four Interactive Agent Characters + Animated Beam + 3D Flip
   * ------------------------------------------------------------------ */

  var BOT_QUOTES = {
    planner: [
      '先定验收边界，再拆可执行子任务。',
      '120+ 人的招新也能拆成 4 步清晰闭环！',
      '别急着写代码，先对齐输入与输出规格。'
    ],
    mecha: [
      'SolidWorks 尺寸、STM32 舵机全就位！',
      '物理世界有摩擦和限位，软件要留余量。',
      '从 L 形支架到分拣小车，一步步焊实。'
    ],
    python: [
      'OpenCV 轮廓识别与自动化脚本待命。',
      '重复两次以上的工作流，交给脚本跑！',
      '异常捕获和人工复核清单都准备好了。'
    ],
    qa: [
      '真机渲染零报错，可复现交付通过！',
      '桌面 1440 和移动 390 全部实拍查完再推。',
      '每轮只交付经过真实验证的结果！'
    ]
  };

  var BEAM_SCENARIOS = {
    lab: {
      label: 'AI Lab 招新',
      frontTitle: '石铁大 AI Lab 招新策划',
      frontDesc: '从 0 到 1 办一场 120+ 人的校园 AI 招新：目标人群、宣传节奏、现场演示与部门分工全部提前排好。',
      steps: [
        'PLANNER：拆解招新时间线与破冰目标边界',
        'MECHA：规划现场机械臂演示台与安全围挡',
        'PYTHON：报名表自动分班至三部门体验组',
        'QA-BOT：输出三部门交接单与复盘核对表'
      ],
      outcome: {
        title: '招新与破冰可执行方案',
        desc: '4 个互动小人接力推演出完整招新流水线：宣传 → 报名自动化汇总 → 现场机电 Demo → 部门分工 → 复盘沉淀，对齐 AI Lab 的 3 部门与 3 条技术路线。',
        tags: ['活动蓝图', 'Python 名单自动化', '3 部门分工', 'Demo 演示台', '复盘清单']
      }
    },
    car: {
      label: '视觉分拣小车',
      frontTitle: '机器视觉自主分拣小车',
      frontDesc: '用摄像头看懂物料、用结构件完成抓取、用单片机把动作跑稳，把 05-machine-vision 的练习变成一台能分拣的小车。',
      steps: [
        'PLANNER：锁定目标——识别 3 类物料并明确抓取允许误差。',
        'MECHA：在 SolidWorks 里排布两轴机械臂、舵机安装位与限位。',
        'PYTHON：OpenCV 做轮廓识别并标定像素到机械坐标系映射。',
        'QA-BOT：实测光照误检案例，制定下一步 ROS 2 迁移计划。'
      ],
      outcome: {
        title: '视觉分拣小车技术方案',
        desc: '推演出一条从结构到视觉再到控制的完整链路：SolidWorks 结构件 → STM32 舵机控制 → OpenCV 识别 → 手眼标定 → ROS 2 迁移，每步都有验证点。',
        tags: ['OpenCV 轮廓识别', 'SolidWorks 结构', 'STM32 舵机控制', '手眼标定', '误检记录']
      }
    },
    auto: {
      label: '校园智能工作流',
      frontTitle: '校园事务 Python 智能工作流',
      frontDesc: '把社团每周重复的签到汇总、周报草稿与通知发布串成一条 Python 工作流，让琐事自动跑。',
      steps: [
        'PLANNER：按输入 / 处理 / 输出拆解周度事务与人工复核节点。',
        'MECHA：评估签到二维码与现场终端，确保纯软件路径独立跑通。',
        'PYTHON：编写脚本汇总签到表、生成周报草稿与异常待核对表。',
        'QA-BOT：用真实一周社团数据试跑验收，沉淀成可复用交接模板。'
      ],
      outcome: {
        title: '校园事务自动化模板',
        desc: '把签到汇总、周报草稿、通知文案与异常核对串成一条可复用流水线，下一届接手只需要替换数据源，不必从零重写流程。',
        tags: ['签到表汇总', '周报草稿生成', '异常数据清单', '可复用模板']
      }
    }
  };

  function initSquadTheater() {
    var section = qs('#squadSection');
    var cards = qsa('.bot-card');
    var tabs = qsa('.squad-tab');
    var tabGlow = qs('#squadTabGlow');
    var trigger = qs('#beamTriggerBtn');
    var flipCard = qs('#flipOutcomeCard');
    var readout = qs('#beamStepReadout');
    var currentScenario = 'lab';

    if (!section) return;

    // 1. 四位互动小人全屏眼球追视
    var pupils = qsa('[data-eye-pupil]');
    if (pupils.length && !state.reduced) {
      window.addEventListener(
        'pointermove',
        function (ev) {
          if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
          var r = section.getBoundingClientRect();
          if (r.bottom < 0 || r.top > window.innerHeight) return;
          cards.forEach(function (card) {
            var cr = card.getBoundingClientRect();
            var cx = cr.left + cr.width / 2;
            var cy = cr.top + cr.height * 0.42;
            var dx = clamp((ev.clientX - cx) / 220, -1, 1);
            var dy = clamp((ev.clientY - cy) / 220, -1, 1);
            var tx = dx * 3.6;
            var ty = dy * 2.8;
            qsa('[data-eye-pupil]', card).forEach(function (eye) {
              eye.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px)';
            });
          });
        },
        { passive: true }
      );
    }

    // 2. 点击戳小人弹出工程台词与弹簧跳跃
    var quoteIdx = {};
    cards.forEach(function (card) {
      var botId = card.getAttribute('data-bot-id');
      quoteIdx[botId] = 0;

      function pokeBot() {
        var list = BOT_QUOTES[botId] || [];
        quoteIdx[botId] = (quoteIdx[botId] + 1) % Math.max(1, list.length);
        var speech = qs('.bot-speech', card);
        if (speech && list.length) speech.textContent = list[quoteIdx[botId]];

        card.classList.add('is-poked', 'is-speaking');
        if (gsap && motionOK()) {
          gsap.fromTo(card, { y: -6 }, { y: 0, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
        }
        window.setTimeout(function () {
          card.classList.remove('is-poked');
        }, 480);
        window.setTimeout(function () {
          if (!state.beamRunning) card.classList.remove('is-speaking');
        }, 2800);
      }

      card.addEventListener('click', pokeBot);
      card.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          pokeBot();
        }
      });
    });

    // 3. 场景标签切换 + 滑动胶囊
    function moveTabGlow(btn, animate) {
      if (!tabGlow || !btn) return;
      var w = btn.offsetWidth;
      var h = btn.offsetHeight;
      if (!w || !h) return;
      if (animate && gsap && motionOK()) {
        gsap.to(tabGlow, { x: btn.offsetLeft - 5, y: btn.offsetTop - 5, width: w, height: h, duration: 0.42, ease: 'power3.out', overwrite: 'auto' });
      } else {
        tabGlow.style.width = w + 'px';
        tabGlow.style.height = h + 'px';
        tabGlow.style.transform = 'translate(' + (btn.offsetLeft - 5) + 'px,' + (btn.offsetTop - 5) + 'px)';
      }
    }

    function applyScenarioUI(key) {
      var data = BEAM_SCENARIOS[key];
      if (!data) return;
      if (flipCard) flipCard.classList.remove('is-flipped');
      qs('#flipFrontBadge').textContent = '实时推演待命 · ' + data.label;
      qs('#flipFrontTitle').textContent = data.frontTitle + ' · 协同准备就绪';
      qs('#flipFrontDesc').textContent = data.frontDesc;
      if (readout) readout.textContent = '点击上方「发射协同推演」激活四小人接力';

      qs('#flipOutcomeTitle').textContent = data.outcome.title;
      qs('#flipOutcomeDesc').textContent = data.outcome.desc;
      var pills = qs('#flipOutcomePills');
      if (pills) {
        clearChildren(pills);
        data.outcome.tags.forEach(function (t) { pills.appendChild(el('span', '', t)); });
      }
    }

    function resetBeamState() {
      if (state.beamTimeline) {
        try { state.beamTimeline.kill(); } catch (e) { /* noop */ }
        state.beamTimeline = null;
      }
      state.beamRunners.forEach(function (n) {
        if (n && n.parentNode) n.parentNode.removeChild(n);
      });
      state.beamRunners = [];
      state.beamRunning = false;
      if (trigger) {
        trigger.disabled = false;
        trigger.removeAttribute('aria-busy');
      }
      cards.forEach(function (c) {
        c.classList.remove('is-active', 'is-done', 'is-speaking', 'is-poked');
      });
      qsa('#squadSection path[data-beam-path]').forEach(function (p) {
        try {
          var len = p.getTotalLength();
          p.style.strokeDasharray = len + ' ' + len;
          p.style.strokeDashoffset = String(len);
        } catch (e) {
          p.style.strokeDashoffset = '0';
        }
        p.classList.remove('is-lit', 'is-done');
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-beam-scenario');
        if (!BEAM_SCENARIOS[key]) return;
        currentScenario = key;
        tabs.forEach(function (t) {
          var active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        moveTabGlow(tab, true);
        resetBeamState();
        applyScenarioUI(key);
        toast('已装载协同场景：' + BEAM_SCENARIOS[key].label, { tone: 'info' });
      });
    });

    // 4. 发射四小人光束接力并翻转卡片
    function makeRunner(path) {
      var svg = path.ownerSVGElement;
      if (!svg) return null;
      var ns = 'http://www.w3.org/2000/svg';
      var dot = doc.createElementNS(ns, 'circle');
      dot.setAttribute('r', '5.5');
      dot.setAttribute('fill', '#FF4D1C');
      var halo = doc.createElementNS(ns, 'circle');
      halo.setAttribute('r', '12');
      halo.setAttribute('fill', '#FF4D1C');
      halo.setAttribute('opacity', '0.24');
      svg.appendChild(halo);
      svg.appendChild(dot);
      state.beamRunners.push(halo, dot);
      return { dot: dot, halo: halo, path: path, length: path.getTotalLength() };
    }

    function runBeam() {
      var data = BEAM_SCENARIOS[currentScenario];
      if (!data || state.beamRunning) return;
      resetBeamState();
      state.beamRunning = true;
      if (trigger) {
        trigger.disabled = true;
        trigger.setAttribute('aria-busy', 'true');
      }

      var paths = qsa('#squadSection path[data-beam-path]');

      function completeSequence() {
        state.beamRunning = false;
        if (trigger) {
          trigger.disabled = false;
          trigger.removeAttribute('aria-busy');
        }
        cards.forEach(function (c) { c.classList.add('is-done'); });
        if (flipCard) flipCard.classList.add('is-flipped');
        if (readout) readout.textContent = '四位智能体小人已完成协同推演';
        toast('协同交付已完成：' + data.outcome.title, { tone: 'success' });
      }

      function activateBot(idx) {
        var card = cards[idx];
        if (!card) return;
        if (idx > 0 && cards[idx - 1]) {
          cards[idx - 1].classList.remove('is-active', 'is-speaking');
          cards[idx - 1].classList.add('is-done');
        }
        card.classList.add('is-active', 'is-speaking');
        var speech = qs('.bot-speech', card);
        if (speech && data.steps[idx]) speech.textContent = data.steps[idx];
        if (readout && data.steps[idx]) readout.textContent = data.steps[idx];
        if (gsap && motionOK()) {
          gsap.fromTo(card, { y: -8 }, { y: 0, duration: 0.55, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
        }
      }

      if (!gsap || !motionOK() || !paths.length) {
        cards.forEach(function (_, idx) { activateBot(idx); });
        completeSequence();
        return;
      }

      var runners = paths.map(function (p) {
        try { return makeRunner(p); } catch (e) { return null; }
      });

      var tl = gsap.timeline({ onComplete: completeSequence });
      state.beamTimeline = tl;

      var t = 0;
      for (var i = 0; i < 4; i += 1) {
        tl.call(activateBot, [i], t);
        if (i < 3 && paths[i]) {
          (function (path, runner, startAt) {
            tl.to(
              path,
              {
                strokeDashoffset: 0,
                duration: 0.65,
                ease: 'power2.inOut',
                onStart: function () { path.classList.add('is-lit'); }
              },
              startAt
            );
            if (runner && runner.length) {
              var prog = { v: 0 };
              tl.to(
                prog,
                {
                  v: 1,
                  duration: 0.65,
                  ease: 'power2.inOut',
                  onUpdate: function () {
                    var pt = runner.path.getPointAtLength(runner.length * prog.v);
                    runner.dot.setAttribute('cx', pt.x);
                    runner.dot.setAttribute('cy', pt.y);
                    runner.halo.setAttribute('cx', pt.x);
                    runner.halo.setAttribute('cy', pt.y);
                  }
                },
                startAt
              );
            }
          })(paths[i], runners[i], t + 0.14);
        }
        t += 0.68;
      }
      tl.to({}, { duration: 0.35 });
    }

    if (trigger) trigger.addEventListener('click', runBeam);
    if (flipCard) {
      flipCard.addEventListener('click', function () {
        if (flipCard.classList.contains('is-flipped')) {
          flipCard.classList.remove('is-flipped');
          resetBeamState();
        }
      });
    }

    var initTab = tabs[0];
    if (initTab) {
      window.requestAnimationFrame(function () { moveTabGlow(initTab, false); });
      window.addEventListener('resize', function () {
        var active = tabs.filter(function (t) { return t.classList.contains('is-active'); })[0] || initTab;
        moveTabGlow(active, false);
      });
    }
    resetBeamState();
    applyScenarioUI(currentScenario);
    window.__rjcdwRunBeam = runBeam;
  }

  /* ------------------------------------------------------------------ *
   * 8. AI Lab Counters & Confetti
   * ------------------------------------------------------------------ */

  function initLab() {
    qsa('[data-count-to]').forEach(function (node) {
      var target = parseFloat(node.getAttribute('data-count-to')) || 0;
      var key = node.getAttribute('data-count-key');
      var format = function (v) {
        var n = Math.round(v);
        if (key || target < 10) return pad2(n);
        if (target >= 100) return n + '+';
        return String(n);
      };

      if (!gsap || !ScrollTrigger || !motionOK()) {
        node.textContent = format(target);
        return;
      }

      node.textContent = format(0);
      ScrollTrigger.create({
        trigger: node,
        start: 'top 95%',
        once: true,
        onEnter: function () {
          var obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: function () { node.textContent = format(obj.v); },
            onComplete: function () { node.textContent = format(target); }
          });
        }
      });
    });

    function celebrate() {
      if (typeof window.confetti === 'function' && motionOK()) {
        var base = { particleCount: 70, spread: 70, startVelocity: 42, colors: CONFETTI_COLORS, zIndex: 9400, disableForReducedMotion: true };
        window.confetti(Object.assign({}, base, { origin: { x: 0.05, y: 0.78 }, angle: 58 }));
        window.confetti(Object.assign({}, base, { origin: { x: 0.95, y: 0.78 }, angle: 122 }));
      }
      if (window.RJCRobot && typeof window.RJCRobot.poke === 'function') window.RJCRobot.poke();
      toast('石铁大 AI Lab，一起把想法做成真实的作品！', { tone: 'success' });
    }

    var btn = qs('#celebrateBtn');
    if (btn) btn.addEventListener('click', celebrate);
    window.__rjcdwCelebrate = celebrate;
  }

  /* ------------------------------------------------------------------ *
   * 9. Stacked 3D Growth Deck & Repo Ladder
   * ------------------------------------------------------------------ */

  var DECK_SLOTS = [
    { x: 0, y: 0, z: 0, rot: 0, scale: 1, zIndex: 4 },
    { x: 14, y: 12, z: -26, rot: 2.0, scale: 0.965, zIndex: 3 },
    { x: 26, y: 24, z: -52, rot: 3.8, scale: 0.93, zIndex: 2 },
    { x: 36, y: 34, z: -78, rot: 5.5, scale: 0.895, zIndex: 1 }
  ];

  function initDeck() {
    var stage = qs('#deckStage');
    if (!stage) return;
    var cards = qsa('#deckStage [data-deck-card]');
    var map = {};
    cards.forEach(function (c) { map[Number(c.getAttribute('data-deck-card'))] = c; });

    function updateCounter() {
      var front = state.deckOrder[0];
      var counter = qs('#deckCounter');
      if (counter) counter.textContent = pad2(front + 1) + ' / 04';
      qsa('[data-deck-dot]').forEach(function (d) {
        var active = Number(d.getAttribute('data-deck-dot')) === front;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function layout(animate) {
      var factor = clamp((stage.clientWidth || 600) / 620, 0.56, 1.05);
      state.deckOrder.forEach(function (key, rank) {
        var card = map[key];
        var slot = DECK_SLOTS[rank];
        if (!card || !slot) return;
        card.style.zIndex = String(slot.zIndex);
        card.classList.toggle('is-front', rank === 0);
        card.setAttribute('aria-hidden', rank === 0 ? 'false' : 'true');
        if (gsap && animate && motionOK()) {
          gsap.to(card, {
            x: slot.x * factor,
            y: slot.y * factor,
            z: slot.z,
            rotation: slot.rot,
            scale: slot.scale,
            opacity: rank === 0 ? 1 : 0.95 - rank * 0.04,
            duration: 0.52,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        } else {
          card.style.transform =
            'translate3d(' + (slot.x * factor) + 'px,' + (slot.y * factor) + 'px,' + slot.z + 'px) rotate(' + slot.rot + 'deg) scale(' + slot.scale + ')';
        }
      });
      updateCounter();
    }

    function jumpTo(targetKey) {
      var idx = state.deckOrder.indexOf(targetKey);
      if (idx <= 0) return;
      state.deckOrder = [targetKey].concat(state.deckOrder.filter(function (k) { return k !== targetKey; }));
      layout(true);
    }

    function nextCard() {
      state.deckOrder.push(state.deckOrder.shift());
      layout(true);
    }

    function prevCard() {
      state.deckOrder.unshift(state.deckOrder.pop());
      layout(true);
    }

    cards.forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.classList.contains('is-front')) nextCard();
      });
    });

    var nextBtn = qs('#deckNextBtn');
    var prevBtn = qs('#deckPrevBtn');
    if (nextBtn) nextBtn.addEventListener('click', nextCard);
    if (prevBtn) prevBtn.addEventListener('click', prevCard);

    qsa('[data-deck-dot]').forEach(function (dot) {
      dot.addEventListener('click', function () {
        var k = Number(dot.getAttribute('data-deck-dot'));
        if (!isNaN(k)) jumpTo(k);
      });
    });

    qsa('[data-deck-jump]').forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        var k = Number(row.getAttribute('data-deck-jump'));
        if (!isNaN(k)) jumpTo(k);
      });
    });

    layout(false);
    window.addEventListener('resize', function () { layout(false); });
  }

  /* ------------------------------------------------------------------ *
   * 10. Monumental Footer: Patrol Bot & Edge-to-Edge Wordmark
   * ------------------------------------------------------------------ */

  function initFooter() {
    var track = qs('#footerPatrolTrack');
    var bot = qs('#footerPatrolBot');
    var topBtn = qs('#backToTopBtn');
    var wordWrap = qs('#footerWordmarkWrap');
    var word = qs('#footerWordmark');

    // Scrolltide patterns/type.md: 动态测量字标宽度并严丝合缝撑满容器
    function fitWordmark() {
      if (!wordWrap || !word) return;
      word.style.transform = 'none';
      word.style.fontSize = '100px';
      var avail = wordWrap.clientWidth || 0;
      var textW = word.scrollWidth || 1;
      if (!avail || !textW) return;
      var scaled = Math.floor((avail / textW) * 100 * 0.992);
      word.style.fontSize = clamp(scaled, 28, 220) + 'px';
    }

    fitWordmark();
    window.addEventListener('resize', fitWordmark);
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(fitWordmark);
    }

    // 地平线巡逻小人
    if (track && bot && !state.reduced) {
      var botPct = 14;
      var targetPct = 14;
      var footer = qs('#siteFooter');

      if (footer) {
        footer.addEventListener(
          'pointermove',
          function (ev) {
            if (ev.pointerType && ev.pointerType !== 'mouse' && ev.pointerType !== 'pen') return;
            var r = track.getBoundingClientRect();
            if (!r.width) return;
            targetPct = clamp(((ev.clientX - r.left) / r.width) * 100, 4, 96);
          },
          { passive: true }
        );
      }

      function patrolTick() {
        window.requestAnimationFrame(patrolTick);
        var diff = targetPct - botPct;
        if (Math.abs(diff) > 0.08) {
          botPct += diff * 0.075;
          bot.style.left = botPct.toFixed(2) + '%';
          var dir = diff > 0 ? 1 : -1;
          bot.style.transform = 'translateX(-50%) scaleX(' + dir + ')';
        }
      }
      patrolTick();
    }

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        if (bot) {
          bot.classList.add('is-boosting');
          if (gsap && motionOK()) {
            gsap.fromTo(bot, { y: 0 }, { y: -22, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out' });
          }
          window.setTimeout(function () { bot.classList.remove('is-boosting'); }, 650);
        }
        if (state.lenis && typeof state.lenis.scrollTo === 'function') {
          state.lenis.scrollTo(0, { duration: 1.1 });
        } else {
          window.scrollTo({ top: 0, behavior: motionOK() ? 'smooth' : 'auto' });
        }
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * 11. Contacts & ⌘K Command Palette
   * ------------------------------------------------------------------ */

  function initContactsAndCmd() {
    var ghBtn = qs('#copyGithubBtn');
    var wxBtn = qs('#copyWechatBtn');
    var phBtn = qs('#copyPhoneBtn');

    if (ghBtn) ghBtn.addEventListener('click', function () { copyWithFeedback(GITHUB_URL, '已复制 GitHub 主页链接'); });
    if (wxBtn) wxBtn.addEventListener('click', function () { copyWithFeedback(WECHAT_ID, '已复制微信号：' + WECHAT_ID); });
    if (phBtn) phBtn.addEventListener('click', function () { copyWithFeedback(PHONE_NUMBER, '已复制手机号：' + PHONE_NUMBER); });

    var COMMANDS = [
      { title: 'RJC-01：巡视模式', hint: 'watch', kw: 'robot watch 巡视 小人', run: function () { scrollToTarget('#heroSection'); if (window.RJCRobot) window.RJCRobot.setMode('watch'); } },
      { title: 'RJC-01：挥手问好', hint: 'wave', kw: 'robot wave 招手 互动', run: function () { scrollToTarget('#heroSection'); if (window.RJCRobot) window.RJCRobot.setMode('wave'); } },
      { title: 'RJC-01：CAD 精密拆解视图', hint: 'explode', kw: 'robot explode 拆解 solidworks', run: function () { scrollToTarget('#heroSection'); if (window.RJCRobot) window.RJCRobot.setMode('explode'); } },
      { title: 'RJC-01：神经共振模式', hint: 'sync', kw: 'robot sync 共振 脉冲', run: function () { scrollToTarget('#heroSection'); if (window.RJCRobot) window.RJCRobot.setMode('sync'); } },
      { title: '发射四位 AI 小人协同光束', hint: 'squad beam', kw: 'squad beam 小人 光束 协同', run: function () { scrollToTarget('#squadSection'); window.setTimeout(function () { if (window.__rjcdwRunBeam) window.__rjcdwRunBeam(); }, 350); } },
      { title: '跳转：工程信念宣言', hint: 'manifesto', kw: 'manifesto 关于 信念', run: function () { scrollToTarget('#manifestoSection'); } },
      { title: '跳转：五大探索展馆', hint: 'bento', kw: 'bento 展馆', run: function () { scrollToTarget('#bentoSection'); } },
      { title: '跳转：石铁大 AI Lab', hint: 'lab', kw: 'lab 社团', run: function () { scrollToTarget('#labSection'); } },
      { title: '为 AI Lab 点亮礼花', hint: 'confetti', kw: 'confetti 礼花 庆祝', run: function () { if (window.__rjcdwCelebrate) window.__rjcdwCelebrate(); } },
      { title: '跳转：大学四年成长卡组', hint: 'roadmap', kw: 'deck roadmap 成长 仓库', run: function () { scrollToTarget('#roadmapSection'); } },
      { title: '复制微信号 (rjc20080525)', hint: 'wechat', kw: 'wechat 微信 复制', run: function () { copyWithFeedback(WECHAT_ID, '已复制微信号：' + WECHAT_ID); } },
      { title: '复制手机号 (13373339072)', hint: 'mobile', kw: 'phone 手机 复制', run: function () { copyWithFeedback(PHONE_NUMBER, '已复制手机号：' + PHONE_NUMBER); } },
      { title: '复制 GitHub 主页链接', hint: 'github', kw: 'github 复制', run: function () { copyWithFeedback(GITHUB_URL, '已复制 GitHub 主页链接'); } }
    ];

    var overlay = qs('#cmdOverlay');
    var input = qs('#cmdInput');
    var list = qs('#cmdList');
    var openBtn = qs('#openCmdBtn');
    var closeBtn = qs('#cmdCloseBtn');

    function render(query) {
      if (!list) return;
      var q = String(query || '').trim().toLowerCase();
      var matches = COMMANDS.filter(function (c) {
        return !q || (c.title + ' ' + c.hint + ' ' + c.kw).toLowerCase().indexOf(q) >= 0;
      });
      state.cmdMatches = matches;
      state.cmdActive = 0;
      clearChildren(list);

      if (!matches.length) {
        list.appendChild(el('p', 'cmd-empty', '没有匹配的指令，试试「拆解」「小人」「礼花」或「微信」。'));
        return;
      }

      matches.forEach(function (cmd, idx) {
        var btn = el('button', 'cmd-item' + (idx === 0 ? ' is-active' : ''));
        btn.type = 'button';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
        var left = el('span', '');
        left.style.display = 'flex';
        left.style.flexDirection = 'column';
        left.style.gap = '2px';
        left.appendChild(el('span', 'cmd-item-title', cmd.title));
        left.appendChild(el('span', 'cmd-item-hint', cmd.hint));
        btn.appendChild(left);
        btn.appendChild(el('kbd', 'cmd-item-kbd', 'Enter'));
        btn.addEventListener('click', function () { runCmd(cmd); });
        list.appendChild(btn);
      });
    }

    function highlight(idx) {
      var items = qsa('.cmd-item', list);
      if (!items.length) return;
      state.cmdActive = (idx + items.length) % items.length;
      items.forEach(function (item, i) {
        var active = i === state.cmdActive;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-selected', active ? 'true' : 'false');
        if (active && item.scrollIntoView) item.scrollIntoView({ block: 'nearest' });
      });
    }

    function openCmd() {
      if (!overlay) return;
      state.cmdOpen = true;
      state.lastFocus = doc.activeElement;
      overlay.hidden = false;
      overlay.setAttribute('aria-hidden', 'false');
      render('');
      if (input) {
        input.value = '';
        window.requestAnimationFrame(function () { input.focus(); });
      }
      lockScroll(true);
    }

    function closeCmd() {
      if (!overlay || !state.cmdOpen) return;
      state.cmdOpen = false;
      overlay.hidden = true;
      overlay.setAttribute('aria-hidden', 'true');
      lockScroll(false);
      if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus();
    }

    function runCmd(cmd) {
      if (!cmd) return;
      closeCmd();
      window.setTimeout(function () { cmd.run(); }, 100);
    }

    if (openBtn) openBtn.addEventListener('click', openCmd);
    if (closeBtn) closeBtn.addEventListener('click', closeCmd);
    if (overlay) {
      overlay.addEventListener('click', function (ev) {
        if (ev.target === overlay) closeCmd();
      });
    }

    if (input) {
      input.addEventListener('input', function () { render(input.value); });
      input.addEventListener('keydown', function (ev) {
        if (ev.key === 'ArrowDown') { ev.preventDefault(); highlight(state.cmdActive + 1); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); highlight(state.cmdActive - 1); }
        else if (ev.key === 'Enter') { ev.preventDefault(); runCmd(state.cmdMatches[state.cmdActive]); }
      });
    }

    doc.addEventListener('keydown', function (ev) {
      var k = ev.key ? ev.key.toLowerCase() : '';
      if ((ev.metaKey || ev.ctrlKey) && k === 'k') {
        ev.preventDefault();
        if (state.cmdOpen) closeCmd();
        else openCmd();
        return;
      }
      if (ev.key === 'Escape') {
        if (state.cmdOpen) { ev.preventDefault(); closeCmd(); return; }
        if (window.__rjcdwCloseBento) window.__rjcdwCloseBento();
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 12. Boot
   * ------------------------------------------------------------------ */

  function boot() {
    safe('scroll', initSmoothScroll);
    safe('clock', initClock);
    safe('nav', initNav);
    safe('cursor-magnetic', initCursorAndMagnetic);
    safe('hero-manifesto', initHeroAndManifesto);
    safe('bento', initBento);
    safe('squad', initSquadTheater);
    safe('lab', initLab);
    safe('deck', initDeck);
    safe('footer', initFooter);
    safe('contacts-cmd', initContactsAndCmd);

    window.addEventListener('load', function () {
      if (ScrollTrigger && typeof ScrollTrigger.refresh === 'function') {
        ScrollTrigger.refresh();
      }
    });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
