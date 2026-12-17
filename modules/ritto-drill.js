(function () {
  'use strict';

  const ROOT_ID = 'ritto-drill-root';
  const STORAGE_BEST_KEY = 'mb_ritto_best_sec';
  const STORAGE_TOTAL_KEY = 'mb_ritto_total_m';

  const TARGET_DISTANCE = 800; // meters
  const SIM_TIME_SCALE = 3.0; // 1 real sec = 3.0 Ritto clock secs (~16.5s real run => ~49.5s Ritto time)
  const BASE_SPEED = 9.5; // m/s minimum uphill cruise
  const COOLING_SPEED = 5.5; // m/s coasting speed during overheat venting
  const MAX_SPEED = 17.5; // m/s top cyber-gallop speed
  const DRAG_RATE = 1.45; // uphill gravity drag per real sec
  const STRIDE_BOOST = 2.45; // m/s boost per clean alternating stride
  const STREAK_BONUS_MAX = 0.4; // extra m/s boost at high clean streak
  const HEAT_PER_STRIDE = 3.4; // % heat per clean stride
  const HEAT_COOL_RATE = 13.0; // % passive cooling per real sec
  const STUMBLE_HEAT_SPIKE = 28.0; // % heat spike on same-foot stumble
  const COOLING_DURATION = 1.2; // real seconds for THERMAL COOLING pause
  const CADENCE_WINDOW_MS = 2000; // rolling window for SPM calculation

  const SVG_X0 = 36;
  const SVG_X1 = 564;
  const SVG_Y0 = 128;
  const SVG_Y1 = 26;

  function playSfx(name) {
    try {
      window.MB?.playSfx?.(name);
    } catch (_) {
      // Ignore audio errors
    }
  }

  function readStorageNumber(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return null;
      const num = Number(raw);
      return Number.isFinite(num) && num >= 0 ? num : null;
    } catch (_) {
      return null;
    }
  }

  function writeStorageNumber(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (_) {
      // Ignore storage quota or privacy-mode errors
    }
  }

  function getSlopePoint(progress) {
    const t = Math.max(0, Math.min(1, progress));
    const x = SVG_X0 + (SVG_X1 - SVG_X0) * t;
    // Slight convex steepening on the final 200m like the real Ritto slope
    const y = SVG_Y0 - (SVG_Y0 - SVG_Y1) * Math.pow(t, 1.15);
    return { x, y };
  }

  function buildSlopePath(maxProgress, steps) {
    const pts = [];
    for (let i = 0; i <= steps; i += 1) {
      const p = (maxProgress * i) / steps;
      const { x, y } = getSlopePoint(p);
      pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function buildSlopeAreaPath(steps) {
    const line = buildSlopePath(1, steps);
    return `${line} L${SVG_X1},${SVG_Y0 + 14} L${SVG_X0},${SVG_Y0 + 14} Z`;
  }

  function formatTotalDistance(meters) {
    if (meters >= 1000) {
      return `${(meters / 1000).toFixed(1)} km`;
    }
    return `${Math.round(meters)} m`;
  }

  function evaluateRun(finishSec, stumbles, overheats) {
    if (finishSec <= 50.0) {
      return {
        grade: 'S',
        stamina: 32,
        power: 28,
        verdict:
          overheats === 0
            ? 'Ritto woodchip record pace! Cyborg propulsion nominal — Trainer approves.'
            : 'Sub-50s despite a thermal vent! Raw Mihono Bourbon power.'
      };
    }
    if (finishSec <= 54.0) {
      return {
        grade: 'A',
        stamina: 24,
        power: 20,
        verdict:
          stumbles <= 1
            ? 'Sharp G1 conditioning split. Clean rhythm up the +32m grade.'
            : 'Strong climb — tighten alternation to break the 50.0s barrier.'
      };
    }
    if (finishSec <= 60.0) {
      return {
        grade: 'B',
        stamina: 16,
        power: 14,
        verdict: 'Solid uphill workout. Higher cadence on the final 200m will shave seconds.'
      };
    }
    return {
      grade: 'C',
      stamina: 10,
      power: 8,
      verdict: 'Warmup climb logged. Alternate Left and Right briskly to build cyber flow.'
    };
  }

  function isEditableFocus(target) {
    const el = target || document.activeElement;
    if (!el || el === document.body) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(el.isContentEditable);
  }

  function mount(root) {
    if (!root || root.dataset.rdMounted === '1') return;
    root.dataset.rdMounted = '1';

    const bestStored = readStorageNumber(STORAGE_BEST_KEY);
    const totalStored = readStorageNumber(STORAGE_TOTAL_KEY) || 0;

    const fullSlopePath = buildSlopePath(1, 24);
    const areaSlopePath = buildSlopeAreaPath(24);
    const markers = [0, 200, 400, 600, 800].map((m) => {
      const pt = getSlopePoint(m / TARGET_DISTANCE);
      return { m, x: pt.x, y: pt.y };
    });

    root.innerHTML = `
      <div class="panel rd-panel" aria-label="Ritto Uphill Conditioning Mini-Game">
        <div class="panel-header rd-header">
          <div class="rd-title-group">
            <span class="panel-kicker">MODULE 05 // RITTO UPHILL PROTOCOL</span>
            <h3 class="rd-title">Ritto Woodchip 800m Slope</h3>
            <p class="rd-subtitle">栗東坂路 · +32m Gradient · Alternate Left / Right Stride</p>
          </div>
          <div class="rd-header-meta">
            <span class="rd-record-chip">BEST <strong data-rd="best">${bestStored !== null ? bestStored.toFixed(2) + 's' : '--.--s'}</strong></span>
            <span class="rd-record-chip">TOTAL <strong data-rd="total">${formatTotalDistance(totalStored)}</strong></span>
            <span class="status-tag rd-status-pill" data-rd="status" data-state="idle">STANDBY</span>
          </div>
        </div>

        <div class="rd-track-stage" data-rd="stage">
          <div class="rd-track-topbar">
            <span>RITTO WOODCHIP COURSE // 800M</span>
            <span class="rd-track-grade">+32M ELEV // 4.0% GRADE</span>
          </div>

          <svg class="rd-svg" viewBox="0 0 600 156" role="img" aria-label="Uphill slope track from 0m to 800m">
            <defs>
              <linearGradient id="rd-slope-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#5cf2eb" stop-opacity="0.22" />
                <stop offset="100%" stop-color="#ff4fa3" stop-opacity="0.03" />
              </linearGradient>
              <linearGradient id="rd-trail-stroke" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stop-color="#5cf2eb" />
                <stop offset="100%" stop-color="#ff4fa3" />
              </linearGradient>
              <filter id="rd-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <!-- Horizontal elevation gridlines -->
            <line x1="24" y1="128" x2="576" y2="128" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3 5" />
            <line x1="24" y1="78" x2="576" y2="78" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 5" />
            <line x1="24" y1="26" x2="576" y2="26" stroke="rgba(255,255,255,0.07)" stroke-dasharray="3 5" />

            <!-- Woodchip slope fill -->
            <path d="${areaSlopePath}" fill="url(#rd-slope-fill)" />

            <!-- Base track rail -->
            <path d="${fullSlopePath}" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="5" stroke-linecap="round" />

            <!-- Active climbed trail -->
            <path data-rd="trail" d="M${SVG_X0},${SVG_Y0}" fill="none" stroke="url(#rd-trail-stroke)" stroke-width="5" stroke-linecap="round" filter="url(#rd-glow)" />

            <!-- Distance markers -->
            ${markers
              .map(
                (mk) => `
              <g>
                <line x1="${mk.x.toFixed(1)}" y1="${mk.y.toFixed(1)}" x2="${mk.x.toFixed(1)}" y2="${(mk.y + 10).toFixed(1)}" stroke="rgba(255,255,255,0.32)" stroke-width="1.2" />
                <text x="${mk.x.toFixed(1)}" y="${(mk.y + 21).toFixed(1)}" text-anchor="middle" fill="#98a6be" font-family="DM Mono, monospace" font-size="9.5">${mk.m}m</text>
              </g>
            `
              )
              .join('')}

            <!-- Finish gate beacon -->
            <line x1="${SVG_X1}" y1="${SVG_Y1 - 16}" x2="${SVG_X1}" y2="${SVG_Y1}" stroke="#f3c16c" stroke-width="2" />
            <polygon points="${SVG_X1},${SVG_Y1 - 16} ${SVG_X1 + 12},${SVG_Y1 - 12} ${SVG_X1},${SVG_Y1 - 8}" fill="#f3c16c" />

            <!-- Glowing cyber runner marker -->
            <g data-rd="runner" transform="translate(${SVG_X0}, ${SVG_Y0})">
              <circle class="rd-runner-ring" r="10" fill="none" stroke="#5cf2eb" stroke-width="1.8" />
              <circle r="7.5" fill="#0b0f19" stroke="#ff4fa3" stroke-width="2.2" filter="url(#rd-glow)" />
              <circle r="3.4" fill="#5cf2eb" />
            </g>
          </svg>

          <div class="rd-callout" data-rd="callout" data-tone="info" aria-live="polite">
            TAP START OR ALTERNATE L / R STRIDE TO LAUNCH
          </div>
        </div>

        <div class="rd-telemetry">
          <div class="rd-metric">
            <div class="rd-metric-label">
              <span>Distance</span>
              <span class="rd-metric-tag" data-rd="elev">+0.0m</span>
            </div>
            <div class="rd-metric-value" data-rd="distance">0m / 800m</div>
            <div class="rd-bar-track">
              <div class="rd-bar-fill rd-bar-fill--dist" data-rd="distBar"></div>
            </div>
          </div>

          <div class="rd-metric">
            <div class="rd-metric-label">
              <span>Clock</span>
              <span class="rd-metric-tag">3× SIM</span>
            </div>
            <div class="rd-metric-value" data-rd="clock">0.00s</div>
            <div class="rd-metric-sub">PAR RECORD: 50.00s</div>
          </div>

          <div class="rd-metric">
            <div class="rd-metric-label">
              <span>Cadence</span>
              <span class="rd-metric-tag" data-rd="streak">STREAK 0</span>
            </div>
            <div class="rd-metric-value" data-rd="cadence">0 SPM</div>
            <div class="rd-metric-sub" data-rd="speed">0.0 m/s</div>
          </div>

          <div class="rd-metric">
            <div class="rd-metric-label">
              <span>Thermal Load</span>
              <span class="rd-metric-tag" data-rd="heatState">NOMINAL</span>
            </div>
            <div class="rd-metric-value" data-rd="heat">0%</div>
            <div class="rd-bar-track">
              <div class="rd-bar-fill rd-bar-fill--heat" data-rd="heatBar" data-level="cool"></div>
            </div>
          </div>
        </div>

        <div class="rd-pads">
          <button type="button" class="rd-pad rd-pad--left is-next" data-rd="padL" aria-label="Left Stride (A or Left Arrow)">
            <span class="rd-pad-main">
              <span class="rd-pad-title">Left Stride</span>
              <span class="rd-pad-hint" data-rd="hintL">NEXT FOOT</span>
            </span>
            <span class="rd-keycaps" aria-hidden="true">
              <kbd class="rd-kbd">A</kbd>
              <kbd class="rd-kbd">←</kbd>
            </span>
          </button>

          <button type="button" class="rd-pad rd-pad--right" data-rd="padR" aria-label="Right Stride (D or Right Arrow)">
            <span class="rd-pad-main">
              <span class="rd-pad-title">Right Stride</span>
              <span class="rd-pad-hint" data-rd="hintR">STANDBY</span>
            </span>
            <span class="rd-keycaps" aria-hidden="true">
              <kbd class="rd-kbd">D</kbd>
              <kbd class="rd-kbd">→</kbd>
            </span>
          </button>
        </div>

        <div class="rd-actions">
          <div class="rd-action-btns">
            <button type="button" class="rd-btn rd-btn--primary" data-rd="startBtn">START DRILL</button>
            <button type="button" class="rd-btn rd-btn--ghost" data-rd="resetBtn" hidden>RESET</button>
          </div>
          <span class="rd-controls-note">Keys [A]/[←] &amp; [D]/[→] active while running · Avoid same-foot stumbles</span>
        </div>

        <div class="rd-result" data-rd="result" hidden aria-live="polite">
          <div class="rd-grade" data-rd="grade" data-grade="S">S</div>
          <div class="rd-result-body">
            <div class="rd-result-headline">
              <span data-rd="resultTime">49.82s</span>
              <span class="rd-new-pb" data-rd="newPb" hidden>NEW RECORD</span>
            </div>
            <div class="rd-result-verdict" data-rd="verdict"></div>
          </div>
          <div class="rd-bonuses">
            <span class="rd-bonus-pill rd-bonus-pill--sta" data-rd="bonusSta">+32 STAMINA</span>
            <span class="rd-bonus-pill rd-bonus-pill--pow" data-rd="bonusPow">+28 POWER</span>
          </div>
        </div>
      </div>
    `;

    const els = {
      best: root.querySelector('[data-rd="best"]'),
      total: root.querySelector('[data-rd="total"]'),
      status: root.querySelector('[data-rd="status"]'),
      stage: root.querySelector('[data-rd="stage"]'),
      trail: root.querySelector('[data-rd="trail"]'),
      runner: root.querySelector('[data-rd="runner"]'),
      callout: root.querySelector('[data-rd="callout"]'),
      elev: root.querySelector('[data-rd="elev"]'),
      distance: root.querySelector('[data-rd="distance"]'),
      distBar: root.querySelector('[data-rd="distBar"]'),
      clock: root.querySelector('[data-rd="clock"]'),
      streak: root.querySelector('[data-rd="streak"]'),
      cadence: root.querySelector('[data-rd="cadence"]'),
      speed: root.querySelector('[data-rd="speed"]'),
      heatState: root.querySelector('[data-rd="heatState"]'),
      heat: root.querySelector('[data-rd="heat"]'),
      heatBar: root.querySelector('[data-rd="heatBar"]'),
      padL: root.querySelector('[data-rd="padL"]'),
      padR: root.querySelector('[data-rd="padR"]'),
      hintL: root.querySelector('[data-rd="hintL"]'),
      hintR: root.querySelector('[data-rd="hintR"]'),
      startBtn: root.querySelector('[data-rd="startBtn"]'),
      resetBtn: root.querySelector('[data-rd="resetBtn"]'),
      result: root.querySelector('[data-rd="result"]'),
      grade: root.querySelector('[data-rd="grade"]'),
      resultTime: root.querySelector('[data-rd="resultTime"]'),
      newPb: root.querySelector('[data-rd="newPb"]'),
      verdict: root.querySelector('[data-rd="verdict"]'),
      bonusSta: root.querySelector('[data-rd="bonusSta"]'),
      bonusPow: root.querySelector('[data-rd="bonusPow"]')
    };

    const state = {
      status: 'idle', // 'idle' | 'running' | 'cooling' | 'finished'
      distance: 0,
      simClock: 0,
      speed: 0,
      heat: 0,
      coolingLeft: 0,
      lastFoot: null, // 'L' | 'R' | null
      streak: 0,
      stumbles: 0,
      overheats: 0,
      strideTimes: [],
      rafId: null,
      lastFrameTs: 0,
      calloutTimer: null,
      stumbleFlashTimer: null,
      bestSec: bestStored,
      totalMeters: totalStored
    };

    function setCallout(text, tone, autoHideMs) {
      if (state.calloutTimer) {
        clearTimeout(state.calloutTimer);
        state.calloutTimer = null;
      }
      els.callout.textContent = text;
      els.callout.dataset.tone = tone;
      if (autoHideMs > 0) {
        state.calloutTimer = setTimeout(() => {
          if (state.status === 'running') {
            els.callout.dataset.tone = 'hidden';
          }
        }, autoHideMs);
      }
    }

    function updatePadHints() {
      const locked = state.status === 'cooling' || state.status === 'finished';
      els.padL.disabled = locked;
      els.padR.disabled = locked;

      const expectLeft = state.lastFoot === 'R' || state.lastFoot === null;
      const expectRight = state.lastFoot === 'L';

      els.padL.classList.toggle('is-next', !locked && expectLeft);
      els.padR.classList.toggle('is-next', !locked && expectRight);

      if (state.status === 'cooling') {
        els.hintL.textContent = 'COOLING';
        els.hintR.textContent = 'COOLING';
      } else if (state.status === 'finished') {
        els.hintL.textContent = 'COMPLETE';
        els.hintR.textContent = 'COMPLETE';
      } else {
        els.hintL.textContent = expectLeft ? 'NEXT FOOT' : 'ALTERNATE';
        els.hintR.textContent = expectRight ? 'NEXT FOOT' : 'ALTERNATE';
      }
    }

    function flashPad(foot, isStumble) {
      const btn = foot === 'L' ? els.padL : els.padR;
      const cls = isStumble ? 'is-stumble-hit' : 'is-pressed';
      btn.classList.remove('is-pressed', 'is-stumble-hit');
      // Force reflow so rapid taps re-trigger cleanly
      void btn.offsetWidth;
      btn.classList.add(cls);
      setTimeout(() => btn.classList.remove(cls), isStumble ? 220 : 90);
    }

    function computeCadence(nowMs) {
      const cutoff = nowMs - CADENCE_WINDOW_MS;
      while (state.strideTimes.length > 0 && state.strideTimes[0] < cutoff) {
        state.strideTimes.shift();
      }
      if (state.strideTimes.length === 0) return 0;
      return Math.round((state.strideTimes.length / (CADENCE_WINDOW_MS / 1000)) * 60);
    }

    function renderTelemetry(nowMs) {
      const progress = Math.max(0, Math.min(1, state.distance / TARGET_DISTANCE));
      const pt = getSlopePoint(progress);
      els.runner.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      els.trail.setAttribute('d', progress > 0.002 ? buildSlopePath(progress, 18) : `M${SVG_X0},${SVG_Y0}`);

      els.distance.textContent = `${Math.round(state.distance)}m / ${TARGET_DISTANCE}m`;
      els.elev.textContent = `+${(progress * 32).toFixed(1)}m`;
      els.distBar.style.width = `${(progress * 100).toFixed(1)}%`;

      els.clock.textContent = `${state.simClock.toFixed(2)}s`;

      const spm = state.status === 'running' ? computeCadence(nowMs) : 0;
      els.cadence.textContent = `${spm} SPM`;
      els.streak.textContent = `STREAK ${state.streak}`;
      els.speed.textContent = `${state.speed.toFixed(1)} m/s`;

      const heatPct = Math.round(state.heat);
      els.heat.textContent = `${heatPct}%`;
      els.heatBar.style.width = `${heatPct}%`;

      if (state.status === 'cooling' || heatPct >= 75) {
        els.heatBar.dataset.level = 'hot';
        els.heatState.textContent = state.status === 'cooling' ? 'VENTING' : 'CRITICAL';
      } else if (heatPct >= 45) {
        els.heatBar.dataset.level = 'warm';
        els.heatState.textContent = 'ELEVATED';
      } else {
        els.heatBar.dataset.level = 'cool';
        els.heatState.textContent = 'NOMINAL';
      }

      els.stage.classList.toggle('is-cooling', state.status === 'cooling');
      els.stage.classList.toggle('is-flow', state.status === 'running' && state.streak >= 6 && state.speed >= 15.2);
    }

    function triggerCooling() {
      state.status = 'cooling';
      state.heat = 100;
      state.coolingLeft = COOLING_DURATION;
      state.streak = 0;
      state.overheats += 1;
      state.speed = Math.min(state.speed, COOLING_SPEED);
      els.status.dataset.state = 'cooling';
      els.status.textContent = 'COOLING';
      updatePadHints();
      setCallout(`THERMAL COOLING // ${COOLING_DURATION.toFixed(1)}s — VENTING CORE`, 'cooling', 0);
      playSfx('alert');
    }

    function finishDrill() {
      state.status = 'finished';
      state.distance = TARGET_DISTANCE;
      state.speed = 0;
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }

      const finishSec = Number(state.simClock.toFixed(2));
      const isNewPb = state.bestSec === null || finishSec < state.bestSec;
      if (isNewPb) {
        state.bestSec = finishSec;
        writeStorageNumber(STORAGE_BEST_KEY, finishSec);
      }

      state.totalMeters += TARGET_DISTANCE;
      writeStorageNumber(STORAGE_TOTAL_KEY, state.totalMeters);

      els.best.textContent = `${state.bestSec.toFixed(2)}s`;
      els.total.textContent = formatTotalDistance(state.totalMeters);

      els.status.dataset.state = 'finished';
      els.status.textContent = 'COMPLETE';
      els.startBtn.textContent = 'RUN AGAIN';
      els.resetBtn.hidden = false;

      const evalRes = evaluateRun(finishSec, state.stumbles, state.overheats);
      els.grade.textContent = evalRes.grade;
      els.grade.dataset.grade = evalRes.grade;
      els.resultTime.textContent = `${finishSec.toFixed(2)}s`;
      els.newPb.hidden = !isNewPb;
      els.verdict.textContent = evalRes.verdict;
      els.bonusSta.textContent = `+${evalRes.stamina} STAMINA`;
      els.bonusPow.textContent = `+${evalRes.power} POWER`;
      els.result.hidden = false;

      updatePadHints();
      setCallout(`SUMMIT REACHED // ${finishSec.toFixed(2)}s (${evalRes.grade})`, 'flow', 0);
      renderTelemetry(performance.now());

      if (evalRes.grade === 'S' || evalRes.grade === 'A' || isNewPb) {
        playSfx('overdrive');
      } else {
        playSfx('confirm');
      }
    }

    function tick(nowTs) {
      if (state.status !== 'running' && state.status !== 'cooling') {
        state.rafId = null;
        return;
      }

      const realDt = Math.min(0.08, Math.max(0.001, (nowTs - state.lastFrameTs) / 1000));
      state.lastFrameTs = nowTs;

      const simDt = realDt * SIM_TIME_SCALE;
      const prevDistance = state.distance;

      if (state.status === 'cooling') {
        state.coolingLeft = Math.max(0, state.coolingLeft - realDt);
        const ratio = state.coolingLeft / COOLING_DURATION;
        state.heat = 24 + 76 * ratio;
        state.speed = Math.max(COOLING_SPEED, state.speed - (state.speed - COOLING_SPEED) * 3.0 * realDt);
        setCallout(
          `THERMAL COOLING // ${state.coolingLeft.toFixed(1)}s — VENTING CORE`,
          'cooling',
          0
        );

        if (state.coolingLeft <= 0) {
          state.status = 'running';
          state.heat = 24;
          els.status.dataset.state = 'running';
          els.status.textContent = 'CLIMBING';
          updatePadHints();
          setCallout('COOLING COMPLETE // RESUME STRIDE', 'info', 900);
          playSfx('confirm');
        }
      } else {
        // Uphill gravity drag (slightly tougher in the final 200m)
        const steepFactor = state.distance >= 600 ? 1.12 : 1.0;
        if (state.speed > BASE_SPEED) {
          state.speed = Math.max(BASE_SPEED, state.speed - (state.speed - BASE_SPEED) * DRAG_RATE * steepFactor * realDt);
        } else {
          state.speed = BASE_SPEED;
        }
        state.heat = Math.max(0, state.heat - HEAT_COOL_RATE * realDt);
      }

      const deltaDist = state.speed * simDt;
      if (prevDistance + deltaDist >= TARGET_DISTANCE) {
        const remaining = TARGET_DISTANCE - prevDistance;
        const frac = deltaDist > 0 ? remaining / deltaDist : 1;
        state.simClock += simDt * frac;
        state.distance = TARGET_DISTANCE;
        finishDrill();
        return;
      }

      state.distance += deltaDist;
      state.simClock += simDt;

      renderTelemetry(nowTs);
      state.rafId = requestAnimationFrame(tick);
    }

    function resetState() {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = null;
      }
      if (state.calloutTimer) {
        clearTimeout(state.calloutTimer);
        state.calloutTimer = null;
      }
      state.status = 'idle';
      state.distance = 0;
      state.simClock = 0;
      state.speed = 0;
      state.heat = 0;
      state.coolingLeft = 0;
      state.lastFoot = null;
      state.streak = 0;
      state.stumbles = 0;
      state.overheats = 0;
      state.strideTimes = [];

      els.status.dataset.state = 'idle';
      els.status.textContent = 'STANDBY';
      els.startBtn.textContent = 'START DRILL';
      els.resetBtn.hidden = true;
      els.result.hidden = true;
      els.stage.classList.remove('is-stumble', 'is-cooling', 'is-flow');

      updatePadHints();
      setCallout('TAP START OR ALTERNATE L / R STRIDE TO LAUNCH', 'info', 0);
      renderTelemetry(performance.now());
    }

    function startDrill() {
      resetState();
      state.status = 'running';
      state.speed = BASE_SPEED + 1.0;
      state.lastFrameTs = performance.now();

      els.status.dataset.state = 'running';
      els.status.textContent = 'CLIMBING';
      els.startBtn.textContent = 'RESTART';
      els.resetBtn.hidden = false;

      updatePadHints();
      setCallout('LAUNCH! ALTERNATE LEFT & RIGHT', 'info', 1000);
      playSfx('confirm');
      state.rafId = requestAnimationFrame(tick);
    }

    function handleStride(foot) {
      if (state.status === 'idle') {
        startDrill();
      }
      if (state.status !== 'running') return;

      const nowMs = performance.now();

      if (state.lastFoot !== null && state.lastFoot === foot) {
        // Stumble: same foot mashed twice in a row
        state.stumbles += 1;
        state.streak = 0;
        state.speed = Math.max(7.2, state.speed * 0.65);
        state.heat = Math.min(100, state.heat + STUMBLE_HEAT_SPIKE);
        flashPad(foot, true);

        els.stage.classList.remove('is-stumble');
        void els.stage.offsetWidth;
        els.stage.classList.add('is-stumble');
        if (state.stumbleFlashTimer) clearTimeout(state.stumbleFlashTimer);
        state.stumbleFlashTimer = setTimeout(() => els.stage.classList.remove('is-stumble'), 300);

        if (state.heat >= 100) {
          triggerCooling();
        } else {
          setCallout('STUMBLE — ALTERNATE STRIDE!', 'stumble', 750);
          playSfx('alert');
        }
        renderTelemetry(nowMs);
        return;
      }

      // Clean alternating stride
      state.lastFoot = foot;
      state.streak += 1;
      state.strideTimes.push(nowMs);

      const streakBoost = Math.min(STREAK_BONUS_MAX, Math.floor(state.streak / 5) * 0.1);
      state.speed = Math.min(MAX_SPEED, state.speed + STRIDE_BOOST + streakBoost);
      state.heat = Math.min(100, state.heat + HEAT_PER_STRIDE);

      flashPad(foot, false);
      updatePadHints();

      if (state.heat >= 100) {
        triggerCooling();
      } else {
        if (state.streak === 8 || state.streak === 20) {
          setCallout('CYBER FLOW // OPTIMAL CADENCE', 'flow', 850);
        }
        playSfx('click');
      }

      renderTelemetry(nowMs);
    }

    // Event bindings
    els.padL.addEventListener('click', () => handleStride('L'));
    els.padR.addEventListener('click', () => handleStride('R'));
    els.startBtn.addEventListener('click', () => startDrill());
    els.resetBtn.addEventListener('click', () => {
      playSfx('click');
      resetState();
    });

    window.addEventListener('keydown', (e) => {
      if (state.status !== 'running') return;
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isEditableFocus(e.target)) return;

      if (e.code === 'KeyA' || e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStride('L');
      } else if (e.code === 'KeyD' || e.code === 'ArrowRight') {
        e.preventDefault();
        handleStride('R');
      }
    });

    renderTelemetry(performance.now());
  }

  function init() {
    const root = document.getElementById(ROOT_ID);
    if (root) mount(root);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
