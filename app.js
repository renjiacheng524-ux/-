/*!
 * app.js — 任嘉诚个人主页 v3
 * GSAP + ScrollTrigger + Flip + Lenis + canvas-confetti 交互工程
 * 所有 DOM 访问均做空值防护，库缺失或 prefers-reduced-motion 时优雅降级。
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var doc = document;
  var root = doc.documentElement;

  /* ------------------------------------------------------------------ *
   * 0. 环境、库与工具
   * ------------------------------------------------------------------ */

  var gsap = typeof window.gsap !== 'undefined' ? window.gsap : null;
  var ScrollTrigger = typeof window.ScrollTrigger !== 'undefined' ? window.ScrollTrigger : null;
  var Flip = typeof window.Flip !== 'undefined' ? window.Flip : null;

  if (gsap && ScrollTrigger) {
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch (err) {
      /* noop */
    }
  }
  if (gsap && Flip) {
    try {
      gsap.registerPlugin(Flip);
    } catch (err) {
      /* noop */
    }
  }

  var reduceQuery =
    typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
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
    deckIndex: 0
  };

  var GITHUB_URL = 'https://github.com/renjiacheng524-ux';
  var WECHAT_ID = 'rjc20080525';
  var PHONE_NUMBER = '13373339072';

  var CONFETTI_COLORS = ['#2997FF', '#FF5E93', '#14D38B', '#FFB02E', '#976BFF'];

  var THEME_META = {
    sky: { label: '晴空多巴胺', accent: '#2997FF', second: '#FF5E93' },
    coral: { label: '蜜桃多巴胺', accent: '#FF5C8D', second: '#FF9E3D' },
    mint: { label: '薄荷汽水', accent: '#10CC82', second: '#2997FF' },
    mango: { label: '芒果落日', accent: '#FF9B24', second: '#FF5A8A' }
  };

  function qs(selector, context) {
    try {
      return (context || doc).querySelector(selector);
    } catch (err) {
      return null;
    }
  }

  function qsa(selector, context) {
    try {
      return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
    } catch (err) {
      return [];
    }
  }

  function safe(label, fn) {
    try {
      return fn();
    } catch (err) {
      if (typeof console !== 'undefined' && console.warn) console.warn('[app] ' + label, err);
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

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pad2(value) {
    return (value < 10 ? '0' : '') + value;
  }

  function stageCall(method, arg) {
    var api = window.RJCStage;
    if (!api || typeof api[method] !== 'function') return null;
    try {
      return api[method](arg);
    } catch (err) {
      return null;
    }
  }

  function cssVar(name, fallback) {
    try {
      var value = window.getComputedStyle(root).getPropertyValue(name);
      return value && value.trim() ? value.trim() : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function hexToRgba(hex, alpha) {
    var value = String(hex || '').replace('#', '');
    if (value.length === 3) {
      value = value.charAt(0) + value.charAt(0) + value.charAt(1) + value.charAt(1) + value.charAt(2) + value.charAt(2);
    }
    var num = parseInt(value, 16);
    if (!isFinite(num)) return 'rgba(41,151,255,' + alpha + ')';
    return 'rgba(' + ((num >> 16) & 255) + ',' + ((num >> 8) & 255) + ',' + (num & 255) + ',' + alpha + ')';
  }

  function prefersReducedNow() {
    return !!(reduceQuery && reduceQuery.matches);
  }

  function motionOK() {
    return !state.reduced;
  }

  var scrollLocks = 0;

  function lockScroll(lock) {
    if (lock) {
      scrollLocks += 1;
      if (scrollLocks > 1) return;
      if (state.lenis) {
        try {
          state.lenis.stop();
        } catch (err) {
          /* noop */
        }
      }
      doc.body.style.overflow = 'hidden';
    } else {
      scrollLocks = Math.max(0, scrollLocks - 1);
      if (scrollLocks > 0) return;
      if (state.lenis) {
        try {
          state.lenis.start();
        } catch (err) {
          /* noop */
        }
      }
      doc.body.style.overflow = '';
    }
  }

  /* ------------------------------------------------------------------ *
   * 1. Toast 通知
   * ------------------------------------------------------------------ */

  var toastTimers = [];

  function toast(message, options) {
    var region = qs('#toastRegion');
    if (!region) return null;
    var opts = options || {};
    var card = el('div', 'toast' + (opts.tone ? ' toast--' + opts.tone : ''), message);
    card.setAttribute('role', 'status');
    if (opts.detail) {
      var detail = el('span', 'toast-detail', opts.detail);
      card.appendChild(detail);
    }
    region.appendChild(card);
    card.classList.add('is-visible');
    var alive = Array.prototype.slice.call(region.children);
    while (alive.length > 3) {
      region.removeChild(alive.shift());
    }
    if (gsap && motionOK()) {
      gsap.fromTo(
        card,
        { y: 18, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }
      );
    }
    var timer = window.setTimeout(function () {
      if (!card.parentNode) return;
      card.classList.remove('is-visible');
      if (gsap && motionOK()) {
        gsap.to(card, {
          y: -12,
          opacity: 0,
          scale: 0.97,
          duration: 0.4,
          ease: 'power2.in',
          onComplete: function () {
            if (card.parentNode) card.parentNode.removeChild(card);
          }
        });
      } else if (card.parentNode) {
        card.parentNode.removeChild(card);
      }
    }, opts.duration || 3600);
    toastTimers.push(timer);
    return card;
  }

  /* ------------------------------------------------------------------ *
   * 2. 复制工具
   * ------------------------------------------------------------------ */

  function legacyCopy(text) {
    try {
      var area = el('textarea', '');
      area.value = text;
      area.setAttribute('readonly', 'readonly');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      area.style.pointerEvents = 'none';
      area.style.top = '-1000px';
      doc.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, text.length);
      var ok = doc.execCommand('copy');
      doc.body.removeChild(area);
      return ok;
    } catch (err) {
      return false;
    }
  }

  function copyText(text) {
    var value = String(text || '');
    if (!value) return Promise.resolve(false);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(value).then(
        function () {
          return true;
        },
        function () {
          return legacyCopy(value);
        }
      );
    }
    return Promise.resolve(legacyCopy(value));
  }

  function copyWithFeedback(text, message, pulse) {
    copyText(text).then(function (ok) {
      toast(ok ? message : '复制没有成功，请手动选择文本复制。', { tone: ok ? 'success' : 'warn' });
      if (ok && pulse) stageCall('triggerPulse');
    });
  }

  /* ------------------------------------------------------------------ *
   * 3. Lenis 平滑滚动 + ScrollTrigger 同步
   * ------------------------------------------------------------------ */

  function initSmoothScroll() {
    if (!motionOK() || typeof window.Lenis !== 'function' || !gsap) return;
    if (gsap && ScrollTrigger) {
      try {
        ScrollTrigger.config({ ignoreMobileResize: true });
      } catch (err) {
        /* noop */
      }
    }
    try {
      var instance = new window.Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        syncTouch: false
      });
      state.lenis = instance;
      if (ScrollTrigger) {
        instance.on('scroll', ScrollTrigger.update);
      }
      if (gsap) {
        gsap.ticker.add(function (time) {
          instance.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      }
    } catch (err) {
      state.lenis = null;
    }
  }

  function scrollToTarget(target) {
    if (!target) return;
    if (state.lenis && motionOK()) {
      try {
        state.lenis.scrollTo(target, { offset: -84, duration: 1.15 });
        return;
      } catch (err) {
        /* noop */
      }
    }
    try {
      target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: 'start' });
    } catch (err) {
      /* noop */
    }
  }

  function initAnchors() {
    doc.addEventListener('click', function (event) {
      var target = event.target;
      var link = target && target.closest ? target.closest('a[href^="#"]') : null;
      if (!link) return;
      var href = link.getAttribute('href');
      if (!href || href === '#' || href.length < 2) return;
      var section = qs(href);
      if (!section) return;
      event.preventDefault();
      scrollToTarget(section);
      if (link.hasAttribute('data-nav-link')) {
        try {
          link.blur();
        } catch (err) {
          /* noop */
        }
      }
      closeMobileMenu();
      if (state.lenis) state.lenis.start();
    });
  }

  function refreshScrollTriggers() {
    if (!ScrollTrigger) return;
    window.setTimeout(function () {
      try {
        ScrollTrigger.refresh();
      } catch (err) {
        /* noop */
      }
    }, 220);
  }

  /* ------------------------------------------------------------------ *
   * 4. 主题切换（径向波纹）
   * ------------------------------------------------------------------ */

  var themeButtons = [];

  function syncThemeButtons(theme) {
    themeButtons.forEach(function (button) {
      var isActive = button.getAttribute('data-theme-pick') === theme;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function commitTheme(theme) {
    var name = THEME_META[theme] ? theme : 'sky';
    root.dataset.theme = name;
    syncThemeButtons(name);
    stageCall('setTheme', name);
    try {
      var meta = qs('meta[name="theme-color"]');
      if (meta && THEME_META[name]) meta.setAttribute('content', THEME_META[name].accent);
    } catch (err) {
      /* noop */
    }
  }

  function switchTheme(theme, button) {
    var name = THEME_META[theme] ? theme : 'sky';
    var meta = THEME_META[name];
    var ripple = qs('#themeRipple');
    var already = root.dataset.theme === name;

    if (!ripple || !gsap || !motionOK()) {
      commitTheme(name);
      toast('已切换主题：' + meta.label, { tone: 'success' });
      if (already) stageCall('triggerPulse');
      return;
    }

    var rect = button ? button.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
    var cx = Math.round(rect.left + rect.width / 2);
    var cy = Math.round(rect.top + rect.height / 2);
    var radius = Math.ceil(Math.sqrt(Math.pow(Math.max(cx, window.innerWidth - cx), 2) + Math.pow(Math.max(cy, window.innerHeight - cy), 2)) + 40);

    ripple.style.pointerEvents = 'none';
    ripple.style.background =
      'radial-gradient(circle at 50% 45%, ' + meta.accent + ' 0%, ' + meta.second + ' 58%, #FFFDF9 100%)';
    gsap.killTweensOf(ripple);
    gsap.set(ripple, {
      opacity: 1,
      clipPath: 'circle(0px at ' + cx + 'px ' + cy + 'px)'
    });
    gsap.to(ripple, {
      clipPath: 'circle(' + radius + 'px at ' + cx + 'px ' + cy + 'px)',
      duration: 0.62,
      ease: 'power2.inOut'
    });
    state.themeToken = (state.themeToken || 0) + 1;
    var token = state.themeToken;
    gsap.delayedCall(0.4, function () {
      if (token !== state.themeToken) return;
      commitTheme(name);
    });
    gsap.to(ripple, {
      opacity: 0,
      duration: 0.52,
      delay: 0.58,
      ease: 'power2.out',
      onComplete: function () {
        gsap.set(ripple, { clipPath: 'circle(0px at 50% 50%)', opacity: 1 });
      }
    });
    toast('已切换主题：' + meta.label, { tone: 'success' });
    stageCall('triggerPulse');
    if (already) {
      /* 同一主题也给出温柔的视觉反馈 */
      gsap.fromTo(ripple, { opacity: 0.22 }, { opacity: 0, duration: 0.8, ease: 'power2.out' });
    }
  }

  function initThemes() {
    themeButtons = qsa('button[data-theme-pick]');
    syncThemeButtons(root.dataset.theme || 'sky');
    themeButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var theme = button.getAttribute('data-theme-pick');
        if (theme) switchTheme(theme, button);
      });
      button.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
        var index = themeButtons.indexOf(button);
        var next = themeButtons[(index + (event.key === 'ArrowRight' ? 1 : themeButtons.length - 1)) % themeButtons.length];
        if (next) {
          event.preventDefault();
          next.focus();
          var key = next.getAttribute('data-theme-pick');
          if (key) switchTheme(key, next);
        }
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 5. 液态玻璃导航胶囊 + 磁吸光标
   * ------------------------------------------------------------------ */

  var navLinks = [];
  var navIndicator = null;
  var activeNavIndex = 0;

  function navLinkIndex(link) {
    return navLinks.indexOf(link);
  }

  function moveNavIndicator(link, animate) {
    if (!navIndicator || !link) return;
    var left = link.offsetLeft;
    var top = link.offsetTop;
    var width = link.offsetWidth;
    var height = link.offsetHeight;
    if (!width || !height) return;
    var style = navIndicator.style;
    if (style.position !== 'absolute') style.position = 'absolute';
    style.pointerEvents = 'none';

    if (animate && gsap && motionOK() && Flip) {
      try {
        var snap = Flip.getState(navIndicator);
        gsap.set(navIndicator, { left: left, top: top, width: width, height: height });
        Flip.from(snap, {
          duration: 0.58,
          ease: 'elastic.out(1, 0.7)',
          absolute: true,
          scale: true
        });
        return;
      } catch (err) {
        /* fall through */
      }
    }
    if (animate && gsap && motionOK()) {
      gsap.to(navIndicator, {
        left: left,
        top: top,
        width: width,
        height: height,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto'
      });
      return;
    }
    style.left = left + 'px';
    style.top = top + 'px';
    style.width = width + 'px';
    style.height = height + 'px';
  }

  function setActiveNav(index, animate) {
    if (!navLinks.length) return;
    var bounded = clamp(index, 0, navLinks.length - 1);
    activeNavIndex = bounded;
    navLinks.forEach(function (link, i) {
      var isActive = i === bounded;
      link.classList.toggle('is-active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    moveNavIndicator(navLinks[bounded], animate !== false);
  }

  function initNav() {
    navIndicator = qs('#navPillIndicator');
    navLinks = qsa('#navPillTrack a[data-nav-link]');
    if (!navLinks.length) return;

    navLinks.forEach(function (link, index) {
      link.addEventListener('mouseenter', function () {
        if (gsap && motionOK()) moveNavIndicator(link, true);
        else moveNavIndicator(link, false);
      });
      link.addEventListener('focus', function () {
        moveNavIndicator(link, true);
      });
      link.addEventListener('click', function () {
        setActiveNav(index, true);
      });
    });

    var track = qs('#navPillTrack');
    if (track) {
      track.addEventListener('mouseleave', function () {
        moveNavIndicator(navLinks[activeNavIndex], true);
      });
    }

    var sections = navLinks
      .map(function (link) {
        var href = link.getAttribute('href') || '';
        return { link: link, section: href.length > 1 ? qs(href) : null };
      })
      .filter(function (item) {
        return !!item.section;
      });

    if (ScrollTrigger && sections.length) {
      sections.forEach(function (item) {
        try {
          ScrollTrigger.create({
            trigger: item.section,
            start: 'top 46%',
            end: 'bottom 46%',
            onToggle: function (self) {
              if (self.isActive) setActiveNav(navLinkIndex(item.link), true);
            }
          });
        } catch (err) {
          /* noop */
        }
      });
    } else if (typeof IntersectionObserver === 'function') {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var item = sections.filter(function (candidate) {
              return candidate.section === entry.target;
            })[0];
            if (item) setActiveNav(navLinkIndex(item.link), true);
          });
        },
        { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
      );
      sections.forEach(function (item) {
        observer.observe(item.section);
      });
    }

    window.requestAnimationFrame(function () {
      setActiveNav(0, false);
    });
    if (doc.fonts && doc.fonts.ready && doc.fonts.ready.then) {
      doc.fonts.ready.then(function () {
        setActiveNav(activeNavIndex, false);
      });
    }
    window.addEventListener('resize', function () {
      setActiveNav(activeNavIndex, false);
    });
  }

  var mobileMenuOpen = false;

  function closeMobileMenu() {
    if (!mobileMenuOpen) return;
    mobileMenuOpen = false;
    var button = qs('#mobileMenuBtn');
    var track = qs('#navPillTrack');
    var nav = qs('#floatingNav');
    if (button) button.setAttribute('aria-expanded', 'false');
    if (track) track.classList.remove('is-open');
    if (nav) nav.classList.remove('is-open');
    doc.body.classList.remove('nav-open');
  }

  function initMobileMenu() {
    var button = qs('#mobileMenuBtn');
    if (!button) return;
    button.addEventListener('click', function () {
      mobileMenuOpen = !mobileMenuOpen;
      button.setAttribute('aria-expanded', mobileMenuOpen ? 'true' : 'false');
      var track = qs('#navPillTrack');
      var nav = qs('#floatingNav');
      if (track) track.classList.toggle('is-open', mobileMenuOpen);
      if (nav) nav.classList.toggle('is-open', mobileMenuOpen);
      doc.body.classList.toggle('nav-open', mobileMenuOpen);
    });
  }

  function initCursor() {
    var cursor = qs('#customCursor');
    if (!cursor || !state.pointerFine) return;
    var label = qs('#cursorLabel');
    var api = { x: null, y: null, opacity: null, scale: null };

    if (gsap && motionOK()) {
      cursor.style.transform = 'none';
      gsap.set(cursor, { xPercent: -50, yPercent: -50 });
      api.x = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3' });
      api.y = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3' });
      api.opacity = gsap.quickTo(cursor, 'opacity', { duration: 0.24, ease: 'power2' });
      api.scale = gsap.quickTo(cursor, 'scale', { duration: 0.28, ease: 'power3' });
    }

    var visible = false;
    var down = false;

    function setLabel(text) {
      if (!label) return;
      var value = text || '';
      if (label.textContent !== value) label.textContent = value;
      cursor.classList.toggle('has-label', !!value);
    }

    function show() {
      if (visible) return;
      visible = true;
      cursor.classList.add('is-visible');
      if (api.opacity) api.opacity(1);
      else cursor.style.opacity = '1';
    }

    function hide() {
      visible = false;
      cursor.classList.remove('is-visible');
      if (api.opacity) api.opacity(0);
      else cursor.style.opacity = '0';
    }

    window.addEventListener(
      'pointermove',
      function (event) {
        if (event.pointerType && event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
        show();
        if (api.x) {
          api.x(event.clientX);
          api.y(event.clientY);
        } else {
          cursor.style.transform = 'translate3d(' + event.clientX + 'px,' + event.clientY + 'px,0) translate(-50%,-50%)';
        }
        if (down) return;
        var target = event.target && event.target.closest ? event.target.closest('[data-cursor-label], a, button, .bento-card, #hero3dWrap, #flipOutcomeCard') : null;
        if (!target) {
          setLabel('');
          cursor.classList.remove('is-active');
          if (api.scale) api.scale(1);
          else cursor.style.setProperty('--cursor-scale', '1');
          return;
        }
        cursor.classList.add('is-active');
        if (api.scale) api.scale(target.id === 'hero3dWrap' ? 1.65 : 1.35);
        var text = target.getAttribute('data-cursor-label');
        if (!text && target.id === 'hero3dWrap') text = '拖拽 3D';
        if (!text && target.classList && target.classList.contains('bento-card')) text = '展开详情';
        if (!text && target.id === 'beamTriggerBtn') text = '发射光束';
        if (!text && target.id === 'flipOutcomeCard') text = '翻转成果';
        if (!text && target.id === 'deckStage') text = '切换卡组';
        if (!text && target.id === 'copyGithubBtn') text = '复制主页';
        if (!text && target.tagName === 'BUTTON') text = '点按';
        if (!text && target.tagName === 'A') text = '前往';
        setLabel(text);
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerdown',
      function () {
        down = true;
        if (api.scale) api.scale(0.82);
        else cursor.style.setProperty('--cursor-scale', '0.82');
      },
      { passive: true }
    );
    window.addEventListener(
      'pointerup',
      function () {
        down = false;
        if (api.scale) api.scale(1);
        else cursor.style.setProperty('--cursor-scale', '1');
      },
      { passive: true }
    );
    doc.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
    hide();
  }

  function initMagnetic() {
    var items = qsa('[data-magnetic]');
    if (!items.length) return;
    items.forEach(function (item) {
      var strength = 0.26;
      item.addEventListener(
        'pointermove',
        function (event) {
          if (!motionOK() || !gsap || event.pointerType === 'touch') return;
          var rect = item.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var relX = event.clientX - (rect.left + rect.width / 2);
          var relY = event.clientY - (rect.top + rect.height / 2);
          gsap.to(item, {
            x: relX * strength,
            y: relY * strength,
            duration: 0.45,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        },
        { passive: true }
      );
      item.addEventListener('pointerleave', function () {
        if (!gsap || !motionOK()) return;
        gsap.to(item, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.35)', overwrite: 'auto' });
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 6. Hero 开幕式 + 宣言逐句点亮
   * ------------------------------------------------------------------ */

  function initHeroIntro() {
    var heroSection = qs('#heroSection');
    if (heroSection) heroSection.classList.add('is-ready');
    var lines = qsa('[data-hero-line]');
    var hero3d = qs('#hero3dWrap');
    if (!gsap) return;
    if (!motionOK()) {
      lines.forEach(function (line) {
        line.style.opacity = '1';
        line.style.transform = 'none';
      });
      return;
    }
    if (lines.length) {
      gsap.set(lines, { opacity: 0, yPercent: 112, rotate: 1.6, transformOrigin: '0% 100%' });
      gsap.to(lines, {
        opacity: 1,
        yPercent: 0,
        rotate: 0,
        duration: 1.15,
        ease: 'expo.out',
        stagger: 0.11,
        delay: 0.16
      });
    }
    if (hero3d) {
      gsap.fromTo(
        hero3d,
        { opacity: 0, scale: 0.9, y: 26 },
        { opacity: 1, scale: 1, y: 0, duration: 1.4, delay: 0.34, ease: 'expo.out' }
      );
    }
  }

  function accentForHighlight() {
    var accent = cssVar('--accent-1', '#2997FF');
    return accent;
  }

  function initManifesto() {
    var phrases = qsa('#manifestoText [data-reveal-phrase]');
    if (!phrases.length) return;
    var accent = accentForHighlight();

    if (!gsap || !ScrollTrigger || !motionOK()) {
      phrases.forEach(function (phrase) {
        phrase.style.color = '#151822';
        phrase.style.opacity = '1';
        qsa('.dopamine-hl', phrase).forEach(function (highlight) {
          var natural = '';
          try {
            natural = window.getComputedStyle(highlight).backgroundColor;
          } catch (err) {
            natural = '';
          }
          highlight.style.backgroundColor =
            natural && natural !== 'rgba(0, 0, 0, 0)' && natural !== 'transparent'
              ? natural
              : hexToRgba(accent, 0.24);
        });
      });
      return;
    }

    phrases.forEach(function (phrase) {
      gsap.fromTo(
        phrase,
        { color: '#B9C0CE', opacity: 0.42 },
        {
          color: '#151822',
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: phrase,
            start: 'top 82%',
            end: 'bottom 56%',
            scrub: 0.6
          }
        }
      );
      qsa('.dopamine-hl', phrase).forEach(function (highlight) {
        var natural = '';
        try {
          natural = window.getComputedStyle(highlight).backgroundColor;
        } catch (err) {
          natural = '';
        }
        if (!natural || natural === 'rgba(0, 0, 0, 0)' || natural === 'transparent') {
          natural = hexToRgba(accent, 0.24);
        }
        gsap.fromTo(
          highlight,
          { backgroundColor: 'rgba(255, 255, 255, 0)', boxShadow: '0 0 0 rgba(0,0,0,0)' },
          {
            backgroundColor: natural,
            boxShadow: '0 10px 26px ' + hexToRgba(accent, 0.18),
            ease: 'none',
            scrollTrigger: {
              trigger: phrase,
              start: 'top 78%',
              end: 'bottom 58%',
              scrub: 0.6
            }
          }
        );
      });
    });
  }

  /* ------------------------------------------------------------------ *
   * 7. Bento 展馆：3D 倾斜 + 共享元素模态
   * ------------------------------------------------------------------ */

  var BENTO = {
    agent: {
      badge: '智能体协作',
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
      badge: '机电 × AI',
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
      badge: 'Python 工程',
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
      badge: '大语言模型',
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
      badge: '自动化工作流',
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

  function fillBentoModal(id) {
    var data = BENTO[id];
    if (!data) return;
    var badge = qs('#bentoModalBadge');
    var title = qs('#bentoModalTitle');
    var lead = qs('#bentoModalLead');
    var body = qs('#bentoModalBody');
    var tags = qs('#bentoModalTags');
    var practice = qs('#bentoModalPractice');

    if (badge) badge.textContent = data.badge;
    if (title) title.textContent = data.title;
    if (lead) lead.textContent = data.lead;
    if (body) {
      clearChildren(body);
      if (body.tagName === 'P') {
        data.body.forEach(function (paragraph, index) {
          if (index) {
            body.appendChild(doc.createElement('br'));
            body.appendChild(doc.createElement('br'));
          }
          body.appendChild(doc.createTextNode(paragraph));
        });
      } else {
        data.body.forEach(function (paragraph) {
          body.appendChild(el('p', '', paragraph));
        });
      }
    }
    if (tags) {
      clearChildren(tags);
      data.tags.forEach(function (tag) {
        tags.appendChild(el('span', 'modal-tag', tag));
      });
    }
    if (practice) practice.textContent = data.practice;
  }

  function initBento() {
    var cards = qsa('#bentoGrid .bento-card, #bentoGrid [data-bento-id]');
    var overlay = qs('#bentoModalOverlay');
    var modal = qs('#bentoModalCard');
    var closeBtn = qs('#bentoModalClose');
    var grid = qs('#bentoGrid');

    if (grid) {
      grid.addEventListener('click', function (event) {
        var card = event.target && event.target.closest ? event.target.closest('.bento-card, [data-bento-id]') : null;
        if (card) openBento(card);
      });
      grid.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        var card = event.target && event.target.closest ? event.target.closest('.bento-card, [data-bento-id]') : null;
        if (!card) return;
        event.preventDefault();
        openBento(card);
      });
    }

    cards.forEach(function (card) {
      var tilt = card.hasAttribute('data-tilt') || card.classList.contains('bento-card');
      if (!tilt) return;
      if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
      if (!card.hasAttribute('role')) card.setAttribute('role', 'button');
      var glare = qs('.card-glare', card);
      if (glare && !glare.style.background) {
        glare.style.background = 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.55), rgba(255,255,255,0) 62%)';
      }

      var quickX = null;
      var quickY = null;
      if (gsap && motionOK() && gsap.quickTo) {
        card.style.transformPerspective = '1000px';
        quickX = gsap.quickTo(card, 'rotationX', { duration: 0.42, ease: 'power3' });
        quickY = gsap.quickTo(card, 'rotationY', { duration: 0.42, ease: 'power3' });
      }

      card.addEventListener(
        'pointermove',
        function (event) {
          if (!motionOK()) return;
          var rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          var px = (event.clientX - rect.left) / rect.width;
          var py = (event.clientY - rect.top) / rect.height;
          var rotateY = (px - 0.5) * 14;
          var rotateX = (0.5 - py) * 14;
          if (quickX && quickY) {
            quickX(rotateX);
            quickY(rotateY);
          } else if (gsap) {
            gsap.to(card, { rotationX: rotateX, rotationY: rotateY, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
          }
          if (!gsap) {
            card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
          }
          if (glare) {
            glare.style.background =
              'radial-gradient(circle at ' +
              Math.round(px * 100) +
              '% ' +
              Math.round(py * 100) +
              '%, rgba(255,255,255,0.62), rgba(255,255,255,0) 62%)';
            glare.style.opacity = '1';
          }
        },
        { passive: true }
      );

      card.addEventListener('pointerleave', function () {
        if (gsap && motionOK()) {
          gsap.to(card, {
            rotationX: 0,
            rotationY: 0,
            duration: 0.95,
            ease: 'elastic.out(1, 0.4)',
            overwrite: 'auto'
          });
        } else {
          card.style.transform = 'none';
        }
        if (glare) {
          glare.style.background = 'radial-gradient(circle at 50% 50%, rgba(255,255,255,0.55), rgba(255,255,255,0) 62%)';
          glare.style.opacity = '';
        }
      });
    });

    function close() {
      if (!overlay || !modal) return;
      if (!overlay.classList.contains('is-open')) return;
      overlay.style.pointerEvents = 'none';

      function finalizeClose() {
        overlay.classList.remove('is-open');
        overlay.hidden = true;
        overlay.setAttribute('aria-hidden', 'true');
        overlay.style.pointerEvents = '';
        modal.style.transform = '';
        modal.style.opacity = '';
        if (gsap) {
          gsap.set(modal, { clearProps: 'transform,opacity' });
          gsap.set(overlay, { clearProps: 'opacity' });
        }
        lockScroll(false);
        if (state.lastFocus && state.lastFocus.focus) {
          try {
            state.lastFocus.focus();
          } catch (err) {
            /* noop */
          }
        }
        state.activeBento = null;
      }

      if (gsap && motionOK()) {
        gsap.to(overlay, { opacity: 0, duration: 0.26, ease: 'power2.in', overwrite: 'auto' });
        gsap.to(modal, {
          opacity: 0,
          scale: 0.96,
          y: 14,
          duration: 0.28,
          ease: 'power2.in',
          overwrite: 'auto',
          onComplete: finalizeClose
        });
      } else {
        finalizeClose();
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', close);
    if (overlay) {
      overlay.addEventListener('click', function (event) {
        if (event.target === overlay) close();
      });
    }
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && overlay && overlay.classList.contains('is-open')) close();
    });
    window.__rjcdwCloseBento = close;
  }

  function openBento(card) {
    var overlay = qs('#bentoModalOverlay');
    var modal = qs('#bentoModalCard');
    if (!overlay || !modal || !card) return;
    var id = card.getAttribute('data-bento-id');
    if (!id) {
      var heading = qs('h3, h2, .bento-title', card);
      id = heading ? heading.textContent : '';
    }
    if (!BENTO[id]) {
      var keys = Object.keys(BENTO);
      id = keys[0];
      if (card.getAttribute('data-bento-id')) id = card.getAttribute('data-bento-id');
    }
    fillBentoModal(id);
    state.activeBento = id;
    state.lastFocus = doc.activeElement;
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    lockScroll(true);

    var sourceRect = card.getBoundingClientRect();
    var closeBtn = qs('#bentoModalClose');

    if (gsap && motionOK()) {
      gsap.set(overlay, { opacity: 0 });
      gsap.to(overlay, { opacity: 1, duration: 0.28, ease: 'power2.out' });
      window.requestAnimationFrame(function () {
        var targetRect = modal.getBoundingClientRect();
        if (targetRect.width && sourceRect.width) {
          var scaleX = clamp(sourceRect.width / targetRect.width, 0.2, 1);
          var scaleY = clamp(sourceRect.height / targetRect.height, 0.2, 1);
          gsap.fromTo(
            modal,
            {
              x: sourceRect.left + sourceRect.width / 2 - (targetRect.left + targetRect.width / 2),
              y: sourceRect.top + sourceRect.height / 2 - (targetRect.top + targetRect.height / 2),
              scaleX: scaleX,
              scaleY: scaleY,
              opacity: 0.6,
              transformOrigin: 'center center'
            },
            {
              x: 0,
              y: 0,
              scaleX: 1,
              scaleY: 1,
              opacity: 1,
              duration: 0.62,
              ease: 'power3.out',
              clearProps: 'transform,opacity'
            }
          );
        } else {
          gsap.fromTo(
            modal,
            { y: 28, scale: 0.96, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', clearProps: 'transform,opacity' }
          );
        }
        var content = qsa('#bentoModalCard > *', overlay);
        if (content.length) {
          gsap.fromTo(content, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: 0.12, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' });
        }
      });
    } else {
      overlay.style.opacity = '';
      modal.style.transform = '';
      modal.style.opacity = '';
    }

    if (closeBtn) {
      window.requestAnimationFrame(function () {
        try {
          closeBtn.focus({ preventScroll: true });
        } catch (err) {
          if (closeBtn.focus) closeBtn.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * 8. 多智能体光束发射台 + 3D 成果翻转
   * ------------------------------------------------------------------ */

  var BEAM_SCENARIOS = {
    lab: {
      label: 'AI Lab 招新',
      frontTitle: '石铁大 AI Lab 招新策划',
      frontDesc: '从 0 到 1 办一场 120+ 人的校园 AI 招新：目标人群、宣传节奏、现场演示与部门分工全部提前排好。',
      steps: [
        '把「招新 + 破冰」拆成目标人群、时间线、宣传渠道与现场流程四块，先产出一页活动蓝图与验收标准。',
        '规划破冰现场的机械臂 / 小车演示台：电源走线、安全围挡与 3 分钟 Demo 脚本，确保现场稳定跑起来。',
        '用 Python 汇总报名表并按意向自动分班，把 120+ 位同学分配到人力部、AI 活动部与 AI 媒体部。',
        '产出招新推文、现场流程卡与复盘清单，明确三个部门在活动当天的负责人与交接时间点。'
      ],
      outcome: {
        title: '招新与破冰可执行方案',
        desc: '4 个 Agent 推演出一套可落地的招新流程：宣传 → 报名汇总 → 现场演示 → 部门分工 → 复盘沉淀，全部对齐 AI Lab 现有的 3 个部门与 3 条技术路线。',
        tags: ['活动蓝图', 'Python 名单自动化', '3 部门分工', 'Demo 演示台', '复盘清单']
      }
    },
    car: {
      label: '视觉分拣小车',
      frontTitle: '机器视觉自主分拣小车',
      frontDesc: '用摄像头看懂物料、用结构件完成抓取、用单片机把动作跑稳，把 05-machine-vision 的练习变成一台能分拣的小车。',
      steps: [
        '锁定目标：识别 3 类物料、输出抓取点坐标、把判断交给运动控制，先定义成功标准与允许的误差范围。',
        '在 SolidWorks 里排布两轴机械臂与传送带，确定舵机安装位、限位与走线，输出结构件清单。',
        'Python + OpenCV 做颜色与轮廓识别，标定像素坐标到机械坐标的映射，并留出手动纠偏接口。',
        '在 05-machine-vision 跑通识别 Demo，记录误检案例与光照条件，给出下一版 ROS 2 迁移计划。'
      ],
      outcome: {
        title: '视觉分拣小车技术方案',
        desc: '推演出一条从结构到视觉再到控制的完整链路：SolidWorks 结构件 → STM32 舵机控制 → OpenCV 识别 → 手眼标定 → ROS 2 迁移，每一步都有可复现的验证点。',
        tags: ['OpenCV 轮廓识别', 'SolidWorks 结构', 'STM32 舵机控制', '手眼标定', '误检记录']
      }
    },
    auto: {
      label: '校园智能工作流',
      frontTitle: '校园事务 Python 智能工作流',
      frontDesc: '把社团每周重复的签到汇总、周报草稿与通知发布串成一条 Python 工作流，让琐事自动跑。',
      steps: [
        '梳理每周重复事务，按输入 / 处理 / 输出拆成三段，标出最适合自动化的 6 个环节和需要人工复核的点。',
        '评估需要接入的硬件：签到二维码、打印设备与活动现场终端，先保证纯软件路径可以独立跑通。',
        '写 Python 脚本汇总签到表、生成周报草稿与通知文案，用统一模板输出，异常数据单独列一份待核对清单。',
        '拿一周真实社团数据试跑，统计节省的整理时间并记录失败案例，把脚本整理成下一届可直接复用的模板。'
      ],
      outcome: {
        title: '校园事务自动化模板',
        desc: '把签到汇总、周报草稿、通知文案与异常核对串成一条可复用流水线，交接给下一届时只需要替换数据源，不必重写流程。',
        tags: ['签到表汇总', '周报草稿生成', '异常数据清单', '可复用模板']
      }
    }
  };

  var beamScenario = 'lab';
  var beamTabs = [];

  function beamTabGlowTo(button, animate) {
    var glow = qs('#beamTabGlow');
    if (!glow || !button) return;
    var left = button.offsetLeft;
    var top = button.offsetTop;
    var width = button.offsetWidth;
    var height = button.offsetHeight;
    if (!width || !height) return;
    var style = glow.style;
    if (style.position !== 'absolute') style.position = 'absolute';
    style.pointerEvents = 'none';
    if (animate && gsap && motionOK()) {
      gsap.to(glow, { left: left, top: top, width: width, height: height, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    } else {
      style.left = left + 'px';
      style.top = top + 'px';
      style.width = width + 'px';
      style.height = height + 'px';
    }
  }

  function resetBeam(keepScenario) {
    var card = qs('#flipOutcomeCard');
    if (card) card.classList.remove('is-flipped');
    qsa('#beamStage [data-beam-orb]').forEach(function (orb) {
      orb.classList.remove('is-active', 'is-done');
      orb.setAttribute('aria-pressed', 'false');
    });
    qsa('#beamStage path[data-beam-path]').forEach(function (path) {
      try {
        var length = path.getTotalLength();
        path.style.strokeDasharray = length + ' ' + length;
        path.style.strokeDashoffset = String(length);
      } catch (err) {
        path.style.strokeDashoffset = '0';
      }
      path.classList.remove('is-lit', 'is-active', 'is-done');
    });
    state.beamRunners.forEach(function (runner) {
      if (runner && runner.parentNode) runner.parentNode.removeChild(runner);
    });
    state.beamRunners = [];
    if (state.beamTimeline) {
      try {
        state.beamTimeline.kill();
      } catch (err) {
        /* noop */
      }
      state.beamTimeline = null;
    }
    state.beamRunning = false;
    var trigger = qs('#beamTriggerBtn');
    if (trigger) {
      trigger.disabled = false;
      trigger.removeAttribute('aria-busy');
    }
    if (!keepScenario) {
      /* 切换场景时同步背面的成果文案，等待下一轮翻转 */
      var data = BEAM_SCENARIOS[beamScenario];
      if (data) applyBeamOutcome(data.outcome);
    }
  }

  function applyBeamOutcome(outcome) {
    if (!outcome) return;
    var title = qs('#flipOutcomeTitle');
    var desc = qs('#flipOutcomeDesc');
    var pills = qs('#flipOutcomePills');
    if (title) title.textContent = outcome.title;
    if (desc) desc.textContent = outcome.desc;
    if (pills) {
      clearChildren(pills);
      (outcome.tags || []).forEach(function (tag) {
        pills.appendChild(el('span', 'outcome-pill', tag));
      });
    }
  }

  function setBeamScenario(key, button) {
    if (!BEAM_SCENARIOS[key]) return;
    beamScenario = key;
    beamTabs.forEach(function (tab) {
      var active = tab.getAttribute('data-beam-scenario') === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    beamTabGlowTo(button || beamTabs[0], true);
    resetBeam(false);
    var data = BEAM_SCENARIOS[key];
    if (data) {
      updateBeamFront(data);
      toast('已装载场景：' + data.label, { tone: 'info' });
      applyBeamOutcome(data.outcome);
    }
  }

  function updateBeamFront(data) {
    if (!data) return;
    var frontTitle = qs('#flipOutcomeCard .flip-front-title');
    var frontDesc = qs('#flipOutcomeCard .flip-front-desc');
    var frontBadge = qs('#flipOutcomeCard .flip-front .flip-badge');
    if (frontTitle) frontTitle.textContent = data.frontTitle + ' · 协同准备就绪';
    if (frontDesc) frontDesc.textContent = data.frontDesc;
    if (frontBadge) frontBadge.textContent = '实时推演待命 · ' + data.label;
  }

  function makeBeamRunner(path, color) {
    var svg = path.ownerSVGElement;
    if (!svg) return null;
    var ns = 'http://www.w3.org/2000/svg';
    var circle = doc.createElementNS(ns, 'circle');
    circle.setAttribute('r', '5');
    circle.setAttribute('fill', color);
    circle.setAttribute('opacity', '0.92');
    circle.setAttribute('filter', 'drop-shadow(0 0 6px ' + color + ')');
    circle.setAttribute('data-beam-runner', 'true');
    var glow = doc.createElementNS(ns, 'circle');
    glow.setAttribute('r', '11');
    glow.setAttribute('fill', color);
    glow.setAttribute('opacity', '0.18');
    glow.setAttribute('data-beam-runner', 'true');
    try {
      svg.appendChild(glow);
      svg.appendChild(circle);
    } catch (err) {
      return null;
    }
    state.beamRunners.push(circle, glow);
    return { dot: circle, halo: glow, path: path, length: path.getTotalLength ? path.getTotalLength() : 0 };
  }

  function runBeam() {
    var data = BEAM_SCENARIOS[beamScenario];
    if (!data || state.beamRunning) return;
    var orbs = qsa('#beamStage [data-beam-orb]');
    var paths = qsa('#beamStage path[data-beam-path]');
    var trigger = qs('#beamTriggerBtn');
    var card = qs('#flipOutcomeCard');
    if (!orbs.length && !paths.length) {
      if (card) card.classList.add('is-flipped');
      applyBeamOutcome(data.outcome);
      stageCall('triggerPulse');
      toast('光束已完成推演：' + data.outcome.title, { tone: 'success' });
      return;
    }

    state.beamRunning = true;
    if (trigger) {
      trigger.disabled = true;
      trigger.setAttribute('aria-busy', 'true');
    }
    if (card) card.classList.remove('is-flipped');
    orbs.forEach(function (orb) {
      orb.classList.remove('is-active', 'is-done');
    });
    qsa('#beamStage path[data-beam-path]').forEach(function (path) {
      try {
        var length = path.getTotalLength();
        path.style.strokeDasharray = length + ' ' + length;
        path.style.strokeDashoffset = String(length);
      } catch (err) {
        path.style.strokeDashoffset = '0';
      }
      path.classList.remove('is-lit', 'is-active', 'is-done');
    });

    var runners = [];
    paths.forEach(function (path, index) {
      try {
        var length = path.getTotalLength();
        var dot = path.getPointAtLength(0);
        var runner = makeBeamRunner(path, CONFETTI_COLORS[index % CONFETTI_COLORS.length]);
        if (runner) {
          runner.dot.setAttribute('cx', dot.x);
          runner.dot.setAttribute('cy', dot.y);
          runner.halo.setAttribute('cx', dot.x);
          runner.halo.setAttribute('cy', dot.y);
          runners.push(runner);
        }
      } catch (err) {
        /* noop */
      }
    });

    function finish() {
      state.beamRunning = false;
      if (trigger) {
        trigger.disabled = false;
        trigger.removeAttribute('aria-busy');
      }
      if (card) card.classList.add('is-flipped');
      applyBeamOutcome(data.outcome);
      stageCall('triggerPulse');
      toast('4 个 Agent 已完成协同：' + data.outcome.title, { tone: 'success' });
      if (gsap && motionOK()) {
        gsap.fromTo(
          card,
          { boxShadow: '0 0 0 rgba(41,151,255,0)' },
          { boxShadow: '0 22px 70px rgba(41,151,255,0.28)', duration: 0.5, yoyo: true, repeat: 1, ease: 'sine.inOut', clearProps: 'boxShadow' }
        );
      }
    }

    function activateOrb(index) {
      var orb = orbs[index];
      if (!orb) return;
      orb.classList.add('is-active');
      orb.setAttribute('aria-pressed', 'true');
      if (gsap && motionOK()) {
        gsap.fromTo(orb, { scale: 1.12 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
      }
      if (index > 0 && orbs[index - 1]) orbs[index - 1].classList.add('is-done');
    }

    if (!gsap || !motionOK()) {
      orbs.forEach(function (orb, index) {
        orb.classList.add(index === orbs.length - 1 ? 'is-done' : 'is-active');
      });
      paths.forEach(function (path) {
        path.style.strokeDashoffset = '0';
        path.classList.add('is-done');
      });
      finish();
      return;
    }

    var tl = gsap.timeline({ onComplete: finish });
    state.beamTimeline = tl;

    var cursor = 0;
    for (var i = 0; i < 4; i += 1) {
      tl.call(activateOrb, [i], cursor);
      if (i < 3 && paths[i]) {
        var path = paths[i];
        var length = 0;
        try {
          length = path.getTotalLength();
        } catch (err) {
          length = 0;
        }
        var startAt = cursor + 0.16;
        tl.to(
          path,
          {
            strokeDashoffset: 0,
            duration: 0.92,
            ease: 'power2.inOut',
            onStart: function () {
              var target = this.targets()[0];
              target.classList.add('is-active', 'is-lit');
            }
          },
          startAt
        );
        let runner = runners[i];
        if (runner && runner.length) {
          let progress = { value: 0 };
          tl.to(
            progress,
            {
              value: 1,
              duration: 0.92,
              ease: 'power2.inOut',
              onUpdate: function () {
                try {
                  var point = runner.path.getPointAtLength(runner.length * progress.value);
                  runner.dot.setAttribute('cx', point.x);
                  runner.dot.setAttribute('cy', point.y);
                  runner.halo.setAttribute('cx', point.x);
                  runner.halo.setAttribute('cy', point.y);
                } catch (err) {
                  /* noop */
                }
              }
            },
            startAt
          );
        }
      }
      cursor += 0.72;
    }
    tl.to({}, { duration: 0.55 });
    tl.call(function () {
      paths.forEach(function (path) {
        path.classList.add('is-done');
      });
    });
  }

  function initBeam() {
    beamTabs = qsa('button[data-beam-scenario]');
    var trigger = qs('#beamTriggerBtn');
    var card = qs('#flipOutcomeCard');
    var stage = qs('#beamStage');

    if (!stage && !beamTabs.length && !trigger) return;

    beamTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var key = tab.getAttribute('data-beam-scenario');
        if (!key || key === beamScenario) {
          resetBeam(false);
          beamTabGlowTo(tab, true);
          return;
        }
        setBeamScenario(key, tab);
      });
    });

    if (trigger) {
      trigger.addEventListener('click', function () {
        runBeam();
      });
    }

    if (card) {
      card.addEventListener('click', function () {
        if (card.classList.contains('is-flipped')) {
          card.classList.remove('is-flipped');
          resetBeam(true);
          toast('已收起成果卡片，可以切换场景再做一轮推演。', { tone: 'info' });
        }
      });
    }

    var initialTab = beamTabs.filter(function (tab) {
      return tab.classList.contains('is-active');
    })[0] || beamTabs[0];
    if (initialTab) {
      var key = initialTab.getAttribute('data-beam-scenario');
      if (key && BEAM_SCENARIOS[key]) beamScenario = key;
      beamTabGlowTo(initialTab, false);
    }
    resetBeam(false);
    if (BEAM_SCENARIOS[beamScenario]) updateBeamFront(BEAM_SCENARIOS[beamScenario]);
    window.addEventListener('resize', function () {
      if (initialTab) beamTabGlowTo(initialTab, false);
    });
    refreshScrollTriggers();
  }

  /* ------------------------------------------------------------------ *
   * 9. 石铁大 AI Lab 数字滚屏 + 彩屑礼花
   * ------------------------------------------------------------------ */

  function formatCount(value, element) {
    var rounded = Math.round(value);
    var target = parseFloat(element.getAttribute('data-count-to')) || 0;
    var key = element.getAttribute('data-count-key');
    if (key || target < 10) return pad2(rounded);
    if (target >= 100) return String(rounded) + '+';
    return String(rounded);
  }

  function initCounters() {
    var counters = qsa('[data-count-to]');
    if (!counters.length) return;

    counters.forEach(function (element) {
      var target = parseFloat(element.getAttribute('data-count-to'));
      if (!isFinite(target)) return;
      element.textContent = formatCount(0, element);

      var play = function () {
        if (!gsap || !motionOK()) {
          element.textContent = formatCount(target, element);
          return;
        }
        var proxy = { value: 0 };
        gsap.to(proxy, {
          value: target,
          duration: 1.7,
          ease: 'power2.out',
          onUpdate: function () {
            element.textContent = formatCount(proxy.value, element);
          },
          onComplete: function () {
            element.textContent = formatCount(target, element);
          }
        });
      };

      if (ScrollTrigger && motionOK()) {
        try {
          ScrollTrigger.create({
            trigger: element,
            start: 'top 88%',
            once: true,
            onEnter: play
          });
        } catch (err) {
          play();
        }
      } else {
        play();
      }
    });
  }

  function fireConfetti() {
    if (typeof window.confetti !== 'function' || !motionOK()) return;
    var common = {
      particleCount: 78,
      spread: 72,
      startVelocity: 44,
      ticks: 190,
      gravity: 0.92,
      scalar: 1.05,
      colors: CONFETTI_COLORS,
      zIndex: 9400,
      disableForReducedMotion: true
    };

    function burstLeft() {
      window.confetti(
        Object.assign({}, common, {
          origin: { x: 0.02, y: 0.78 },
          angle: 58
        })
      );
    }
    function burstRight() {
      window.confetti(
        Object.assign({}, common, {
          origin: { x: 0.98, y: 0.78 },
          angle: 122
        })
      );
    }

    burstLeft();
    burstRight();
    window.setTimeout(function () {
      burstLeft();
      burstRight();
    }, 240);
    window.setTimeout(function () {
      window.confetti(
        Object.assign({}, common, {
          particleCount: 54,
          spread: 360,
          startVelocity: 26,
          origin: { x: 0.5, y: 0.62 },
          scalar: 0.85
        })
      );
    }, 460);
  }

  function celebrate() {
    var message = '石铁大 AI Lab，一起把想法做成真实的东西！';
    fireConfetti();
    toast(message, { tone: 'success', duration: 4600 });
    stageCall('triggerPulse');
    var lab = qs('#labSection');
    if (lab && gsap && motionOK()) {
      gsap.fromTo(
        lab,
        { boxShadow: '0 0 0 rgba(255,94,147,0)' },
        { boxShadow: '0 26px 90px rgba(255,94,147,0.18)', duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut', clearProps: 'boxShadow' }
      );
    }
  }

  function initLab() {
    initCounters();
    var button = qs('#celebrateBtn');
    if (button) button.addEventListener('click', celebrate);
  }

  /* ------------------------------------------------------------------ *
   * 10. 3D 堆叠成长卡组
   * ------------------------------------------------------------------ */

  var DECK_SLOTS = [
    { x: 0, y: 0, z: 0, rotation: 0, scale: 1, zIndex: 4 },
    { x: 16, y: 12, z: -30, rotation: 2.2, scale: 0.965, zIndex: 3 },
    { x: 30, y: 24, z: -60, rotation: 4.2, scale: 0.93, zIndex: 2 },
    { x: 42, y: 34, z: -90, rotation: 6, scale: 0.895, zIndex: 1 }
  ];

  function deckCardsMap() {
    var cards = qsa('#deckStage [data-deck-card]');
    var map = {};
    cards.forEach(function (card) {
      var key = Number(card.getAttribute('data-deck-card'));
      if (!isNaN(key)) map[key] = card;
    });
    return map;
  }

  function deckScaleFactor() {
    var stage = qs('#deckStage');
    if (!stage) return 1;
    var width = stage.clientWidth || 900;
    return clamp(width / 920, 0.52, 1.12);
  }

  function placeDeckCard(card, slot, animate) {
    if (!card || !slot) return;
    var factor = deckScaleFactor();
    var x = slot.x * factor;
    var y = slot.y * factor;
    var scale = slot.scale;
    if (gsap && animate && motionOK()) {
      gsap.to(card, {
        x: x,
        y: y,
        z: slot.z,
        rotation: slot.rotation,
        scale: scale,
        duration: 0.58,
        ease: 'power3.out',
        overwrite: 'auto'
      });
      card.style.zIndex = String(slot.zIndex);
    } else {
      card.style.transform =
        'translate3d(' + x + 'px,' + y + 'px,' + slot.z + 'px) rotate(' + slot.rotation + 'deg) scale(' + scale + ')';
      card.style.zIndex = String(slot.zIndex);
    }
  }

  function layoutDeck(animate, skipKey) {
    var map = deckCardsMap();
    state.deckOrder.forEach(function (key, rank) {
      if (skipKey !== undefined && key === skipKey) return;
      var card = map[key];
      if (!card) return;
      placeDeckCard(card, DECK_SLOTS[rank], animate);
      card.classList.toggle('is-front', rank === 0);
      card.setAttribute('aria-hidden', rank === 0 ? 'false' : 'true');
      card.setAttribute('tabindex', rank === 0 ? '0' : '-1');
    });
    var frontCard = map[state.deckOrder[0]];
    if (frontCard) frontCard.classList.add('is-front');
    updateDeckCounter();
  }

  function updateDeckCounter() {
    var counter = qs('#deckCounter');
    if (!counter) return;
    var front = state.deckOrder[0];
    counter.textContent = pad2((isNaN(front) ? 0 : front) + 1) + ' / ' + pad2(state.deckOrder.length || 4);
    qsa('button[data-deck-dot]').forEach(function (dot) {
      var index = Number(dot.getAttribute('data-deck-dot'));
      var active = index === front;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  function finishDeckMove() {
    state.deckBusy = false;
    layoutDeck(true);
  }

  function deckNext() {
    if (state.deckBusy) return;
    var map = deckCardsMap();
    var frontKey = state.deckOrder[0];
    var frontCard = map[frontKey];
    var factor = deckScaleFactor();
    state.deckBusy = true;

    if (!frontCard || !gsap || !motionOK()) {
      state.deckOrder.push(state.deckOrder.shift());
      finishDeckMove();
      return;
    }

    gsap
      .timeline({
        onComplete: function () {
          state.deckOrder.push(state.deckOrder.shift());
          updateDeckCounter();
          var backSlot = DECK_SLOTS[3];
          var backX = backSlot.x * factor;
          var backY = backSlot.y * factor;
          var mapAfter = deckCardsMap();
          layoutDeck(true, frontKey);
          var card = mapAfter[frontKey];
          if (card) {
            gsap.fromTo(
              card,
              {
                x: backX + 90 * factor,
                y: backY - 72 * factor,
                z: backSlot.z + 40,
                rotation: backSlot.rotation + 14,
                scale: backSlot.scale - 0.05,
                opacity: 0.65,
                zIndex: backSlot.zIndex
              },
              {
                x: backX,
                y: backY,
                z: backSlot.z,
                rotation: backSlot.rotation,
                scale: backSlot.scale,
                opacity: 1,
                duration: 0.82,
                ease: 'elastic.out(1, 0.68)',
                onComplete: finishDeckMove
              }
            );
          } else {
            finishDeckMove();
          }
        }
      })
      .to(frontCard, {
        x: 150 * factor,
        y: -132 * factor,
        rotation: 16,
        scale: 0.86,
        opacity: 0.82,
        duration: 0.34,
        ease: 'power2.in',
        zIndex: 6
      });
  }

  function deckPrev() {
    if (state.deckBusy) return;
    var map = deckCardsMap();
    var lastKey = state.deckOrder[state.deckOrder.length - 1];
    var lastCard = map[lastKey];
    var factor = deckScaleFactor();
    state.deckBusy = true;

    if (!lastCard || !gsap || !motionOK()) {
      state.deckOrder.unshift(state.deckOrder.pop());
      finishDeckMove();
      return;
    }

    state.deckOrder.unshift(state.deckOrder.pop());
    var frontSlot = DECK_SLOTS[0];
    layoutDeck(true, lastKey);
    updateDeckCounter();
    gsap.fromTo(
      lastCard,
      {
        x: frontSlot.x * factor - 110 * factor,
        y: frontSlot.y * factor + 86 * factor,
        rotation: -12,
        scale: 0.8,
        opacity: 0.7,
        zIndex: 6
      },
      {
        x: frontSlot.x * factor,
        y: frontSlot.y * factor,
        rotation: 0,
        scale: 1,
        opacity: 1,
        duration: 0.86,
        ease: 'elastic.out(1, 0.62)',
        onComplete: finishDeckMove
      }
    );
  }

  function deckJump(targetKey) {
    if (state.deckBusy) return;
    var index = state.deckOrder.indexOf(targetKey);
    if (index === 0) {
      layoutDeck(true);
      return;
    }
    if (index < 0) return;
    if (!gsap || !motionOK()) {
      var rest = state.deckOrder.filter(function (key) {
        return key !== targetKey;
      });
      state.deckOrder = [targetKey].concat(rest);
      finishDeckMove();
      return;
    }
    state.deckBusy = true;
    var rest = state.deckOrder.filter(function (key) {
      return key !== targetKey;
    });
    state.deckOrder = [targetKey].concat(rest);
    layoutDeck(true);
    updateDeckCounter();
    var card = deckCardsMap()[targetKey];
    if (card) {
      gsap.fromTo(
        card,
        { scale: 0.86, y: 28, opacity: 0.7 },
        { scale: 1, y: 0, opacity: 1, duration: 0.72, ease: 'back.out(1.6)', onComplete: finishDeckMove }
      );
    } else {
      finishDeckMove();
    }
  }

  function initDeck() {
    var stage = qs('#deckStage');
    if (!stage) return;
    var map = deckCardsMap();
    if (!Object.keys(map).length) return;

    state.deckOrder = Object.keys(map)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });
    state.deckIndex = 0;
    layoutDeck(false);

    Object.keys(map).forEach(function (key) {
      var card = map[key];
      card.addEventListener('click', function () {
        if (!card.classList.contains('is-front')) return;
        if (state.deckBusy) return;
        deckNext();
      });
    });

    var next = qs('#deckNextBtn');
    var prev = qs('#deckPrevBtn');
    if (next) next.addEventListener('click', deckNext);
    if (prev) prev.addEventListener('click', deckPrev);

    qsa('button[data-deck-dot]').forEach(function (dot) {
      dot.addEventListener('click', function () {
        var key = Number(dot.getAttribute('data-deck-dot'));
        if (!isNaN(key)) deckJump(key);
      });
    });

    window.addEventListener('resize', function () {
      layoutDeck(false);
    });
    refreshScrollTriggers();
  }

  /* ------------------------------------------------------------------ *
   * 11. 复制联系方式
   * ------------------------------------------------------------------ */

  function copyGithub() {
    var button = qs('#copyGithubBtn');
    var value = (button && button.getAttribute('data-copy-value')) || GITHUB_URL;
    copyWithFeedback(value, 'GitHub 主页已复制到剪贴板：' + value, true);
  }

  function initContact() {
    var github = qs('#copyGithubBtn');
    if (github) github.addEventListener('click', copyGithub);

    var wechat = qs('#copyWechatBtn');
    if (wechat) {
      wechat.addEventListener('click', function () {
        var value = wechat.getAttribute('data-copy-value') || WECHAT_ID;
        copyWithFeedback(value, '已复制微信号：' + value, true);
      });
    }

    var phone = qs('#copyPhoneBtn');
    if (phone) {
      phone.addEventListener('click', function () {
        var value = phone.getAttribute('data-copy-value') || PHONE_NUMBER;
        copyWithFeedback(value, '已复制手机号：' + value, true);
      });
    }
  }

  /* ------------------------------------------------------------------ *
   * 12. ⌘K 指令面板
   * ------------------------------------------------------------------ */

  function goTo(hash) {
    var section = qs(hash);
    if (section) scrollToTarget(section);
  }

  function themeCommand(theme) {
    var meta = THEME_META[theme];
    var button = qsa('button[data-theme-pick]').filter(function (item) {
      return item.getAttribute('data-theme-pick') === theme;
    })[0];
    if (button) switchTheme(theme, button);
    else {
      commitTheme(theme);
      toast('已切换主题：' + (meta ? meta.label : theme), { tone: 'success' });
    }
  }

  function sculpCommand(mode, label) {
    var button = qsa('button[data-sculpture-mode]').filter(function (item) {
      return item.getAttribute('data-sculpture-mode') === mode;
    })[0];
    if (button) {
      qsa('button[data-sculpture-mode]').forEach(function (item) {
        var active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }
    stageCall('setSculptureMode', mode);
    toast('3D 雕塑已切换到「' + label + '」', { tone: 'success' });
  }

  function initSculptureModes() {
    var buttons = qsa('button[data-sculpture-mode]');
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        var mode = button.getAttribute('data-sculpture-mode');
        if (!mode) return;
        buttons.forEach(function (item) {
          var active = item === button;
          item.classList.toggle('is-active', active);
          item.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        stageCall('setSculptureMode', mode);
        stageCall('triggerPulse');
      });
    });
  }

  var COMMANDS = [
    {
      title: '切换主题：晴空多巴胺',
      hint: 'sky',
      keywords: 'theme theme-sky 晴空 蓝色 主题',
      run: function () {
        themeCommand('sky');
      }
    },
    {
      title: '切换主题：蜜桃多巴胺',
      hint: 'coral',
      keywords: 'theme theme-coral 蜜桃 珊瑚 粉色 主题',
      run: function () {
        themeCommand('coral');
      }
    },
    {
      title: '切换主题：薄荷汽水',
      hint: 'mint',
      keywords: 'theme theme-mint 薄荷 绿色 主题',
      run: function () {
        themeCommand('mint');
      }
    },
    {
      title: '切换主题：芒果落日',
      hint: 'mango',
      keywords: 'theme theme-mango 芒果 黄色 主题',
      run: function () {
        themeCommand('mango');
      }
    },
    {
      title: '3D 雕塑：机械公转',
      hint: 'orbit',
      keywords: '3d sculpture orbit 雕塑 公转 机械',
      run: function () {
        sculpCommand('orbit', '机械公转');
      }
    },
    {
      title: '3D 雕塑：多巴胺形变',
      hint: 'morph',
      keywords: '3d sculpture morph 雕塑 形变 双螺旋',
      run: function () {
        sculpCommand('morph', '多巴胺形变');
      }
    },
    {
      title: '3D 雕塑：神经共振',
      hint: 'pulse',
      keywords: '3d sculpture pulse 雕塑 脉冲 共振',
      run: function () {
        sculpCommand('pulse', '神经共振');
      }
    },
    {
      title: '触发多智能体光束协同',
      hint: 'beam',
      keywords: 'beam agent 光束 智能体 协同 发射',
      run: function () {
        goTo('#beamStage');
        var button = qs('#beamTriggerBtn');
        if (button) button.click();
        else toast('光束发射台暂时不可用。', { tone: 'warn' });
      }
    },
    {
      title: '跳转：关于我',
      hint: 'about',
      keywords: 'about 关于 简介 宣言',
      run: function () {
        goTo('#manifestoSection');
      }
    },
    {
      title: '跳转：探索展馆',
      hint: 'bento',
      keywords: 'bento explore 展馆 技能 卡片',
      run: function () {
        goTo('#bentoSection');
      }
    },
    {
      title: '跳转：协同光束',
      hint: 'beam stage',
      keywords: 'beam 光束 场景',
      run: function () {
        goTo('#beamStage');
      }
    },
    {
      title: '跳转：社团主场',
      hint: 'AI Lab',
      keywords: 'lab 社团 石铁大 主场',
      run: function () {
        goTo('#labSection');
      }
    },
    {
      title: '跳转：成长卡组',
      hint: 'deck',
      keywords: 'deck roadmap 成长 卡组 四年',
      run: function () {
        goTo('#deckSection');
      }
    },
    {
      title: '发射 AI Lab 多巴胺礼花',
      hint: 'confetti',
      keywords: 'confetti 礼花 彩屑 庆祝 celebrate 烟花',
      run: function () {
        celebrate();
      }
    },
    {
      title: '复制 GitHub 主页',
      hint: 'github',
      keywords: 'github copy 复制 主页 链接',
      run: function () {
        copyGithub();
      }
    },
    {
      title: '复制微信号 (rjc20080525)',
      hint: 'wechat',
      keywords: 'wechat weixin 微信 复制 联系 wx',
      run: function () {
        copyWithFeedback(WECHAT_ID, '已复制微信号：' + WECHAT_ID, true);
      }
    },
    {
      title: '复制手机号 (13373339072)',
      hint: 'phone',
      keywords: 'phone tel 手机 电话 复制 联系 mobile',
      run: function () {
        copyWithFeedback(PHONE_NUMBER, '已复制手机号：' + PHONE_NUMBER, true);
      }
    },
    {
      title: '收起所有浮层',
      hint: 'escape',
      keywords: 'close escape 关闭 收起',
      run: function () {
        if (window.__rjcdwCloseBento) window.__rjcdwCloseBento();
        closeCmd();
      }
    }
  ];

  function renderCommands(query) {
    var list = qs('#cmdList');
    if (!list) return;
    var q = String(query || '').trim().toLowerCase();
    var matches = COMMANDS.filter(function (command) {
      if (!q) return true;
      return (command.title + ' ' + command.hint + ' ' + command.keywords).toLowerCase().indexOf(q) >= 0;
    });
    state.cmdMatches = matches;
    state.cmdActive = 0;
    clearChildren(list);

    if (!matches.length) {
      list.appendChild(el('p', 'cmd-empty', '没有找到匹配的指令，试试「主题」「光束」「礼花」或「微信」。'));
      return;
    }

    matches.forEach(function (command, index) {
      var item = el('button', 'cmd-item');
      item.type = 'button';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
      item.setAttribute('data-cmd-index', String(index));
      var body = el('span', 'cmd-item-body');
      body.style.display = 'flex';
      body.style.flexDirection = 'column';
      body.style.gap = '2px';
      body.style.minWidth = '0';
      body.style.flex = '1';
      body.style.textAlign = 'left';
      var itemTitle = el('span', 'cmd-item-title', command.title);
      var itemHint = el('span', 'cmd-item-hint', command.hint);
      itemHint.style.fontSize = '12px';
      itemHint.style.opacity = '0.66';
      body.appendChild(itemTitle);
      body.appendChild(itemHint);
      item.appendChild(body);
      item.appendChild(el('kbd', 'cmd-item-kbd', command.shortcut || '执行'));
      item.addEventListener('click', function () {
        runCommand(command);
      });
      list.appendChild(item);
    });
  }

  function highlightCommand(index) {
    var list = qs('#cmdList');
    if (!list) return;
    var items = qsa('.cmd-item', list);
    if (!items.length) return;
    state.cmdActive = (index + items.length) % items.length;
    items.forEach(function (item, i) {
      var active = i === state.cmdActive;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active && item.scrollIntoView) {
        try {
          item.scrollIntoView({ block: 'nearest' });
        } catch (err) {
          /* noop */
        }
      }
    });
  }

  function runCommand(command) {
    if (!command) return;
    closeCmd();
    window.setTimeout(function () {
      try {
        command.run();
      } catch (err) {
        if (typeof console !== 'undefined' && console.warn) console.warn('[app] command', err);
      }
    }, 120);
  }

  function openCmd() {
    var overlay = qs('#cmdOverlay');
    var input = qs('#cmdInput');
    if (!overlay) return;
    overlay.hidden = false;
    overlay.setAttribute('aria-hidden', 'false');
    overlay.classList.add('is-open');
    state.cmdOpen = true;
    state.lastFocus = doc.activeElement;
    renderCommands('');
    if (input) {
      input.value = '';
      window.requestAnimationFrame(function () {
        try {
          input.focus({ preventScroll: true });
        } catch (err) {
          if (input.focus) input.focus();
        }
      });
    }
    lockScroll(true);
    if (gsap && motionOK()) {
      gsap.fromTo(overlay, { opacity: 0 }, { opacity: 1, duration: 0.26, ease: 'power2.out' });
      var panel = qs('.cmd-panel', overlay) || input;
      if (panel) gsap.fromTo(panel, { y: 18, scale: 0.97 }, { y: 0, scale: 1, duration: 0.38, ease: 'back.out(1.6)' });
    }
  }

  function closeCmd() {
    var overlay = qs('#cmdOverlay');
    if (!overlay || !state.cmdOpen) return;
    state.cmdOpen = false;
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    function done() {
      overlay.hidden = true;
      overlay.style.opacity = '';
      lockScroll(false);
      if (state.lastFocus && state.lastFocus.focus) {
        try {
          state.lastFocus.focus({ preventScroll: true });
        } catch (err) {
          /* noop */
        }
      }
    }
    if (gsap && motionOK()) {
      var panel = qs('.cmd-panel', overlay) || qs('#cmdInput');
      gsap.to(overlay, { opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: done });
      if (panel) gsap.to(panel, { y: 12, scale: 0.98, duration: 0.2, ease: 'power2.in' });
    } else {
      done();
    }
  }

  function initCmd() {
    var overlay = qs('#cmdOverlay');
    var input = qs('#cmdInput');
    var openBtn = qs('#openCmdBtn');
    var closeBtn = qs('#cmdCloseBtn');

    if (openBtn) openBtn.addEventListener('click', openCmd);
    if (closeBtn) closeBtn.addEventListener('click', closeCmd);
    if (overlay) {
      overlay.addEventListener('click', function (event) {
        if (event.target === overlay) closeCmd();
      });
    }

    if (input) {
      input.addEventListener('input', function () {
        renderCommands(input.value);
      });
      input.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          highlightCommand(state.cmdActive + 1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          highlightCommand(state.cmdActive - 1);
        } else if (event.key === 'Enter') {
          event.preventDefault();
          runCommand(state.cmdMatches[state.cmdActive]);
        }
      });
    }

    var list = qs('#cmdList');
    if (list) {
      list.addEventListener('keydown', function (event) {
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Enter') return;
        event.preventDefault();
        if (event.key === 'Enter') runCommand(state.cmdMatches[state.cmdActive]);
        else highlightCommand(state.cmdActive + (event.key === 'ArrowDown' ? 1 : -1));
      });
    }

    doc.addEventListener('keydown', function (event) {
      var key = event.key ? event.key.toLowerCase() : '';
      if ((event.metaKey || event.ctrlKey) && key === 'k') {
        event.preventDefault();
        if (state.cmdOpen) closeCmd();
        else openCmd();
        return;
      }
      if (event.key === 'Escape') {
        if (state.cmdOpen) {
          event.preventDefault();
          closeCmd();
          return;
        }
        var bento = qs('#bentoModalOverlay');
        if (bento && bento.classList.contains('is-open') && window.__rjcdwCloseBento) {
          event.preventDefault();
          window.__rjcdwCloseBento();
        }
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 13. 初始化
   * ------------------------------------------------------------------ */

  function initReducedMotionListener() {
    if (!reduceQuery) return;
    var onChange = function () {
      state.reduced = prefersReducedNow();
      if (state.reduced && state.lenis) {
        try {
          state.lenis.destroy();
        } catch (err) {
          /* noop */
        }
        state.lenis = null;
      }
      refreshScrollTriggers();
    };
    if (typeof reduceQuery.addEventListener === 'function') reduceQuery.addEventListener('change', onChange);
    else if (typeof reduceQuery.addListener === 'function') reduceQuery.addListener(onChange);
  }

  function boot() {
    state.reduced = prefersReducedNow();
    state.pointerFine = typeof window.matchMedia === 'function' ? window.matchMedia('(pointer: fine)').matches : false;

    safe('smooth-scroll', initSmoothScroll);
    safe('anchors', initAnchors);
    safe('themes', initThemes);
    safe('nav', initNav);
    safe('mobile-menu', initMobileMenu);
    safe('cursor', initCursor);
    safe('magnetic', initMagnetic);
    safe('hero', initHeroIntro);
    safe('manifesto', initManifesto);
    safe('bento', initBento);
    safe('beam', initBeam);
    safe('lab', initLab);
    safe('deck', initDeck);
    safe('contact', initContact);
    safe('sculpture-modes', initSculptureModes);
    safe('commands', initCmd);
    safe('reduced-listener', initReducedMotionListener);

    window.addEventListener('load', function () {
      refreshScrollTriggers();
      safe('nav-refresh', function () {
        setActiveNav(activeNavIndex, false);
      });
    });
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }

  window.__rjcdwApp = {
    toast: toast,
    celebrate: celebrate,
    copyGithub: copyGithub,
    openCmd: openCmd,
    closeCmd: closeCmd
  };
})();
