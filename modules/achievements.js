(() => {
  'use strict';

  const STORAGE_KEY = 'mb_achievements_v1';
  const KONAMI_SEQ = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
  ];

  const ACHIEVEMENTS = [
    {
      id: 'salute',
      code: 'LOG-01',
      name: 'First Salute',
      desc: 'Transmit a telemetry salute to Mihono Bourbon.',
      accent: 'cyan',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.6 5.3 5.9.9-4.2 4.1 1 5.8L12 16.3 6.7 19.1l1-5.8-4.2-4.1 5.9-.9L12 3z"/></svg>',
    },
    {
      id: 'hud_sync',
      code: 'LOG-02',
      name: 'HUD Calibrator',
      desc: 'Recalibrate the racing HUD by switching outfit themes.',
      accent: 'pink',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
    },
    {
      id: 'voice_log',
      code: 'LOG-03',
      name: 'Audio Archivist',
      desc: 'Play a voice telemetry chime or filter quotes in the Voice Deck.',
      accent: 'violet',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4"/></svg>',
    },
    {
      id: 'stamina_pro',
      code: 'LOG-04',
      name: 'Stamina Architect',
      desc: 'Configure a preset, slider, or recovery skill in the Stamina Calculator.',
      accent: 'cyan',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l3-7 4 14 3-7h4"/></svg>',
    },
    {
      id: 'gate_ace',
      code: 'LOG-05',
      name: 'Front-Runner Reflex',
      desc: 'Complete a starting-gate launch in the Reaction Reflex drill.',
      accent: 'gold',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
    },
    {
      id: 'ritto_iron',
      code: 'LOG-06',
      name: 'Ritto Iron',
      desc: 'Initiate or complete an uphill climb in the Ritto Slope Drill.',
      accent: 'pink',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 19l6-11 4 6 3-4 5 9H3z"/></svg>',
    },
    {
      id: 'certified',
      code: 'LOG-07',
      name: 'Certified Master',
      desc: 'Complete the Mihono Bourbon Master Certification Exam.',
      accent: 'gold',
      secret: false,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="9" r="5"/><path d="M9 13.5L7.5 21l4.5-2.5L16.5 21 15 13.5"/></svg>',
    },
    {
      id: 'overdrive_egg',
      code: 'SEC-00',
      name: 'G00 1st. F∞; OVERDRIVE',
      desc: 'Unlocked the Cyber Overdrive telemetry protocol.',
      lockedDesc: 'CLASSIFIED // Enter the classic command code or tap the crest rapidly.',
      accent: 'pink',
      secret: true,
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.5 8.5 22 12 15.5 15.5 12 22 8.5 15.5 2 12 8.5 8.5 12 2"/></svg>',
    },
  ];

  const ACH_MAP = new Map(ACHIEVEMENTS.map((item) => [item.id, item]));

  /** @type {Record<string, number>} */
  let unlockedMap = {};
  let isInitialized = false;
  let isDrawerOpen = false;
  let lastFocusedEl = null;
  let resetConfirmTimer = null;
  let isResetConfirming = false;
  let overdriveActiveTimer = null;

  // DOM references
  let fabEl = null;
  let fabCountEl = null;
  let toastStackEl = null;
  let backdropEl = null;
  let drawerEl = null;
  let progressLabelEl = null;
  let progressPctEl = null;
  let progressFillEl = null;
  let listEl = null;
  let resetBtnEl = null;
  let replayBtnEl = null;

  // Toast queue
  const toastQueue = [];
  let isShowingToast = false;

  // Easter egg trackers
  let konamiIndex = 0;
  let crestClicks = [];

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }

  function loadState() {
    const raw = safeStorageGet(STORAGE_KEY);
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const clean = {};
      for (const [id, ts] of Object.entries(parsed)) {
        if (ACH_MAP.has(id) && typeof ts === 'number' && Number.isFinite(ts)) {
          clean[id] = ts;
        }
      }
      return clean;
    } catch {
      return {};
    }
  }

  function saveState() {
    safeStorageSet(STORAGE_KEY, JSON.stringify(unlockedMap));
  }

  function formatTimestamp(ms) {
    try {
      const d = new Date(ms);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
    } catch {
      return 'UNLOCKED';
    }
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function isElementVisible(el) {
    if (!el || el.hidden) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    return el.getClientRects().length > 0;
  }

  function getUnlocked() {
    return Object.keys(unlockedMap);
  }

  function pulseFab() {
    if (!fabEl || prefersReducedMotion()) return;
    fabEl.classList.remove('ach-fab--pulse');
    void fabEl.offsetWidth;
    fabEl.classList.add('ach-fab--pulse');
  }

  function enqueueToast(ach) {
    if (!toastStackEl) return;
    toastQueue.push(ach);
    if (!isShowingToast) {
      drainToastQueue();
    }
  }

  function drainToastQueue() {
    if (!toastQueue.length || !toastStackEl) {
      isShowingToast = false;
      return;
    }
    isShowingToast = true;
    const ach = toastQueue.shift();

    const toast = document.createElement('button');
    toast.type = 'button';
    toast.className = `ach-toast${ach.secret ? ' ach-toast--secret' : ''}`;
    toast.setAttribute('aria-label', `Medal unlocked: ${ach.name}. Open medals drawer.`);
    toast.innerHTML = `
      <span class="ach-toast-badge">${ach.icon}</span>
      <span class="ach-toast-body">
        <span class="ach-toast-kicker">${ach.secret ? 'SECRET PROTOCOL UNLOCKED' : 'TELEMETRY MEDAL UNLOCKED'}</span>
        <span class="ach-toast-title">${ach.name}</span>
        <span class="ach-toast-desc">${ach.desc}</span>
      </span>
    `;

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      toast.classList.remove('is-visible');
      toast.classList.add('is-leaving');
      window.setTimeout(() => {
        toast.remove();
        drainToastQueue();
      }, 260);
    };

    toast.addEventListener('click', () => {
      dismiss();
      openDrawer();
    });

    toastStackEl.appendChild(toast);
    window.requestAnimationFrame(() => {
      toast.classList.add('is-visible');
    });

    window.setTimeout(dismiss, 4000);
  }

  function triggerOverdriveEffect() {
    try {
      window.MB?.playSfx?.('overdrive');
    } catch {
      // Ignore audio errors
    }

    const existing = document.querySelector('.ach-overdrive-overlay');
    if (existing) existing.remove();
    if (overdriveActiveTimer) {
      window.clearTimeout(overdriveActiveTimer);
      overdriveActiveTimer = null;
    }

    const overlay = document.createElement('div');
    overlay.className = 'ach-overdrive-overlay';
    overlay.setAttribute('aria-hidden', 'true');

    const flash = document.createElement('div');
    flash.className = 'ach-overdrive-flash';
    overlay.appendChild(flash);

    const scanlines = document.createElement('div');
    scanlines.className = 'ach-overdrive-scanlines';
    overlay.appendChild(scanlines);

    const banner = document.createElement('div');
    banner.className = 'ach-overdrive-banner';
    banner.innerHTML = `
      <div class="ach-overdrive-kicker">TELEMETRY LIMITER RELEASED // MAX OUTPUT</div>
      <div class="ach-overdrive-title">G00 1st. F∞; OVERDRIVE</div>
    `;
    overlay.appendChild(banner);

    if (!prefersReducedMotion()) {
      const palette = ['#5cf2eb', '#ff4fa3', '#f3c16c', '#a78bfa', '#f3f6fc'];
      const count = 48;
      const spread = Math.min(window.innerWidth, window.innerHeight) * 0.52;

      for (let i = 0; i < count; i += 1) {
        const p = document.createElement('span');
        p.className = 'ach-overdrive-particle';
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
        const dist = spread * (0.45 + Math.random() * 0.75);
        const tx = Math.cos(angle) * dist;
        const ty = Math.sin(angle) * dist;
        const size = 4 + Math.random() * 8;
        const dur = 1.25 + Math.random() * 1.05;
        const delay = Math.random() * 0.16;
        const rot = Math.round((Math.random() - 0.5) * 540);
        const color = palette[i % palette.length];

        p.style.setProperty('--ach-tx', `${tx.toFixed(1)}px`);
        p.style.setProperty('--ach-ty', `${ty.toFixed(1)}px`);
        p.style.setProperty('--ach-size', `${size.toFixed(1)}px`);
        p.style.setProperty('--ach-dur', `${dur.toFixed(2)}s`);
        p.style.setProperty('--ach-delay', `${delay.toFixed(2)}s`);
        p.style.setProperty('--ach-rot', `${rot}deg`);
        p.style.setProperty('--ach-color', color);
        p.style.setProperty('--ach-radius', i % 3 === 0 ? '999px' : '2px');
        overlay.appendChild(p);
      }
    }

    document.body.appendChild(overlay);
    overdriveActiveTimer = window.setTimeout(() => {
      overlay.remove();
      overdriveActiveTimer = null;
    }, 2550);
  }

  function renderUI() {
    const total = ACHIEVEMENTS.length;
    const count = Object.keys(unlockedMap).length;
    const pct = Math.round((count / total) * 100);

    if (fabCountEl) {
      fabCountEl.textContent = `${count}/${total}`;
    }
    if (fabEl) {
      fabEl.classList.toggle('ach-fab--complete', count === total);
      fabEl.setAttribute(
        'aria-label',
        `Telemetry Medals: ${count} of ${total} unlocked. Open drawer.`
      );
    }

    if (progressLabelEl) {
      progressLabelEl.textContent = `SYNC RATE // ${count} OF ${total} MEDALS`;
    }
    if (progressPctEl) {
      progressPctEl.textContent = `${pct}%`;
    }
    if (progressFillEl) {
      progressFillEl.style.width = `${pct}%`;
    }

    if (replayBtnEl) {
      replayBtnEl.hidden = !unlockedMap.overdrive_egg;
    }

    if (!listEl) return;
    listEl.innerHTML = '';

    for (const ach of ACHIEVEMENTS) {
      const unlockedAt = unlockedMap[ach.id];
      const isUnlocked = Boolean(unlockedAt);
      const card = document.createElement('article');
      card.className = `ach-card ${isUnlocked ? 'is-unlocked' : 'is-locked'}`;
      card.dataset.accent = ach.accent;

      const displayName = ach.secret && !isUnlocked ? 'CLASSIFIED // ???' : ach.name;
      const displayDesc = ach.secret && !isUnlocked ? ach.lockedDesc : ach.desc;
      const statusTag = isUnlocked ? 'UNLOCKED' : ach.secret ? 'SECRET' : 'LOCKED';
      const timeHtml = isUnlocked
        ? `<span class="ach-card-time">${formatTimestamp(unlockedAt)}</span>`
        : '<span>AWAITING TELEMETRY</span>';

      card.innerHTML = `
        <div class="ach-card-icon">${ach.icon}</div>
        <div class="ach-card-content">
          <div class="ach-card-head">
            <h3 class="ach-card-name">${displayName}</h3>
            <span class="ach-card-tag">${statusTag}</span>
          </div>
          <p class="ach-card-desc">${displayDesc}</p>
          <div class="ach-card-meta">
            <span>${ach.code}</span>
            ${timeHtml}
          </div>
        </div>
      `;
      listEl.appendChild(card);
    }
  }

  function unlock(id, options = {}) {
    const ach = ACH_MAP.get(id);
    if (!ach) return false;
    if (unlockedMap[id]) return false;

    unlockedMap[id] = Date.now();
    saveState();
    renderUI();

    if (!options.silent) {
      pulseFab();
      enqueueToast(ach);
    }

    if (id === 'overdrive_egg' && !options.skipEffect) {
      triggerOverdriveEffect();
    }

    return true;
  }

  function openDrawer() {
    if (!backdropEl || isDrawerOpen) return;
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : fabEl;
    isDrawerOpen = true;
    backdropEl.removeAttribute('inert');
    backdropEl.setAttribute('aria-hidden', 'false');
    backdropEl.classList.add('is-open');
    if (fabEl) fabEl.setAttribute('aria-expanded', 'true');

    const closeBtn = drawerEl?.querySelector('.ach-close');
    if (closeBtn instanceof HTMLElement) {
      closeBtn.focus();
    }
  }

  function closeDrawer() {
    if (!backdropEl || !isDrawerOpen) return;
    isDrawerOpen = false;
    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');
    backdropEl.setAttribute('inert', '');
    if (fabEl) fabEl.setAttribute('aria-expanded', 'false');
    clearResetConfirm();

    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function clearResetConfirm() {
    isResetConfirming = false;
    if (resetConfirmTimer) {
      window.clearTimeout(resetConfirmTimer);
      resetConfirmTimer = null;
    }
    if (resetBtnEl) {
      resetBtnEl.classList.remove('is-confirming');
      resetBtnEl.textContent = 'Reset Progress';
    }
  }

  function handleResetClick() {
    if (!isResetConfirming) {
      isResetConfirming = true;
      if (resetBtnEl) {
        resetBtnEl.classList.add('is-confirming');
        resetBtnEl.textContent = 'Confirm Reset?';
      }
      resetConfirmTimer = window.setTimeout(clearResetConfirm, 3200);
      return;
    }

    clearResetConfirm();
    unlockedMap = {};
    saveState();
    renderUI();
  }

  function buildDOM() {
    // Floating pill button
    fabEl = document.createElement('button');
    fabEl.type = 'button';
    fabEl.className = 'ach-fab';
    fabEl.setAttribute('aria-haspopup', 'dialog');
    fabEl.setAttribute('aria-expanded', 'false');
    fabEl.setAttribute('aria-controls', 'ach-drawer');
    fabEl.innerHTML = `
      <span class="ach-fab-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="9" r="5"/>
          <path d="M9 13.5L7.5 21l4.5-2.5L16.5 21 15 13.5"/>
        </svg>
      </span>
      <span class="ach-fab-label">MEDALS</span>
      <span class="ach-fab-count">0/${ACHIEVEMENTS.length}</span>
    `;
    fabCountEl = fabEl.querySelector('.ach-fab-count');
    fabEl.addEventListener('click', () => {
      if (isDrawerOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    // Toast stack
    toastStackEl = document.createElement('div');
    toastStackEl.className = 'ach-toast-stack';
    toastStackEl.setAttribute('aria-live', 'polite');
    toastStackEl.setAttribute('aria-atomic', 'true');

    // Slide-over drawer backdrop & dialog
    backdropEl = document.createElement('div');
    backdropEl.className = 'ach-backdrop';
    backdropEl.setAttribute('aria-hidden', 'true');
    backdropEl.setAttribute('inert', '');

    backdropEl.innerHTML = `
      <div id="ach-drawer" class="ach-drawer" role="dialog" aria-modal="true" aria-labelledby="ach-drawer-title">
        <header class="ach-header">
          <div class="ach-header-top">
            <div>
              <p class="ach-kicker">TELEMETRY // ACHIEVEMENT LOG</p>
              <h2 id="ach-drawer-title" class="ach-title">Telemetry Medals</h2>
              <p class="ach-subtitle">ミホノブルボン実績テレメトリ</p>
            </div>
            <button type="button" class="ach-close" aria-label="Close telemetry medals drawer">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                <path d="M6 6l12 12M18 6L6 18"/>
              </svg>
            </button>
          </div>
          <div class="ach-progress-wrap">
            <div class="ach-progress-meta">
              <span class="ach-progress-label">SYNC RATE // 0 OF ${ACHIEVEMENTS.length} MEDALS</span>
              <span class="ach-progress-pct">0%</span>
            </div>
            <div class="ach-progress-track" aria-hidden="true">
              <div class="ach-progress-fill"></div>
            </div>
          </div>
        </header>
        <div class="ach-list"></div>
        <footer class="ach-footer">
          <span class="ach-footer-hint">LOCAL STORAGE SYNC</span>
          <div class="ach-footer-actions">
            <button type="button" class="ach-btn ach-btn--overdrive" hidden>Overdrive</button>
            <button type="button" class="ach-btn ach-btn--danger">Reset Progress</button>
          </div>
        </footer>
      </div>
    `;

    drawerEl = backdropEl.querySelector('#ach-drawer');
    progressLabelEl = backdropEl.querySelector('.ach-progress-label');
    progressPctEl = backdropEl.querySelector('.ach-progress-pct');
    progressFillEl = backdropEl.querySelector('.ach-progress-fill');
    listEl = backdropEl.querySelector('.ach-list');
    resetBtnEl = backdropEl.querySelector('.ach-btn--danger');
    replayBtnEl = backdropEl.querySelector('.ach-btn--overdrive');

    const closeBtn = backdropEl.querySelector('.ach-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeDrawer);
    }

    backdropEl.addEventListener('click', (e) => {
      if (e.target === backdropEl) {
        closeDrawer();
      }
    });

    if (resetBtnEl) {
      resetBtnEl.addEventListener('click', handleResetClick);
    }

    if (replayBtnEl) {
      replayBtnEl.addEventListener('click', () => {
        closeDrawer();
        triggerOverdriveEffect();
      });
    }

    document.body.appendChild(fabEl);
    document.body.appendChild(toastStackEl);
    document.body.appendChild(backdropEl);
  }

  function checkPersistedSignals(silent = false) {
    if (Number(safeStorageGet('mb_salute_count_v1')) > 0) {
      unlock('salute', { silent });
    }
    if (Number(safeStorageGet('mb_gate_attempts')) > 0) {
      unlock('gate_ace', { silent });
    }
    if (Number(safeStorageGet('mb_ritto_total_m')) > 0) {
      unlock('ritto_iron', { silent });
    }
    const quizSummary = document.getElementById('quiz-summary');
    if (quizSummary && isElementVisible(quizSummary)) {
      unlock('certified', { silent });
    }
  }

  function handleOverdriveTrigger() {
    const newlyUnlocked = unlock('overdrive_egg', { skipEffect: true });
    triggerOverdriveEffect();
    return newlyUnlocked;
  }

  function bindObserversAndListeners() {
    // Global click delegation for interactive modules & .crest Easter Egg
    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      // 1. Salute button
      if (target.closest('#salute-btn')) {
        unlock('salute');
      }

      // 2. Outfit / HUD switcher (only on direct user clicks)
      if (e.isTrusted && target.closest('[data-outfit]')) {
        unlock('hud_sync');
      }

      // 3. Voice Deck interaction (play chime or filter quotes)
      if (
        target.closest('#voice-deck-root') &&
        target.closest('button, [role="button"], input, select, label')
      ) {
        unlock('voice_log');
      }

      // 4. Stamina Calculator interaction
      if (
        target.closest('#stamina-calc-root') &&
        target.closest('button, [role="button"], input, select, label')
      ) {
        unlock('stamina_pro');
      }

      // 5. Gate Reaction Game — check localStorage right after click settles
      if (target.closest('#gate-game-root')) {
        window.setTimeout(() => {
          if (Number(safeStorageGet('mb_gate_attempts')) > 0) {
            unlock('gate_ace');
          }
        }, 80);
      }

      // 6. Ritto Slope Drill — starting or interacting with a climb
      if (
        target.closest('#ritto-drill-root') &&
        target.closest('button, [role="button"]')
      ) {
        unlock('ritto_iron');
      }

      // 7. Quiz summary fallback visibility check on click
      if (!unlockedMap.certified) {
        window.setTimeout(() => {
          const summary = document.getElementById('quiz-summary');
          if (summary && isElementVisible(summary)) {
            unlock('certified');
          }
        }, 60);
      }

      // 8. Secret Easter Egg: 5 rapid clicks on .crest wordmark emblem
      if (target.closest('.crest')) {
        const now = Date.now();
        crestClicks = crestClicks.filter((ts) => now - ts < 2200);
        crestClicks.push(now);
        if (crestClicks.length >= 3) {
          e.preventDefault();
        }
        if (crestClicks.length >= 5) {
          crestClicks = [];
          handleOverdriveTrigger();
        }
      }
    });

    // Input & change delegation for sliders / selects / filters
    const handleFormInteraction = (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;

      if (target.closest('#voice-deck-root')) {
        unlock('voice_log');
      }
      if (target.closest('#stamina-calc-root')) {
        unlock('stamina_pro');
      }
    };
    document.addEventListener('input', handleFormInteraction);
    document.addEventListener('change', handleFormInteraction);

    // Custom events from site modules
    const onHudChange = (e) => {
      if (e?.detail?.initial) return;
      unlock('hud_sync');
    };
    window.addEventListener('mb:hudchange', onHudChange);
    document.addEventListener('mb:hudchange', onHudChange);

    const onSalute = () => unlock('salute');
    document.addEventListener('mb:salute', onSalute);

    const onQuizComplete = () => unlock('certified');
    window.addEventListener('MBQuizComplete', onQuizComplete);
    document.addEventListener('MBQuizComplete', onQuizComplete);

    const onGateComplete = () => unlock('gate_ace');
    window.addEventListener('mb:gatecomplete', onGateComplete);
    document.addEventListener('mb:gatecomplete', onGateComplete);
    window.addEventListener('MBGateComplete', onGateComplete);

    // Keyboard: Escape to close drawer, Konami code for Overdrive, Gate spacebar check
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
        return;
      }

      // Check gate launch via keyboard (e.g., Space/Enter in gate drill)
      if (!unlockedMap.gate_ace) {
        const active = document.activeElement;
        if (active instanceof Element && active.closest('#gate-game-root')) {
          window.setTimeout(() => {
            if (Number(safeStorageGet('mb_gate_attempts')) > 0) {
              unlock('gate_ace');
            }
          }, 80);
        }
      }

      // Skip Konami matching when typing in text inputs
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }

      const expected = KONAMI_SEQ[konamiIndex];
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === expected) {
        konamiIndex += 1;
        if (konamiIndex === KONAMI_SEQ.length) {
          konamiIndex = 0;
          handleOverdriveTrigger();
        }
      } else {
        konamiIndex = key === KONAMI_SEQ[0] ? 1 : 0;
      }
    });

    // MutationObservers for #gate-game-root, #ritto-drill-root, and #quiz-summary
    if (typeof MutationObserver === 'function') {
      const gateRoot = document.getElementById('gate-game-root');
      if (gateRoot) {
        const gateObserver = new MutationObserver(() => {
          if (!unlockedMap.gate_ace && Number(safeStorageGet('mb_gate_attempts')) > 0) {
            unlock('gate_ace');
          }
        });
        gateObserver.observe(gateRoot, { childList: true, subtree: true, characterData: true });
      }

      const rittoRoot = document.getElementById('ritto-drill-root');
      if (rittoRoot) {
        const rittoObserver = new MutationObserver(() => {
          if (!unlockedMap.ritto_iron && Number(safeStorageGet('mb_ritto_total_m')) > 0) {
            unlock('ritto_iron');
          }
        });
        rittoObserver.observe(rittoRoot, { childList: true, subtree: true, characterData: true });
      }

      const quizSummary = document.getElementById('quiz-summary');
      if (quizSummary) {
        const quizObserver = new MutationObserver(() => {
          if (!unlockedMap.certified && isElementVisible(quizSummary)) {
            unlock('certified');
          }
        });
        quizObserver.observe(quizSummary, {
          attributes: true,
          attributeFilter: ['hidden', 'style', 'class'],
        });
      }
    }
  }

  function init() {
    if (isInitialized) return;
    isInitialized = true;

    unlockedMap = loadState();
    buildDOM();
    // Silently backfill any already-earned localStorage progress on first load
    checkPersistedSignals(true);
    renderUI();
    bindObserversAndListeners();
  }

  // Expose public API immediately so other modules can call it safely
  window.MBAchievements = {
    unlock: (id) => unlock(id),
    openDrawer,
    closeDrawer,
    getUnlocked,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
