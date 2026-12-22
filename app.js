(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ==================== 0. OPT-IN WEB AUDIO CYBER SFX ==================== */
  const sfxToggle = document.getElementById('sfx-toggle');
  const sfxLabel = document.getElementById('sfx-label');
  const mobileSfxToggle = document.getElementById('mobile-sfx-toggle');
  const mobileSfxLabel = document.getElementById('mobile-sfx-label');

  const SFX_STORAGE_KEY = 'mb_sfx_enabled_v1';
  let audioCtx = null;
  let sfxEnabled = false;
  try {
    sfxEnabled = localStorage.getItem(SFX_STORAGE_KEY) === 'true';
  } catch {
    sfxEnabled = false;
  }

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function tone(freq, duration, { type = 'sine', gain = 0.055, delay = 0, endFreq = null } = {}) {
    if (!sfxEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + 0.012);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(vol);
    vol.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  const sfx = {
    chirp() {
      tone(680, 0.075, { type: 'triangle', gain: 0.045, endFreq: 960 });
    },
    salute() {
      tone(587.3, 0.09, { type: 'sine', gain: 0.05 });
      tone(880, 0.14, { type: 'triangle', gain: 0.05, delay: 0.07 });
    },
    gateBell() {
      tone(1046.5, 0.22, { type: 'triangle', gain: 0.065 });
      tone(1568, 0.26, { type: 'sine', gain: 0.04, delay: 0.02 });
    },
    overdrive() {
      tone(523.25, 0.14, { type: 'sawtooth', gain: 0.035 });
      tone(659.25, 0.16, { type: 'sawtooth', gain: 0.035, delay: 0.07 });
      tone(783.99, 0.18, { type: 'triangle', gain: 0.045, delay: 0.14 });
      tone(1046.5, 0.3, { type: 'triangle', gain: 0.055, delay: 0.21 });
    },
    zap() {
      tone(340, 0.12, { type: 'sawtooth', gain: 0.055, endFreq: 85 });
      tone(190, 0.14, { type: 'square', gain: 0.04, delay: 0.08, endFreq: 55 });
    },
    correct() {
      tone(659.25, 0.09, { type: 'triangle', gain: 0.05 });
      tone(987.77, 0.18, { type: 'triangle', gain: 0.055, delay: 0.08 });
    },
    wrong() {
      tone(280, 0.15, { type: 'sawtooth', gain: 0.045, endFreq: 185 });
    },
  };

  function setSfxState(enabled, { silent = false } = {}) {
    sfxEnabled = enabled;
    try {
      localStorage.setItem(SFX_STORAGE_KEY, String(enabled));
    } catch {}
    if (sfxToggle) sfxToggle.setAttribute('aria-pressed', String(enabled));
    if (sfxLabel) sfxLabel.textContent = enabled ? 'SFX: ON' : 'SFX: OFF';
    if (mobileSfxToggle) mobileSfxToggle.setAttribute('aria-pressed', String(enabled));
    if (mobileSfxLabel) mobileSfxLabel.textContent = enabled ? 'Cyber UI Audio: ON' : 'Cyber UI Audio: OFF';
    if (enabled && !silent) {
      ensureAudio();
      sfx.salute();
    }
  }

  if (sfxEnabled) {
    setSfxState(true, { silent: true });
  }

  if (sfxToggle) sfxToggle.addEventListener('click', () => setSfxState(!sfxEnabled));
  if (mobileSfxToggle) mobileSfxToggle.addEventListener('click', () => setSfxState(!sfxEnabled));

  // Expose lightweight bridge for modular site extensions
  window.MB = Object.assign(window.MB || {}, {
    sfx,
    prefersReducedMotion,
    isSfxEnabled: () => sfxEnabled,
    setSfxState,
    playSfx(name) {
      const map = {
        click: sfx.chirp,
        chirp: sfx.chirp,
        confirm: sfx.correct,
        correct: sfx.correct,
        salute: sfx.salute,
        gate: sfx.gateBell,
        overdrive: sfx.overdrive,
        alert: sfx.zap,
        zap: sfx.zap,
        wrong: sfx.wrong,
      };
      const fn = map[name] || sfx.chirp;
      fn();
    },
  });

  /* ==================== 1. HERO TELEMETRY CANVAS ==================== */
  const heroCanvas = document.getElementById('hero-canvas');
  if (heroCanvas && !prefersReducedMotion) {
    const ctx = heroCanvas.getContext('2d', { alpha: true, desynchronized: true });
    const heroSection = document.getElementById('top');
    if (ctx && heroSection) {
      let width = 0;
      let height = 0;
      let rafCanvas = null;
      let resizeRaf = null;
      let heroVisible = true;
      let pageVisible = !document.hidden;

      const particles = Array.from({ length: 34 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        speed: 0.00055 + Math.random() * 0.00125,
        len: 22 + Math.random() * 64,
        size: 1.1 + Math.random() * 1.4,
        color: i % 3 === 0 ? '#ff4fa3' : i % 5 === 0 ? '#f3c16c' : '#5cf2eb',
        alpha: 0.16 + Math.random() * 0.28,
      }));

      function resizeCanvas() {
        const rect = heroSection.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        heroCanvas.width = Math.round(width * dpr);
        heroCanvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      function scheduleCanvasFrame() {
        if (heroVisible && pageVisible && !rafCanvas) {
          rafCanvas = requestAnimationFrame(drawCanvas);
        }
      }

      function drawCanvas() {
        if (!heroVisible || !pageVisible) {
          rafCanvas = null;
          return;
        }
        ctx.clearRect(0, 0, width, height);
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          p.x += p.speed;
          if (p.x > 1.12) {
            p.x = -0.12;
            p.y = Math.random();
          }
          const px = p.x * width;
          const py = p.y * height;

          ctx.globalAlpha = p.alpha;
          ctx.strokeStyle = p.color;
          ctx.fillStyle = p.color;
          ctx.lineWidth = p.size;
          ctx.beginPath();
          ctx.moveTo(px - p.len, py + p.len * 0.16);
          ctx.lineTo(px, py);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(px, py, p.size * 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        rafCanvas = requestAnimationFrame(drawCanvas);
      }

      resizeCanvas();
      window.addEventListener(
        'resize',
        () => {
          if (resizeRaf) return;
          resizeRaf = requestAnimationFrame(() => {
            resizeRaf = null;
            resizeCanvas();
          });
        },
        { passive: true }
      );

      document.addEventListener('visibilitychange', () => {
        pageVisible = !document.hidden;
        if (pageVisible) scheduleCanvasFrame();
      });

      if ('IntersectionObserver' in window) {
        const heroObs = new IntersectionObserver(
          (entries) => {
            heroVisible = entries[0]?.isIntersecting ?? true;
            if (heroVisible) scheduleCanvasFrame();
          },
          { threshold: 0.02 }
        );
        heroObs.observe(heroSection);
      }
      scheduleCanvasFrame();
    }
  }

  /* ==================== 2. SCROLL PROGRESS, NAV SPY & REVEAL ==================== */
  const progressBar = document.getElementById('scroll-progress-bar');
  const desktopNavLinks = Array.from(document.querySelectorAll('.desktop-nav a'));
  const hashNavLinks = desktopNavLinks.filter((link) => {
    const href = link.getAttribute('href') || '';
    return href.startsWith('#') && href.length > 1;
  });
  const trackedSections = hashNavLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if (progressBar) {
    let maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    let scrollRaf = null;

    const recalcMaxScroll = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const paintScrollProgress = () => {
      scrollRaf = null;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const scheduleScrollProgress = () => {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(paintScrollProgress);
      }
    };

    window.addEventListener('scroll', scheduleScrollProgress, { passive: true });
    window.addEventListener('resize', () => {
      recalcMaxScroll();
      scheduleScrollProgress();
    }, { passive: true });
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        recalcMaxScroll();
        scheduleScrollProgress();
      }).observe(document.documentElement);
    }
    paintScrollProgress();
  }

  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          hashNavLinks.forEach((link) => {
            link.classList.toggle('is-current', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-30% 0px -56% 0px', threshold: 0.01 }
    );
    trackedSections.forEach((sec) => spyObserver.observe(sec));
  }

  // Legacy single-page hash redirect on Home page so old bookmarks stay working
  if (document.body.dataset.page === 'home' && window.location.hash) {
    const legacyHashMap = {
      '#dossier': 'dossier.html',
      '#voice-deck': 'dossier.html#voice-deck',
      '#aptitudes': 'aptitudes.html',
      '#support-cards': 'aptitudes.html#support-cards',
      '#guide': 'training.html',
      '#training': 'training.html',
      '#stamina-calc': 'training.html#stamina-calc',
      '#career': 'legend.html',
      '#legend': 'legend.html',
      '#pedigree-tree': 'legend.html#pedigree-tree',
      '#rivalry': 'rivalry.html',
      '#rival-compare': 'rivalry.html#rival-compare',
      '#gallery': 'archive.html',
      '#archive': 'archive.html',
      '#wallpaper-studio': 'archive.html#wallpaper-studio',
      '#lab': 'lab.html',
      '#terminal-panel': 'lab.html#terminal-panel',
      '#quiz-panel': 'lab.html#quiz-panel',
      '#gate-game': 'lab.html#gate-game',
      '#ritto-drill': 'lab.html#ritto-drill',
      '#appliance-game': 'lab.html#appliance-game',
    };
    const redirectTarget = legacyHashMap[window.location.hash.toLowerCase()];
    if (redirectTarget) {
      window.location.replace(redirectTarget);
    }
  }

  // Progressive scroll-reveal choreography (batched reads before writes to avoid layout thrashing)
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && revealEls.length > 0 && !prefersReducedMotion) {
    const thresholdY = window.innerHeight * 0.98;
    const initialVisible = [];
    const deferredReveal = [];
    for (let i = 0; i < revealEls.length; i += 1) {
      const el = revealEls[i];
      if (el.getBoundingClientRect().top < thresholdY) {
        initialVisible.push(el);
      } else {
        deferredReveal.push(el);
      }
    }

    document.documentElement.classList.add('has-reveal');
    for (let i = 0; i < initialVisible.length; i += 1) {
      initialVisible[i].classList.add('is-visible');
    }

    if (deferredReveal.length > 0) {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revObs.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
      );
      deferredReveal.forEach((el) => revObs.observe(el));
    }
  }

  // Hover/touch prefetch fallback for browsers without Speculation Rules
  const supportsSpeculation =
    typeof HTMLScriptElement !== 'undefined' &&
    typeof HTMLScriptElement.supports === 'function' &&
    HTMLScriptElement.supports('speculationrules');
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  if (!supportsSpeculation && !saveData) {
    const prefetched = new Set();
    const prefetchLink = (anchor) => {
      if (!anchor || !anchor.href) return;
      try {
        const u = new URL(anchor.href, window.location.href);
        if (
          u.origin !== window.location.origin ||
          u.pathname === window.location.pathname ||
          !/\.html?$/i.test(u.pathname) ||
          prefetched.has(u.href)
        ) {
          return;
        }
        prefetched.add(u.href);
        const link = document.createElement('link');
        link.rel = 'prefetch';
        link.as = 'document';
        link.href = u.href;
        document.head.appendChild(link);
      } catch (_) {}
    };
    const onIntent = (e) => {
      const anchor = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (anchor) prefetchLink(anchor);
    };
    document.addEventListener('pointerover', onIntent, { passive: true });
    document.addEventListener('touchstart', onIntent, { passive: true });
  }

  /* ==================== 3. MOBILE NAVIGATION ==================== */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setMobileNavOpen(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileNavOpen(!isOpen);
      sfx.chirp();
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMobileNavOpen(false));
    });

    // Close the menu once its toggle is hidden (breakpoint differs between EN and JP)
    new ResizeObserver(() => {
      if (!menuToggle.getClientRects().length) setMobileNavOpen(false);
    }).observe(menuToggle);

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMobileNavOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ==================== 4. LIVE BIRTHDAY & SALUTE RIBBON ==================== */
  const bdayEl = document.getElementById('bday-countdown');
  const tailMoodEl = document.getElementById('tail-mood');
  const saluteBtn = document.getElementById('salute-btn');
  const saluteCountEl = document.getElementById('salute-count');
  const saluteReplyEl = document.getElementById('salute-reply');

  function getBirthdayStatus() {
    const now = new Date();
    const isBirthday = now.getMonth() === 3 && now.getDate() === 25;
    if (isBirthday) {
      return {
        text: 'HAPPY BIRTHDAY UNIT MB-19890425!',
        excited: true,
      };
    }
    let nextYear = now.getFullYear();
    const targetThisYear = new Date(nextYear, 3, 25, 0, 0, 0);
    if (now > targetThisYear) nextYear += 1;
    const nextBday = new Date(nextYear, 3, 25, 0, 0, 0);
    const diffMs = Math.max(0, nextBday.getTime() - now.getTime());
    const days = Math.floor(diffMs / 86400000);
    const hours = Math.floor((diffMs % 86400000) / 3600000);
    return {
      text: `${days}D ${String(hours).padStart(2, '0')}H TO APR 25`,
      excited: false,
    };
  }

  function updateBirthdayRibbon() {
    if (!bdayEl) return;
    const status = getBirthdayStatus();
    bdayEl.textContent = status.text;
    bdayEl.classList.toggle('is-excited', status.excited);
  }

  updateBirthdayRibbon();

  const saluteReplies = [
    '“Acknowledged, Master. Morale parameters increased +8%.”',
    '“Tail velocity anomaly detected… It is purely aerodynamic.”',
    '“Thank you, Master. Ready for another uphill slope interval.”',
    '“Receiving encouragement… Logging under treasured memories.”',
    '“With Master’s support, 3,000 meters is within operational range.”',
  ];

  const SALUTE_STORAGE_KEY = 'mb_salute_count_v1';
  let saluteCount = 0;
  try {
    saluteCount = Math.max(0, parseInt(localStorage.getItem(SALUTE_STORAGE_KEY) || '0', 10) || 0);
  } catch {
    saluteCount = 0;
  }

  if (saluteCountEl) saluteCountEl.textContent = String(saluteCount);
  if (saluteCount > 0 && tailMoodEl) {
    tailMoodEl.textContent = `ELEVATED WAG (+${Math.min(99, saluteCount * 6)}% JOY)`;
    tailMoodEl.classList.add('is-excited');
  }

  function triggerSalute() {
    saluteCount += 1;
    try {
      localStorage.setItem(SALUTE_STORAGE_KEY, String(saluteCount));
    } catch {}
    if (saluteCountEl) saluteCountEl.textContent = String(saluteCount);
    if (tailMoodEl) {
      tailMoodEl.textContent = `ELEVATED WAG (+${Math.min(99, saluteCount * 6)}% JOY)`;
      tailMoodEl.classList.add('is-excited');
    }
    const msg = saluteReplies[(saluteCount - 1) % saluteReplies.length];
    if (saluteReplyEl) saluteReplyEl.textContent = msg;
    sfx.salute();
    document.dispatchEvent(new CustomEvent('mb:salute', { detail: { count: saluteCount, reply: msg } }));
    return msg;
  }

  window.MB = Object.assign(window.MB || {}, { getBirthdayStatus, triggerSalute });

  if (saluteBtn) {
    saluteBtn.addEventListener('click', triggerSalute);
  }

  /* ==================== 5. HERO OUTFIT SWITCHER & TILT ==================== */
  const outfits = {
    racewear: {
      theme: 'racewear',
      code: 'MB-19890425',
      rarity: '3★ RACEWEAR',
      src: 'assets/gallery/bourbon-racewear.webp',
      srcset: 'assets/gallery/bourbon-racewear-320w.webp 320w, assets/gallery/bourbon-racewear.webp 512w',
      alt: 'Mihono Bourbon in her signature cybernetic white, magenta, and cyan racewear',
      cutout: true,
      name: 'MIHONO BOURBON',
      skill: 'SKILL: G00 1st. F∞;',
      status: 'ONLINE',
      chips: [
        { pos: 'chip-top-right', label: 'STAMINA', val: '+20%' },
        { pos: 'chip-bottom-left', label: 'POWER', val: '+10%' },
      ],
    },
    valentine: {
      theme: 'valentine',
      code: 'CODE: ICING',
      rarity: '3★ VALENTINE ALT',
      src: 'assets/gallery/bourbon-valentine.webp',
      srcset: 'assets/gallery/bourbon-valentine-320w.webp 320w, assets/gallery/bourbon-valentine.webp 512w',
      alt: "Mihono Bourbon in her Valentine's CODE: ICING patisserie racewear",
      cutout: true,
      name: 'MIHONO BOURBON',
      skill: 'SKILL: OPERATION CACAO',
      status: 'CALIBRATED',
      chips: [
        { pos: 'chip-top-left', label: 'SPEED', val: '+10%' },
        { pos: 'chip-top-right', label: 'STAMINA', val: '+10%' },
        { pos: 'chip-bottom-left', label: 'POWER', val: '+10%' },
      ],
    },
    overdrive: {
      theme: 'overdrive',
      code: 'CARD #30277',
      rarity: 'SSR POWER',
      src: 'assets/gallery/support-30277.webp',
      srcset: 'assets/gallery/support-30277-320w.webp 320w, assets/gallery/support-30277.webp 450w',
      alt: 'Mihono Bourbon glowing in cyan and magenta overdrive energy in Inorganic Fighting Spirit',
      cutout: false,
      name: 'INORGANIC SPIRIT',
      skill: 'MODE: FULL OVERDRIVE',
      status: 'MAX OUTPUT',
      chips: [
        { pos: 'chip-top-right', label: 'POWER', val: 'SSR' },
        { pos: 'chip-bottom-left', label: 'TRAINING', val: '+15%' },
      ],
    },
  };

  const heroStage = document.getElementById('hero-stage');
  const heroUnitCard = document.getElementById('hero-unit-card');
  const heroHudChips = document.getElementById('hero-hud-chips');
  const cardViewport = document.getElementById('card-viewport');
  const heroPortrait = document.getElementById('hero-portrait');
  const cardUnitCode = document.getElementById('card-unit-code');
  const cardUnitRarity = document.getElementById('card-unit-rarity');
  const cardUnitName = document.getElementById('card-unit-name');
  const cardUnitSkill = document.getElementById('card-unit-skill');
  const cardUnitStatus = document.getElementById('card-unit-status');
  const switcherBtns = Array.from(document.querySelectorAll('.switcher-btn'));

  const renderHeroChips = (chips) => {
    if (!heroHudChips || !Array.isArray(chips)) return;
    heroHudChips.innerHTML = chips
      .map(
        (c) =>
          `<div class="hud-chip ${c.pos}"><span>${c.label}</span><strong>${c.val}</strong></div>`
      )
      .join('');
  };

  switcherBtns.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const key = btn.dataset.outfit;
      const cfg = outfits[key];
      if (!cfg || !heroStage) return;

      switcherBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      heroStage.dataset.theme = cfg.theme;
      if (cardUnitCode) cardUnitCode.textContent = cfg.code;
      if (cardUnitRarity) cardUnitRarity.textContent = cfg.rarity;
      if (cardUnitName) cardUnitName.textContent = cfg.name;
      if (cardUnitSkill) cardUnitSkill.textContent = cfg.skill;
      if (cardUnitStatus) cardUnitStatus.textContent = cfg.status;
      if (cardViewport) cardViewport.classList.toggle('is-cutout', cfg.cutout);
      renderHeroChips(cfg.chips);

      if (heroPortrait) {
        heroPortrait.src = cfg.src;
        heroPortrait.srcset = cfg.srcset || '';
        heroPortrait.alt = cfg.alt;
      }
      if (event.isTrusted) sfx.chirp();
    });
  });

  if (heroStage && heroUnitCard && !prefersReducedMotion) {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover) {
      let stageRect = null;
      let tiltRaf = null;
      let lastX = 0;
      let lastY = 0;

      const updateTilt = () => {
        tiltRaf = null;
        if (!stageRect || !stageRect.width || !stageRect.height) return;
        const relX = (lastX - stageRect.left) / stageRect.width - 0.5;
        const relY = (lastY - stageRect.top) / stageRect.height - 0.5;
        heroUnitCard.style.transform = `perspective(760px) rotateY(${(relX * 10).toFixed(2)}deg) rotateX(${(-relY * 8).toFixed(2)}deg) rotate(2deg)`;
      };

      heroStage.addEventListener(
        'pointerenter',
        () => {
          stageRect = heroStage.getBoundingClientRect();
        },
        { passive: true }
      );
      heroStage.addEventListener(
        'pointermove',
        (event) => {
          if (!stageRect) stageRect = heroStage.getBoundingClientRect();
          lastX = event.clientX;
          lastY = event.clientY;
          if (!tiltRaf) tiltRaf = requestAnimationFrame(updateTilt);
        },
        { passive: true }
      );
      heroStage.addEventListener('pointerleave', () => {
        if (tiltRaf) {
          cancelAnimationFrame(tiltRaf);
          tiltRaf = null;
        }
        stageRect = null;
        heroUnitCard.style.transform = '';
      });
    }
  }

  /* ==================== 5B. GROWTH BONUS PROFILE SWITCHER ==================== */
  const growthProfiles = {
    racewear: [
      { label: 'STAMINA', val: '+20%', pct: 90, fill: 'fill-cyan' },
      { label: 'POWER', val: '+10%', pct: 62, fill: 'fill-pink' },
    ],
    valentine: [
      { label: 'SPEED', val: '+10%', pct: 62, fill: 'fill-gold' },
      { label: 'STAMINA', val: '+10%', pct: 62, fill: 'fill-cyan' },
      { label: 'POWER', val: '+10%', pct: 62, fill: 'fill-pink' },
    ],
  };

  const growthBarsList = document.getElementById('growth-bars-list');
  const growthTabs = Array.from(document.querySelectorAll('[data-growth-unit]'));

  const renderGrowthProfile = (unitKey) => {
    const rows = growthProfiles[unitKey];
    if (!growthBarsList || !rows) return;
    growthTabs.forEach((tab) => {
      const active = tab.dataset.growthUnit === unitKey;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    growthBarsList.innerHTML = rows
      .map(
        (r) =>
          `<div class="growth-item"><div class="growth-meta"><span>${r.label}</span><strong>${r.val}</strong></div><div class="bar-track"><span class="bar-fill ${r.fill}" style="--pct: ${r.pct}%"></span></div></div>`
      )
      .join('');
  };

  if (growthBarsList && growthTabs.length) {
    growthTabs.forEach((tab) => {
      tab.addEventListener('click', (event) => {
        const key = tab.dataset.growthUnit;
        if (!key) return;
        renderGrowthProfile(key);
        if (event.isTrusted) sfx.chirp();
      });
    });

    if (document.documentElement.dataset.hud === 'icing') {
      renderGrowthProfile('valentine');
    }

    document.addEventListener('mb:hudchange', (event) => {
      const hud = event.detail?.hud;
      if (hud === 'icing') renderGrowthProfile('valentine');
      else if (hud === 'racewear') renderGrowthProfile('racewear');
    });
  }

  /* ==================== 6. SKILL INSPECTOR ==================== */
  const skillData = {
    'early-lead': {
      tag: 'INNATE // EARLY ACCELERATION',
      title: 'Early Lead (先駆け)',
      desc: 'Boosts early-race acceleration right out of the starting gate for Front Runners, helping Bourbon claim the inside rail before challengers can contest her pace.',
    },
    'taking-lead': {
      tag: 'AWAKENING LV.3 // GOLD ACCELERATION',
      title: 'Taking the Lead (先手必勝)',
      desc: 'Gold upgrade of Early Lead: delivers explosive opening-phase acceleration for Front Runners to seize 1st place immediately and lock in G00 1st. F∞; wire-to-wire conditions.',
    },
    'front-straight': {
      tag: 'AWAKENING LV.2 // STRAIGHTAWAYS',
      title: 'Front Runner Straightaways ○ (逃げ直線○)',
      desc: 'Increases cruising velocity along straight segments of the turf course, widening the gap over stalking Pace Chasers and Late Surgers.',
    },
    'front-corners': {
      tag: 'AWAKENING LV.4 // CORNERS',
      title: 'Front Runner Corners ○ (逃げコーナー○)',
      desc: 'Increases velocity around corners for Front Runners, defending the inside rail through sweeping turns and building margin before the final spurt.',
    },
    'rainy-days': {
      tag: 'INNATE // WEATHER PASSIVE',
      title: 'Rainy Days ○ (雨の日○)',
      desc: 'Enhances Guts on rainy race days, nodding to Mihono Bourbon’s commanding wet-turf poise during the 1992 Spring Stakes and Classic campaign.',
    },
    'rosy-outlook': {
      tag: 'INNATE // MID-RACE RECOVERY',
      title: 'Rosy Outlook (前途洋々)',
      desc: 'Slightly restores stamina mid-race when running within the top 3 on Medium-distance courses, preserving reserves for the closing sprint.',
    },
    trackblazer: {
      tag: 'AWAKENING LV.5 // GOLD RECOVERY',
      title: 'Trackblazer (切り開く者)',
      desc: 'Gold upgrade of Rosy Outlook: restores stamina when holding a leading position during the mid-race of Medium-distance events—anchoring Bourbon’s 2000m–2400m endurance.',
    },
  };

  const skillChips = Array.from(document.querySelectorAll('.skill-chip'));
  const skillTag = document.getElementById('skill-detail-tag');
  const skillTitle = document.getElementById('skill-readout-title');
  const skillDesc = document.getElementById('skill-readout-desc');

  skillChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const info = skillData[chip.dataset.skill];
      if (!info) return;
      skillChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      if (skillTag) skillTag.textContent = info.tag;
      if (skillTitle) skillTitle.textContent = info.title;
      if (skillDesc) skillDesc.textContent = info.desc;
      sfx.chirp();
    });
  });

  /* ==================== 7. TRACEN TRAINING PROTOCOL BUILD SWITCHER ==================== */
  const trainingScenarios = {
    gm: {
      capNote: 'CAPS: 1500 / 1400 / 1500 / 1300 / 1300',
      builds: {
        medium: {
          badge: 'MEDIUM ACE',
          summary:
            'Grand Masters wire-to-wire Front Runner build leveraging Three Goddesses training bursts to push Speed near 1500 with high Guts and Wit for Spot Struggle and corner lead retention.',
          stats: {
            spd: { pct: 96, val: '1450+' },
            sta: { pct: 62, val: '850+' },
            pow: { pct: 77, val: '1150+' },
            gut: { pct: 77, val: '1000+' },
            wit: { pct: 88, val: '1150+' },
          },
          deck: '2 Speed · 2 Wit · 1 Guts/Sta · Three Goddesses',
          sparks: 'Stamina / Power · Medium S & Groundwork',
          skills: ['Groundwork', 'Taking the Lead', 'Angling & Scheming', 'Escape Artist', 'Professor of Curvature'],
        },
        long: {
          badge: 'TRIPLE CROWN / 3000m+',
          summary:
            'Grand Masters 3,000m+ endurance setup built to clear Kikuka Sho and Tenno Sho Spring with 1200+ Stamina and gold recoveries while still pushing Speed past 1400.',
          stats: {
            spd: { pct: 93, val: '1400+' },
            sta: { pct: 86, val: '1200+' },
            pow: { pct: 70, val: '1050+' },
            gut: { pct: 58, val: '750+' },
            wit: { pct: 77, val: '1000+' },
          },
          deck: '2 Speed · 2 Stamina · 1 Wit · Three Goddesses',
          sparks: 'Long B → A/S Priority · Power & Stamina',
          skills: ['Swinging Maestro', 'Groundwork', 'Taking the Lead', 'Cooldown / Breath of Fresh Air', 'Angling & Scheming'],
        },
        valentine: {
          badge: 'CODE: ICING FRONT',
          summary:
            'Grand Masters ace build for Valentine Mihono Bourbon (+10% Speed / +10% Stamina / +10% Power growth) — caps 1500 Speed alongside 1100+ Guts and 1200+ Wit, pairing innate Groundwork with Operation Cacao’s mid-race surge and recovery.',
          stats: {
            spd: { pct: 100, val: '1500' },
            sta: { pct: 62, val: '850+' },
            pow: { pct: 80, val: '1200+' },
            gut: { pct: 85, val: '1100+' },
            wit: { pct: 92, val: '1200+' },
          },
          deck: '2 Speed · 2 Wit · 1 Guts · Three Goddesses',
          sparks: 'Stamina / Power · Front Runner & Medium S',
          skills: ['Operation Cacao', 'Groundwork (Innate)', 'Taking the Lead', 'Escape Artist', 'Angling & Scheming'],
        },
      },
    },
    ura: {
      capNote: 'CAPS: 1200 ALL STATS (URA FINALS)',
      builds: {
        medium: {
          badge: 'MEDIUM ACE',
          summary:
            'Maximizes wire-to-wire speed and corner acceleration for Satsuki Sho, Tokyo Yushun, and Japan Cup while keeping Stamina safe through Medium climbs.',
          stats: {
            spd: { pct: 95, val: '1150+' },
            sta: { pct: 72, val: '750+' },
            pow: { pct: 80, val: '900+' },
            gut: { pct: 52, val: '500+' },
            wit: { pct: 78, val: '850+' },
          },
          deck: '3 Speed · 1 Stamina · 2 Wit',
          sparks: 'Power / Stamina · Turf S or Medium S',
          skills: ['Groundwork', 'Concentration', 'Angling & Scheming', 'Escape Artist', 'Professor of Curvature'],
        },
        long: {
          badge: 'TRIPLE CROWN / 3000m+',
          summary:
            'Engineered to survive both the 3,000m Kikuka Sho showdown against buffed Rice Shower and the grueling 3,200m Senior Tenno Sho Spring without running dry.',
          stats: {
            spd: { pct: 90, val: '1100+' },
            sta: { pct: 96, val: '1050+' },
            pow: { pct: 74, val: '820+' },
            gut: { pct: 58, val: '580+' },
            wit: { pct: 66, val: '700+' },
          },
          deck: '2 Speed · 2 Stamina · 1 Power · 1 Wit',
          sparks: 'Long B → A/S Priority · Stamina & Power',
          skills: ['Swinging Maestro', 'Groundwork', 'Concentration', 'Cooldown / Breath of Fresh Air', 'Angling & Scheming'],
        },
        valentine: {
          badge: 'CODE: ICING FRONT',
          summary:
            'Built around Valentine Mihono Bourbon’s balanced +10% Speed / +10% Stamina / +10% Power growth, innate Front Runner kit, and Operation Cacao — combining mid-race corner velocity with natural +1.5% stamina recovery.',
          stats: {
            spd: { pct: 96, val: '1200' },
            sta: { pct: 74, val: '780+' },
            pow: { pct: 84, val: '950+' },
            gut: { pct: 56, val: '550+' },
            wit: { pct: 86, val: '950+' },
          },
          deck: '3 Speed · 2 Wit · 1 Stamina/Pal',
          sparks: 'Power / Speed · Front Runner & Medium S',
          skills: ['Operation Cacao', 'Groundwork (Innate)', 'Escape Artist', 'Angling & Scheming', 'Front Runner Corners ○'],
        },
      },
    },
  };

  let activeScenario = 'gm';
  let activeBuild = 'medium';

  const scenarioTabs = Array.from(document.querySelectorAll('[data-scenario]'));
  const scenarioCapNote = document.getElementById('scenario-cap-note');
  const buildTabs = Array.from(document.querySelectorAll('[data-build]'));
  const buildBadge = document.getElementById('build-badge');
  const buildSummary = document.getElementById('build-summary');
  const buildDeck = document.getElementById('build-deck');
  const buildSparks = document.getElementById('build-sparks');
  const buildSkillsEl = document.getElementById('build-skills');

  const renderTrainingBuild = () => {
    const scenario = trainingScenarios[activeScenario];
    if (!scenario) return;
    const cfg = scenario.builds[activeBuild];
    if (!cfg) return;

    if (scenarioCapNote) scenarioCapNote.textContent = scenario.capNote;
    if (buildBadge) buildBadge.textContent = cfg.badge;
    if (buildSummary) buildSummary.textContent = cfg.summary;
    if (buildDeck) buildDeck.textContent = cfg.deck;
    if (buildSparks) buildSparks.textContent = cfg.sparks;

    Object.entries(cfg.stats).forEach(([k, s]) => {
      const bar = document.getElementById(`stat-${k}-bar`);
      const val = document.getElementById(`stat-${k}-val`);
      if (bar) bar.style.setProperty('--pct', `${s.pct}%`);
      if (val) val.textContent = s.val;
    });

    if (buildSkillsEl) {
      buildSkillsEl.innerHTML = '';
      cfg.skills.forEach((sk) => {
        const span = document.createElement('span');
        span.textContent = sk;
        buildSkillsEl.appendChild(span);
      });
    }
  };

  scenarioTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = tab.dataset.scenario;
      if (!trainingScenarios[next]) return;
      activeScenario = next;
      scenarioTabs.forEach((b) => {
        const active = b === tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTrainingBuild();
      sfx.chirp();
    });
  });

  buildTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const next = tab.dataset.build;
      if (!trainingScenarios[activeScenario]?.builds[next]) return;
      activeBuild = next;
      buildTabs.forEach((b) => {
        const active = b === tab;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderTrainingBuild();
      sfx.chirp();
    });
  });

  /* ==================== 8. CAREER LOG FILTERS & ACCORDIONS ==================== */
  const raceFilterBtns = Array.from(document.querySelectorAll('[data-race-filter]'));
  const raceRows = Array.from(document.querySelectorAll('.race-row'));

  raceFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.raceFilter;
      raceFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      raceRows.forEach((row) => {
        const tags = (row.dataset.tags || '').split(/\s+/);
        row.classList.toggle('is-hidden', !tags.includes(filter));
      });
      sfx.chirp();
    });
  });

  raceRows.forEach((row) => {
    const summaryBtn = row.querySelector('.race-summary');
    const detailPanel = row.querySelector('.race-detail');
    if (!summaryBtn || !detailPanel) return;

    summaryBtn.addEventListener('click', () => {
      const isExpanded = summaryBtn.getAttribute('aria-expanded') === 'true';
      summaryBtn.setAttribute('aria-expanded', String(!isExpanded));
      detailPanel.hidden = isExpanded;
      sfx.chirp();
    });
  });

  /* ==================== 9. GALLERY FILTERS & LIGHTBOX (SWIPE + ZOOM) ==================== */
  const galleryFilterBtns = Array.from(document.querySelectorAll('[data-gallery-filter]'));
  const galleryCards = Array.from(document.querySelectorAll('.gallery-card'));
  const lightbox = document.getElementById('lightbox');
  const lightboxMedia = document.getElementById('lightbox-media');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxMeta = document.getElementById('lightbox-meta');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxJp = document.getElementById('lightbox-jp');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  const lightboxZoomBtn = document.getElementById('lightbox-zoom-btn');

  let activeLightboxIndex = 0;
  let lastTriggerBtn = null;
  let touchStartX = 0;

  function setLightboxZoom(zoomed) {
    if (!lightboxMedia || !lightboxZoomBtn) return;
    lightboxMedia.classList.toggle('is-zoomed', zoomed);
    lightboxZoomBtn.setAttribute('aria-pressed', String(zoomed));
    lightboxZoomBtn.textContent = zoomed ? 'Reset Zoom' : 'Zoom 1.4×';
  }

  function getVisibleTriggers() {
    return galleryCards
      .filter((card) => !card.classList.contains('is-hidden'))
      .map((card) => card.querySelector('.gallery-trigger'))
      .filter(Boolean);
  }

  function renderLightbox(index) {
    const triggers = getVisibleTriggers();
    if (triggers.length === 0) return;
    activeLightboxIndex = (index + triggers.length) % triggers.length;
    const item = triggers[activeLightboxIndex];

    setLightboxZoom(false);

    if (lightboxMedia) {
      lightboxMedia.dataset.backdrop = item.dataset.backdrop || 'full';
    }
    if (lightboxImg) {
      lightboxImg.src = item.dataset.src || '';
      lightboxImg.alt = item.querySelector('img')?.alt || item.dataset.title || 'Mihono Bourbon artwork';
    }
    if (lightboxMeta) lightboxMeta.textContent = item.dataset.meta || '';
    if (lightboxTitle) lightboxTitle.textContent = item.dataset.title || '';
    if (lightboxJp) lightboxJp.textContent = item.dataset.jp || '';
    if (lightboxDesc) lightboxDesc.textContent = item.dataset.desc || '';
    if (lightboxCounter) {
      lightboxCounter.textContent = `ARCHIVE FRAME ${String(activeLightboxIndex + 1).padStart(2, '0')} / ${String(triggers.length).padStart(2, '0')}`;
    }
  }

  function openLightbox(trigger) {
    if (!lightbox) return;
    const triggers = getVisibleTriggers();
    const index = triggers.indexOf(trigger);
    if (index === -1) return;
    lastTriggerBtn = trigger;
    renderLightbox(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
    sfx.chirp();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    setLightboxZoom(false);
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastTriggerBtn) lastTriggerBtn.focus();
  }

  galleryFilterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.galleryFilter;
      galleryFilterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      galleryCards.forEach((card) => {
        const show = cat === 'all' || card.dataset.category === cat;
        card.classList.toggle('is-hidden', !show);
      });
      sfx.chirp();
    });
  });

  document.querySelectorAll('.gallery-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => {
      renderLightbox(activeLightboxIndex - 1);
      sfx.chirp();
    });
  }
  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => {
      renderLightbox(activeLightboxIndex + 1);
      sfx.chirp();
    });
  }

  if (lightboxZoomBtn) {
    lightboxZoomBtn.addEventListener('click', () => {
      const next = lightboxZoomBtn.getAttribute('aria-pressed') !== 'true';
      setLightboxZoom(next);
      sfx.chirp();
    });
  }

  if (lightboxImg) {
    lightboxImg.addEventListener('click', () => {
      if (!lightboxZoomBtn) return;
      const next = lightboxZoomBtn.getAttribute('aria-pressed') !== 'true';
      setLightboxZoom(next);
    });
  }

  if (lightboxMedia) {
    lightboxMedia.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0]?.clientX || 0;
      },
      { passive: true }
    );
    lightboxMedia.addEventListener(
      'touchend',
      (e) => {
        const endX = e.changedTouches[0]?.clientX || 0;
        const delta = endX - touchStartX;
        if (Math.abs(delta) >= 48) {
          renderLightbox(activeLightboxIndex + (delta < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );
  }

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (event) => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') renderLightbox(activeLightboxIndex - 1);
    if (event.key === 'ArrowRight') renderLightbox(activeLightboxIndex + 1);
  });

  /* ==================== 10. PACE SIMULATOR v2.0 ==================== */
  const simUnit = document.getElementById('sim-unit');
  const simCourse = document.getElementById('sim-course');
  const simGate = document.getElementById('sim-gate');
  const simPace = document.getElementById('sim-pace');
  const simStartBtn = document.getElementById('sim-start-btn');
  const simPhaseBadge = document.getElementById('sim-phase-badge');
  const simBanner = document.getElementById('sim-skill-banner');
  const simBannerText = document.getElementById('sim-banner-text');
  const simTicker = document.getElementById('sim-ticker');
  const simDistReadout = document.getElementById('sim-dist-readout');
  const simSpeedReadout = document.getElementById('sim-speed-readout');
  const simStamReadout = document.getElementById('sim-stam-readout');
  const simGapReadout = document.getElementById('sim-gap-readout');
  const simResult = document.getElementById('sim-result');
  const simTrail = document.getElementById('sim-trail');
  const simHillPath = document.getElementById('sim-hill-path');
  const runnerBourbon = document.getElementById('runner-bourbon');
  const runnerRice = document.getElementById('runner-rice');
  const runnerPack = document.getElementById('runner-pack');

  const courseConfigs = {
    satsuki: {
      name: 'Satsuki Sho',
      venue: 'Nakayama',
      dist: 2000,
      record: '2:01.4',
      staminaDrain: 0.72,
      riceThreat: 0.88,
      hill: 'M 24 138 L 150 132 L 320 128 L 440 112 L 536 108 L 536 138 Z',
    },
    derby: {
      name: 'Japanese Derby',
      venue: 'Tokyo',
      dist: 2400,
      record: '2:27.8',
      staminaDrain: 0.84,
      riceThreat: 0.93,
      hill: 'M 24 138 L 210 134 L 360 128 L 445 114 L 536 114 L 536 138 Z',
    },
    kikuka: {
      name: 'Kikuka Sho',
      venue: 'Kyoto',
      dist: 3000,
      record: '3:05.0',
      staminaDrain: 1.02,
      riceThreat: 1.04,
      hill: 'M 24 138 L 160 132 L 295 104 L 385 130 L 536 130 L 536 138 Z',
    },
  };

  let simRafId = null;

  function resetSimVisuals() {
    if (simRafId) cancelAnimationFrame(simRafId);
    simRafId = null;
    const cfg = courseConfigs[simCourse?.value || 'derby'];
    const isIcing = (simUnit?.value || 'base') === 'icing';
    if (runnerBourbon) runnerBourbon.setAttribute('transform', 'translate(42, 43)');
    if (runnerRice) runnerRice.setAttribute('transform', 'translate(42, 81)');
    if (runnerPack) runnerPack.setAttribute('transform', 'translate(42, 118)');
    if (simTrail) simTrail.setAttribute('x2', '42');
    if (simHillPath) simHillPath.setAttribute('d', cfg.hill);
    if (simDistReadout) simDistReadout.textContent = `0m / ${cfg.dist}m`;
    if (simSpeedReadout) simSpeedReadout.textContent = '0.0 km/h';
    if (simStamReadout) simStamReadout.textContent = '100%';
    if (simGapReadout) simGapReadout.textContent = 'EVEN';
    if (simPhaseBadge) simPhaseBadge.textContent = 'STANDBY';
    if (simBanner) simBanner.classList.remove('is-active', 'is-blocked');
    if (simBannerText) {
      simBannerText.textContent = isIcing
        ? 'OPERATION CACAO STANDBY — MID-CORNER SURGE READY'
        : 'G00 1st. F∞; STANDBY — AWAITING GATE SIGNAL';
    }
    if (simTicker) {
      simTicker.textContent = `LIVE COMMENTARY: ${cfg.venue} ${cfg.dist}m turf locked. Runners loaded in the starting gate.`;
    }
  }

  if (simCourse) simCourse.addEventListener('change', resetSimVisuals);
  if (simUnit) simUnit.addEventListener('change', resetSimVisuals);
  resetSimVisuals();

  if (simStartBtn) {
    simStartBtn.addEventListener('click', () => {
      resetSimVisuals();

      const cfg = courseConfigs[simCourse?.value || 'derby'];
      const isIcing = (simUnit?.value || 'base') === 'icing';
      const cleanStart = (simGate?.value || 'clean') === 'clean';
      const overdrive = (simPace?.value || 'calculated') === 'overdrive';

      const durationMs = prefersReducedMotion ? 750 : 4500;
      const startTime = performance.now();
      const startX = 42;
      const finishX = 516;
      const trackSpan = finishX - startX;

      let skillFired = false;
      let phaseStage = 0;

      sfx.gateBell();
      if (simPhaseBadge) simPhaseBadge.textContent = 'RUNNING';
      if (simResult) simResult.textContent = `Executing Operation: ${cfg.name} (${cfg.dist}m)...`;

      // Deterministic outcome resolution
      let bourbonWins = true;
      if (isIcing) {
        // Operation Cacao's mid-race stamina recovery helps survive 3000m even on overdrive if clean start
        if (cfg.dist === 3000 && !cleanStart) bourbonWins = false;
      } else {
        if (cfg.dist === 3000 && (!cleanStart || overdrive)) bourbonWins = false;
        else if (cfg.dist === 2400 && !cleanStart) bourbonWins = false;
      }

      function step(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);

        const gatePenalty = cleanStart ? 0 : -0.078 * Math.exp(-t * 3.5);
        const earlyLead = overdrive ? 0.052 * Math.sin(Math.min(1, t * 1.4) * Math.PI) : 0.024 * Math.sin(t * Math.PI);

        const skillWindow = isIcing ? t >= 0.48 : t >= 0.72;
        const skillEligible = isIcing ? true : cleanStart;
        const skillBonus =
          skillWindow && skillEligible
            ? isIcing
              ? 0.052 * Math.min(1, (t - 0.48) / 0.25)
              : (overdrive ? 0.045 : 0.068) * ((t - 0.72) / 0.28)
            : 0;

        const fatigueDrag =
          !isIcing && cfg.dist === 3000 && overdrive && t > 0.74
            ? 0.078 * ((t - 0.74) / 0.26)
            : !cleanStart && t > 0.75
            ? 0.042 * ((t - 0.75) / 0.25)
            : 0;

        let mbProgress = Math.max(0, Math.min(1, t + gatePenalty + earlyLead + skillBonus - fatigueDrag));
        const riceSurge = t > 0.64 ? Math.pow((t - 0.64) / 0.36, 1.5) * 0.148 * cfg.riceThreat : 0;
        let riceProgress = Math.max(0, Math.min(1, t * 0.878 + riceSurge));
        const packProgress = Math.max(0, Math.min(0.95, t * 0.905 + 0.018 * Math.sin(t * Math.PI * 2)));

        if (t >= 1) {
          if (bourbonWins) {
            mbProgress = 1;
            riceProgress = cfg.dist === 3000 ? 0.978 : 0.944;
          } else {
            riceProgress = 1;
            mbProgress = cfg.dist === 3000 ? 0.972 : 0.962;
          }
        }

        const mbX = startX + mbProgress * trackSpan;
        const riceX = startX + riceProgress * trackSpan;
        const packX = startX + packProgress * trackSpan;

        if (runnerBourbon) runnerBourbon.setAttribute('transform', `translate(${mbX.toFixed(1)}, 43)`);
        if (runnerRice) runnerRice.setAttribute('transform', `translate(${riceX.toFixed(1)}, 81)`);
        if (runnerPack) runnerPack.setAttribute('transform', `translate(${packX.toFixed(1)}, 118)`);
        if (simTrail) simTrail.setAttribute('x2', mbX.toFixed(1));

        // Live telemetry readouts
        const currentMeters = Math.round(mbProgress * cfg.dist);
        const recoveryBoost = isIcing && t >= 0.48 ? 11 : 0;
        const drainFactor = cfg.staminaDrain * (overdrive ? 1.14 : 0.87);
        const staminaLeft = Math.max(5, Math.min(100, Math.round(100 - t * 82 * drainFactor + recoveryBoost)));

        const baseSpeed = 59.8 + (overdrive ? 2.4 : 0.8) + (skillWindow && skillEligible ? 5.9 : 0) - fatigueDrag * 45;
        const kmh = t < 0.05 ? 48 + t * 240 : baseSpeed;

        const gapLengths = ((mbProgress - riceProgress) * 42).toFixed(1);
        const gapNum = parseFloat(gapLengths);
        const gapLabel = Math.abs(gapNum) < 0.15 ? 'NECK & NECK' : gapNum > 0 ? `+${gapLengths}L LEAD` : `${gapLengths}L BEHIND`;

        if (simDistReadout) simDistReadout.textContent = `${currentMeters}m / ${cfg.dist}m`;
        if (simSpeedReadout) simSpeedReadout.textContent = `${kmh.toFixed(1)} km/h`;
        if (simStamReadout) simStamReadout.textContent = `${staminaLeft}%`;
        if (simGapReadout) simGapReadout.textContent = gapLabel;

        // Commentary ticker stages
        if (t < 0.25 && phaseStage < 1) {
          phaseStage = 1;
          if (simTicker) {
            simTicker.textContent = cleanStart
              ? `LIVE COMMENTARY: Clean break! Mihono Bourbon darts straight to the rail at ${cfg.venue}.`
              : `LIVE COMMENTARY: Slight hesitation out of the gate! Bourbon scrambles to recover front position.`;
          }
        } else if (t >= 0.35 && t < 0.68 && phaseStage < 2) {
          phaseStage = 2;
          if (simTicker) {
            simTicker.textContent = `LIVE COMMENTARY: Mid-race bend — Bourbon dictates a ruthless cadence as Rice Shower stalks behind.`;
          }
        } else if (t >= 0.72 && phaseStage < 3) {
          phaseStage = 3;
          if (simTicker) {
            simTicker.textContent = `LIVE COMMENTARY: Final straight! Rice Shower shifts outside — every stride counts toward the wire!`;
          }
        }

        // Skill activation banner
        if (skillWindow && !skillFired) {
          skillFired = true;
          if (skillEligible && simBanner && simBannerText) {
            simBanner.classList.add('is-active');
            simBannerText.textContent = isIcing
              ? 'OPERATION CACAO ACTIVATED — CORNER SURGE + STAMINA RECOVERY!'
              : 'G00 1st. F∞; ACTIVATED — WIRE-TO-WIRE OVERDRIVE!';
            sfx.overdrive();
          } else if (simBanner && simBannerText) {
            simBanner.classList.add('is-blocked');
            simBannerText.textContent = 'LATE START LOGGED — G00 1st. F∞; CONDITION NOT MET';
            sfx.wrong();
          }
        }

        if (t < 1) {
          simRafId = requestAnimationFrame(step);
        } else {
          simRafId = null;
          if (simPhaseBadge) simPhaseBadge.textContent = bourbonWins ? 'MISSION COMPLETE' : '2ND PLACE';
          if (simTicker) {
            simTicker.textContent = bourbonWins
              ? `FINISH LINE: Mihono Bourbon crosses first at ${cfg.venue} (${cfg.dist}m)!`
              : `FINISH LINE: Rice Shower edges past at the wire — an unforgettable duel!`;
          }
          if (simResult) {
            if (bourbonWins && isIcing) {
              simResult.textContent = `1ST PLACE! Operation Cacao replenished stamina on the corner and carried [CODE: ICING] clear across the ${cfg.name} wire!`;
            } else if (bourbonWins && cfg.dist === 3000) {
              simResult.textContent = `1ST PLACE! Calculated pacing + G00 1st. F∞; held off Rice Shower at Kyoto 3000m — Operation Triple Crown achieved!`;
            } else if (bourbonWins) {
              simResult.textContent = `1ST PLACE! Wire-to-wire triumph in the ${cfg.name} (Historic mark: ${cfg.record}). G00 1st. F∞; sealed the straight.`;
            } else if (cfg.dist === 3000 && overdrive) {
              simResult.textContent = `2ND PLACE — Overdrive tempo drained late reserves on Kyoto's 3000m climb, mirroring the iconic 1992 Kikuka Sho finish behind Rice Shower.`;
            } else {
              simResult.textContent = `2ND PLACE — A late gate break compromised front control, letting Rice Shower surge past near the finish. Try Clean Start + Calculated Pace!`;
            }
          }
        }
      }

      simRafId = requestAnimationFrame(step);
    });
  }

  /* ==================== 11. MASTER COMMAND TERMINAL ==================== */
  const terminalPanel = document.getElementById('terminal-panel');
  const terminalLog = document.getElementById('terminal-log');
  const terminalForm = document.getElementById('terminal-form');
  const terminalInput = document.getElementById('terminal-input');
  const terminalIntegrity = document.getElementById('terminal-integrity');
  const stareWidget = document.getElementById('stare-widget');
  const stareTimerEl = document.getElementById('stare-timer');
  const stareCommentEl = document.getElementById('stare-comment');
  const stareStopBtn = document.getElementById('stare-stop-btn');

  let appliancesFried = 0;
  let quoteCursor = 0;
  let stareInterval = null;
  let stareStart = 0;
  let bestStare = 0;

  const bourbonQuotes = [
    '“Target acquired. Commencing Operation: Triple Crown.”',
    '“My ears react automatically to Master’s voice — even during sleep cycle.”',
    '“Analyzing heartbeat elevation… Conclusion: Anticipation of today’s slope training.”',
    '“Rice Shower is not a villain. She is a rival who pushed my parameters beyond design limits.”',
    '“Refueling protocol with Sakura Bakushin O complete. Maki rolls restored +18% morale.”',
    '“ミッションを遂行 狙うは勝利だけ — Executing mission. Target: Victory only.”',
  ];

  const appliances = [
    'Tracen Cafeteria Toaster',
    'Ritto Dormitory Microwave',
    'Arcade Rhythm Machine',
    'Cygames Game Server Rack',
    'Automatic Drink Dispenser',
  ];

  function appendLog(text, variant = 'is-mb') {
    if (!terminalLog) return;
    const line = document.createElement('div');
    line.className = `term-line ${variant}`;
    line.textContent = text;
    terminalLog.appendChild(line);
    terminalLog.scrollTop = terminalLog.scrollHeight;
  }

  function stopStaringContest(conceded = false) {
    if (!stareInterval) return;
    clearInterval(stareInterval);
    stareInterval = null;
    const elapsed = (performance.now() - stareStart) / 1000;
    if (stareWidget) stareWidget.hidden = true;
    if (conceded) {
      if (elapsed > bestStare) bestStare = elapsed;
      appendLog(
        `MIHONO BOURBON: “Contest concluded at ${elapsed.toFixed(1)}s (Personal Best: ${bestStare.toFixed(1)}s). Bourbon blinks: 0. Commendable optical discipline, Master.”`,
        'is-gold'
      );
      sfx.salute();
    }
  }

  function startStaringContest() {
    if (stareInterval) return;
    stareStart = performance.now();
    if (stareWidget) stareWidget.hidden = false;
    if (stareTimerEl) stareTimerEl.textContent = '0.0s';
    if (stareCommentEl) stareCommentEl.textContent = 'Optical sensors locked. Commencing silent endurance evaluation.';
    appendLog('[EVENT] Staring contest initiated. Mihono Bourbon refuses to blink.', 'is-sys');
    sfx.chirp();

    stareInterval = setInterval(() => {
      const sec = (performance.now() - stareStart) / 1000;
      if (stareTimerEl) stareTimerEl.textContent = `${sec.toFixed(1)}s`;
      if (stareCommentEl) {
        if (sec >= 20) {
          stareCommentEl.textContent = '20s+ achieved — Recalibrating Master endurance rating to Grade A.';
        } else if (sec >= 12) {
          stareCommentEl.textContent = 'Impressive resolve, Master. My eyelids remain locked at 0% fatigue.';
        } else if (sec >= 5) {
          stareCommentEl.textContent = 'Detecting slight dryness in Master’s optic sensors. Continuing observation.';
        }
      }
    }, 100);
  }

  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    appendLog(`> ${raw.trim()}`, 'is-user');

    if (cmd === 'help') {
      appendLog('COMMANDS: status | quote | stare | appliance | birthday | build | salute | rice | song | reset', 'is-sys');
      sfx.chirp();
      return;
    }

    if (cmd === 'status') {
      appendLog(
        'UNIT: MB-19890425 | WEIGHT: NO CHANGE | TURF: A | FRONT RUNNER: A | TAIL TELEMETRY: SLIGHTLY WAGGING (PLEASED).',
        'is-sys'
      );
      sfx.chirp();
      return;
    }

    if (cmd === 'quote' || cmd === 'voice') {
      const line = bourbonQuotes[quoteCursor % bourbonQuotes.length];
      quoteCursor += 1;
      appendLog(`MIHONO BOURBON: ${line}`, 'is-mb');
      sfx.chirp();
      return;
    }

    if (cmd === 'stare' || cmd === 'staring') {
      startStaringContest();
      return;
    }

    if (cmd === 'birthday' || cmd === 'bday') {
      const status = getBirthdayStatus();
      appendLog(`[CALENDAR] APRIL 25 (1989) // ${status.text}`, 'is-gold');
      sfx.chirp();
      return;
    }

    if (cmd === 'build' || cmd === 'guide') {
      appendLog(
        '[TRAINING TIP] Aim 550–600+ Stamina + Gold Recovery before Classic Kikuka Sho (3000m) to beat Rice Shower and unlock Triple Crown Champion!',
        'is-sys'
      );
      sfx.chirp();
      return;
    }

    if (cmd === 'salute' || cmd === 'cheer') {
      const reply = triggerSalute();
      appendLog(`MIHONO BOURBON: ${reply}`, 'is-gold');
      return;
    }

    if (cmd === 'appliance' || cmd === 'server' || cmd === 'touch') {
      const target = appliances[appliancesFried % appliances.length];
      appliancesFried += 1;
      if (terminalIntegrity) {
        terminalIntegrity.textContent = `APPLIANCES FRIED: ${appliancesFried}`;
      }
      if (terminalPanel && !prefersReducedMotion) {
        terminalPanel.classList.remove('is-glitch');
        void terminalPanel.offsetWidth;
        terminalPanel.classList.add('is-glitch');
        window.setTimeout(() => {
          terminalPanel.classList.remove('is-glitch');
        }, 720);
      }
      sfx.zap();
      appendLog(`[ALERT] BOURBON TOUCHED: ${target.toUpperCase()} — CIRCUIT INTEGRITY 0%!`, 'is-alert');
      appendLog(
        'MIHONO BOURBON: “Apologies, Master. Unexplained static anomaly detected. Recommending immediate fallback to the Bourbon Family Analog Protocol.”',
        'is-mb'
      );
      return;
    }

    if (cmd === 'rice' || cmd === 'rival') {
      appendLog(
        'ARCHIVE NOTE: Rice Shower (1992 Kikuka Sho victor) — Logged under Priority Category: Irreplaceable Rival & Close Friend.',
        'is-gold'
      );
      sfx.chirp();
      return;
    }

    if (cmd === 'song' || cmd === 'music') {
      appendLog('NOW PLAYING IN MEMORY: "Absolute Faith" (Solo) & "Gaze on Me!" (1.5th Anniversary) — VA: Ikumi Hasegawa.', 'is-gold');
      sfx.chirp();
      return;
    }

    if (cmd === 'reset' || cmd === 'clear') {
      stopStaringContest(false);
      appliancesFried = 0;
      if (terminalIntegrity) terminalIntegrity.textContent = 'APPLIANCES FRIED: 0';
      if (terminalLog) terminalLog.innerHTML = '';
      appendLog('[REBOOT] UNIT MB-19890425 RESTORED // ANALOG SAFEGUARD ACTIVE', 'is-sys');
      appendLog('MIHONO BOURBON: “Systems normalized. Awaiting your next directive, Master.”', 'is-mb');
      sfx.chirp();
      return;
    }

    appendLog(
      `MIHONO BOURBON: “Command '${raw.trim()}' not found in database. Type 'help' to inspect valid directives, Master.”`,
      'is-mb'
    );
  }

  document.querySelectorAll('[data-cmd]').forEach((btn) => {
    btn.addEventListener('click', () => runCommand(btn.dataset.cmd || ''));
  });

  if (stareStopBtn) {
    stareStopBtn.addEventListener('click', () => stopStaringContest(true));
  }

  if (terminalForm && terminalInput) {
    terminalForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const val = terminalInput.value;
      terminalInput.value = '';
      runCommand(val);
    });
  }

  /* ==================== 12. MODULE 03: MASTER CERTIFICATION EXAM ==================== */
  const quizQuestions = [
    {
      q: 'Why did Mihono Bourbon’s family adopt an entirely analog lifestyle back home?',
      options: [
        'They live on a remote off-grid mountain farm',
        'Electronic appliances mysteriously break whenever she uses them',
        'Her father forbade screens during slope training',
        'She prefers wind-up stopwatches for split accuracy',
      ],
      answer: 1,
      explain: 'Correct! Electronic appliances constantly malfunction around Bourbon — inspiring the beloved community meme blaming her whenever game servers go down.',
    },
    {
      q: 'Who shares a room with Mihono Bourbon at Tracen Academy’s Ritto Dormitory?',
      options: ['Rice Shower', 'Sakura Bakushin O', 'Nishino Flower', 'Twin Turbo'],
      answer: 2,
      explain: 'Nishino Flower is Mihono Bourbon’s Ritto Dormitory roommate, bringing gentle everyday warmth to Bourbon’s strict schedule.',
    },
    {
      q: 'Which real-life JRA trainer sculpted Mihono Bourbon’s "Cyborg" physique on the Ritto uphill slope?',
      options: ['Tameo Toyama', 'Sadahiro Kojima', 'Yutaka Take', 'Kazuo Fujisawa'],
      answer: 0,
      explain: 'Trainer Tameo Toyama designed the grueling uphill woodchip slope regimen at Ritto, while Sadahiro Kojima rode Bourbon in all 8 career starts.',
    },
    {
      q: 'What is Mihono Bourbon’s official favorite pastime according to her Tracen Academy profile?',
      options: ['Chess algorithms', 'Staring contests', 'Origami', 'Arcade rhythm games'],
      answer: 1,
      explain: 'With iron discipline and unblinking eyes, staring contests are her official favorite pastime.',
    },
    {
      q: 'Which critical condition must be met to activate [MB-19890425]’s unique skill G00 1st. F∞;?',
      options: [
        'Must run in Late Surger strategy',
        'Must rain during the race',
        'Must avoid a late start or rushed state and hold top 3 into the final straight',
        'Must be overtaken before the final corner',
      ],
      answer: 2,
      explain: 'G00 1st. F∞; requires zero late starts and no rushed (掛かり) state while holding top 3 on the final straight — scaling up dramatically when she keeps the lead wire-to-wire.',
    },
    {
      q: 'What was the real-life racehorse Mihono Bourbon’s final career record (1991–1992)?',
      options: [
        '8 starts · 8 wins (Undefeated Triple Crown)',
        '8 starts · 7 wins · 1 second (2nd in Kikuka Sho)',
        '10 starts · 7 wins · 3 seconds',
        '6 starts · 5 wins · 1 third',
      ],
      answer: 1,
      explain: 'Mihono Bourbon finished 7 wins and 1 second from 8 starts — winning the Asahi Hai, Satsuki Sho, and Japanese Derby before finishing 2nd to Rice Shower in the 1992 Kikuka Sho.',
    },
  ];

  const quizProgressBadge = document.getElementById('quiz-progress-badge');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const quizBody = document.getElementById('quiz-body');
  const quizQuestionEl = document.getElementById('quiz-question');
  const quizOptionsEl = document.getElementById('quiz-options');
  const quizFeedbackEl = document.getElementById('quiz-feedback');
  const quizNextBtn = document.getElementById('quiz-next-btn');
  const quizSummaryEl = document.getElementById('quiz-summary');
  const quizGradeBadge = document.getElementById('quiz-grade-badge');
  const quizSummaryTitle = document.getElementById('quiz-summary-title');
  const quizSummaryDesc = document.getElementById('quiz-summary-desc');
  const quizCopyBtn = document.getElementById('quiz-copy-btn');
  const quizRetryBtn = document.getElementById('quiz-retry-btn');
  const quizCopyStatus = document.getElementById('quiz-copy-status');

  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function renderQuizQuestion() {
    const item = quizQuestions[quizIndex];
    if (!item || !quizQuestionEl || !quizOptionsEl) return;
    quizAnswered = false;

    if (quizBody) quizBody.hidden = false;
    if (quizSummaryEl) quizSummaryEl.hidden = true;
    if (quizFeedbackEl) {
      quizFeedbackEl.hidden = true;
      quizFeedbackEl.classList.remove('is-wrong');
    }
    if (quizNextBtn) quizNextBtn.hidden = true;

    if (quizProgressBadge) {
      quizProgressBadge.textContent = `QUESTION ${String(quizIndex + 1).padStart(2, '0')} / ${String(quizQuestions.length).padStart(2, '0')}`;
    }
    if (quizProgressFill) {
      quizProgressFill.style.width = `${(((quizIndex + 1) / quizQuestions.length) * 100).toFixed(1)}%`;
    }

    quizQuestionEl.textContent = item.q;
    quizOptionsEl.innerHTML = '';

    const keys = ['A', 'B', 'C', 'D'];
    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt';
      btn.innerHTML = `<span class="quiz-opt-key">${keys[idx]}</span><span></span>`;
      btn.querySelector('span:last-child').textContent = optText;
      btn.addEventListener('click', () => handleQuizAnswer(idx, btn));
      quizOptionsEl.appendChild(btn);
    });
  }

  function handleQuizAnswer(chosenIdx, chosenBtn) {
    if (quizAnswered) return;
    quizAnswered = true;
    const item = quizQuestions[quizIndex];
    const buttons = Array.from(quizOptionsEl.querySelectorAll('.quiz-opt'));
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (i === item.answer) b.classList.add('is-correct');
    });

    const isCorrect = chosenIdx === item.answer;
    if (isCorrect) {
      quizScore += 1;
      sfx.correct();
    } else {
      chosenBtn.classList.add('is-wrong');
      sfx.wrong();
    }

    if (quizFeedbackEl) {
      quizFeedbackEl.textContent = item.explain;
      quizFeedbackEl.classList.toggle('is-wrong', !isCorrect);
      quizFeedbackEl.hidden = false;
    }

    if (quizNextBtn) {
      quizNextBtn.textContent = quizIndex + 1 < quizQuestions.length ? 'Next Parameter →' : 'View Certification →';
      quizNextBtn.hidden = false;
    }
  }

  function showQuizSummary() {
    if (quizBody) quizBody.hidden = true;
    if (quizSummaryEl) quizSummaryEl.hidden = false;
    if (quizCopyStatus) quizCopyStatus.textContent = '';

    let grade = 'GRADE C';
    let title = 'CADET TRAINER';
    let desc = `Score: ${quizScore} / ${quizQuestions.length}. Review Unit MB-19890425’s dossier above and report back to the Ritto slope for recalibration.`;

    if (quizScore === quizQuestions.length) {
      grade = 'GRADE S';
      title = 'SUPREME MASTER CERTIFIED';
      desc = `Flawless ${quizScore} / ${quizQuestions.length} telemetry match! Mihono Bourbon entrusts Operation: Triple Crown completely to your command.`;
      sfx.overdrive();
    } else if (quizScore >= 4) {
      grade = 'GRADE A';
      title = 'SENIOR TRACEN TRAINER';
      desc = `Strong ${quizScore} / ${quizQuestions.length} evaluation. Your tactical understanding of the Chestnut Super Express is race-ready.`;
      sfx.salute();
    } else if (quizScore >= 2) {
      grade = 'GRADE B';
      title = 'FRONT-RUNNER STRATEGIST';
      desc = `Score: ${quizScore} / ${quizQuestions.length}. Solid baseline calibration — one more study lap will unlock Grade S certification.`;
    }

    if (quizProgressBadge) quizProgressBadge.textContent = `CERTIFIED: ${quizScore}/${quizQuestions.length}`;
    if (quizGradeBadge) quizGradeBadge.textContent = grade;
    if (quizSummaryTitle) quizSummaryTitle.textContent = title;
    if (quizSummaryDesc) quizSummaryDesc.textContent = desc;
    if (quizSummaryEl) quizSummaryEl.dataset.score = `${quizScore}/${quizQuestions.length}`;
    window.dispatchEvent(new CustomEvent('MBQuizComplete', {
      detail: { grade, title, score: `${quizScore}/${quizQuestions.length}` },
    }));
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', () => {
      quizIndex += 1;
      if (quizIndex < quizQuestions.length) {
        renderQuizQuestion();
        sfx.chirp();
      } else {
        showQuizSummary();
      }
    });
  }

  if (quizRetryBtn) {
    quizRetryBtn.addEventListener('click', () => {
      quizIndex = 0;
      quizScore = 0;
      renderQuizQuestion();
      sfx.chirp();
    });
  }

  if (quizCopyBtn) {
    quizCopyBtn.addEventListener('click', async () => {
      const grade = quizGradeBadge?.textContent || 'GRADE S';
      const title = quizSummaryTitle?.textContent || 'MASTER CERTIFIED';
      const certText = `[TRACEN ACADEMY // UNIT MB-19890425] Mihono Bourbon Master Certification: ${grade} — ${title} (${quizScore}/${quizQuestions.length}) | Operation: Triple Crown`;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(certText);
          if (quizCopyStatus) quizCopyStatus.textContent = 'COPIED CERTIFICATE TO CLIPBOARD ✓';
        } else {
          if (quizCopyStatus) quizCopyStatus.textContent = certText;
        }
        sfx.salute();
      } catch {
        if (quizCopyStatus) quizCopyStatus.textContent = certText;
      }
    });
  }

  renderQuizQuestion();
})();
