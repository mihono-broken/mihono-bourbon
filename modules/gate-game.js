(() => {
  'use strict';

  const STORAGE_KEYS = {
    best: 'mb_gate_best_ms',
    streak: 'mb_gate_streak',
    attempts: 'mb_gate_attempts',
  };

  function playSfx(name) {
    try {
      window.MB?.playSfx?.(name);
    } catch {
      /* ignore audio errors */
    }
  }

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : raw;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      if (value === null || value === undefined) {
        window.localStorage.removeItem(key);
      } else {
        window.localStorage.setItem(key, String(value));
      }
    } catch {
      /* ignore storage errors */
    }
  }

  function loadStats() {
    const rawBest = parseInt(readStorage(STORAGE_KEYS.best, ''), 10);
    const rawStreak = parseInt(readStorage(STORAGE_KEYS.streak, '0'), 10);
    let attempts = [];
    try {
      const parsed = JSON.parse(readStorage(STORAGE_KEYS.attempts, '[]'));
      if (Array.isArray(parsed)) {
        attempts = parsed.slice(0, 5);
      }
    } catch {
      attempts = [];
    }

    return {
      bestMs: Number.isFinite(rawBest) && rawBest > 0 ? rawBest : null,
      streak: Number.isFinite(rawStreak) && rawStreak >= 0 ? rawStreak : 0,
      attempts,
    };
  }

  function saveStats(stats) {
    writeStorage(STORAGE_KEYS.best, stats.bestMs);
    writeStorage(STORAGE_KEYS.streak, stats.streak);
    writeStorage(STORAGE_KEYS.attempts, JSON.stringify(stats.attempts.slice(0, 5)));
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      Boolean(el.isContentEditable)
    );
  }

  function initGateGame() {
    const root = document.getElementById('gate-game-root');
    if (!root || root.dataset.gateInitialized === 'true') return;
    root.dataset.gateInitialized = 'true';

    root.innerHTML = `
      <article class="panel gate-panel" role="region" aria-labelledby="gate-game-heading">
        <div class="panel-header">
          <span class="panel-kicker" id="gate-game-heading">MODULE 04 // STARTING GATE REFLEX</span>
          <span class="status-tag gate-status-badge" id="gate-status-badge" data-state="standby" aria-live="polite">GATE STANDBY</span>
        </div>

        <div class="gate-layout">
          <div class="gate-stage">
            <div class="gate-light-bar" role="img" aria-label="Five starting gate telemetry lights">
              <div class="gate-lamp" data-lamp="0" data-lit="off"><span class="gate-lamp-bulb"></span><span class="gate-lamp-label">G-01</span></div>
              <div class="gate-lamp" data-lamp="1" data-lit="off"><span class="gate-lamp-bulb"></span><span class="gate-lamp-label">G-02</span></div>
              <div class="gate-lamp" data-lamp="2" data-lit="off"><span class="gate-lamp-bulb"></span><span class="gate-lamp-label">G-03</span></div>
              <div class="gate-lamp" data-lamp="3" data-lit="off"><span class="gate-lamp-bulb"></span><span class="gate-lamp-label">G-04</span></div>
              <div class="gate-lamp" data-lamp="4" data-lit="off"><span class="gate-lamp-bulb"></span><span class="gate-lamp-label">G-05</span></div>
            </div>

            <div class="gate-signal-strip" id="gate-signal-strip" data-state="standby" aria-live="polite">
              <span id="gate-signal-text">LOAD INTO GATE // PRESS PAD OR SPACE TO ARM SEQUENCE</span>
              <span class="gate-kbd">SPACE</span>
            </div>

            <button
              type="button"
              class="gate-launch-pad"
              id="gate-launch-pad"
              data-state="standby"
              aria-describedby="gate-signal-text gate-verdict"
            >
              <span class="gate-pad-title" id="gate-pad-title">ARM STARTING GATE</span>
              <span class="gate-pad-sub" id="gate-pad-sub">CLICK / TAP OR PRESS [SPACE] TO BEGIN SEQUENCE</span>
            </button>
          </div>

          <div class="gate-telemetry">
            <div class="gate-readout-primary">
              <span class="gate-readout-label">REACTION TELEMETRY</span>
              <div class="gate-ms-value" id="gate-ms-value" data-tier="standby">--- ms</div>
              <div class="gate-verdict" id="gate-verdict" data-tier="standby" aria-live="polite">
                Awaiting gate lock. Hold steady until all 5 lamps flash cyan-green.
              </div>
            </div>

            <div class="gate-stats-grid">
              <div class="gate-stat-box">
                <span>BEST LAUNCH</span>
                <strong id="gate-best-ms">-- ms</strong>
              </div>
              <div class="gate-stat-box">
                <span>CLEAN STREAK</span>
                <strong id="gate-streak">0</strong>
              </div>
            </div>

            <div class="gate-history">
              <div class="gate-history-head">
                <span class="gate-readout-label">LAST 5 ATTEMPTS</span>
                <button type="button" class="gate-reset-btn" id="gate-reset-btn">CLEAR LOG</button>
              </div>
              <div class="gate-history-pills" id="gate-history-pills" aria-live="polite"></div>
            </div>
          </div>
        </div>
      </article>
    `;

    const statusBadge = root.querySelector('#gate-status-badge');
    const signalStrip = root.querySelector('#gate-signal-strip');
    const signalText = root.querySelector('#gate-signal-text');
    const launchPad = root.querySelector('#gate-launch-pad');
    const padTitle = root.querySelector('#gate-pad-title');
    const padSub = root.querySelector('#gate-pad-sub');
    const msValue = root.querySelector('#gate-ms-value');
    const verdictEl = root.querySelector('#gate-verdict');
    const bestMsEl = root.querySelector('#gate-best-ms');
    const streakEl = root.querySelector('#gate-streak');
    const historyPillsEl = root.querySelector('#gate-history-pills');
    const resetBtn = root.querySelector('#gate-reset-btn');
    const lamps = Array.from(root.querySelectorAll('.gate-lamp'));

    let stats = loadStats();
    let phase = 'standby'; // 'standby' | 'armed' | 'go' | 'result'
    let goTimestamp = 0;
    let activeTimers = [];

    function clearTimers() {
      activeTimers.forEach((id) => window.clearTimeout(id));
      activeTimers = [];
    }

    function setLamps(mode) {
      lamps.forEach((lamp) => {
        lamp.dataset.lit = mode;
      });
    }

    function renderStats() {
      bestMsEl.textContent = stats.bestMs !== null ? `${stats.bestMs} ms` : '-- ms';
      streakEl.textContent = String(stats.streak);

      historyPillsEl.innerHTML = '';
      if (!stats.attempts.length) {
        const empty = document.createElement('span');
        empty.className = 'gate-pill';
        empty.textContent = 'NO LAUNCH DATA YET';
        historyPillsEl.appendChild(empty);
        return;
      }

      stats.attempts.slice(0, 5).forEach((entry) => {
        const pill = document.createElement('span');
        pill.className = 'gate-pill';
        pill.dataset.tier = entry.tier || 'standard';
        pill.textContent = entry.ms === null ? 'FAULT' : `${entry.ms}ms`;
        historyPillsEl.appendChild(pill);
      });
    }

    function setVisualState({
      badgeText,
      state,
      signal,
      title,
      sub,
      msText,
      verdict,
      tier,
    }) {
      statusBadge.textContent = badgeText;
      statusBadge.dataset.state = state;
      signalStrip.dataset.state = state;
      signalText.textContent = signal;
      launchPad.dataset.state = state;
      padTitle.textContent = title;
      padSub.textContent = sub;

      if (msText !== undefined) {
        msValue.textContent = msText;
      }
      if (tier !== undefined) {
        msValue.dataset.tier = tier;
        verdictEl.dataset.tier = tier;
      }
      if (verdict !== undefined) {
        verdictEl.textContent = verdict;
      }
    }

    function startSequence() {
      clearTimers();
      phase = 'armed';
      goTimestamp = 0;
      setLamps('off');
      playSfx('click');

      setVisualState({
        badgeText: 'ARMED — HOLD',
        state: 'armed',
        signal: 'GATE LOCKED // HOLD POSITION — WAIT FOR CYAN-GREEN FLASH',
        title: 'HOLD STEADY...',
        sub: 'DO NOT LAUNCH BEFORE GREEN LIGHT',
        msText: '... ms',
        verdict: 'Arming starting gate lamps. Keep eyes locked on the signal bar.',
        tier: 'standby',
      });

      // Arm 5 LEDs sequentially: 1-3 red, 4-5 amber
      const stepDelay = 210;
      lamps.forEach((lamp, idx) => {
        const timerId = window.setTimeout(() => {
          if (phase !== 'armed') return;
          lamp.dataset.lit = idx < 3 ? 'red' : 'amber';
          playSfx('click');
        }, idx * stepDelay + 60);
        activeTimers.push(timerId);
      });

      // Random 1.4s - 3.6s hold after the 5th lamp locks
      const armDuration = lamps.length * stepDelay + 60;
      const randomHold = 1400 + Math.random() * 2200;

      const goTimer = window.setTimeout(() => {
        if (phase !== 'armed') return;
        phase = 'go';
        goTimestamp = performance.now();
        setLamps('green');
        playSfx('confirm');

        setVisualState({
          badgeText: 'GREEN LIGHT!',
          state: 'go',
          signal: 'GATE OPEN // LAUNCH!',
          title: 'LAUNCH NOW!',
          sub: 'TAP PAD OR HIT [SPACE] IMMEDIATELY',
        });
      }, armDuration + randomHold);

      activeTimers.push(goTimer);
    }

    function triggerFalseStart() {
      clearTimers();
      phase = 'result';
      setLamps('fault');
      playSfx('alert');

      stats.streak = 0;
      stats.attempts.unshift({ ms: null, tier: 'false' });
      stats.attempts = stats.attempts.slice(0, 5);
      saveStats(stats);
      renderStats();

      setVisualState({
        badgeText: 'FALSE START',
        state: 'false',
        signal: 'FALSE START DETECTED // GATE RE-LOCK REQUIRED',
        title: 'RETRY GATE',
        sub: 'CLICK / TAP OR PRESS [SPACE] TO RE-ARM',
        msText: 'FAULT',
        verdict: 'RUSHED / FALSE START — CALM DOWN, UNIT MB',
        tier: 'false',
      });
    }

    function recordLaunch() {
      const elapsed = Math.max(1, Math.round(performance.now() - goTimestamp));
      clearTimers();
      phase = 'result';

      let tier = 'standard';
      let badgeText = 'STANDARD BREAK';
      let visualState = 'clean';
      let verdict = 'STANDARD BREAK';
      let isClean = true;

      if (elapsed < 175) {
        tier = 'overdrive';
        badgeText = 'G00 1st. F∞;';
        visualState = 'overdrive';
        verdict = 'G00 1st. F∞; TRIGGERED (EARLY LEAD)';
        playSfx('overdrive');
      } else if (elapsed <= 245) {
        tier = 'clean';
        badgeText = 'CLEAN LAUNCH';
        visualState = 'clean';
        verdict = 'CLEAN FRONT-RUNNER LAUNCH';
        playSfx('confirm');
      } else if (elapsed <= 340) {
        tier = 'standard';
        badgeText = 'STANDARD BREAK';
        visualState = 'clean';
        verdict = 'STANDARD BREAK';
        playSfx('confirm');
      } else {
        tier = 'late';
        badgeText = 'LATE START';
        visualState = 'late';
        verdict = 'LATE START (出遅れ) — PACE COMPROMISED';
        isClean = false;
        playSfx('alert');
      }

      if (isClean) {
        stats.streak += 1;
      } else {
        stats.streak = 0;
      }

      if (stats.bestMs === null || elapsed < stats.bestMs) {
        stats.bestMs = elapsed;
      }

      stats.attempts.unshift({ ms: elapsed, tier });
      stats.attempts = stats.attempts.slice(0, 5);
      saveStats(stats);
      renderStats();

      setVisualState({
        badgeText,
        state: visualState,
        signal: `LAUNCH RECORDED: ${elapsed}ms // PRESS PAD OR SPACE FOR NEXT RUN`,
        title: 'RUN AGAIN',
        sub: 'CLICK / TAP OR PRESS [SPACE] TO RE-ARM',
        msText: `${elapsed} ms`,
        verdict,
        tier,
      });
    }

    function handleAction() {
      if (phase === 'standby' || phase === 'result') {
        startSequence();
      } else if (phase === 'armed') {
        triggerFalseStart();
      } else if (phase === 'go') {
        recordLaunch();
      }
    }

    // Use pointerdown for zero-latency reflex capture on mouse & touch
    launchPad.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      launchPad.focus({ preventScroll: true });
      handleAction();
    });

    // Keyboard Enter support when launch pad is focused
    launchPad.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.repeat) {
        e.preventDefault();
        handleAction();
      }
    });

    // Global Space shortcut when armed/green or when focus is inside the gate module
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' && e.key !== ' ') return;
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (isEditableTarget(document.activeElement)) return;

      const isActiveRun = phase === 'armed' || phase === 'go';
      const isFocusedInside = root.contains(document.activeElement);
      if (!isActiveRun && !isFocusedInside) return;

      e.preventDefault();
      handleAction();
    });

    resetBtn.addEventListener('click', () => {
      clearTimers();
      phase = 'standby';
      setLamps('off');
      stats = { bestMs: null, streak: 0, attempts: [] };
      saveStats(stats);
      renderStats();
      playSfx('click');

      setVisualState({
        badgeText: 'GATE STANDBY',
        state: 'standby',
        signal: 'LOAD INTO GATE // PRESS PAD OR SPACE TO ARM SEQUENCE',
        title: 'ARM STARTING GATE',
        sub: 'CLICK / TAP OR PRESS [SPACE] TO BEGIN SEQUENCE',
        msText: '--- ms',
        verdict: 'Telemetry log cleared. Ready for starting gate calibration.',
        tier: 'standby',
      });
    });

    renderStats();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGateGame);
  } else {
    initGateGame();
  }
})();
