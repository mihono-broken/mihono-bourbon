(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const COURSES = [
    {
      id: 'nakayama',
      shortName: 'Nakayama 2000m',
      raceShort: 'Satsuki Sho',
      raceName: 'Satsuki Sho (Japanese 2000 Guineas)',
      jpTitle: '中山芝2000m・皐月賞 (G1)',
      date: '1992.04.19',
      distance: 2000,
      laps: '1.15 Laps · Inner Turf',
      direction: 'Right-Handed (Clockwise)',
      dirShort: 'CLOCKWISE ↻',
      result: '1ST · 2:01.4 · WIRE-TO-WIRE (+2½ LEN)',
      elevShort: '+2.2% Final Climb (Last 200m)',
      elevBadgeTitle: 'FINAL SLOPE',
      elevBadgeVal: '+2.2% GRADE · 200m',
      elevBadgePos: { x: 320, y: 202, targetX: 292, targetY: 312 },
      summary:
        'Tight right-handed inner turf oval with four sharp corners and a punishing +2.2% uphill climb in the final 200m. Mihono Bourbon seized the rail from the break and never yielded.',
      basePath:
        'M 155 312 C 74 312 74 96 155 96 L 480 96 C 562 96 562 312 480 312 Z',
      racePath:
        'M 455 312 L 155 312 C 74 312 74 96 155 96 L 480 96 C 562 96 562 312 480 312 L 248 312',
      start: { x: 455, y: 312, labelY: 344 },
      finish: { x: 248, y: 312, labelY: 344 },
      arrows: [
        { x: 356, y: 312, rot: 180 },
        { x: 318, y: 96, rot: 0 },
        { x: 540, y: 175, rot: 82 },
        { x: 95, y: 230, rot: -98 }
      ],
      // Elevation samples (0% -> 100%, normalized 0..1 where higher = higher elevation)
      elevation: [
        { p: 0, h: 0.48, grade: '+0.8% RISE' },
        { p: 0.14, h: 0.72, grade: '+1.6% CREST' },
        { p: 0.28, h: 0.88, grade: '-1.1% DROP' },
        { p: 0.48, h: 0.34, grade: '-1.4% DESCENT' },
        { p: 0.7, h: 0.18, grade: '0.0% FLAT' },
        { p: 0.86, h: 0.14, grade: '+2.2% UPHILL' },
        { p: 1.0, h: 0.56, grade: '+2.2% FINISH' }
      ],
      paceCurve: [
        { p: 0, kph: 57.5 },
        { p: 0.12, kph: 63.8 },
        { p: 0.35, kph: 59.2 },
        { p: 0.65, kph: 59.8 },
        { p: 0.84, kph: 63.4 },
        { p: 1.0, kph: 61.9 }
      ],
      checkpoints: [
        {
          id: 'cp1',
          num: '01',
          short: 'Start',
          title: 'Start Gate & Grandstand Charge',
          range: '0m – 405m',
          pct: 0.02,
          phase: 'Early Lead Lock — Bourbon breaks cleanly from the homestretch pocket and secures the inside rail.',
          history:
            'Launching from the Nakayama 2000m homestretch chute, jockey Sadahiro Kojima immediately placed Bourbon on the rail, dictating an assertive opening 1000m in 59.8s without fighting the bit.',
          skillNote:
            'Trigger Groundwork + Taking the Lead in the opening 5 seconds to claim 1st before the tight 1st corner. Avoid Late Start to keep G00 1st. F∞; eligible.',
          skills: [
            { name: 'Groundwork', unique: false },
            { name: 'Taking the Lead', unique: false },
            { name: 'Concentration', unique: false }
          ]
        },
        {
          id: 'cp2',
          num: '02',
          short: '1st–2nd',
          title: '1st & 2nd Corner Apex',
          range: '405m – 800m',
          pct: 0.28,
          phase: 'Corner Rhythm — Tight inner banking rewards compact, robotic stride mechanics.',
          history:
            'Cresting the 1st-corner rise, Bourbon settled into his signature "Cyborg" cadence—near-identical 12-second furlongs that prevented closers from drafting comfortably.',
          skillNote:
            'Corner skills and mid-race velocity boosters stabilize your lead through the tight Nakayama banking so rival Front Runners cannot steal the inner rail.',
          skills: [
            { name: 'Front Runner Corners', unique: false },
            { name: 'Focus', unique: false }
          ]
        },
        {
          id: 'cp3',
          num: '03',
          short: 'Back',
          title: 'Backstretch Descent',
          range: '800m – 1,250m',
          pct: 0.52,
          phase: 'Mid-Race Cruise — Downhill backstretch lets Bourbon bank energy while extending tempo.',
          history:
            'Descending down the Nakayama backstretch, Bourbon kept a steady two-length cushion as the chasing pack began scrubbing to stay in touch.',
          skillNote:
            'Mid-race velocity skills (Playtime’s Over!, Professor of Curvature) shine here to widen the gap before the 3rd-corner squeeze.',
          skills: [
            { name: "Playtime's Over!", unique: false },
            { name: 'Professor of Curvature', unique: false }
          ]
        },
        {
          id: 'cp4',
          num: '04',
          short: '3rd–4th',
          title: '3rd & 4th Corner Squeeze',
          range: '1,250m – 1,690m',
          pct: 0.75,
          phase: 'Spurt Preparation — Accelerating cleanly out of the tight final bend onto the short straight.',
          history:
            'Rounding the sharp 3rd and 4th turns, Bourbon hugged the rail and kicked early, forcing Stuntman and Narita Taisei wide into the turn.',
          skillNote:
            'Swinging Maestro tops off stamina before the hill, while Angling and Scheming (Seiun Sky inherit) procs right at the final corner exit if holding 1st.',
          skills: [
            { name: 'Swinging Maestro', unique: false },
            { name: 'Angling and Scheming', unique: false }
          ]
        },
        {
          id: 'cp5',
          num: '05',
          short: 'Hill',
          title: 'Homestretch & +2.2% Climb',
          range: '1,690m – 2,000m',
          pct: 0.95,
          phase: 'Final Ascent — Charging up Nakayama’s brutal +2.2% slope to seal the first Crown by 2.5 lengths.',
          history:
            'With only 310m to the wire and a steep +2.2% climb in the final 200m, Bourbon powered straight up the hill to win the Satsuki Sho wire-to-wire by 2½ lengths.',
          skillNote:
            'Mihono Bourbon’s unique G00 1st. F∞; activates on the final straight (top 3, no Late Start, no Rushed), providing the decisive push over Nakayama’s steep hill.',
          skills: [
            { name: 'G00 1st. F∞;', unique: true },
            { name: 'Highlander', unique: false }
          ]
        }
      ]
    },
    {
      id: 'tokyo',
      shortName: 'Tokyo 2400m',
      raceShort: 'Japanese Derby',
      raceName: 'Tokyo Yushun (Japanese Derby)',
      jpTitle: '東京芝2400m・東京優駿 (日本ダービー・G1)',
      date: '1992.05.31',
      distance: 2400,
      laps: '1.14 Laps · Sweeping Oval',
      direction: 'Left-Handed (Counter-Clockwise)',
      dirShort: 'COUNTER-CLOCKWISE ↺',
      result: '1ST · 2:27.8 · WIRE-TO-WIRE (+4 LEN)',
      elevShort: '525.9m Homestretch · +2.0m Climb',
      elevBadgeTitle: 'ICONIC STRAIGHT',
      elevBadgeVal: '525.9m · +2.0m CLIMB',
      elevBadgePos: { x: 320, y: 204, targetX: 332, targetY: 316 },
      summary:
        'Expansive left-handed oval famous for its 525.9m homestretch and mid-stretch climb. Defying his sprinter pedigree, Bourbon dominated wire-to-wire by 4 lengths in 2:27.8.',
      basePath:
        'M 130 316 L 510 316 C 596 316 596 92 510 92 L 130 92 C 44 92 44 316 130 316 Z',
      racePath:
        'M 215 316 L 510 316 C 596 316 596 92 510 92 L 130 92 C 44 92 44 316 130 316 L 415 316',
      start: { x: 215, y: 316, labelY: 348 },
      finish: { x: 415, y: 316, labelY: 348 },
      arrows: [
        { x: 468, y: 316, rot: 0 },
        { x: 572, y: 204, rot: -90 },
        { x: 320, y: 92, rot: 180 },
        { x: 68, y: 204, rot: 90 }
      ],
      elevation: [
        { p: 0, h: 0.45, grade: '+0.9% RISE' },
        { p: 0.16, h: 0.62, grade: '-0.8% DROP' },
        { p: 0.34, h: 0.25, grade: '0.0% FLAT' },
        { p: 0.56, h: 0.44, grade: '+0.6% ROLL' },
        { p: 0.72, h: 0.52, grade: '-1.0% ENTRY' },
        { p: 0.85, h: 0.22, grade: '+1.2% CLIMB' },
        { p: 0.94, h: 0.66, grade: '0.0% WIRE' },
        { p: 1.0, h: 0.66, grade: '0.0% FINISH' }
      ],
      paceCurve: [
        { p: 0, kph: 57.0 },
        { p: 0.12, kph: 62.6 },
        { p: 0.38, kph: 58.6 },
        { p: 0.66, kph: 59.4 },
        { p: 0.86, kph: 64.2 },
        { p: 1.0, kph: 63.1 }
      ],
      checkpoints: [
        {
          id: 'cp1',
          num: '01',
          short: 'Start',
          title: 'Grandstand Start',
          range: '0m – 350m',
          pct: 0.02,
          phase: 'Front Command — Breaking cleanly in front of over 162,000 fans to claim the Tokyo rail.',
          history:
            'Critics questioned whether Magnitude’s son could stay 2400m. Bourbon answered from the gate, smoothly taking command past the packed Tokyo grandstand.',
          skillNote:
            'Stack Groundwork + Early Lead so Bourbon clears the 350m run into Tokyo’s 1st corner in uncontested 1st place.',
          skills: [
            { name: 'Groundwork', unique: false },
            { name: 'Early Lead', unique: false }
          ]
        },
        {
          id: 'cp2',
          num: '02',
          short: '1st–2nd',
          title: '1st & 2nd Sweeping Bend',
          range: '350m – 950m',
          pct: 0.27,
          phase: 'Wide Arc — Broad counter-clockwise curves let Bourbon open his effortless stride.',
          history:
            'Through Tokyo’s generous 1st and 2nd bends, Kojima relaxed the reins as Bourbon clicked off balanced, disciplined splits with zero wasted lateral motion.',
          skillNote:
            'Front Runner Straightaways or Fast-Paced helps build a multi-length cushion before the long backstretch.',
          skills: [
            { name: 'Fast-Paced', unique: false },
            { name: 'Front Runner Straightaways', unique: false }
          ]
        },
        {
          id: 'cp3',
          num: '03',
          short: 'Back',
          title: 'Long Backstretch',
          range: '950m – 1,500m',
          pct: 0.5,
          phase: 'Metronome Pace — Even mid-race splits silence all stamina doubts across the rolling backstretch.',
          history:
            'Crossing the 1000m mark in 61.0s, Bourbon conserved power on the gentle backstretch undulations while Rice Shower and the chasing classic field stalked behind.',
          skillNote:
            'Swinging Maestro or Breath of Fresh Air activates cleanly in the mid-race window to lock in 2400m stamina reserves.',
          skills: [
            { name: 'Swinging Maestro', unique: false },
            { name: 'Breath of Fresh Air', unique: false }
          ]
        },
        {
          id: 'cp4',
          num: '04',
          short: '3rd–4th',
          title: 'Wide 3rd & 4th Corner',
          range: '1,500m – 1,874m',
          pct: 0.73,
          phase: 'Corner Acceleration — Downhill entry into the sweeping final turn sets up the homestretch launch.',
          history:
            'Gliding down the 3rd-corner dip into the wide 4th turn, Bourbon accelerated smoothly on the inside rail as challengers fanned five-wide.',
          skillNote:
            'Angling and Scheming procs right as the 2400m late-race begins on the final corner—prime acceleration window for Front Runners.',
          skills: [
            { name: 'Angling and Scheming', unique: false },
            { name: 'Escape Artist', unique: false }
          ]
        },
        {
          id: 'cp5',
          num: '05',
          short: '525.9m',
          title: '525.9m Homestretch Climb',
          range: '1,874m – 2,400m',
          pct: 0.95,
          phase: 'Derby Coronation — Conquering Tokyo’s famous mid-stretch rise to win by 4 lengths in 2:27.8.',
          history:
            'Instead of fading on Tokyo’s grueling 525.9m straight and +2.0m mid-stretch hill, Bourbon shifted gears again—pulling 4 lengths clear of Rice Shower to claim the undefeated Derby.',
          skillNote:
            'G00 1st. F∞; fires along the vast Tokyo straight to sustain top speed over the climb and hold off late-surging End Closers.',
          skills: [
            { name: 'G00 1st. F∞;', unique: true },
            { name: 'Professor of Curvature', unique: false }
          ]
        }
      ]
    },
    {
      id: 'kyoto',
      shortName: 'Kyoto 3000m',
      raceShort: 'Kikuka Sho',
      raceName: 'Kikuka Sho (Japanese St. Leger)',
      jpTitle: '京都芝3000m・菊花賞 (G1)',
      date: '1992.11.08',
      distance: 3000,
      laps: '1.5 Laps · Outer Turf',
      direction: 'Right-Handed (Clockwise)',
      dirShort: 'CLOCKWISE · 1.5 LAPS ↻',
      result: '2ND · 3:05.2 · RECORD PACE (RICE SHOWER 3:05.0)',
      elevShort: 'Yodo Hill · +4.3m / -4.3m (×2)',
      elevBadgeTitle: '3RD CORNER YODO HILL',
      elevBadgeVal: '+4.3m CLIMB / -4.3m DROP',
      elevBadgePos: { x: 320, y: 204, targetX: 542, targetY: 192 },
      summary:
        'Brutal 1.5-lap outer turf marathon featuring two climbs over Kyoto’s iconic 3rd-corner Yodo Hill (+4.3m rise & steep drop), where Rice Shower launched his historic late surge.',
      basePath:
        'M 145 88 L 475 88 C 572 88 576 316 480 316 L 155 316 C 66 316 66 88 145 88 Z',
      racePath:
        'M 125 88 L 475 88 C 572 88 576 316 480 316 L 155 316 C 66 316 66 88 145 88 L 475 88 C 572 88 576 316 480 316 L 225 316',
      start: { x: 125, y: 88, labelY: 60 },
      finish: { x: 225, y: 316, labelY: 348 },
      arrows: [
        { x: 295, y: 88, rot: 0 },
        { x: 544, y: 156, rot: 74 },
        { x: 356, y: 316, rot: 180 },
        { x: 84, y: 202, rot: -90 }
      ],
      elevation: [
        { p: 0, h: 0.2, grade: '0.0% CHUTE' },
        { p: 0.17, h: 0.92, grade: '+4.3m YODO #1' },
        { p: 0.26, h: 0.16, grade: '-4.3m DROP #1' },
        { p: 0.45, h: 0.16, grade: '0.0% STANDS' },
        { p: 0.68, h: 0.24, grade: '+0.4% BACK' },
        { p: 0.79, h: 0.96, grade: '+4.3m YODO #2' },
        { p: 0.87, h: 0.16, grade: '-4.3m DROP #2' },
        { p: 1.0, h: 0.16, grade: '0.0% FLAT WIRE' }
      ],
      paceCurve: [
        { p: 0, kph: 56.5 },
        { p: 0.14, kph: 60.4 },
        { p: 0.35, kph: 56.8 },
        { p: 0.62, kph: 57.6 },
        { p: 0.83, kph: 64.5 },
        { p: 1.0, kph: 62.0 }
      ],
      checkpoints: [
        {
          id: 'cp1',
          num: '01',
          short: 'Start',
          title: 'Backstretch Chute Start',
          range: '0m – 400m',
          pct: 0.02,
          phase: 'Lap 1 Launch — Breaking into the backstretch under immense undefeated Triple Crown pressure.',
          history:
            'Seeking the first undefeated Triple Crown since Symboli Rudolf, Bourbon broke cleanly while longshot Kyoei Bowgun rocketed ahead to set a blistering pace.',
          skillNote:
            'Concentration is vital in 3000m Long races—preventing a Late Start keeps G00 1st. F∞; alive and avoids burning extra early stamina.',
          skills: [
            { name: 'Concentration', unique: false },
            { name: 'Groundwork', unique: false }
          ]
        },
        {
          id: 'cp2',
          num: '02',
          short: 'Lap 1',
          title: 'First Grandstand Pass',
          range: '800m – 1,400m',
          pct: 0.36,
          phase: 'Stamina Discipline — Passing the stands on Lap 1 as Bourbon tracks the runaway leader in 2nd.',
          history:
            'As Kyoei Bowgun opened a 15-length lead past the Kyoto stands, Kojima held Bourbon patiently in 2nd—refusing to chase recklessly over 3000m.',
          skillNote:
            'Pair Cooldown or Straightaway Recovery here to offset the first pass over Yodo Hill and preserve stamina for Lap 2.',
          skills: [
            { name: 'Cooldown', unique: false },
            { name: 'Corner Recovery', unique: false }
          ]
        },
        {
          id: 'cp3',
          num: '03',
          short: 'Lap 2',
          title: 'Lap 2 Backstretch Duel',
          range: '1,400m – 2,100m',
          pct: 0.65,
          phase: 'Closing the Gap — Reeling in Kyoei Bowgun while Rice Shower stalks silently in 3rd.',
          history:
            'Down the backstretch for the second time, Bourbon steadily erased Kyoei Bowgun’s margin—while Hitoshi Matoba positioned Rice Shower squarely on Bourbon’s flank.',
          skillNote:
            'Swinging Maestro is mandatory in 3000m builds; hitting double gold recovery keeps Bourbon from gassing out before the final 400m.',
          skills: [
            { name: 'Swinging Maestro', unique: false },
            { name: 'Long Corners', unique: false }
          ]
        },
        {
          id: 'cp4',
          num: '04',
          short: 'Yodo',
          title: 'Yodo Hill (2nd Pass)',
          range: '2,100m – 2,596m',
          pct: 0.81,
          phase: 'The Iconic Drop — Climbing +4.3m and plunging down the 3rd corner as Rice Shower attacks.',
          history:
            'Cresting Kyoto’s legendary Yodo Hill a second time, Bourbon seized the lead—and on the steep -4.3m downhill drop into the 4th corner, Rice Shower launched his historic black-silks surge.',
          skillNote:
            'Downhill Specialist + Angling and Scheming turn the 3rd-to-4th corner drop into a massive acceleration slingshot into the flat straight.',
          skills: [
            { name: 'Downhill Specialist', unique: false },
            { name: 'Angling and Scheming', unique: false }
          ]
        },
        {
          id: 'cp5',
          num: '05',
          short: 'Finish',
          title: 'Final 403.7m Homestretch',
          range: '2,596m – 3,000m',
          pct: 0.96,
          phase: 'Record-Breaking Finish — Bourbon breaks the course record in 3:05.2, edged by Rice Shower’s 3:05.0.',
          history:
            'Bourbon fought with every ounce of grit down the flat 403.7m straight, shattering the Kyoto 3000m record—yet Rice Shower surged past by 1¼ lengths in one of JRA’s greatest duels.',
          skillNote:
            'G00 1st. F∞; fires on the flat Kyoto straight; with capped Stamina and two gold recoveries, Bourbon can rewrite 1992 history and claim the Triple Crown.',
          skills: [
            { name: 'G00 1st. F∞;', unique: true },
            { name: 'Unrestrained', unique: false }
          ]
        }
      ]
    }
  ];

  function playClick() {
    window.MB?.playSfx?.('click');
  }

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  function sampleCurve(points, pct, key) {
    if (pct <= points[0].p) return points[0][key];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1];
      const b = points[i];
      if (pct <= b.p) {
        const t = (pct - a.p) / Math.max(0.0001, b.p - a.p);
        return a[key] + (b[key] - a[key]) * t;
      }
    }
    return points[points.length - 1][key];
  }

  function sampleGrade(points, pct) {
    let chosen = points[0].grade;
    for (let i = 0; i < points.length; i++) {
      if (pct >= points[i].p) chosen = points[i].grade;
    }
    return chosen;
  }

  function buildElevPaths(points, width, height) {
    const padX = 4;
    const padY = 6;
    const w = width - padX * 2;
    const h = height - padY * 2;
    const coords = points.map((pt) => {
      const x = padX + pt.p * w;
      const y = padY + (1 - pt.h) * h;
      return [x, y];
    });
    const lineD = coords
      .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`)
      .join(' ');
    const areaD = `${lineD} L ${(padX + w).toFixed(1)} ${height} L ${padX} ${height} Z`;
    return { lineD, areaD, padX, w };
  }

  function initCourseMap() {
    const root = document.getElementById('course-map-root');
    if (!root || root.dataset.cmInit === '1') return;
    root.dataset.cmInit = '1';

    let activeCourseIdx = 0;
    let activeCpIdx = 0;
    let progress = 0.02; // 0..1
    let isPlaying = false;
    let rafId = 0;
    let lastTs = 0;
    let pathLen = 1;

    // Build static shell
    root.innerHTML = `
      <div class="cm-shell" role="region" aria-label="1992 JRA Classic Racecourse Map and Tactical Breakdown">
        <div class="cm-header">
          <div>
            <p class="cm-kicker"><span class="cm-kicker-dot" aria-hidden="true"></span>COURSE TELEMETRY // 1992 CLASSIC TRIPLE CROWN TRACKS</p>
            <h3 class="cm-title">1992 JRA Classic Racecourse Blueprint</h3>
          </div>
          <div class="cm-venue-tabs" role="group" aria-label="Select 1992 Classic Venue"></div>
        </div>

        <div class="cm-grid">
          <div class="cm-stage-col">
            <div class="cm-blueprint-frame">
              <div class="cm-blueprint-hud">
                <span class="cm-hud-dir" data-cm="dir"></span>
                <span class="cm-hud-elev" data-cm="elev"></span>
              </div>
              <svg class="cm-svg" viewBox="0 0 640 400" role="img" aria-label="Interactive top-down racecourse blueprint"></svg>
            </div>

            <div class="cm-telemetry-strip" aria-live="polite">
              <div class="cm-stat-box">
                <span class="cm-stat-label">Distance Covered</span>
                <span class="cm-stat-val cm-stat-val--cyan" data-cm="dist">0m / 2,000m</span>
              </div>
              <div class="cm-stat-box">
                <span class="cm-stat-label">Estimated Pace</span>
                <span class="cm-stat-val" data-cm="pace">57.5 km/h</span>
              </div>
              <div class="cm-stat-box">
                <span class="cm-stat-label">Track Grade</span>
                <span class="cm-stat-val cm-stat-val--gold" data-cm="grade">+0.8% RISE</span>
              </div>
            </div>

            <div class="cm-phase-bar" aria-live="polite">
              <span class="cm-phase-tag" data-cm="phase-tag">CP 01</span>
              <span data-cm="phase-text"></span>
            </div>

            <div class="cm-controls">
              <div class="cm-controls-row">
                <div class="cm-btn-group">
                  <button type="button" class="cm-btn" data-cm="play" aria-pressed="false">▶ Auto-Replay Lap</button>
                  <button type="button" class="cm-btn cm-btn--ghost" data-cm="reset">↺ Reset</button>
                </div>
                <span class="cm-pct-readout">PROGRESS: <strong data-cm="pct">2%</strong></span>
              </div>
              <div class="cm-slider-wrap">
                <label class="sr-only" for="cm-distance-slider">Race distance scrubber</label>
                <input
                  id="cm-distance-slider"
                  class="cm-slider"
                  type="range"
                  min="0"
                  max="1000"
                  step="1"
                  value="20"
                  data-cm="slider"
                />
                <div class="cm-slider-scale">
                  <span>0% START</span>
                  <span>25%</span>
                  <span>50% MID</span>
                  <span>75%</span>
                  <span>100% WIRE</span>
                </div>
              </div>
            </div>
          </div>

          <div class="cm-info-col">
            <div class="cm-venue-card">
              <div class="cm-venue-meta">
                <span class="cm-venue-jp" data-cm="jp"></span>
                <span class="cm-venue-date" data-cm="date"></span>
              </div>
              <h4 class="cm-venue-name" data-cm="race-name"></h4>
              <div class="cm-venue-result" data-cm="result"></div>
              <p class="cm-venue-desc" data-cm="summary"></p>

              <div class="cm-elev-box">
                <div class="cm-elev-head">
                  <span>Elevation Profile (0% → 100%)</span>
                  <span data-cm="laps"></span>
                </div>
                <svg class="cm-elev-svg" viewBox="0 0 320 58" preserveAspectRatio="none" aria-hidden="true">
                  <path class="cm-elev-area" data-cm="elev-area"></path>
                  <path class="cm-elev-line" data-cm="elev-line"></path>
                  <line class="cm-elev-cursor" data-cm="elev-cursor" x1="4" y1="2" x2="4" y2="56"></line>
                </svg>
              </div>
            </div>

            <div class="cm-cp-pills" role="group" aria-label="Tactical Checkpoints"></div>

            <div class="cm-tactical-card" aria-live="polite">
              <div class="cm-tac-head">
                <div>
                  <p class="cm-tac-eyebrow" data-cm="tac-eyebrow"></p>
                  <h4 class="cm-tac-title" data-cm="tac-title"></h4>
                </div>
                <span class="cm-tac-range" data-cm="tac-range"></span>
              </div>

              <div>
                <p class="cm-tac-block-label">★ 1992 Historical Moment</p>
                <p class="cm-tac-text" data-cm="tac-history"></p>
              </div>

              <div>
                <p class="cm-tac-block-label cm-tac-block-label--skill">⚡ Umamusume Front-Runner Skill Timing</p>
                <p class="cm-tac-text" data-cm="tac-skill"></p>
                <div class="cm-skill-tags" data-cm="tac-tags"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // DOM refs
    const tabsWrap = root.querySelector('.cm-venue-tabs');
    const svg = root.querySelector('.cm-svg');
    const dirEl = root.querySelector('[data-cm="dir"]');
    const elevEl = root.querySelector('[data-cm="elev"]');
    const distEl = root.querySelector('[data-cm="dist"]');
    const paceEl = root.querySelector('[data-cm="pace"]');
    const gradeEl = root.querySelector('[data-cm="grade"]');
    const phaseTagEl = root.querySelector('[data-cm="phase-tag"]');
    const phaseTextEl = root.querySelector('[data-cm="phase-text"]');
    const playBtn = root.querySelector('[data-cm="play"]');
    const resetBtn = root.querySelector('[data-cm="reset"]');
    const slider = root.querySelector('[data-cm="slider"]');
    const pctEl = root.querySelector('[data-cm="pct"]');

    const jpEl = root.querySelector('[data-cm="jp"]');
    const dateEl = root.querySelector('[data-cm="date"]');
    const raceNameEl = root.querySelector('[data-cm="race-name"]');
    const resultEl = root.querySelector('[data-cm="result"]');
    const summaryEl = root.querySelector('[data-cm="summary"]');
    const lapsEl = root.querySelector('[data-cm="laps"]');
    const elevAreaEl = root.querySelector('[data-cm="elev-area"]');
    const elevLineEl = root.querySelector('[data-cm="elev-line"]');
    const elevCursorEl = root.querySelector('[data-cm="elev-cursor"]');

    const cpPillsWrap = root.querySelector('.cm-cp-pills');
    const tacEyebrow = root.querySelector('[data-cm="tac-eyebrow"]');
    const tacTitle = root.querySelector('[data-cm="tac-title"]');
    const tacRange = root.querySelector('[data-cm="tac-range"]');
    const tacHistory = root.querySelector('[data-cm="tac-history"]');
    const tacSkill = root.querySelector('[data-cm="tac-skill"]');
    const tacTags = root.querySelector('[data-cm="tac-tags"]');

    let racePathEl = null;
    let progressPathEl = null;
    let beaconGroup = null;
    let pinNodes = [];
    let elevMeta = { padX: 4, w: 312 };

    // Render venue selector buttons
    const venueBtns = COURSES.map((course, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cm-venue-btn';
      btn.setAttribute('aria-pressed', idx === activeCourseIdx ? 'true' : 'false');
      btn.innerHTML = `
        <span class="cm-venue-btn-top">
          <span>${course.shortName}</span>
          <span class="cm-badge-g1">G1</span>
        </span>
        <span class="cm-venue-btn-sub">${course.raceShort}</span>
      `;
      btn.addEventListener('click', () => {
        if (activeCourseIdx === idx) return;
        playClick();
        stopReplay();
        activeCourseIdx = idx;
        activeCpIdx = 0;
        progress = COURSES[idx].checkpoints[0].pct;
        renderCourse();
      });
      tabsWrap.appendChild(btn);
      return btn;
    });

    function stopReplay() {
      isPlaying = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      playBtn.setAttribute('aria-pressed', 'false');
      playBtn.textContent = '▶ Auto-Replay Lap';
    }

    function startReplay() {
      if (progress >= 0.995) {
        progress = 0;
      }
      isPlaying = true;
      lastTs = 0;
      playBtn.setAttribute('aria-pressed', 'true');
      playBtn.textContent = '⏸ Pause Replay';
      rafId = requestAnimationFrame(stepReplay);
    }

    function stepReplay(ts) {
      if (!isPlaying) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const course = COURSES[activeCourseIdx];
      // ~11s for 2000m, ~13s for 2400m, ~16s for 3000m
      const durationSec = 5.5 + course.distance / 300;
      progress = Math.min(1, progress + dt / durationSec);

      syncCheckpointFromProgress();
      updateTelemetry();

      if (progress >= 1) {
        stopReplay();
        return;
      }
      rafId = requestAnimationFrame(stepReplay);
    }

    function syncCheckpointFromProgress() {
      const cps = COURSES[activeCourseIdx].checkpoints;
      let nextIdx = 0;
      for (let i = 0; i < cps.length; i++) {
        if (progress + 0.015 >= cps[i].pct) {
          nextIdx = i;
        }
      }
      if (nextIdx !== activeCpIdx) {
        activeCpIdx = nextIdx;
        renderCheckpointReadout();
        updatePinStates();
      }
    }

    function selectCheckpoint(idx, fromUser) {
      const course = COURSES[activeCourseIdx];
      if (idx < 0 || idx >= course.checkpoints.length) return;
      if (fromUser) {
        playClick();
        stopReplay();
      }
      activeCpIdx = idx;
      progress = course.checkpoints[idx].pct;
      renderCheckpointReadout();
      updatePinStates();
      updateTelemetry();
    }

    function updatePinStates() {
      pinNodes.forEach((node, idx) => {
        node.classList.toggle('is-active', idx === activeCpIdx);
        node.setAttribute('aria-pressed', idx === activeCpIdx ? 'true' : 'false');
      });
      const pills = cpPillsWrap.querySelectorAll('.cm-cp-pill');
      pills.forEach((pill, idx) => {
        pill.setAttribute('aria-pressed', idx === activeCpIdx ? 'true' : 'false');
      });
    }

    function renderCheckpointReadout() {
      const course = COURSES[activeCourseIdx];
      const cp = course.checkpoints[activeCpIdx];

      phaseTagEl.textContent = `CP ${cp.num}`;
      phaseTextEl.textContent = cp.phase;

      tacEyebrow.textContent = `CHECKPOINT ${cp.num} // ${course.raceShort.toUpperCase()}`;
      tacTitle.textContent = cp.title;
      tacRange.textContent = cp.range;
      tacHistory.textContent = cp.history;
      tacSkill.textContent = cp.skillNote;

      tacTags.innerHTML = '';
      cp.skills.forEach((sk) => {
        const span = document.createElement('span');
        span.className = `cm-skill-tag${sk.unique ? ' cm-skill-tag--unique' : ''}`;
        span.textContent = sk.unique ? `★ ${sk.name}` : sk.name;
        tacTags.appendChild(span);
      });
    }

    function updateTelemetry() {
      const course = COURSES[activeCourseIdx];
      const clamped = Math.max(0, Math.min(1, progress));
      const meters = Math.round(clamped * course.distance);
      const kph = sampleCurve(course.paceCurve, clamped, 'kph');
      const grade = sampleGrade(course.elevation, clamped);

      distEl.textContent = `${meters.toLocaleString()}m / ${course.distance.toLocaleString()}m`;
      paceEl.textContent = `${kph.toFixed(1)} km/h`;
      gradeEl.textContent = grade;
      pctEl.textContent = `${Math.round(clamped * 100)}%`;

      const sliderVal = Math.round(clamped * 1000);
      slider.value = String(sliderVal);
      slider.style.setProperty('--cm-pct', `${(clamped * 100).toFixed(1)}%`);

      // Update mini elevation playhead
      const cursorX = elevMeta.padX + clamped * elevMeta.w;
      elevCursorEl.setAttribute('x1', cursorX.toFixed(1));
      elevCursorEl.setAttribute('x2', cursorX.toFixed(1));

      // Move runner beacon & progress trail along exact SVG <path>
      if (racePathEl && beaconGroup && pathLen > 0) {
        const distAt = clamped * pathLen;
        const pt = racePathEl.getPointAtLength(distAt);
        beaconGroup.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`);
        if (progressPathEl) {
          progressPathEl.style.strokeDashoffset = String(Math.max(0, pathLen - distAt));
        }
      }
    }

    function renderCourse() {
      const course = COURSES[activeCourseIdx];

      // Update venue tabs
      venueBtns.forEach((btn, idx) => {
        btn.setAttribute('aria-pressed', idx === activeCourseIdx ? 'true' : 'false');
      });

      // Update metadata
      dirEl.textContent = `${course.dirShort} · ${course.direction}`;
      elevEl.textContent = course.elevShort;
      jpEl.textContent = course.jpTitle;
      dateEl.textContent = course.date;
      raceNameEl.textContent = course.raceName;
      resultEl.textContent = course.result;
      summaryEl.textContent = course.summary;
      lapsEl.textContent = course.laps;

      // Update mini elevation profile
      elevMeta = buildElevPaths(course.elevation, 320, 58);
      elevAreaEl.setAttribute('d', elevMeta.areaD);
      elevLineEl.setAttribute('d', elevMeta.lineD);

      // Rebuild SVG Racecourse Blueprint
      svg.innerHTML = '';
      svg.setAttribute('aria-label', `${course.raceName} top-down racecourse blueprint`);

      // Track base layers
      svg.appendChild(svgEl('path', { d: course.basePath, class: 'cm-track-outer' }));
      svg.appendChild(svgEl('path', { d: course.basePath, class: 'cm-track-turf' }));
      svg.appendChild(svgEl('path', { d: course.basePath, class: 'cm-track-rail' }));

      // Exact race trajectory path (used by getPointAtLength)
      racePathEl = svgEl('path', {
        d: course.racePath,
        fill: 'none',
        stroke: 'transparent',
        'stroke-width': '1'
      });
      svg.appendChild(racePathEl);

      pathLen = racePathEl.getTotalLength();

      // Active cyan progress trail
      progressPathEl = svgEl('path', {
        d: course.racePath,
        class: 'cm-track-progress'
      });
      progressPathEl.style.strokeDasharray = String(pathLen);
      progressPathEl.style.strokeDashoffset = String(pathLen);
      svg.appendChild(progressPathEl);

      // Direction arrows
      course.arrows.forEach((a) => {
        const g = svgEl('g', {
          transform: `translate(${a.x}, ${a.y}) rotate(${a.rot})`
        });
        g.appendChild(
          svgEl('polygon', {
            points: '-7,-5 8,0 -7,5 -3,0',
            class: 'cm-dir-arrow'
          })
        );
        svg.appendChild(g);
      });

      // Elevation callout badge in infield + pointer line
      const eb = course.elevBadgePos;
      svg.appendChild(
        svgEl('line', {
          x1: eb.x,
          y1: eb.y + 22,
          x2: eb.targetX,
          y2: eb.targetY,
          stroke: 'rgba(167, 139, 250, 0.55)',
          'stroke-width': '1.2',
          'stroke-dasharray': '4 3'
        })
      );
      const badgeG = svgEl('g', { transform: `translate(${eb.x}, ${eb.y})` });
      badgeG.appendChild(
        svgEl('rect', {
          x: -96,
          y: -24,
          width: 192,
          height: 48,
          rx: 8,
          class: 'cm-elev-badge-rect'
        })
      );
      const bTitle = svgEl('text', {
        x: 0,
        y: -6,
        'text-anchor': 'middle',
        class: 'cm-elev-badge-title'
      });
      bTitle.textContent = course.elevBadgeTitle;
      badgeG.appendChild(bTitle);

      const bVal = svgEl('text', {
        x: 0,
        y: 13,
        'text-anchor': 'middle',
        class: 'cm-elev-badge-val'
      });
      bVal.textContent = course.elevBadgeVal;
      badgeG.appendChild(bVal);
      svg.appendChild(badgeG);

      // Start Gate marker
      const st = course.start;
      const startG = svgEl('g', {});
      startG.appendChild(
        svgEl('line', {
          x1: st.x,
          y1: st.y - 17,
          x2: st.x,
          y2: st.y + 17,
          stroke: '#ff4fa3',
          'stroke-width': '3',
          'stroke-linecap': 'round'
        })
      );
      startG.appendChild(
        svgEl('rect', {
          x: st.x - 24,
          y: st.labelY - 11,
          width: 48,
          height: 16,
          rx: 4,
          fill: 'rgba(255, 79, 163, 0.2)',
          stroke: 'rgba(255, 79, 163, 0.7)',
          'stroke-width': '1'
        })
      );
      const startTxt = svgEl('text', {
        x: st.x,
        y: st.labelY,
        class: 'cm-marker-label'
      });
      startTxt.textContent = 'START';
      startG.appendChild(startTxt);
      svg.appendChild(startG);

      // Finish Wire marker
      const fn = course.finish;
      const finG = svgEl('g', {});
      finG.appendChild(
        svgEl('line', {
          x1: fn.x,
          y1: fn.y - 19,
          x2: fn.x,
          y2: fn.y + 19,
          stroke: '#f3c16c',
          'stroke-width': '3.2',
          'stroke-dasharray': '4 2'
        })
      );
      finG.appendChild(
        svgEl('rect', {
          x: fn.x - 26,
          y: fn.labelY - 11,
          width: 52,
          height: 16,
          rx: 4,
          fill: 'rgba(243, 193, 108, 0.2)',
          stroke: 'rgba(243, 193, 108, 0.75)',
          'stroke-width': '1'
        })
      );
      const finTxt = svgEl('text', {
        x: fn.x,
        y: fn.labelY,
        class: 'cm-marker-label'
      });
      finTxt.textContent = 'FINISH';
      finG.appendChild(finTxt);
      svg.appendChild(finG);

      // 5 Clickable Tactical Checkpoint Pins placed along racePath
      pinNodes = [];
      cpPillsWrap.innerHTML = '';

      course.checkpoints.forEach((cp, idx) => {
        const pt = racePathEl.getPointAtLength(cp.pct * pathLen);
        const pin = svgEl('g', {
          class: 'cm-pin',
          role: 'button',
          tabindex: '0',
          'aria-label': `Checkpoint ${cp.num}: ${cp.title}`,
          'aria-pressed': idx === activeCpIdx ? 'true' : 'false',
          transform: `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`
        });

        pin.appendChild(svgEl('circle', { r: 13, class: 'cm-pin-pulse' }));
        pin.appendChild(svgEl('circle', { r: 12, class: 'cm-pin-ring' }));
        const numTxt = svgEl('text', { class: 'cm-pin-num' });
        numTxt.textContent = cp.num;
        pin.appendChild(numTxt);

        pin.addEventListener('click', () => selectCheckpoint(idx, true));
        pin.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectCheckpoint(idx, true);
          }
        });

        svg.appendChild(pin);
        pinNodes.push(pin);

        // Synced quick-select pill
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'cm-cp-pill';
        pill.setAttribute('aria-pressed', idx === activeCpIdx ? 'true' : 'false');
        pill.innerHTML = `
          <span class="cm-cp-pill-num">${cp.num}</span>
          <span class="cm-cp-pill-short">${cp.short}</span>
        `;
        pill.addEventListener('click', () => selectCheckpoint(idx, true));
        cpPillsWrap.appendChild(pill);
      });

      // Glowing Cyan Runner Beacon (topmost layer)
      beaconGroup = svgEl('g', { 'pointer-events': 'none' });
      beaconGroup.appendChild(svgEl('circle', { r: 14, class: 'cm-beacon-halo' }));
      beaconGroup.appendChild(svgEl('circle', { r: 8.5, class: 'cm-beacon-ring' }));
      beaconGroup.appendChild(svgEl('circle', { r: 4.5, class: 'cm-beacon-core' }));
      svg.appendChild(beaconGroup);

      renderCheckpointReadout();
      updatePinStates();
      updateTelemetry();
    }

    // Bind controls
    playBtn.addEventListener('click', () => {
      playClick();
      if (isPlaying) {
        stopReplay();
      } else {
        startReplay();
      }
    });

    resetBtn.addEventListener('click', () => {
      playClick();
      stopReplay();
      activeCpIdx = 0;
      progress = 0;
      renderCheckpointReadout();
      updatePinStates();
      updateTelemetry();
    });

    slider.addEventListener('input', () => {
      if (isPlaying) stopReplay();
      progress = Number(slider.value) / 1000;
      syncCheckpointFromProgress();
      updateTelemetry();
    });

    renderCourse();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCourseMap, { once: true });
  } else {
    initCourseMap();
  }
})();
