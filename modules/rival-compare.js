(function () {
  'use strict';

  const AXES = [
    { key: 'gateLaunch', label: 'Gate Launch' },
    { key: 'earlyPace', label: 'Early Pace' },
    { key: 'midStability', label: 'Mid Stability' },
    { key: 'stamina', label: 'Stamina' },
    { key: 'finalSpurt', label: 'Final Spurt' },
    { key: 'uphillPower', label: 'Uphill Power' }
  ];

  const PACE_STOPS = ['GATE', 'EARLY', 'MID', '3RD TURN', 'FINAL TURN', 'STRETCH', 'FINISH'];

  const BOURBON = {
    name: 'Mihono Bourbon',
    jp: 'ミホノブルボン',
    code: 'MB-19890425',
    role: 'Front Runner · Cyborg',
    accent: '#5cf2eb',
    stats: {
      gateLaunch: 94,
      earlyPace: 97,
      midStability: 95,
      stamina: 84,
      finalSpurt: 82,
      uphillPower: 96
    },
    pace: [86, 95, 91, 88, 86, 84, 79],
    paceNote: 'Wire-to-wire front-loaded lock: explosive break, sustained high-cruise tempo, gradual late fade only past 2400m.'
  };

  const RIVALS = [
    {
      id: 'rice-shower',
      name: 'Rice Shower',
      jp: 'ライスシャワー',
      epithet: 'The Black Assassin / Kyoto Stayer',
      role: 'Pace Chaser · Stayer',
      accent: '#a78bfa',
      accentSoft: 'rgba(167, 139, 250, 0.16)',
      optimalRange: '2400m–3200m',
      matchupTag: '1992 KIKUKA SHO (3000m)',
      stats: {
        gateLaunch: 74,
        earlyPace: 76,
        midStability: 86,
        stamina: 98,
        finalSpurt: 96,
        uphillPower: 88
      },
      pace: [62, 70, 75, 79, 86, 97, 94],
      paceNote: 'Conserves energy in the opening half, accelerates down Kyoto’s 3rd-corner slope, and unleashes a lethal final-furlong surge.',
      bourbonEdge:
        'Dominates the opening 1800m with superior gate launch, early-pace lock, and Ritto-forged uphill power. Over 2000m–2400m, Bourbon’s wire-to-wire tempo breaks Rice Shower’s rhythm before the late kick activates.',
      rivalThreat:
        'At 3000m+, Rice Shower’s elite stamina reserve and devastating final-corner surge turn Bourbon’s relentless early fractions into a target. Once Kyoto’s downhill slope ignites his closing drive, Bourbon has no second gear left.',
      historicalNote:
        'On November 8, 1992, Rice Shower shadowed an undefeated Mihono Bourbon through the 3000m Kikuka Sho at Kyoto, overtaking him in the final furlong in a record 3:05.0 to deny the Triple Crown by 1¼ lengths.'
    },
    {
      id: 'nishino-flower',
      name: 'Nishino Flower',
      jp: 'ニシノフラワー',
      epithet: '1992 Sprint & Mile Prodigy',
      role: 'Pace / Late · Sprint-Mile',
      accent: '#ff4fa3',
      accentSoft: 'rgba(255, 79, 163, 0.16)',
      optimalRange: '1200m–1600m',
      matchupTag: '1992 CLASSIC CROP · SPRINT & MILE',
      stats: {
        gateLaunch: 91,
        earlyPace: 90,
        midStability: 84,
        stamina: 62,
        finalSpurt: 95,
        uphillPower: 78
      },
      pace: [82, 85, 83, 81, 88, 96, 91],
      paceNote: 'Sharp early positioning followed by an instantaneous turn of foot across the final 400m on sprint and mile turf.',
      bourbonEdge:
        'Overwhelming advantage beyond 1600m. Bourbon’s sustained mid-race cruising stability, stamina depth, and steep-hill power stretch the field well outside Nishino Flower’s effective distance ceiling.',
      rivalThreat:
        'In a 1200m–1600m dash, Nishino Flower’s razor-sharp acceleration and top-speed snap can reel in Bourbon’s front-running lead in the final 200m before stamina ever becomes a factor.',
      historicalNote:
        'A fellow 1992 classic-crop standout, Nishino Flower captured the Oka Sho (1600m) in spring 1992 and defeated older horses in the Sprinters Stakes (1200m) that December, earning JRA Best 3-Year-Old Filly and Best Sprinter honors.'
    },
    {
      id: 'sakura-bakushin-o',
      name: 'Sakura Bakushin O',
      jp: 'サクラバクシンオー',
      epithet: '1200m Sprint Overlord',
      role: 'Front / Pace · Sprinter',
      accent: '#f3c16c',
      accentSoft: 'rgba(243, 193, 108, 0.16)',
      optimalRange: '1200m–1400m',
      matchupTag: '1992 SPRING STAKES (1800m) CLASSMATE',
      stats: {
        gateLaunch: 98,
        earlyPace: 99,
        midStability: 82,
        stamina: 52,
        finalSpurt: 89,
        uphillPower: 80
      },
      pace: [96, 99, 95, 87, 84, 86, 74],
      paceNote: 'Nuclear gate launch and unmatched early-to-mid sprint velocity, with a steep aerobic drop-off past 1400m.',
      bourbonEdge:
        'Beyond 1400m, Bourbon’s stamina and mid-race pacing discipline completely neutralize Bakushin O’s raw speed. Bourbon converts a similar front-running frame into classic-distance endurance that pure sprinters cannot sustain.',
      rivalThreat:
        'In the opening 600m and over 1200m turf, Bakushin O is the one peer capable of out-breaking Bourbon at the gate and contesting the rail—forcing a punishing speed duel if Bourbon takes the bait.',
      historicalNote:
        'Born in the same 1989 classic generation, Sakura Bakushin O actually faced Mihono Bourbon in the 1992 Spring Stakes (1800m), finishing 12th behind Bourbon’s commanding win before dropping to sprints to become a two-time Sprinters Stakes legend.'
    },
    {
      id: 'mejiro-mcqueen',
      name: 'Mejiro McQueen',
      jp: 'メジロマックイーン',
      epithet: 'The Stayer Benchmark',
      role: 'Front / Pace · Stayer',
      accent: '#f26b9c',
      accentSoft: 'rgba(242, 107, 156, 0.16)',
      optimalRange: '2400m–3200m',
      matchupTag: 'ERA BENCHMARK · TENNO SHO (SPRING)',
      stats: {
        gateLaunch: 84,
        earlyPace: 86,
        midStability: 94,
        stamina: 99,
        finalSpurt: 88,
        uphillPower: 91
      },
      pace: [76, 83, 86, 88, 90, 91, 88],
      paceNote: 'Metronomic, high-cruising staying curve that absorbs front-running pressure and refuses to fade through 3200m.',
      bourbonEdge:
        'Sharper out of the stalls and faster through the opening kilometer. Over 2000m–2400m, Bourbon’s explosive early-pace lock and hill-trained power give him first-strike command of the tempo.',
      rivalThreat:
        'McQueen represents the ultimate staying yardstick: he stalks front-runners without flinching, maintains near-flat velocity past 2400m, and grinds down speed-oriented leaders in a war of attrition.',
      historicalNote:
        'Two years senior to Bourbon, Mejiro McQueen won back-to-back Tenno Sho (Spring) titles in 1991–1992 (3200m). Though injuries kept them from meeting on track, analysts long measured Bourbon’s bold front-running endurance against McQueen’s gold-standard stamina.'
    }
  ];

  // Radar SVG geometry
  const RADAR = {
    w: 420,
    h: 340,
    cx: 210,
    cy: 170,
    r: 108,
    labelR: 127
  };

  // Pace SVG geometry
  const PACE = {
    w: 460,
    h: 250,
    left: 44,
    right: 440,
    top: 28,
    bottom: 202,
    minVal: 45,
    maxVal: 105
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function radarPoint(axisIndex, value) {
    const angle = (-90 + axisIndex * 60) * (Math.PI / 180);
    const radius = (Math.max(0, Math.min(100, value)) / 100) * RADAR.r;
    return {
      x: RADAR.cx + Math.cos(angle) * radius,
      y: RADAR.cy + Math.sin(angle) * radius
    };
  }

  function radarPolygonPoints(values) {
    return values
      .map((val, idx) => {
        const pt = radarPoint(idx, val);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      })
      .join(' ');
  }

  function paceCoords(values) {
    const plotW = PACE.right - PACE.left;
    const plotH = PACE.bottom - PACE.top;
    const count = values.length - 1;
    return values.map((val, i) => {
      const clamped = Math.max(PACE.minVal, Math.min(PACE.maxVal, val));
      const x = PACE.left + (i / count) * plotW;
      const y = PACE.bottom - ((clamped - PACE.minVal) / (PACE.maxVal - PACE.minVal)) * plotH;
      return { x, y, val };
    });
  }

  // Smooth Catmull-Rom to cubic Bezier path
  function buildSmoothPath(pts) {
    if (!pts.length) return '';
    if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function buildAreaPath(pts) {
    if (!pts.length) return '';
    const line = buildSmoothPath(pts);
    const last = pts[pts.length - 1];
    const first = pts[0];
    return `${line} L ${last.x.toFixed(1)} ${PACE.bottom.toFixed(1)} L ${first.x.toFixed(1)} ${PACE.bottom.toFixed(1)} Z`;
  }

  function getPeakPoint(pts) {
    return pts.reduce((best, pt) => (pt.val > best.val ? pt : best), pts[0]);
  }

  function buildRadarStaticMarkup() {
    const rings = [25, 50, 75, 100]
      .map((pct) => {
        const pts = AXES.map((_, i) => {
          const p = radarPoint(i, pct);
          return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
        }).join(' ');
        const cls = pct === 100 ? 'rc-radar-ring rc-radar-ring--outer' : 'rc-radar-ring';
        return `<polygon class="${cls}" points="${pts}" />`;
      })
      .join('');

    const spokes = AXES.map((_, i) => {
      const p = radarPoint(i, 100);
      return `<line class="rc-radar-spoke" x1="${RADAR.cx}" y1="${RADAR.cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" />`;
    }).join('');

    const scales = [50, 100]
      .map((pct) => {
        const p = radarPoint(0, pct);
        return `<text class="rc-radar-scale" x="${(RADAR.cx + 12).toFixed(1)}" y="${(p.y + 3).toFixed(1)}">${pct}</text>`;
      })
      .join('');

    const labels = AXES.map((axis, i) => {
      const angle = (-90 + i * 60) * (Math.PI / 180);
      const x = RADAR.cx + Math.cos(angle) * RADAR.labelR;
      const y = RADAR.cy + Math.sin(angle) * RADAR.labelR;
      let anchor = 'middle';
      let dy = '0.35em';
      if (i === 1 || i === 2) anchor = 'start';
      if (i === 4 || i === 5) anchor = 'end';
      if (i === 0) dy = '-0.25em';
      if (i === 3) dy = '0.9em';
      return `<text class="rc-radar-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" dy="${dy}">${escapeHtml(axis.label)}</text>`;
    }).join('');

    const bourbonVals = AXES.map((a) => BOURBON.stats[a.key]);
    const bourbonDots = bourbonVals
      .map((v, i) => {
        const p = radarPoint(i, v);
        return `<circle class="rc-dot-bourbon" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.4" />`;
      })
      .join('');

    return `
      <svg class="rc-radar-svg" viewBox="0 0 ${RADAR.w} ${RADAR.h}" role="img" aria-label="Hexagonal radar comparison between Mihono Bourbon and selected rival">
        ${rings}
        ${spokes}
        ${scales}
        <polygon class="rc-poly-bourbon" points="${radarPolygonPoints(bourbonVals)}" />
        <polygon class="rc-poly-rival" data-rc-rival-poly points="${radarPolygonPoints(bourbonVals)}" />
        <g>${bourbonDots}</g>
        <g data-rc-rival-dots>
          ${AXES.map((_, i) => `<circle class="rc-dot-rival" data-rc-dot="${i}" cx="${RADAR.cx}" cy="${RADAR.cy}" r="3.8" />`).join('')}
        </g>
        ${labels}
      </svg>
    `;
  }

  function buildPaceStaticMarkup() {
    const plotW = PACE.right - PACE.left;
    const bandW = plotW / 3;
    const x1 = PACE.left + bandW;
    const x2 = PACE.left + bandW * 2;
    const bandH = PACE.bottom - PACE.top;

    const gridVals = [60, 80, 100];
    const plotH = PACE.bottom - PACE.top;
    const hLines = gridVals
      .map((val) => {
        const y = PACE.bottom - ((val - PACE.minVal) / (PACE.maxVal - PACE.minVal)) * plotH;
        return `
          <line class="rc-pace-grid" x1="${PACE.left}" y1="${y.toFixed(1)}" x2="${PACE.right}" y2="${y.toFixed(1)}" />
          <text class="rc-pace-axis-label" x="${PACE.left - 8}" y="${(y + 3).toFixed(1)}" text-anchor="end">${val}</text>
        `;
      })
      .join('');

    const stopLabels = PACE_STOPS.map((label, i) => {
      const x = PACE.left + (i / (PACE_STOPS.length - 1)) * plotW;
      const anchor = i === 0 ? 'start' : i === PACE_STOPS.length - 1 ? 'end' : 'middle';
      return `<text class="rc-pace-axis-label" x="${x.toFixed(1)}" y="${PACE.bottom + 18}" text-anchor="${anchor}">${label}</text>`;
    }).join('');

    const mbPts = paceCoords(BOURBON.pace);
    const mbPeak = getPeakPoint(mbPts);

    return `
      <svg class="rc-pace-svg" viewBox="0 0 ${PACE.w} ${PACE.h}" role="img" aria-label="Race pace velocity curve comparing Mihono Bourbon and selected rival across Early, Mid, and Final Spurt phases">
        <defs>
          <linearGradient id="rc-grad-bourbon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5cf2eb" stop-opacity="0.24" />
            <stop offset="100%" stop-color="#5cf2eb" stop-opacity="0.0" />
          </linearGradient>
          <linearGradient id="rc-grad-rival" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#a78bfa" stop-opacity="0.26" data-rc-grad-stop />
            <stop offset="100%" stop-color="#a78bfa" stop-opacity="0.0" data-rc-grad-stop-end />
          </linearGradient>
        </defs>

        <rect class="rc-pace-band-early" x="${PACE.left}" y="${PACE.top}" width="${bandW.toFixed(1)}" height="${bandH}" />
        <rect class="rc-pace-band-mid" x="${x1.toFixed(1)}" y="${PACE.top}" width="${bandW.toFixed(1)}" height="${bandH}" />
        <rect class="rc-pace-band-final" x="${x2.toFixed(1)}" y="${PACE.top}" width="${bandW.toFixed(1)}" height="${bandH}" />

        <line class="rc-pace-divider" x1="${x1.toFixed(1)}" y1="${PACE.top}" x2="${x1.toFixed(1)}" y2="${PACE.bottom}" />
        <line class="rc-pace-divider" x1="${x2.toFixed(1)}" y1="${PACE.top}" x2="${x2.toFixed(1)}" y2="${PACE.bottom}" />

        <text class="rc-pace-phase-label" x="${(PACE.left + bandW / 2).toFixed(1)}" y="17">EARLY // LEAD</text>
        <text class="rc-pace-phase-label" x="${(x1 + bandW / 2).toFixed(1)}" y="17">MID // CRUISE</text>
        <text class="rc-pace-phase-label" x="${(x2 + bandW / 2).toFixed(1)}" y="17">FINAL // SPURT</text>

        ${hLines}

        <line class="rc-pace-divider" x1="${PACE.left}" y1="${PACE.bottom}" x2="${PACE.right}" y2="${PACE.bottom}" />

        <path d="${buildAreaPath(mbPts)}" fill="url(#rc-grad-bourbon)" />
        <path data-rc-pace-rival-area d="" fill="url(#rc-grad-rival)" />

        <path class="rc-pace-line-bourbon" d="${buildSmoothPath(mbPts)}" />
        <path class="rc-pace-line-rival" data-rc-pace-rival-line d="" />

        <circle class="rc-dot-bourbon" cx="${mbPeak.x.toFixed(1)}" cy="${mbPeak.y.toFixed(1)}" r="4" />
        <circle class="rc-dot-rival" data-rc-pace-rival-peak cx="${PACE.left}" cy="${PACE.bottom}" r="4.2" />

        ${stopLabels}
      </svg>
    `;
  }

  function initRivalCompare() {
    const root = document.getElementById('rival-compare-root');
    if (!root || root.dataset.rcReady === 'true') return;
    root.dataset.rcReady = 'true';

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const selectorHtml = RIVALS.map(
      (rival, idx) => `
        <button
          type="button"
          class="rc-rival-btn"
          data-rc-select="${escapeHtml(rival.id)}"
          aria-pressed="${idx === 0 ? 'true' : 'false'}"
          style="--btn-accent: ${rival.accent};"
        >
          <span class="rc-rival-btn-top">
            <span class="rc-rival-swatch" aria-hidden="true"></span>
            <span class="rc-rival-role">${escapeHtml(rival.role)}</span>
          </span>
          <span class="rc-rival-name">${escapeHtml(rival.name)}</span>
          <span class="rc-rival-jp">${escapeHtml(rival.jp)}</span>
          <span class="rc-rival-epithet">${escapeHtml(rival.epithet)}</span>
        </button>
      `
    ).join('');

    root.innerHTML = `
      <div class="rc-shell" data-rc-shell>
        <div class="rc-header">
          <div>
            <p class="rc-eyebrow">
              <span class="rc-eyebrow-dot" aria-hidden="true"></span>
              <span>HEAD-TO-HEAD TELEMETRY // 1992 RIVAL COMPARISON</span>
            </p>
            <h3 class="rc-title">Classic Generation Matchup Matrix</h3>
            <p class="rc-subtitle">
              Overlay Mihono Bourbon’s front-running telemetry against her 1992 classic peers and era distance benchmarks.
            </p>
          </div>
          <div class="rc-baseline-pill" aria-label="Baseline unit Mihono Bourbon">
            <span>BASELINE</span>
            <strong>${escapeHtml(BOURBON.name)} (${escapeHtml(BOURBON.code)})</strong>
          </div>
        </div>

        <div class="rc-selector-wrap">
          <div class="rc-selector-label">
            <span>Select Comparison Unit</span>
            <span data-rc-counter>01 / 0${RIVALS.length}</span>
          </div>
          <div class="rc-selector-grid" role="group" aria-label="Select 1992 rival to compare against Mihono Bourbon">
            ${selectorHtml}
          </div>
        </div>

        <div class="rc-matchup-bar">
          <div class="rc-legend">
            <span class="rc-legend-item">
              <span class="rc-legend-line rc-legend-line--bourbon" aria-hidden="true"></span>
              <span>${escapeHtml(BOURBON.name)}</span>
            </span>
            <span class="rc-legend-item">
              <span class="rc-legend-line rc-legend-line--rival" aria-hidden="true"></span>
              <span data-rc-legend-rival></span>
            </span>
          </div>
          <div class="rc-matchup-meta">
            <span class="rc-meta-chip" data-rc-optimal-range></span>
            <span class="rc-meta-chip rc-meta-chip--accent" data-rc-matchup-tag></span>
          </div>
        </div>

        <div class="rc-viz-grid">
          <section class="rc-card" aria-label="Six-axis capability radar">
            <div class="rc-card-head">
              <h4 class="rc-card-title">01 // 6-Axis Capability Radar</h4>
              <span class="rc-card-tag">Scale 0–100</span>
            </div>
            <div class="rc-radar-stage">
              ${buildRadarStaticMarkup()}
            </div>
            <div class="rc-stat-strip" data-rc-stat-strip></div>
          </section>

          <section class="rc-card" aria-label="Race pace velocity profile">
            <div class="rc-card-head">
              <h4 class="rc-card-title">02 // Race Pace Velocity Curve</h4>
              <span class="rc-card-tag">Early · Mid · Final Spurt</span>
            </div>
            <div class="rc-pace-stage">
              ${buildPaceStaticMarkup()}
            </div>
            <div class="rc-pace-notes">
              <div class="rc-pace-note">
                <div class="rc-pace-note-kicker">Bourbon Profile</div>
                <p class="rc-pace-note-text">${escapeHtml(BOURBON.paceNote)}</p>
              </div>
              <div class="rc-pace-note rc-pace-note--rival">
                <div class="rc-pace-note-kicker" data-rc-pace-rival-kicker></div>
                <p class="rc-pace-note-text" data-rc-pace-rival-note></p>
              </div>
            </div>
          </section>
        </div>

        <div class="rc-verdict-grid" aria-live="polite">
          <article class="rc-verdict-box rc-verdict-box--edge">
            <h4 class="rc-verdict-kicker">Bourbon Tactical Edge</h4>
            <p class="rc-verdict-text" data-rc-edge></p>
          </article>
          <article class="rc-verdict-box rc-verdict-box--threat">
            <h4 class="rc-verdict-kicker">Rival Threat Vector</h4>
            <p class="rc-verdict-text" data-rc-threat></p>
          </article>
          <article class="rc-verdict-box rc-verdict-box--history">
            <h4 class="rc-verdict-kicker">1992 Historical Record</h4>
            <p class="rc-verdict-text" data-rc-history></p>
          </article>
        </div>
      </div>
    `;

    // Element references
    const shell = root.querySelector('[data-rc-shell]');
    const buttons = Array.from(root.querySelectorAll('[data-rc-select]'));
    const counterEl = root.querySelector('[data-rc-counter]');
    const legendRivalEl = root.querySelector('[data-rc-legend-rival]');
    const optimalRangeEl = root.querySelector('[data-rc-optimal-range]');
    const matchupTagEl = root.querySelector('[data-rc-matchup-tag]');
    const statStripEl = root.querySelector('[data-rc-stat-strip]');

    const rivalPoly = root.querySelector('[data-rc-rival-poly]');
    const rivalDots = AXES.map((_, i) => root.querySelector(`[data-rc-dot="${i}"]`));

    const paceRivalLine = root.querySelector('[data-rc-pace-rival-line]');
    const paceRivalArea = root.querySelector('[data-rc-pace-rival-area]');
    const paceRivalPeak = root.querySelector('[data-rc-pace-rival-peak]');
    const gradStopStart = root.querySelector('[data-rc-grad-stop]');
    const gradStopEnd = root.querySelector('[data-rc-grad-stop-end]');

    const paceRivalKicker = root.querySelector('[data-rc-pace-rival-kicker]');
    const paceRivalNote = root.querySelector('[data-rc-pace-rival-note]');
    const edgeEl = root.querySelector('[data-rc-edge]');
    const threatEl = root.querySelector('[data-rc-threat]');
    const historyEl = root.querySelector('[data-rc-history]');

    // Animation state
    let activeRival = RIVALS[0];
    let currentRadarVals = AXES.map((a) => activeRival.stats[a.key]);
    let currentPaceVals = activeRival.pace.slice();
    let rafId = null;

    function applyVisualFrame(radarVals, paceVals) {
      rivalPoly.setAttribute('points', radarPolygonPoints(radarVals));
      radarVals.forEach((val, idx) => {
        const pt = radarPoint(idx, val);
        const dot = rivalDots[idx];
        if (dot) {
          dot.setAttribute('cx', pt.x.toFixed(1));
          dot.setAttribute('cy', pt.y.toFixed(1));
        }
      });

      const pts = paceCoords(paceVals);
      paceRivalLine.setAttribute('d', buildSmoothPath(pts));
      paceRivalArea.setAttribute('d', buildAreaPath(pts));
      const peak = getPeakPoint(pts);
      paceRivalPeak.setAttribute('cx', peak.x.toFixed(1));
      paceRivalPeak.setAttribute('cy', peak.y.toFixed(1));
    }

    function renderStatStrip(rival) {
      statStripEl.innerHTML = AXES.map((axis) => {
        const mb = BOURBON.stats[axis.key];
        const rv = rival.stats[axis.key];
        const diff = mb - rv;
        let deltaCls = 'rc-stat-delta--even';
        let deltaText = '0';
        if (diff > 0) {
          deltaCls = 'rc-stat-delta--pos';
          deltaText = `+${diff}`;
        } else if (diff < 0) {
          deltaCls = 'rc-stat-delta--neg';
          deltaText = `${diff}`;
        }
        return `
          <div class="rc-stat-cell">
            <div class="rc-stat-name">${escapeHtml(axis.label)}</div>
            <div class="rc-stat-nums">
              <span class="rc-stat-pair">
                <span class="rc-stat-mb">${mb}</span> / <span class="rc-stat-rv">${rv}</span>
              </span>
              <span class="rc-stat-delta ${deltaCls}" title="Bourbon vs ${escapeHtml(rival.name)} delta">${deltaText}</span>
            </div>
          </div>
        `;
      }).join('');
    }

    function selectRival(rival, animate) {
      activeRival = rival;
      const idx = RIVALS.indexOf(rival);

      shell.style.setProperty('--rc-accent', rival.accent);
      shell.style.setProperty('--rc-accent-soft', rival.accentSoft);
      if (gradStopStart) gradStopStart.setAttribute('stop-color', rival.accent);
      if (gradStopEnd) gradStopEnd.setAttribute('stop-color', rival.accent);

      buttons.forEach((btn) => {
        const isSelected = btn.dataset.rcSelect === rival.id;
        btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      });

      counterEl.textContent = `0${idx + 1} / 0${RIVALS.length}`;
      legendRivalEl.textContent = `${rival.name} (${rival.role})`;
      optimalRangeEl.textContent = `RIVAL RANGE: ${rival.optimalRange}`;
      matchupTagEl.textContent = rival.matchupTag;

      paceRivalKicker.textContent = `${rival.name} Profile`;
      paceRivalNote.textContent = rival.paceNote;
      edgeEl.textContent = rival.bourbonEdge;
      threatEl.textContent = rival.rivalThreat;
      historyEl.textContent = rival.historicalNote;

      renderStatStrip(rival);

      const targetRadar = AXES.map((a) => rival.stats[a.key]);
      const targetPace = rival.pace.slice();

      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }

      if (!animate || prefersReducedMotion) {
        currentRadarVals = targetRadar;
        currentPaceVals = targetPace;
        applyVisualFrame(currentRadarVals, currentPaceVals);
        return;
      }

      const startRadar = currentRadarVals.slice();
      const startPace = currentPaceVals.slice();
      const duration = 360;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Cubic ease-out
        const ease = 1 - Math.pow(1 - t, 3);

        currentRadarVals = startRadar.map((from, i) => from + (targetRadar[i] - from) * ease);
        currentPaceVals = startPace.map((from, i) => from + (targetPace[i] - from) * ease);

        applyVisualFrame(currentRadarVals, currentPaceVals);

        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          currentRadarVals = targetRadar;
          currentPaceVals = targetPace;
          rafId = null;
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.rcSelect;
        const chosen = RIVALS.find((r) => r.id === id);
        if (!chosen || chosen.id === activeRival.id) return;
        window.MB?.playSfx?.('click');
        selectRival(chosen, true);
      });
    });

    // Initial paint (no animation on first mount)
    selectRival(RIVALS[0], false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRivalCompare, { once: true });
  } else {
    initRivalCompare();
  }
})();
