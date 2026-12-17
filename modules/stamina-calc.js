(() => {
  'use strict';

  const RACES = [
    {
      id: 'satsuki',
      name: 'Satsuki Sho',
      label: 'Satsuki Sho (2000m)',
      distance: 2000,
      category: 'Medium',
      venue: 'Nakayama Turf',
      baseRequiredHp: 2495,
    },
    {
      id: 'derby',
      name: 'Japanese Derby',
      label: 'Japanese Derby (2400m)',
      distance: 2400,
      category: 'Medium',
      venue: 'Tokyo Turf',
      baseRequiredHp: 3040,
    },
    {
      id: 'kikuka',
      name: 'Kikuka Sho',
      label: 'Kikuka Sho (3000m)',
      distance: 3000,
      category: 'Long',
      venue: 'Kyoto Turf',
      baseRequiredHp: 3910,
    },
    {
      id: 'tenno-spring',
      name: 'Tenno Sho Spring',
      label: 'Tenno Sho Spring (3200m)',
      distance: 3200,
      category: 'Long',
      venue: 'Kyoto Turf',
      baseRequiredHp: 4260,
    },
  ];

  const TRACK_CONDITIONS = [
    { id: 'firm', label: 'Firm', drainMult: 1.0, note: 'Standard turf drain' },
    { id: 'good', label: 'Good', drainMult: 1.015, note: '+1.5% HP drain' },
    { id: 'soft', label: 'Soft', drainMult: 1.035, note: '+3.5% HP drain' },
    { id: 'heavy', label: 'Heavy', drainMult: 1.06, note: '+6.0% HP drain' },
  ];

  const RECOVERY_SKILLS = [
    {
      id: 'maestro',
      name: 'Swinging Maestro',
      badge: '+5.5% Gold',
      pct: 0.055,
      tier: 'gold',
      longOnly: false,
    },
    {
      id: 'cacao',
      name: 'Operation Cacao',
      badge: '+1.5% Unique',
      pct: 0.015,
      tier: 'unique',
      longOnly: false,
    },
    {
      id: 'cooldown',
      name: 'Cooldown',
      badge: '+5.5% Gold · Long',
      pct: 0.055,
      tier: 'gold',
      longOnly: true,
    },
    {
      id: 'bofa',
      name: 'Breath of Fresh Air',
      badge: '+5.5% Gold',
      pct: 0.055,
      tier: 'gold',
      longOnly: false,
    },
    {
      id: 'corner-rec',
      name: 'Corner Recovery ○',
      badge: '+1.5% White',
      pct: 0.015,
      tier: 'white',
      longOnly: false,
    },
  ];

  // Baseline Guts factor at default 550 Guts (used to normalize late-spurt drain)
  const BASELINE_GUTS_MOD = 1 + 200 / Math.sqrt(600 * 550);
  const BASELINE_GUTS_FACTOR = 0.66 + 0.34 * BASELINE_GUTS_MOD;
  const BASELINE_WIT_CONSERVE = 1 - Math.min(0.035, (800 - 200) * 0.00003);

  const FRONT_RUNNER_STYLE_COEF = 0.95;

  function playClickSfx() {
    try {
      window.MB?.playSfx?.('click');
    } catch {
      // Ignore audio errors if host audio context is locked
    }
  }

  function formatInt(num) {
    return Math.round(num).toLocaleString('en-US');
  }

  function computeTelemetry(state) {
    const race = RACES.find((r) => r.id === state.raceId) || RACES[2];
    const cond = TRACK_CONDITIONS.find((c) => c.id === state.conditionId) || TRACK_CONDITIONS[0];
    const isLong = race.category === 'Long';

    // Front-Runner (Nige) Base Max HP = 0.8 * 0.95 * Stamina + CourseDistance
    const baseMaxHp = 0.8 * FRONT_RUNNER_STYLE_COEF * state.stamina + race.distance;

    // Active recovery skills (Cooldown only activates on Long courses >= 2500m)
    let activeRecoveryPct = 0;
    let activeSkillCount = 0;
    let hasInactiveLongSkill = false;

    for (const skill of RECOVERY_SKILLS) {
      if (!state.skills.has(skill.id)) continue;
      if (skill.longOnly && !isLong) {
        hasInactiveLongSkill = true;
        continue;
      }
      activeRecoveryPct += skill.pct;
      activeSkillCount += 1;
    }

    const recoveryHp = baseMaxHp * activeRecoveryPct;
    const effectiveHp = baseMaxHp + recoveryHp;

    // Guts reduces late-race final spurt consumption
    const gutsMod = 1 + 200 / Math.sqrt(600 * state.guts);
    const gutsFactor = (0.66 + 0.34 * gutsMod) / BASELINE_GUTS_FACTOR;

    // Wit provides downhill pace conservation (up to ~3.5% total drain relief)
    const witConserve = (1 - Math.min(0.035, (state.wit - 200) * 0.00003)) / BASELINE_WIT_CONSERVE;
    const downhillBonusPct = Math.min(3.5, Math.max(0, (state.wit - 200) * 0.003));

    // Required HP for full-length final spurt survival
    const requiredHp = race.baseRequiredHp * gutsFactor * cond.drainMult * witConserve;

    // Survival coverage percentage
    const coveragePct = (effectiveHp / requiredHp) * 100;
    const hpDelta = effectiveHp - requiredHp;

    // Equivalent raw Stamina gap (1 Stamina ≈ 0.76 * (1 + activeRecoveryPct) effective HP)
    const hpPerStamina = 0.8 * FRONT_RUNNER_STYLE_COEF * (1 + activeRecoveryPct);
    const staminaDelta = Math.round(hpDelta / hpPerStamina);

    // Wit-based skill activation reliability: max(20, 100 - 9000 / wit), capped at 95%
    const singleProcPct = Math.min(95, Math.max(20, 100 - 9000 / state.wit));
    const allProcPct =
      activeSkillCount > 0
        ? Math.pow(singleProcPct / 100, activeSkillCount) * 100
        : 100;

    // Status classification
    let status = 'safe';
    let statusPill = 'SAFE // LOCKED';
    let verdictText = 'FULL SPURT LOCKED';

    if (coveragePct >= 103) {
      status = 'safe';
      statusPill = 'SAFE // LOCKED';
      verdictText = 'FULL SPURT LOCKED';
    } else if (coveragePct >= 100) {
      status = 'safe';
      statusPill = 'SAFE // TIGHT';
      verdictText = 'SPURT CLEARED (LOW MARGIN)';
    } else if (coveragePct >= 94) {
      status = 'marginal';
      statusPill = 'MARGINAL';
      verdictText = 'LATE SPURT DELAYED';
    } else {
      status = 'critical';
      statusPill = 'CRITICAL';
      verdictText = 'GASSED BEFORE FINISH';
    }

    // Dynamic Recommended Sparks & Deck Adjustment
    const rec = buildRecommendation({
      race,
      cond,
      state,
      coveragePct,
      staminaDelta,
      activeSkillCount,
      singleProcPct,
      hasInactiveLongSkill,
    });

    return {
      race,
      cond,
      baseMaxHp,
      recoveryHp,
      effectiveHp,
      requiredHp,
      coveragePct,
      hpDelta,
      staminaDelta,
      activeRecoveryPct,
      activeSkillCount,
      hasInactiveLongSkill,
      singleProcPct,
      allProcPct,
      downhillBonusPct,
      status,
      statusPill,
      verdictText,
      rec,
    };
  }

  function buildRecommendation({
    race,
    cond,
    state,
    coveragePct,
    staminaDelta,
    activeSkillCount,
    singleProcPct,
    hasInactiveLongSkill,
  }) {
    const isLong = race.category === 'Long';
    const hasMaestro = state.skills.has('maestro');
    const hasCooldown = state.skills.has('cooldown');
    const hasCacao = state.skills.has('cacao');
    const needSta = Math.max(0, -staminaDelta);

    if (coveragePct < 94) {
      const missingSkills = [];
      if (!hasMaestro) missingSkills.push('Swinging Maestro');
      if (isLong && !hasCooldown) missingSkills.push('Cooldown');
      if (!hasCacao && missingSkills.length < 2) missingSkills.push('Operation Cacao');

      const skillSuggestion =
        missingSkills.length > 0
          ? ` + ${missingSkills.slice(0, 2).join(' / ')}`
          : ' + 1 extra Gold Recovery';

      const sparkCount = needSta >= 180 ? '12★–18★ Stamina sparks' : '9★ Stamina sparks';
      const deckTip = isLong
        ? 'Run 2 Stamina cards (Super Creek SSR + Manhattan Cafe / Rice Shower) alongside 2 Speed · 2 Wit.'
        : 'Add 1 Stamina card (Super Creek SSR) or shift parents to heavy Stamina inheritance.';

      return {
        headline: `Deficit of ~${needSta} Stamina for ${race.name} (${cond.label})`,
        detail: `Equip ${sparkCount}${skillSuggestion}. ${deckTip}`,
      };
    }

    if (coveragePct < 100) {
      const skillHint = !hasMaestro
        ? 'Slotting Swinging Maestro immediately clears this gap.'
        : isLong && !hasCooldown
          ? 'Adding Cooldown or Operation Cacao locks in full-spurt survival.'
          : 'Adding Corner Recovery ○ or +60 Guts covers the final-straight drain.';

      return {
        headline: `Short by ~${needSta} Stamina — Final spurt will trigger late`,
        detail: `Use 6★–9★ Stamina sparks or nudge Stamina to ${Math.min(1200, state.stamina + needSta + 20)}. ${skillHint}`,
      };
    }

    if (activeSkillCount > 0 && singleProcPct < 82) {
      return {
        headline: `HP is sufficient, but ${singleProcPct.toFixed(1)}% Wit reliability is risky`,
        detail: `With ${activeSkillCount} recovery skill${activeSkillCount > 1 ? 's' : ''} required, raise Wit toward 600–800+ (or add 1 Wit support card) so missed procs don't stall your spurt.`,
      };
    }

    if (hasInactiveLongSkill) {
      return {
        headline: `Survival locked — swap Cooldown out on ${race.category} tracks`,
        detail: `Cooldown only activates on Long courses (2500m+). Replace those skill points with Groundwork, Angling & Scheming, or Professor of Curvature.`,
      };
    }

    if (coveragePct >= 107) {
      const aptitude = isLong ? 'Turf S / Long S' : 'Turf S / Medium S';
      return {
        headline: `Surplus of ~${staminaDelta} Stamina — Safe to reallocate sparks`,
        detail: `Shift inheritance sparks from Stamina into Power / ${aptitude}, and trim excess Stamina cards for extra Speed or Wit supports to sharpen mid-race lead control.`,
      };
    }

    const aptitude = isLong ? 'Long S / Turf S' : 'Medium S / Turf S';
    return {
      headline: `Optimal Front-Runner envelope for ${race.name} (${cond.label})`,
      detail: `Full final-spurt HP is secured with lean stat efficiency. Prioritize ${aptitude} sparks, Groundwork + 3 Greens, and Angling & Scheming for wire-to-wire wins.`,
    };
  }

  function updateRangeFill(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    const val = Number(input.value);
    const pct = ((val - min) / (max - min)) * 100;
    let color = 'var(--cyan)';
    if (input.classList.contains('sc-range-sta')) color = 'var(--pink)';
    if (input.classList.contains('sc-range-gut')) color = 'var(--violet)';
    input.style.background = `linear-gradient(90deg, ${color} 0%, ${color} ${pct}%, rgba(255, 255, 255, 0.1) ${pct}%, rgba(255, 255, 255, 0.1) 100%)`;
  }

  function mountCalculator(root) {
    if (!root || root.dataset.scMounted === 'true') return;
    root.dataset.scMounted = 'true';

    const state = {
      raceId: 'kikuka',
      conditionId: 'firm',
      stamina: 800,
      guts: 550,
      wit: 800,
      skills: new Set(['maestro']),
    };

    root.innerHTML = `
      <article class="sc-panel" aria-labelledby="sc-calc-title">
        <header class="sc-header">
          <div class="sc-title-wrap">
            <span class="sc-kicker">TRACEN TELEMETRY // FRONT RUNNER HP CHECK</span>
            <h3 class="sc-title" id="sc-calc-title">STAMINA &amp; SPARK SURVIVAL CALCULATOR</h3>
          </div>
          <span class="sc-status-pill is-safe" id="sc-status-pill" aria-live="polite">SAFE // LOCKED</span>
        </header>

        <div class="sc-grid">
          <div class="sc-controls">
            <div class="sc-group">
              <div class="sc-group-head">
                <span class="sc-label" id="sc-race-label">TARGET RACE PRESET</span>
                <span class="sc-subnote" id="sc-race-venue">Kyoto Turf · Long</span>
              </div>
              <div class="sc-race-grid" role="group" aria-labelledby="sc-race-label">
                ${RACES.map(
                  (r) => `
                  <button
                    type="button"
                    class="sc-race-btn${r.id === state.raceId ? ' is-active' : ''}"
                    data-race="${r.id}"
                    aria-pressed="${r.id === state.raceId ? 'true' : 'false'}"
                  >
                    <span class="sc-race-name">${r.label}</span>
                    <span class="sc-race-meta">${r.category.toUpperCase()} · ${r.venue}</span>
                  </button>
                `
                ).join('')}
              </div>
            </div>

            <div class="sc-group">
              <div class="sc-group-head">
                <span class="sc-label" id="sc-cond-label">TRACK CONDITION</span>
                <span class="sc-subnote" id="sc-cond-note">Standard turf drain</span>
              </div>
              <div class="sc-cond-row" role="group" aria-labelledby="sc-cond-label">
                ${TRACK_CONDITIONS.map(
                  (c) => `
                  <button
                    type="button"
                    class="sc-cond-btn${c.id === state.conditionId ? ' is-active' : ''}"
                    data-cond="${c.id}"
                    aria-pressed="${c.id === state.conditionId ? 'true' : 'false'}"
                  >${c.label}</button>
                `
                ).join('')}
              </div>
            </div>

            <div class="sc-group">
              <div class="sc-group-head">
                <span class="sc-label">UNIT TELEMETRY STATS</span>
                <span class="sc-subnote">Front Runner (Nige)</span>
              </div>
              <div class="sc-sliders">
                <div class="sc-slider-row">
                  <div class="sc-slider-head">
                    <label class="sc-slider-label" for="sc-input-stamina">
                      <span class="sc-slider-dot sc-dot-sta" aria-hidden="true"></span>
                      Stamina
                    </label>
                    <output class="sc-slider-val" id="sc-val-stamina" for="sc-input-stamina">${state.stamina}</output>
                  </div>
                  <input
                    id="sc-input-stamina"
                    class="sc-range sc-range-sta"
                    type="range"
                    min="300"
                    max="1200"
                    step="10"
                    value="${state.stamina}"
                  />
                </div>

                <div class="sc-slider-row">
                  <div class="sc-slider-head">
                    <label class="sc-slider-label" for="sc-input-guts">
                      <span class="sc-slider-dot sc-dot-gut" aria-hidden="true"></span>
                      Guts
                    </label>
                    <output class="sc-slider-val" id="sc-val-guts" for="sc-input-guts">${state.guts}</output>
                  </div>
                  <input
                    id="sc-input-guts"
                    class="sc-range sc-range-gut"
                    type="range"
                    min="200"
                    max="1200"
                    step="10"
                    value="${state.guts}"
                  />
                </div>

                <div class="sc-slider-row">
                  <div class="sc-slider-head">
                    <label class="sc-slider-label" for="sc-input-wit">
                      <span class="sc-slider-dot sc-dot-wit" aria-hidden="true"></span>
                      Wit
                    </label>
                    <output class="sc-slider-val" id="sc-val-wit" for="sc-input-wit">${state.wit}</output>
                  </div>
                  <input
                    id="sc-input-wit"
                    class="sc-range sc-range-wit"
                    type="range"
                    min="200"
                    max="1200"
                    step="10"
                    value="${state.wit}"
                  />
                </div>
              </div>
            </div>

            <div class="sc-group">
              <div class="sc-group-head">
                <span class="sc-label" id="sc-skills-label">RECOVERY SKILLS (MULTI-SELECT)</span>
                <span class="sc-subnote" id="sc-skills-total">+5.5% Active</span>
              </div>
              <div class="sc-skills-grid" role="group" aria-labelledby="sc-skills-label">
                ${RECOVERY_SKILLS.map((s) => {
                  const active = state.skills.has(s.id);
                  const tierClass =
                    s.tier === 'unique'
                      ? ' is-unique'
                      : s.tier === 'white'
                        ? ' is-white'
                        : '';
                  return `
                    <button
                      type="button"
                      class="sc-skill-chip${tierClass}${active ? ' is-active' : ''}"
                      data-skill="${s.id}"
                      aria-pressed="${active ? 'true' : 'false'}"
                    >
                      <span>${s.name}</span>
                      <span class="sc-skill-tag">${s.badge}</span>
                    </button>
                  `;
                }).join('')}
              </div>
              <p class="sc-skill-warning" id="sc-skill-warning" hidden>
                Note: Cooldown is Long-only (2500m+) and does not activate on Medium courses.
              </p>
            </div>
          </div>

          <div class="sc-telemetry" aria-live="polite">
            <div class="sc-gauge-head">
              <span class="sc-pct-readout is-safe" id="sc-pct-readout">100%</span>
              <span class="sc-verdict-text" id="sc-verdict-text">FULL SPURT LOCKED</span>
            </div>

            <div class="sc-bar-wrap">
              <span class="sc-bar-marker-label">100% REQ</span>
              <div
                class="sc-bar-track"
                role="progressbar"
                id="sc-bar-track"
                aria-label="HP survival coverage percentage"
                aria-valuemin="0"
                aria-valuemax="125"
                aria-valuenow="100"
              >
                <div class="sc-bar-fill is-safe" id="sc-bar-fill"></div>
                <span class="sc-bar-marker" aria-hidden="true"></span>
              </div>
              <div class="sc-bar-scale">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
                <span>125%</span>
              </div>
            </div>

            <div class="sc-metrics-grid">
              <div class="sc-metric-box">
                <span class="sc-metric-kicker">EFFECTIVE HP</span>
                <strong class="sc-metric-val" id="sc-eff-hp">—</strong>
                <span class="sc-metric-sub" id="sc-eff-hp-sub">Base + Recovery</span>
              </div>
              <div class="sc-metric-box">
                <span class="sc-metric-kicker">REQUIRED SPURT HP</span>
                <strong class="sc-metric-val" id="sc-req-hp">—</strong>
                <span class="sc-metric-sub" id="sc-hp-delta">Margin: —</span>
              </div>
              <div class="sc-metric-box">
                <span class="sc-metric-kicker">RECOVERY RELIABILITY</span>
                <strong class="sc-metric-val" id="sc-wit-rel">—</strong>
                <span class="sc-metric-sub" id="sc-wit-sub">Per-skill proc rate</span>
              </div>
              <div class="sc-metric-box">
                <span class="sc-metric-kicker">DOWNHILL CONSERVATION</span>
                <strong class="sc-metric-val" id="sc-downhill">—</strong>
                <span class="sc-metric-sub">Wit pace &amp; descent relief</span>
              </div>
            </div>

            <div class="sc-rec-box is-safe" id="sc-rec-box">
              <span class="sc-rec-title">RECOMMENDED SPARKS &amp; DECK ADJUSTMENT</span>
              <p class="sc-rec-headline" id="sc-rec-headline">—</p>
              <p class="sc-rec-detail" id="sc-rec-detail">—</p>
            </div>
          </div>
        </div>
      </article>
    `;

    const els = {
      statusPill: root.querySelector('#sc-status-pill'),
      raceVenue: root.querySelector('#sc-race-venue'),
      condNote: root.querySelector('#sc-cond-note'),
      skillsTotal: root.querySelector('#sc-skills-total'),
      skillWarning: root.querySelector('#sc-skill-warning'),
      pctReadout: root.querySelector('#sc-pct-readout'),
      verdictText: root.querySelector('#sc-verdict-text'),
      barTrack: root.querySelector('#sc-bar-track'),
      barFill: root.querySelector('#sc-bar-fill'),
      effHp: root.querySelector('#sc-eff-hp'),
      effHpSub: root.querySelector('#sc-eff-hp-sub'),
      reqHp: root.querySelector('#sc-req-hp'),
      hpDelta: root.querySelector('#sc-hp-delta'),
      witRel: root.querySelector('#sc-wit-rel'),
      witSub: root.querySelector('#sc-wit-sub'),
      downhill: root.querySelector('#sc-downhill'),
      recBox: root.querySelector('#sc-rec-box'),
      recHeadline: root.querySelector('#sc-rec-headline'),
      recDetail: root.querySelector('#sc-rec-detail'),
      staInput: root.querySelector('#sc-input-stamina'),
      gutInput: root.querySelector('#sc-input-guts'),
      witInput: root.querySelector('#sc-input-wit'),
      staVal: root.querySelector('#sc-val-stamina'),
      gutVal: root.querySelector('#sc-val-guts'),
      witVal: root.querySelector('#sc-val-wit'),
      raceBtns: Array.from(root.querySelectorAll('.sc-race-btn')),
      condBtns: Array.from(root.querySelectorAll('.sc-cond-btn')),
      skillBtns: Array.from(root.querySelectorAll('.sc-skill-chip')),
    };

    function render() {
      const t = computeTelemetry(state);
      const statusClass = `is-${t.status}`;

      // Header pill
      els.statusPill.textContent = t.statusPill;
      els.statusPill.className = `sc-status-pill ${statusClass}`;

      // Context notes
      els.raceVenue.textContent = `${t.race.venue} · ${t.race.category}`;
      els.condNote.textContent = t.cond.note;
      els.skillsTotal.textContent = `+${(t.activeRecoveryPct * 100).toFixed(1)}% Active`;
      els.skillWarning.hidden = !t.hasInactiveLongSkill;

      // Mark long-only skills visually if toggled on a Medium race
      const isLong = t.race.category === 'Long';
      for (const btn of els.skillBtns) {
        const skill = RECOVERY_SKILLS.find((s) => s.id === btn.dataset.skill);
        const isSelected = state.skills.has(skill.id);
        const inactiveForDist = isSelected && skill.longOnly && !isLong;
        btn.classList.toggle('is-active', isSelected && !inactiveForDist);
        btn.classList.toggle('is-inactive-distance', inactiveForDist);
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      }

      // Main survival gauge
      const roundedPct = Math.round(t.coveragePct);
      els.pctReadout.textContent = `${roundedPct}%`;
      els.pctReadout.className = `sc-pct-readout ${statusClass}`;
      els.verdictText.textContent = t.verdictText;

      const barWidthPct = Math.min(100, Math.max(4, (t.coveragePct / 125) * 100));
      els.barFill.style.width = `${barWidthPct.toFixed(1)}%`;
      els.barFill.className = `sc-bar-fill ${statusClass}`;
      els.barTrack.setAttribute('aria-valuenow', String(Math.min(125, roundedPct)));
      els.barTrack.setAttribute('aria-valuetext', `${roundedPct}% — ${t.verdictText}`);

      // Metric cards
      els.effHp.textContent = `${formatInt(t.effectiveHp)} HP`;
      els.effHpSub.textContent =
        t.recoveryHp > 0
          ? `${formatInt(t.baseMaxHp)} base + ${formatInt(t.recoveryHp)} heal`
          : `${formatInt(t.baseMaxHp)} base (no heals)`;

      els.reqHp.textContent = `${formatInt(t.requiredHp)} HP`;
      const sign = t.hpDelta >= 0 ? '+' : '';
      els.hpDelta.textContent = `Margin: ${sign}${formatInt(t.hpDelta)} HP`;

      els.witRel.textContent = `${t.singleProcPct.toFixed(1)}%`;
      els.witSub.textContent =
        t.activeSkillCount > 1
          ? `All ${t.activeSkillCount} proc: ${t.allProcPct.toFixed(0)}%`
          : t.activeSkillCount === 1
            ? '1 recovery skill active'
            : 'No recovery skills needed';

      els.downhill.textContent = `-${t.downhillBonusPct.toFixed(1)}% drain`;

      // Recommendation panel
      els.recBox.className = `sc-rec-box ${statusClass}`;
      els.recHeadline.textContent = t.rec.headline;
      els.recDetail.textContent = t.rec.detail;
    }

    // Race preset events
    for (const btn of els.raceBtns) {
      btn.addEventListener('click', () => {
        state.raceId = btn.dataset.race;
        for (const b of els.raceBtns) {
          const active = b.dataset.race === state.raceId;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        playClickSfx();
        render();
      });
    }

    // Track condition events
    for (const btn of els.condBtns) {
      btn.addEventListener('click', () => {
        state.conditionId = btn.dataset.cond;
        for (const b of els.condBtns) {
          const active = b.dataset.cond === state.conditionId;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        playClickSfx();
        render();
      });
    }

    // Stat sliders
    const sliderBindings = [
      { input: els.staInput, out: els.staVal, key: 'stamina' },
      { input: els.gutInput, out: els.gutVal, key: 'guts' },
      { input: els.witInput, out: els.witVal, key: 'wit' },
    ];

    for (const { input, out, key } of sliderBindings) {
      updateRangeFill(input);
      input.addEventListener('input', () => {
        const val = Number(input.value);
        state[key] = val;
        out.textContent = String(val);
        updateRangeFill(input);
        render();
      });
      input.addEventListener('change', () => {
        playClickSfx();
      });
    }

    // Recovery skill chips
    for (const btn of els.skillBtns) {
      btn.addEventListener('click', () => {
        const id = btn.dataset.skill;
        if (state.skills.has(id)) {
          state.skills.delete(id);
        } else {
          state.skills.add(id);
        }
        playClickSfx();
        render();
      });
    }

    render();
  }

  function init() {
    const root = document.getElementById('stamina-calc-root');
    if (root) {
      mountCalculator(root);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
