(() => {
  'use strict';

  const STORAGE_BEST = 'mb_appliance_best';
  const STORAGE_SAVED = 'mb_appliance_saved';
  const SHIFT_SECONDS = 30.0;
  const MAX_BREAKER = 3;
  const MAX_COMBO = 5;

  const APPLIANCES = [
    {
      id: 'microwave',
      name: 'Microwave',
      saveMsg: 'Microwave stabilized — carrot bento remains un-vaporized!',
      fryMsg: 'Microwave shorted out! The lounge smells like ozone and steamed carrots.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="6" y="12" width="36" height="24" rx="3"/>
        <rect x="10" y="16" width="20" height="16" rx="1.5"/>
        <path d="M15 24c1.5-2.5 3.5-2.5 5 0s3.5 2.5 5 0"/>
        <circle cx="36" cy="19" r="1.5" fill="currentColor"/>
        <circle cx="36" cy="24" r="1.5" fill="currentColor"/>
        <line x1="34" y1="29" x2="38" y2="29"/>
      </svg>`,
    },
    {
      id: 'rice-cooker',
      name: 'Rice Cooker',
      saveMsg: 'Rice Cooker stabilized — dinner rations for the entire dorm saved!',
      fryMsg: 'Rice Cooker fried! Special Week has declared a Level-5 emergency.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M11 20h26v13a7 7 0 0 1-7 7H18a7 7 0 0 1-7-7V20z"/>
        <path d="M13 20c0-5 5-8 11-8s11 3 11 8"/>
        <path d="M20 12V9h8v3"/>
        <line x1="8" y1="22" x2="11" y2="22"/>
        <line x1="37" y1="22" x2="40" y2="22"/>
        <rect x="19" y="26" width="10" height="6" rx="1.5"/>
      </svg>`,
    },
    {
      id: 'vending-machine',
      name: 'Vending Machine',
      saveMsg: 'Vending Machine stabilized — Hachimii stock safely chilled!',
      fryMsg: 'Vending Machine sparked out! Free lukewarm sports drinks everywhere.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="11" y="6" width="26" height="36" rx="3"/>
        <rect x="15" y="10" width="12" height="17" rx="1.5"/>
        <line x1="15" y1="16" x2="27" y2="16"/>
        <line x1="15" y1="21.5" x2="27" y2="21.5"/>
        <rect x="30" y="12" width="3.5" height="9" rx="1"/>
        <rect x="15" y="31" width="18" height="6" rx="1.5"/>
      </svg>`,
    },
    {
      id: 'game-console',
      name: 'Game Console',
      saveMsg: 'Game Console stabilized — Bourbon’s undefeated arcade streak preserved!',
      fryMsg: 'Game Console fried! Someone forgot to save before the boss fight.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M14 17h20a8 8 0 0 1 7.8 9.7l-1.3 6.2A4.5 4.5 0 0 1 36.1 36a4.5 4.5 0 0 1-3.6-1.8l-2.3-3.2H17.8l-2.3 3.2A4.5 4.5 0 0 1 11.9 36a4.5 4.5 0 0 1-4.4-3.1l-1.3-6.2A8 8 0 0 1 14 17z"/>
        <line x1="15" y1="21.5" x2="15" y2="27.5"/>
        <line x1="12" y1="24.5" x2="18" y2="24.5"/>
        <circle cx="31.5" cy="23" r="1.4" fill="currentColor"/>
        <circle cx="35" cy="26" r="1.4" fill="currentColor"/>
      </svg>`,
    },
    {
      id: 'tracen-server',
      name: 'Tracen Server',
      saveMsg: 'Tracen Server stabilized — game maintenance averted!',
      fryMsg: 'Tracen Server melted down! Emergency apologems incoming.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="9" y="8" width="30" height="10" rx="2"/>
        <rect x="9" y="20" width="30" height="10" rx="2"/>
        <rect x="9" y="32" width="30" height="8" rx="2"/>
        <circle cx="14.5" cy="13" r="1.4" fill="currentColor"/>
        <circle cx="14.5" cy="25" r="1.4" fill="currentColor"/>
        <circle cx="14.5" cy="36" r="1.4" fill="currentColor"/>
        <line x1="21" y1="13" x2="34" y2="13"/>
        <line x1="21" y1="25" x2="34" y2="25"/>
        <line x1="21" y1="36" x2="34" y2="36"/>
      </svg>`,
    },
    {
      id: 'coffee-maker',
      name: 'Coffee Maker',
      saveMsg: 'Coffee Maker stabilized — Manhattan Cafe nods in quiet approval.',
      fryMsg: 'Coffee Maker shorted out! Trainers are running on pure panic.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10 10h28v7H18v21h20v3H10V10z"/>
        <path d="M21 23h13v9a5 5 0 0 1-5 5h-3a5 5 0 0 1-5-5v-9z"/>
        <path d="M34 25h3a3 3 0 0 1 0 6h-3"/>
        <line x1="25" y1="17" x2="25" y2="20"/>
        <line x1="30" y1="17" x2="30" y2="20"/>
      </svg>`,
    },
    {
      id: 'lounge-tv',
      name: 'Lounge TV',
      saveMsg: 'Lounge TV stabilized — G1 race replay signal locked!',
      fryMsg: 'Lounge TV went full static! Right before the final homestretch.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="7" y="10" width="34" height="23" rx="3"/>
        <line x1="18" y1="39" x2="30" y2="39"/>
        <line x1="24" y1="33" x2="24" y2="39"/>
        <path d="M16 19l4 4-4 4"/>
        <line x1="23" y1="27" x2="31" y2="27"/>
      </svg>`,
    },
    {
      id: 'smart-fridge',
      name: 'Smart Fridge',
      saveMsg: 'Smart Fridge stabilized — pudding reserves remain at 3°C!',
      fryMsg: 'Smart Fridge rebooted into defrost mode! Rescue the parfaits!',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="13" y="6" width="22" height="36" rx="3"/>
        <line x1="13" y1="21" x2="35" y2="21"/>
        <line x1="17.5" y1="12" x2="17.5" y2="16.5"/>
        <line x1="17.5" y1="25.5" x2="17.5" y2="32"/>
        <rect x="24" y="11" width="7" height="6" rx="1"/>
      </svg>`,
    },
    {
      id: 'wifi-router',
      name: 'Wi-Fi Router',
      saveMsg: 'Wi-Fi Router stabilized — dorm ping restored to 9ms!',
      fryMsg: 'Wi-Fi Router fried! The entire east wing just lost signal.',
      icon: `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <rect x="8" y="27" width="32" height="11" rx="2.5"/>
        <line x1="15" y1="27" x2="15" y2="14"/>
        <line x1="33" y1="27" x2="33" y2="14"/>
        <path d="M19 16a7 7 0 0 1 10 0"/>
        <path d="M21.5 19.5a3.5 3.5 0 0 1 5 0"/>
        <circle cx="14" cy="32.5" r="1.4" fill="currentColor"/>
        <circle cx="20" cy="32.5" r="1.4" fill="currentColor"/>
        <line x1="27" y1="32.5" x2="35" y2="32.5"/>
      </svg>`,
    },
  ];

  const SPARK_SVG = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z"/></svg>`;

  function readInt(key) {
    try {
      const raw = window.localStorage.getItem(key);
      const parsed = parseInt(raw || '0', 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch (_) {
      return 0;
    }
  }

  function writeInt(key, value) {
    try {
      window.localStorage.setItem(key, String(Math.max(0, Math.floor(value))));
    } catch (_) {
      // Storage unavailable (private mode or quota)
    }
  }

  function playSfx(name) {
    try {
      window.MB?.playSfx?.(name);
    } catch (_) {
      // Ignore audio errors
    }
  }

  function computeRank(score, friedCount) {
    if (friedCount >= MAX_BREAKER) return 'BLACKOUT // FUSE BLOWN';
    if (score >= 4500 && friedCount === 0) return 'S-RANK // CYBER CONTAINMENT ACE';
    if (score >= 3000) return 'A-RANK // SURGE GUARDIAN';
    if (score >= 1600) return 'B-RANK // DORM TECHNICIAN';
    return 'C-RANK // FUSE WATCHER';
  }

  function mountApplianceGame(root) {
    if (!root || root.dataset.agInit === '1') return;
    root.dataset.agInit = '1';

    let bestScore = readInt(STORAGE_BEST);
    let totalSaved = readInt(STORAGE_SAVED);

    const state = {
      phase: 'idle', // 'idle' | 'running' | 'ended'
      score: 0,
      combo: 1,
      maxCombo: 1,
      savedThisRun: 0,
      friedCount: 0,
      timeLeft: SHIFT_SECONDS,
      startTs: 0,
      lastTs: 0,
      nextSpawnAt: 0,
      rafId: 0,
      tiles: APPLIANCES.map((app) => ({
        app,
        status: 'calm', // 'calm' | 'warning' | 'critical' | 'stabilized' | 'misclick' | 'fried'
        fuseTotal: 0,
        fuseLeft: 0,
        flashUntil: 0,
      })),
    };

    root.innerHTML = `
      <section class="ag-panel" data-state="idle" aria-labelledby="ag-title">
        <header class="ag-header">
          <div class="ag-heading-group">
            <div class="ag-eyebrow">
              <span class="ag-eyebrow-dot" aria-hidden="true"></span>
              <span>MODULE 06 // APPLIANCE CONTAINMENT</span>
            </div>
            <h2 class="ag-title" id="ag-title">
              Appliance Meltdown Defense
              <span class="ag-title-jp">家電暴走防衛</span>
            </h2>
            <p class="ag-premise">
              Mihono Bourbon just walked through the Tracen dorm lounge! Her mysterious anti-electronics aura is
              causing appliances to spark and short-circuit. Tap sparking units to stabilize them before 3 fry.
            </p>
          </div>
          <div class="ag-records" aria-label="Lifetime records">
            <div class="ag-record-chip">
              <span class="ag-record-label">Best Score</span>
              <span class="ag-record-val" data-ag-best>${bestScore.toLocaleString()}</span>
            </div>
            <div class="ag-record-chip ag-record-chip--saved">
              <span class="ag-record-label">Total Saved</span>
              <span class="ag-record-val" data-ag-saved>${totalSaved.toLocaleString()}</span>
            </div>
          </div>
        </header>

        <div class="ag-telemetry" role="group" aria-label="Live telemetry">
          <div class="ag-stat">
            <span class="ag-stat-label">Score</span>
            <span class="ag-stat-value ag-stat-value--score" data-ag-score>0</span>
          </div>
          <div class="ag-stat">
            <span class="ag-stat-label">Combo</span>
            <span class="ag-stat-value ag-stat-value--combo" data-ag-combo data-hot="false">×1</span>
          </div>
          <div class="ag-stat">
            <span class="ag-stat-label">Time Left</span>
            <span class="ag-stat-value ag-stat-value--time" data-ag-time data-low="false">30.0s</span>
          </div>
          <div class="ag-stat">
            <span class="ag-stat-label">Integrity</span>
            <div class="ag-breaker-row">
              <span class="ag-breaker-text" data-ag-breaker>3 / 3 BREAKER</span>
              <span class="ag-breaker-pips" aria-hidden="true">
                <span class="ag-pip" data-ag-pip="0" data-blown="false"></span>
                <span class="ag-pip" data-ag-pip="1" data-blown="false"></span>
                <span class="ag-pip" data-ag-pip="2" data-blown="false"></span>
              </span>
            </div>
          </div>
        </div>

        <div class="ag-ticker" data-ag-ticker data-tone="info" role="status" aria-live="polite">
          <span class="ag-ticker-tag" data-ag-ticker-tag>STANDBY</span>
          <span class="ag-ticker-msg" data-ag-ticker-msg>Dormitory electrical grid nominal. Awaiting Bourbon proximity alert...</span>
        </div>

        <div class="ag-arena">
          <div class="ag-grid" data-ag-grid role="group" aria-label="Tracen dorm appliance grid">
            ${APPLIANCES.map(
              (app, idx) => `
              <button
                type="button"
                class="ag-tile"
                data-ag-tile="${idx}"
                data-status="calm"
                aria-label="${app.name}: calm"
                disabled
              >
                <span class="ag-tile-status" data-ag-tile-status>OK</span>
                <span class="ag-tile-sparks" aria-hidden="true">
                  <span class="ag-spark-1">${SPARK_SVG}</span>
                  <span class="ag-spark-2">${SPARK_SVG}</span>
                </span>
                <span class="ag-tile-icon">${app.icon}</span>
                <span class="ag-tile-name">${app.name}</span>
                <span class="ag-fuse-track" aria-hidden="true">
                  <span class="ag-fuse-fill" data-ag-fuse></span>
                </span>
              </button>
            `
            ).join('')}
          </div>

          <div class="ag-overlay" data-ag-overlay>
            <div class="ag-overlay-card" data-ag-overlay-card>
              <span class="ag-overlay-badge">SHIFT BRIEFING // 30.0S</span>
              <h3 class="ag-overlay-title">Contain the Surge</h3>
              <p class="ag-overlay-desc">
                Click or tap sparking appliances to score <strong>+100 × combo</strong> (up to ×5).
                Avoid calm units — misclicks reset your combo. Three fried appliances trigger a
                <strong>DORMITORY BLACKOUT</strong>.
              </p>
              <button type="button" class="ag-btn" data-ag-start>Start 30s Shift</button>
            </div>
          </div>
        </div>

        <footer class="ag-footer">
          <div class="ag-legend" aria-label="Status legend">
            <span class="ag-legend-item"><span class="ag-swatch ag-swatch--warn"></span>Sparking</span>
            <span class="ag-legend-item"><span class="ag-swatch ag-swatch--crit"></span>Critical</span>
            <span class="ag-legend-item"><span class="ag-swatch ag-swatch--ok"></span>Stabilized</span>
          </div>
          <button type="button" class="ag-btn-ghost" data-ag-restart hidden>Restart Shift</button>
        </footer>
      </section>
    `;

    const panelEl = root.querySelector('.ag-panel');
    const bestEl = root.querySelector('[data-ag-best]');
    const savedEl = root.querySelector('[data-ag-saved]');
    const scoreEl = root.querySelector('[data-ag-score]');
    const comboEl = root.querySelector('[data-ag-combo]');
    const timeEl = root.querySelector('[data-ag-time]');
    const breakerEl = root.querySelector('[data-ag-breaker]');
    const pipEls = Array.from(root.querySelectorAll('[data-ag-pip]'));
    const tickerEl = root.querySelector('[data-ag-ticker]');
    const tickerTagEl = root.querySelector('[data-ag-ticker-tag]');
    const tickerMsgEl = root.querySelector('[data-ag-ticker-msg]');
    const overlayEl = root.querySelector('[data-ag-overlay]');
    const overlayCardEl = root.querySelector('[data-ag-overlay-card]');
    const restartBtn = root.querySelector('[data-ag-restart]');

    const tileEls = Array.from(root.querySelectorAll('[data-ag-tile]'));
    const tileStatusEls = tileEls.map((el) => el.querySelector('[data-ag-tile-status]'));
    const tileFuseEls = tileEls.map((el) => el.querySelector('[data-ag-fuse]'));

    function setTicker(tag, msg, tone = 'info') {
      tickerEl.dataset.tone = tone;
      tickerTagEl.textContent = tag;
      tickerMsgEl.textContent = msg;
    }

    function spawnPop(tileIndex, text, variant) {
      const tileEl = tileEls[tileIndex];
      if (!tileEl) return;
      const existing = tileEl.querySelector('.ag-pop');
      if (existing) existing.remove();
      const pop = document.createElement('span');
      pop.className = `ag-pop ag-pop--${variant}`;
      pop.textContent = text;
      pop.setAttribute('aria-hidden', 'true');
      tileEl.appendChild(pop);
      pop.addEventListener('animationend', () => pop.remove(), { once: true });
    }

    function syncTileDOM(idx) {
      const tile = state.tiles[idx];
      const el = tileEls[idx];
      const statusEl = tileStatusEls[idx];
      const fuseEl = tileFuseEls[idx];

      el.dataset.status = tile.status;

      let statusText = 'OK';
      let ariaStatus = 'calm';
      if (tile.status === 'warning') {
        statusText = 'SPARK';
        ariaStatus = 'sparking warning — click to stabilize';
      } else if (tile.status === 'critical') {
        statusText = 'CRIT!';
        ariaStatus = 'critical overload — click immediately';
      } else if (tile.status === 'stabilized') {
        statusText = 'SAFE';
        ariaStatus = 'stabilized';
      } else if (tile.status === 'misclick') {
        statusText = 'MISS';
        ariaStatus = 'misclick';
      } else if (tile.status === 'fried') {
        statusText = 'FRIED';
        ariaStatus = 'fried and offline';
      }

      statusEl.textContent = statusText;
      el.setAttribute('aria-label', `${tile.app.name}: ${ariaStatus}`);
      el.disabled = state.phase !== 'running' || tile.status === 'fried';

      if (tile.status === 'warning' || tile.status === 'critical') {
        const ratio = tile.fuseTotal > 0 ? Math.max(0, Math.min(1, tile.fuseLeft / tile.fuseTotal)) : 0;
        fuseEl.style.transform = `scaleX(${ratio.toFixed(3)})`;
      } else {
        fuseEl.style.transform = 'scaleX(0)';
      }
    }

    function syncTelemetry() {
      scoreEl.textContent = state.score.toLocaleString();
      comboEl.textContent = `×${state.combo}`;
      comboEl.dataset.hot = state.combo >= 4 ? 'true' : 'false';
      timeEl.textContent = `${Math.max(0, state.timeLeft).toFixed(1)}s`;
      timeEl.dataset.low = state.phase === 'running' && state.timeLeft <= 6 ? 'true' : 'false';

      const remainingBreaker = Math.max(0, MAX_BREAKER - state.friedCount);
      breakerEl.textContent = `${remainingBreaker} / ${MAX_BREAKER} BREAKER`;
      pipEls.forEach((pip, i) => {
        pip.dataset.blown = i >= remainingBreaker ? 'true' : 'false';
      });

      bestEl.textContent = bestScore.toLocaleString();
      savedEl.textContent = totalSaved.toLocaleString();
    }

    function pickAndSpark(now) {
      const elapsed = SHIFT_SECONDS - state.timeLeft;
      const progress = Math.max(0, Math.min(1, elapsed / SHIFT_SECONDS));

      const maxActive = progress < 0.33 ? 2 : progress < 0.68 ? 3 : 4;
      let activeCount = 0;
      const candidates = [];

      for (let i = 0; i < state.tiles.length; i += 1) {
        const t = state.tiles[i];
        if (t.status === 'warning' || t.status === 'critical') {
          activeCount += 1;
        } else if (t.status === 'calm') {
          candidates.push(i);
        }
      }

      if (activeCount < maxActive && candidates.length > 0) {
        const pickIdx = candidates[Math.floor(Math.random() * candidates.length)];
        const tile = state.tiles[pickIdx];
        const fuseMs = Math.round(2650 - progress * 1180 + (Math.random() * 240 - 120));
        tile.status = 'warning';
        tile.fuseTotal = Math.max(1250, fuseMs);
        tile.fuseLeft = tile.fuseTotal;
        tile.flashUntil = 0;
        syncTileDOM(pickIdx);
      }

      const baseInterval = 1180 - progress * 640;
      const jitter = (Math.random() - 0.5) * 180;
      state.nextSpawnAt = now + Math.max(460, baseInterval + jitter);
    }

    function endShift(blackout) {
      if (state.phase !== 'running') return;
      state.phase = 'ended';
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      panelEl.dataset.state = 'ended';

      let isNewBest = false;
      if (state.score > bestScore) {
        bestScore = state.score;
        writeInt(STORAGE_BEST, bestScore);
        isNewBest = true;
      }

      for (let i = 0; i < state.tiles.length; i += 1) {
        if (state.tiles[i].status === 'warning' || state.tiles[i].status === 'critical') {
          state.tiles[i].status = 'calm';
          state.tiles[i].fuseLeft = 0;
        }
        syncTileDOM(i);
      }

      syncTelemetry();

      const rank = computeRank(state.score, state.friedCount);
      if (blackout) {
        setTicker('BLACKOUT', 'DORMITORY BLACKOUT! All 3 breakers tripped — Bourbon apologizes in monotone.', 'danger');
      } else {
        setTicker('SECURED', `Shift complete! ${state.savedThisRun} appliances stabilized across the lounge.`, 'info');
      }

      overlayCardEl.innerHTML = `
        <span class="ag-overlay-badge ${blackout ? 'ag-overlay-badge--danger' : ''}">
          ${blackout ? 'DORMITORY BLACKOUT' : isNewBest ? 'NEW RECORD // SHIFT COMPLETE' : 'SHIFT COMPLETE'}
        </span>
        <h3 class="ag-overlay-title">${blackout ? 'Containment Failed' : 'Lounge Secured'}</h3>
        <p class="ag-overlay-desc">${rank}</p>
        <div class="ag-summary-grid">
          <div class="ag-summary-cell">
            <span class="ag-summary-k">Score</span>
            <span class="ag-summary-v">${state.score.toLocaleString()}</span>
          </div>
          <div class="ag-summary-cell">
            <span class="ag-summary-k">Saved</span>
            <span class="ag-summary-v">${state.savedThisRun}</span>
          </div>
          <div class="ag-summary-cell">
            <span class="ag-summary-k">Max Combo</span>
            <span class="ag-summary-v">×${state.maxCombo}</span>
          </div>
        </div>
        <button type="button" class="ag-btn" data-ag-start>Deploy Again</button>
      `;
      overlayEl.hidden = false;
      restartBtn.hidden = true;

      const btn = overlayCardEl.querySelector('[data-ag-start]');
      if (btn) {
        btn.addEventListener('click', startShift, { once: true });
        btn.focus();
      }
    }

    function handleTileClick(idx) {
      if (state.phase !== 'running') return;
      const tile = state.tiles[idx];
      if (!tile || tile.status === 'fried') return;

      const now = performance.now();

      if (tile.status === 'warning' || tile.status === 'critical') {
        const gained = 100 * state.combo;
        state.score += gained;
        state.savedThisRun += 1;
        state.combo = Math.min(MAX_COMBO, state.combo + 1);
        if (state.combo > state.maxCombo) {
          state.maxCombo = state.combo;
        }

        totalSaved += 1;
        writeInt(STORAGE_SAVED, totalSaved);

        if (state.score > bestScore) {
          bestScore = state.score;
          writeInt(STORAGE_BEST, bestScore);
        }

        tile.status = 'stabilized';
        tile.fuseLeft = 0;
        tile.fuseTotal = 0;
        tile.flashUntil = now + 260;

        playSfx('click');
        spawnPop(idx, `+${gained}`, 'ok');
        setTicker('SAVED', tile.app.saveMsg, 'info');
        syncTileDOM(idx);
        syncTelemetry();
        return;
      }

      // Clicking a calm / non-sparking appliance resets combo
      if (tile.status === 'calm' || tile.status === 'stabilized') {
        state.combo = 1;
        tile.status = 'misclick';
        tile.flashUntil = now + 280;
        spawnPop(idx, 'MISCLICK', 'miss');
        setTicker('MISCLICK', `False alarm on ${tile.app.name} — combo reset to ×1.`, 'warn');
        syncTileDOM(idx);
        syncTelemetry();
      }
    }

    function tick(now) {
      if (state.phase !== 'running') return;

      const dt = Math.min(100, Math.max(0, now - state.lastTs));
      state.lastTs = now;

      state.timeLeft = Math.max(0, SHIFT_SECONDS - (now - state.startTs) / 1000);

      let blackoutTriggered = false;

      for (let i = 0; i < state.tiles.length; i += 1) {
        const tile = state.tiles[i];

        if ((tile.status === 'stabilized' || tile.status === 'misclick') && now >= tile.flashUntil) {
          tile.status = 'calm';
          syncTileDOM(i);
          continue;
        }

        if (tile.status === 'warning' || tile.status === 'critical') {
          tile.fuseLeft -= dt;
          if (tile.fuseLeft <= 0) {
            tile.status = 'fried';
            tile.fuseLeft = 0;
            state.friedCount += 1;
            state.combo = 1;
            playSfx('alert');
            spawnPop(i, 'FRIED!', 'fried');
            setTicker('FRIED!', tile.app.fryMsg, 'danger');
            syncTileDOM(i);
            if (state.friedCount >= MAX_BREAKER) {
              blackoutTriggered = true;
              break;
            }
          } else {
            const ratio = tile.fuseLeft / tile.fuseTotal;
            if (ratio <= 0.38 && tile.status !== 'critical') {
              tile.status = 'critical';
            }
            syncTileDOM(i);
          }
        }
      }

      if (blackoutTriggered) {
        syncTelemetry();
        endShift(true);
        return;
      }

      if (state.timeLeft <= 0) {
        syncTelemetry();
        endShift(false);
        return;
      }

      if (now >= state.nextSpawnAt) {
        pickAndSpark(now);
      }

      syncTelemetry();
      state.rafId = requestAnimationFrame(tick);
    }

    function startShift() {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }

      const now = performance.now();
      state.phase = 'running';
      state.score = 0;
      state.combo = 1;
      state.maxCombo = 1;
      state.savedThisRun = 0;
      state.friedCount = 0;
      state.timeLeft = SHIFT_SECONDS;
      state.startTs = now;
      state.lastTs = now;
      state.nextSpawnAt = now + 260;

      for (let i = 0; i < state.tiles.length; i += 1) {
        state.tiles[i].status = 'calm';
        state.tiles[i].fuseTotal = 0;
        state.tiles[i].fuseLeft = 0;
        state.tiles[i].flashUntil = 0;
        syncTileDOM(i);
      }

      panelEl.dataset.state = 'running';
      overlayEl.hidden = true;
      restartBtn.hidden = false;

      playSfx('click');
      setTicker('ALERT', 'Mihono Bourbon entered the dorm lounge! Surge detected across all 9 units.', 'warn');
      syncTelemetry();

      state.rafId = requestAnimationFrame(tick);
    }

    tileEls.forEach((btn, idx) => {
      btn.addEventListener('click', () => handleTileClick(idx));
    });

    const initialStartBtn = overlayCardEl.querySelector('[data-ag-start]');
    if (initialStartBtn) {
      initialStartBtn.addEventListener('click', startShift);
    }
    restartBtn.addEventListener('click', startShift);

    syncTelemetry();
  }

  function boot() {
    const root = document.getElementById('appliance-game-root');
    if (root) {
      mountApplianceGame(root);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
