/* ==========================================================================
   Mihono Bourbon — Interactive Career Run Planner & Triple Crown Checklist
   Self-initializing module mounting on #career-planner-root
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'mb_career_run_v1';

  const YEARS = [
    { id: 'y1', code: 'JUNIOR Y1', title: 'Junior Year', jp: 'ジュニア級' },
    { id: 'y2', code: 'CLASSIC Y2', title: 'Classic Year', jp: 'クラシック級' },
    { id: 'y3', code: 'SENIOR Y3', title: 'Senior Year', jp: 'シニア級' }
  ];

  const RACES = [
    // Junior Year (Y1)
    {
      id: 'junior-debut',
      year: 'y1',
      date: 'Y1 · Late Jun',
      name: 'Junior Make Debut',
      grade: 'DEBUT',
      distance: '1200m',
      surface: 'Turf',
      category: 'Sprint',
      target: 'Participate',
      checkpoint: 'SPD 220+ · Front Runner',
      fansFirst: 700,
      fansCleared: 450,
      bonus: false,
      crown: null,
      wall: false
    },
    {
      id: 'asahi-hai',
      year: 'y1',
      date: 'Y1 · Early Dec',
      name: 'Asahi Hai Futurity Stakes',
      grade: 'G1',
      distance: '1200m',
      surface: 'Turf',
      category: 'Sprint',
      target: 'Top 5',
      checkpoint: 'STA 260+ · Groundwork',
      fansFirst: 7000,
      fansCleared: 3500,
      bonus: false,
      crown: null,
      wall: false
    },
    {
      id: 'hopeful-stakes',
      year: 'y1',
      date: 'Y1 · Late Dec',
      name: 'Hopeful Stakes',
      grade: 'G1',
      distance: '2000m',
      surface: 'Turf',
      category: 'Medium',
      target: 'Optional Fan & Skill Pt Boost',
      checkpoint: 'STA 300+ · Medium Pace',
      fansFirst: 7000,
      fansCleared: 3500,
      bonus: true,
      crown: null,
      wall: false
    },

    // Classic Year (Y2)
    {
      id: 'spring-stakes',
      year: 'y2',
      date: 'Y2 · Late Mar',
      name: 'Spring Stakes',
      grade: 'G2',
      distance: '1800m',
      surface: 'Turf',
      category: 'Mile',
      target: 'Top 5',
      checkpoint: 'STA 320+ · Early Lead',
      fansFirst: 5400,
      fansCleared: 2700,
      bonus: false,
      crown: null,
      wall: false
    },
    {
      id: 'satsuki-sho',
      year: 'y2',
      date: 'Y2 · Early Apr',
      name: 'Satsuki Sho',
      grade: 'G1',
      distance: '2000m',
      surface: 'Turf',
      category: 'Medium',
      target: 'Top 5 (1st for Crown 1/3)',
      checkpoint: 'STA 380+ · Taking the Lead',
      fansFirst: 11000,
      fansCleared: 5500,
      bonus: false,
      crown: 'Satsuki Sho',
      wall: false
    },
    {
      id: 'kyoto-shimbun-hai',
      year: 'y2',
      date: 'Y2 · Early May',
      name: 'Kyoto Shimbun Hai',
      grade: 'G2',
      distance: '2200m',
      surface: 'Turf',
      category: 'Medium',
      target: 'Optional Fan & Skill Pt Boost',
      checkpoint: 'STA 420+ · Corner Recovery',
      fansFirst: 5400,
      fansCleared: 2700,
      bonus: true,
      crown: null,
      wall: false
    },
    {
      id: 'japanese-derby',
      year: 'y2',
      date: 'Y2 · Late May',
      name: 'Tokyo Yushun (Japanese Derby)',
      grade: 'G1',
      distance: '2400m',
      surface: 'Turf',
      category: 'Medium',
      target: 'Top 5 (1st for Crown 2/3)',
      checkpoint: 'STA 460+ · 1 White Recovery',
      fansFirst: 20000,
      fansCleared: 10000,
      bonus: false,
      crown: 'Japanese Derby',
      wall: false
    },
    {
      id: 'kikuka-sho',
      year: 'y2',
      date: 'Y2 · Late Oct',
      name: 'Kikuka Sho · vs. Rice Shower',
      grade: 'G1',
      distance: '3000m',
      surface: 'Turf',
      category: 'Long',
      target: 'Top 3 (1st for Crown 3/3)',
      checkpoint: 'STA 550+ · 1 Gold Recovery',
      fansFirst: 12000,
      fansCleared: 6000,
      bonus: false,
      crown: 'Kikuka Sho',
      wall: true
    },

    // Senior Year (Y3)
    {
      id: 'tenno-sho-spring',
      year: 'y3',
      date: 'Y3 · Late Apr',
      name: 'Tenno Sho (Spring)',
      grade: 'G1',
      distance: '3200m',
      surface: 'Turf',
      category: 'Long',
      target: 'Top 3',
      checkpoint: 'STA 650+ · Swinging Maestro',
      fansFirst: 15000,
      fansCleared: 7500,
      bonus: false,
      crown: null,
      wall: true
    },
    {
      id: 'tenno-sho-autumn',
      year: 'y3',
      date: 'Y3 · Late Oct',
      name: 'Tenno Sho (Autumn)',
      grade: 'G1',
      distance: '2000m',
      surface: 'Turf',
      category: 'Medium',
      target: 'Optional Fan & Unique Lv Up',
      checkpoint: 'SPD 850+ · Angling & Scheming',
      fansFirst: 15000,
      fansCleared: 7500,
      bonus: true,
      crown: null,
      wall: false
    },
    {
      id: 'japan-cup',
      year: 'y3',
      date: 'Y3 · Late Nov',
      name: 'Japan Cup',
      grade: 'G1',
      distance: '2400m',
      surface: 'Turf',
      category: 'Medium',
      target: 'Top 2',
      checkpoint: 'SPD 950+ · Escape Artist',
      fansFirst: 30000,
      fansCleared: 15000,
      bonus: false,
      crown: null,
      wall: false
    },
    {
      id: 'arima-kinen',
      year: 'y3',
      date: 'Y3 · Late Dec',
      name: 'Arima Kinen',
      grade: 'G1',
      distance: '2500m',
      surface: 'Turf',
      category: 'Long',
      target: '1st Place Victory Required',
      checkpoint: 'STA 650+ · Full Pace Lock',
      fansFirst: 30000,
      fansCleared: 15000,
      bonus: false,
      crown: null,
      wall: false
    }
  ];

  const CROWN_RACES = RACES.filter((r) => Boolean(r.crown));
  const OFFICIAL_RACES = RACES.filter((r) => !r.bonus);

  function playSfx(type) {
    try {
      window.MB?.playSfx?.(type);
    } catch (_) {
      // Safe no-op if audio is unavailable
    }
  }

  function createDefaultState() {
    return {
      version: 1,
      unbeaten: true,
      filter: 'all',
      races: {}
    };
  }

  function loadState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return createDefaultState();

      const validStatuses = new Set(['cleared', 'first']);
      const cleanRaces = {};
      if (parsed.races && typeof parsed.races === 'object') {
        for (const race of RACES) {
          const val = parsed.races[race.id];
          if (validStatuses.has(val)) {
            cleanRaces[race.id] = val;
          }
        }
      }

      return {
        version: 1,
        unbeaten: typeof parsed.unbeaten === 'boolean' ? parsed.unbeaten : true,
        filter: ['all', 'official', 'bonus'].includes(parsed.filter) ? parsed.filter : 'all',
        races: cleanRaces
      };
    } catch (_) {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        unbeaten: state.unbeaten,
        filter: state.filter,
        races: state.races
      }));
    } catch (_) {
      // Ignore storage quota or private mode errors
    }
  }

  function computeStats(state) {
    let officialDone = 0;
    let bonusDone = 0;
    let firstCount = 0;
    let totalFans = 0;

    for (const race of RACES) {
      const st = state.races[race.id];
      if (!st) continue;
      if (race.bonus) bonusDone += 1;
      else officialDone += 1;

      if (st === 'first') {
        firstCount += 1;
        totalFans += race.fansFirst;
      } else if (st === 'cleared') {
        totalFans += race.fansCleared;
      }
    }

    const crownsWon = CROWN_RACES.filter((r) => state.races[r.id] === 'first').length;
    const crownMissed = CROWN_RACES.some((r) => state.races[r.id] === 'cleared');

    let epithetState = 'track'; // 'locked' | 'track' | 'unlocked'
    let epithetText = `ON TRACK (${crownsWon}/3 CROWNS)`;
    let epithetNote = 'Win the Satsuki Sho, Japanese Derby, and Kikuka Sho in Classic Year to trigger the hidden Triple Crown Champion (三冠ウマ娘) event: +25 Guts, +45 Skill Pts, +3 All Stats & Straightaway Accel Lv+2.';

    if (crownMissed) {
      epithetState = 'locked';
      epithetText = 'EVENT LOCKED';
      epithetNote = 'A Triple Crown race was marked Cleared (non-1st). All 3 Classics require 1st Place to unlock 三冠ウマ娘.';
    } else if (crownsWon === 3) {
      epithetState = 'unlocked';
      epithetText = state.unbeaten
        ? 'UNDEFEATED TRIPLE CROWN — 無敗の三冠ウマ娘!'
        : 'EVENT UNLOCKED — 三冠ウマ娘!';
      epithetNote = 'Hidden Late October event triggered: +25 Guts · +45 Skill Pts · +3 All Stats · Straightaway Accel Lv+2.';
    } else if (!state.unbeaten) {
      epithetState = 'track';
      epithetText = `ON TRACK (${crownsWon}/3 · STREAK BROKEN)`;
      epithetNote = 'Triple Crown hidden event (三冠ウマ娘) is still unlockable by winning all 3 Classics, though the optional undefeated challenge streak is off.';
    }

    const officialPct = Math.round((officialDone / OFFICIAL_RACES.length) * 100);

    let fanTier = 'Make Debut';
    if (totalFans >= 120000) fanTier = 'Legend · Unique Lv4 Ready';
    else if (totalFans >= 70000) fanTier = 'Star · Unique Lv3 Ready';
    else if (totalFans >= 60000) fanTier = 'Veteran · Valentine Lv2 Ready';
    else if (totalFans >= 25000) fanTier = 'Rising Star';

    return {
      officialDone,
      officialTotal: OFFICIAL_RACES.length,
      bonusDone,
      bonusTotal: RACES.length - OFFICIAL_RACES.length,
      firstCount,
      totalFans,
      fanTier,
      officialPct,
      crownsWon,
      epithetState,
      epithetText,
      epithetNote
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatSummary(state, stats) {
    const lines = [
      '=== MIHONO BOURBON // OPERATION: TRIPLE CROWN RUN LOG ===',
      `Epithet Status : ${stats.epithetText}`,
      `Unbeaten Streak: ${state.unbeaten ? 'INTACT' : 'BROKEN'}`,
      `Objectives     : ${stats.officialDone}/${stats.officialTotal} Official (+${stats.bonusDone}/${stats.bonusTotal} Bonus)`,
      `1st Place Wins : ${stats.firstCount}/${RACES.length}`,
      `Estimated Fans : ${stats.totalFans.toLocaleString()} (${stats.fanTier})`,
      ''
    ];

    for (const yr of YEARS) {
      lines.push(`[${yr.code} — ${yr.title}]`);
      for (const race of RACES.filter((r) => r.year === yr.id)) {
        const st = state.races[race.id];
        const mark = st === 'first' ? '[1ST]' : st === 'cleared' ? '[CLR]' : '[   ]';
        const tag = race.bonus ? ' (Bonus)' : race.crown ? ' (Crown)' : '';
        lines.push(`  ${mark} ${race.date} — ${race.name}${tag} · ${race.surface} ${race.distance}`);
      }
      lines.push('');
    }

    return lines.join('\n').trim();
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function initCareerPlanner() {
    const root = document.getElementById('career-planner-root');
    if (!root) return;

    let state = loadState();
    let toastTimer = null;

    function showToast(msg) {
      const el = root.querySelector('.cp-toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('is-visible');
      if (toastTimer) window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        el.classList.remove('is-visible');
      }, 2400);
    }

    function render() {
      const stats = computeStats(state);

      const crownChipsHtml = CROWN_RACES.map((race) => {
        const st = state.races[race.id];
        const isWon = st === 'first';
        const isMissed = st === 'cleared';
        const cls = isWon ? 'is-won' : isMissed ? 'is-missed' : '';
        const icon = isWon ? '★' : isMissed ? '✕' : '○';
        return `
          <button
            type="button"
            class="cp-crown-chip ${cls}"
            data-action="toggle-crown"
            data-race="${race.id}"
            title="Toggle 1st Place for ${escapeHtml(race.crown)}"
            aria-pressed="${isWon}"
          >
            <span aria-hidden="true">${icon}</span>
            <span>${escapeHtml(race.crown)}</span>
          </button>
        `;
      }).join('');

      const yearsHtml = YEARS.map((yr) => {
        const yrRaces = RACES.filter((r) => {
          if (r.year !== yr.id) return false;
          if (state.filter === 'official') return !r.bonus;
          if (state.filter === 'bonus') return r.bonus;
          return true;
        });

        if (yrRaces.length === 0) return '';

        const allYrRaces = RACES.filter((r) => r.year === yr.id);
        const yrOfficial = allYrRaces.filter((r) => !r.bonus);
        const yrOfficialDone = yrOfficial.filter((r) => Boolean(state.races[r.id])).length;
        const yrBonus = allYrRaces.filter((r) => r.bonus);
        const yrBonusDone = yrBonus.filter((r) => Boolean(state.races[r.id])).length;

        const rowsHtml = yrRaces.map((race) => {
          const st = state.races[race.id] || '';
          const isFirst = st === 'first';
          const isCleared = st === 'cleared';

          const rowClasses = [
            'cp-race-row',
            race.bonus ? 'is-bonus' : '',
            race.crown ? 'is-crown' : '',
            race.wall ? 'is-wall' : '',
            isFirst ? 'is-status-first' : '',
            isCleared ? 'is-status-cleared' : ''
          ].filter(Boolean).join(' ');

          const gradeBadgeClass = race.grade === 'G1'
            ? 'cp-badge-g1'
            : race.grade === 'G2'
              ? 'cp-badge-g2'
              : '';

          const earnedFans = isFirst ? race.fansFirst : isCleared ? race.fansCleared : 0;
          const fanLabel = earnedFans > 0
            ? `+${earnedFans.toLocaleString()} fans`
            : `Est. +${race.fansFirst.toLocaleString()} fans`;

          const checkChar = isFirst ? '★' : isCleared ? '✓' : '';
          const checkClass = isFirst ? 'is-first' : isCleared ? 'is-cleared' : '';

          return `
            <li class="${rowClasses}" data-race-id="${race.id}">
              <button
                type="button"
                class="cp-check-btn ${checkClass}"
                data-action="toggle-check"
                data-race="${race.id}"
                aria-label="Toggle completion for ${escapeHtml(race.name)}"
                aria-pressed="${Boolean(st)}"
                title="${st ? 'Click to uncheck' : 'Click to mark 1st Place'}"
              >${checkChar}</button>

              <div class="cp-race-main">
                <div class="cp-race-top">
                  <span class="cp-race-date">${escapeHtml(race.date)}</span>
                  <span class="cp-race-name">${escapeHtml(race.name)}</span>
                  <span class="cp-badge ${gradeBadgeClass}">${escapeHtml(race.grade)}</span>
                  ${race.crown ? '<span class="cp-badge cp-badge-crown">TRIPLE CROWN</span>' : ''}
                  ${race.bonus ? '<span class="cp-badge cp-badge-bonus">BONUS</span>' : ''}
                </div>
                <div class="cp-race-meta">
                  <span class="cp-meta-spec">${escapeHtml(race.surface)} · ${escapeHtml(race.distance)} (${escapeHtml(race.category)})</span>
                  <span>Target: ${escapeHtml(race.target)}</span>
                  <span class="cp-checkpoint">${escapeHtml(race.checkpoint)}</span>
                </div>
              </div>

              <div class="cp-race-controls">
                <div class="cp-status-group" role="group" aria-label="Status for ${escapeHtml(race.name)}">
                  <button
                    type="button"
                    class="cp-status-btn ${isCleared ? 'is-active-cleared' : ''}"
                    data-action="set-status"
                    data-race="${race.id}"
                    data-status="cleared"
                    aria-pressed="${isCleared}"
                  >Cleared</button>
                  <button
                    type="button"
                    class="cp-status-btn ${isFirst ? 'is-active-first' : ''}"
                    data-action="set-status"
                    data-race="${race.id}"
                    data-status="first"
                    aria-pressed="${isFirst}"
                  >1st Place</button>
                </div>
                <span class="cp-fan-pill">${fanLabel}</span>
              </div>
            </li>
          `;
        }).join('');

        return `
          <section class="cp-year-group" aria-label="${escapeHtml(yr.title)}">
            <header class="cp-year-head">
              <h3 class="cp-year-title">
                <span class="cp-year-tag">${escapeHtml(yr.code)}</span>
                <span>${escapeHtml(yr.title)}</span>
              </h3>
              <span class="cp-year-count">
                ${yrOfficialDone}/${yrOfficial.length} Official · ${yrBonusDone}/${yrBonus.length} Bonus
              </span>
            </header>
            <ul class="cp-race-list">
              ${rowsHtml}
            </ul>
          </section>
        `;
      }).join('');

      const teleCardCls = stats.epithetState === 'unlocked'
        ? 'is-unlocked'
        : stats.epithetState === 'locked'
          ? 'is-locked'
          : '';

      const badgeCls = stats.epithetState === 'unlocked'
        ? 'is-unlocked'
        : stats.epithetState === 'locked'
          ? 'is-locked'
          : 'is-track';

      root.innerHTML = `
        <section class="cp-panel" aria-labelledby="cp-heading">
          <div class="cp-header">
            <div class="cp-title-wrap">
              <span class="cp-kicker">ACTIVE RUN TRACKER // OPERATION: TRIPLE CROWN</span>
              <h2 class="cp-title" id="cp-heading">
                Career Run Planner
                <span class="cp-title-jp">育成スケジュール＆三冠チェッカー</span>
              </h2>
              <p class="cp-subtitle">
                Track all 9 official Mihono Bourbon career objectives and 3 high-value bonus races in real time. Progress auto-saves locally.
              </p>
            </div>
            <div>
              <div class="cp-header-actions">
                <button type="button" class="cp-btn cp-btn-gold" data-action="mark-all">Mark All Cleared</button>
                <button type="button" class="cp-btn cp-btn-primary" data-action="copy-summary">Copy Run Summary</button>
                <button type="button" class="cp-btn cp-btn-danger" data-action="reset-run">Reset Run</button>
              </div>
              <div class="cp-toast" role="status" aria-live="polite"></div>
            </div>
          </div>

          <div class="cp-telemetry">
            <div class="cp-tele-card ${teleCardCls}">
              <div class="cp-tele-top">
                <span class="cp-tele-label">HIDDEN EVENT TELEMETRY // 三冠ウマ娘</span>
                <span class="cp-epithet-badge ${badgeCls}">${escapeHtml(stats.epithetText)}</span>
              </div>
              <div class="cp-epithet-checks">
                <button
                  type="button"
                  class="cp-streak-btn ${state.unbeaten ? '' : 'is-broken'}"
                  data-action="toggle-unbeaten"
                  aria-pressed="${state.unbeaten}"
                >
                  <span class="cp-streak-dot" aria-hidden="true"></span>
                  <span>Unbeaten Streak: ${state.unbeaten ? 'INTACT' : 'BROKEN'}</span>
                </button>
                ${crownChipsHtml}
              </div>
              <p class="cp-epithet-note">${escapeHtml(stats.epithetNote)}</p>
            </div>

            <div class="cp-tele-card">
              <div class="cp-tele-top">
                <span class="cp-tele-label">LIVE RUN TELEMETRY</span>
                <span class="cp-tele-label">${stats.firstCount} WINS RECORDED</span>
              </div>
              <div class="cp-metrics-row">
                <div class="cp-metric-box">
                  <small>Estimated Fans</small>
                  <strong class="cp-metric-val is-gold">${stats.totalFans.toLocaleString()}</strong>
                  <span class="cp-metric-sub">${escapeHtml(stats.fanTier)}</span>
                </div>
                <div class="cp-metric-box">
                  <small>Official Objectives</small>
                  <strong class="cp-metric-val is-cyan">${stats.officialDone} / ${stats.officialTotal}</strong>
                  <span class="cp-metric-sub">+${stats.bonusDone}/${stats.bonusTotal} Bonus Races</span>
                </div>
              </div>
              <div class="cp-progress-wrap">
                <div class="cp-progress-meta">
                  <span>CAREER COMPLETION</span>
                  <span>${stats.officialPct}%</span>
                </div>
                <div class="cp-progress-track" role="progressbar" aria-valuenow="${stats.officialPct}" aria-valuemin="0" aria-valuemax="100" aria-label="Career objective completion">
                  <div class="cp-progress-fill" style="width: ${stats.officialPct}%"></div>
                </div>
              </div>
            </div>
          </div>

          <div class="cp-filter-bar">
            <div class="cp-filter-pills" role="group" aria-label="Filter races">
              <button type="button" class="cp-filter-pill ${state.filter === 'all' ? 'is-active' : ''}" data-action="set-filter" data-filter="all">All Races (12)</button>
              <button type="button" class="cp-filter-pill ${state.filter === 'official' ? 'is-active' : ''}" data-action="set-filter" data-filter="official">Official Only (9)</button>
              <button type="button" class="cp-filter-pill ${state.filter === 'bonus' ? 'is-active' : ''}" data-action="set-filter" data-filter="bonus">Bonus Only (3)</button>
            </div>
            <div class="cp-legend" aria-hidden="true">
              <span class="cp-legend-item"><span class="cp-dot cp-dot-first"></span>1st Place</span>
              <span class="cp-legend-item"><span class="cp-dot cp-dot-cleared"></span>Cleared</span>
              <span class="cp-legend-item"><span class="cp-dot cp-dot-bonus"></span>Optional Bonus</span>
            </div>
          </div>

          <div class="cp-years">
            ${yearsHtml}
          </div>
        </section>
      `;
    }

    root.addEventListener('click', async (event) => {
      const btn = event.target.closest('[data-action]');
      if (!btn || !root.contains(btn)) return;

      const action = btn.dataset.action;
      const prevStats = computeStats(state);

      if (action === 'toggle-check') {
        const raceId = btn.dataset.race;
        if (!raceId) return;
        if (state.races[raceId]) {
          delete state.races[raceId];
          playSfx('click');
        } else {
          state.races[raceId] = 'first';
          const nextStats = computeStats(state);
          if (
            (prevStats.epithetState !== 'unlocked' && nextStats.epithetState === 'unlocked') ||
            (prevStats.officialDone < prevStats.officialTotal && nextStats.officialDone === nextStats.officialTotal)
          ) {
            playSfx('overdrive');
          } else {
            playSfx('confirm');
          }
        }
        saveState(state);
        render();
        return;
      }

      if (action === 'set-status') {
        const raceId = btn.dataset.race;
        const targetStatus = btn.dataset.status;
        if (!raceId || !targetStatus) return;

        if (state.races[raceId] === targetStatus) {
          delete state.races[raceId];
          playSfx('click');
        } else {
          state.races[raceId] = targetStatus;
          const nextStats = computeStats(state);
          if (
            (prevStats.epithetState !== 'unlocked' && nextStats.epithetState === 'unlocked') ||
            (prevStats.officialDone < prevStats.officialTotal && nextStats.officialDone === nextStats.officialTotal)
          ) {
            playSfx('overdrive');
          } else {
            playSfx('confirm');
          }
        }
        saveState(state);
        render();
        return;
      }

      if (action === 'toggle-crown') {
        const raceId = btn.dataset.race;
        if (!raceId) return;
        if (state.races[raceId] === 'first') {
          delete state.races[raceId];
          playSfx('click');
        } else {
          state.races[raceId] = 'first';
          const nextStats = computeStats(state);
          playSfx(nextStats.epithetState === 'unlocked' ? 'overdrive' : 'confirm');
        }
        saveState(state);
        render();
        return;
      }

      if (action === 'toggle-unbeaten') {
        state.unbeaten = !state.unbeaten;
        const nextStats = computeStats(state);
        playSfx(nextStats.epithetState === 'unlocked' ? 'overdrive' : 'click');
        saveState(state);
        render();
        return;
      }

      if (action === 'set-filter') {
        const nextFilter = btn.dataset.filter;
        if (!nextFilter || state.filter === nextFilter) return;
        state.filter = nextFilter;
        playSfx('click');
        saveState(state);
        render();
        return;
      }

      if (action === 'mark-all') {
        state.unbeaten = true;
        for (const race of RACES) {
          state.races[race.id] = 'first';
        }
        playSfx('overdrive');
        saveState(state);
        render();
        showToast('ALL 12 RACES MARKED 1ST PLACE — 三冠ウマ娘 UNLOCKED!');
        return;
      }

      if (action === 'copy-summary') {
        const stats = computeStats(state);
        const summary = formatSummary(state, stats);
        const ok = await copyToClipboard(summary);
        playSfx(ok ? 'confirm' : 'click');
        showToast(ok ? 'RUN SUMMARY COPIED TO CLIPBOARD' : 'CLIPBOARD UNAVAILABLE');
        return;
      }

      if (action === 'reset-run') {
        state = createDefaultState();
        playSfx('click');
        saveState(state);
        render();
        showToast('CAREER RUN TRACKER RESET');
      }
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCareerPlanner, { once: true });
  } else {
    initCareerPlanner();
  }
})();
