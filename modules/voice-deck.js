(() => {
  'use strict';

  const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'race', label: 'Race & Victory' },
    { id: 'bond', label: 'Master & Bond' },
    { id: 'quirks', label: 'Quirks & Appliances' },
    { id: 'rivalry', label: 'Triple Crown & Rivalry' },
  ];

  const VOICE_LINES = [
    {
      id: 'unique-skill',
      category: 'race',
      categoryLabel: 'Race & Victory',
      context: 'UNIQUE SKILL ACTIVATION — G00 1st. F∞;',
      jp: '「システムオールグリーン。ターゲット、ゴール地点。……発進します」',
      romaji: 'Shisutemu ōru gurīn. Tāgetto, gōru chiten. ……Hasshin shimasu.',
      en: '"All systems green. Target: finish line. ...Launching now."',
      cadence: [587.33, 880, 1174.66],
    },
    {
      id: 'wire-to-wire',
      category: 'race',
      categoryLabel: 'Race & Victory',
      context: 'WIRE-TO-WIRE VICTORY',
      jp: '「ミッションコンプリート。予想タイムとの誤差、許容範囲内です」',
      romaji: "Misshon konpurīto. Yosō taimu to no gosa, kyoyō han'i-nai desu.",
      en: '"Mission complete. Variance from projected split time is within acceptable parameters."',
      cadence: [523.25, 659.25, 1046.5],
    },
    {
      id: 'starting-gate',
      category: 'race',
      categoryLabel: 'Race & Victory',
      context: 'STARTING GATE LOCK-ON',
      jp: '「逃げ切りプログラム、起動。先頭は誰にも譲りません」',
      romaji: 'Nigekiri puroguramu, kidō. Sentō wa dare ni mo yuzurimasen.',
      en: '"Front-running program engaged. I will not yield the lead to anyone."',
      cadence: [493.88, 739.99, 987.77],
    },
    {
      id: 'home-greeting',
      category: 'bond',
      categoryLabel: 'Master & Bond',
      context: 'HOME SCREEN',
      jp: '「おはようございます、マスター。本日のトレーニング計画を提示してください」',
      romaji: 'Ohayō gozaimasu, Masutā. Honjitsu no torēningu keikaku o teiji shite kudasai.',
      en: '"Good morning, Master. Please present today\'s training regimen."',
      cadence: [440, 659.25, 880],
    },
    {
      id: 'valentine-icing',
      category: 'bond',
      categoryLabel: 'Master & Bond',
      context: "VALENTINE'S — CODE: ICING",
      jp: '「マスターへの感謝を数値化不能。……代わりに、手作りのチョコレートを納入します」',
      romaji: 'Masutā e no kansha o sūchika funō. ……Kawari ni, tezukuri no chokorēto o nōnyū shimasu.',
      en: '"Gratitude toward Master cannot be quantified. ...In lieu of data, please accept this handmade chocolate delivery."',
      cadence: [554.37, 698.46, 1108.73],
    },
    {
      id: 'unregistered-emotion',
      category: 'bond',
      categoryLabel: 'Master & Bond',
      context: 'UNREGISTERED EMOTION',
      jp: '「マスターに褒められると、心拍数が上昇します。……これが『嬉しい』という感情でしょうか」',
      romaji: "Masutā ni homerareru to, shinpaku-sū ga jōshō shimasu. ……Kore ga 'ureshii' to iu kanjō deshō ka.",
      en: '"When Master praises me, my heart rate elevates. ...Could this be the emotion cataloged as \'happiness\'?"',
      cadence: [466.16, 587.33, 932.33],
    },
    {
      id: 'appliance-incident',
      category: 'quirks',
      categoryLabel: 'Quirks & Appliances',
      context: 'APPLIANCE INCIDENT',
      jp: '「警告。自動販売機に触れた瞬間、エラーコードが表示されました。……また故障させてしまったようです」',
      romaji: 'Keikoku. Jidō hanbaiki ni fureta shunkan, erā kōdo ga hyōji saremashita. ……Mata koshō sasete shimatta yō desu.',
      en: '"Warning. The instant I touched the vending machine, an error code appeared. ...It seems I have broken another appliance."',
      cadence: [392, 349.23, 523.25],
    },
    {
      id: 'staring-contest',
      category: 'quirks',
      categoryLabel: 'Quirks & Appliances',
      context: 'STARING CONTEST',
      jp: '「にらめっこですね。了解しました。瞬き抑制モードへ移行します。……開始してください」',
      romaji: 'Niramekko desu ne. Ryōkai shimashita. Mabataki yokusei mōdo e ikō shimasu. ……Kaishi shite kudasai.',
      en: '"A staring contest? Understood. Switching to blink-suppression mode. ...You may begin."',
      cadence: [622.25, 622.25, 932.33],
    },
    {
      id: 'post-kikuka',
      category: 'rivalry',
      categoryLabel: 'Triple Crown & Rivalry',
      context: 'POST-KIKUKA SHO',
      jp: '「3000メートル、全力を出し切りました。……ライスさん、あなたの走りは私の予測を超えていました」',
      romaji: 'Sanzen mētoru, zenryoku o dashikirimashita. ……Raisu-san, anata no hashiri wa watashi no yosoku o koete imashita.',
      en: '"Over 3,000 meters, I gave everything I had. ...Rice, your run surpassed every calculation I made."',
      cadence: [440, 523.25, 783.99],
    },
    {
      id: 'japanese-derby',
      category: 'rivalry',
      categoryLabel: 'Triple Crown & Rivalry',
      context: 'TOKYO YUSHUN (DERBY)',
      jp: '「二冠達成。ですが、ここで停止する理由はありません。次の目標、菊花賞へ照準を合わせます」',
      romaji: 'Nikan tassei. Desu ga, koko de teishi suru riyū wa arimasen. Tsugi no mokuhyō, Kikka-shō e shōjun o awasemasu.',
      en: '"Double Crown secured. However, there is no reason to halt here. Locking sights on the next objective: the Kikuka Sho."',
      cadence: [587.33, 739.99, 1174.66],
    },
  ];

  const DISCOGRAPHY = [
    {
      index: 'TRACK 01',
      variant: 'solo',
      title: 'Absolute Faith',
      jp: 'Absolute Faith（ミホノブルボン）',
      role: 'Solo · WINNING LIVE 26',
      description: 'High-tempo synth-rock front-runner anthem built around mission-locked lyrics and relentless pace.',
      tags: ['Synth-Rock', 'High-Tempo', 'Front-Runner Anthem'],
      linkLabel: 'YouTube Music ↗',
      href: 'https://music.youtube.com/search?q=Mihono+Bourbon+Absolute+Faith+%E3%83%9F%E3%83%9B%E3%83%8E%E3%83%96%E3%83%AB%E3%83%9C%E3%83%B3',
    },
    {
      index: 'TRACK 02',
      variant: 'ensemble',
      title: 'Gaze on Me!',
      jp: 'Gaze on Me!（1.5th Anniversary）',
      role: 'Ensemble · Summer Stage',
      description: 'Radiant summer-stage ensemble track highlighting Bourbon’s crisp, rhythm-locked vocal cadence.',
      tags: ['Summer Stage', 'Upbeat Pop', 'Ensemble'],
      linkLabel: 'YouTube Music ↗',
      href: 'https://music.youtube.com/search?q=Uma+Musume+Gaze+on+Me+Mihono+Bourbon',
    },
    {
      index: 'TRACK 03',
      variant: 'classic',
      title: 'Winning the Soul',
      jp: 'Winning the Soul',
      role: 'Classic Triple Crown · G1 Live',
      description: 'Driving guitar-forward victory live celebrating the Classic Triple Crown G1 contenders.',
      tags: ['Hard Rock', 'Triple Crown', 'G1 Victory Live'],
      linkLabel: 'YouTube Music ↗',
      href: 'https://music.youtube.com/search?q=Uma+Musume+Winning+the+Soul+Mihono+Bourbon',
    },
    {
      index: 'TRACK 04',
      variant: 'finale',
      title: 'Umapyoi Densetsu',
      jp: 'うまぴょい伝説',
      role: 'Tracen Academy · Finale',
      description: 'The iconic Tracen Academy victory finale — deadpan precision meets unstoppable celebratory energy.',
      tags: ['Signature Anthem', 'Call & Response', 'Victory Live'],
      linkLabel: 'YouTube Search ↗',
      href: 'https://www.youtube.com/results?search_query=Mihono+Bourbon+Umapyoi+Densetsu+%E3%81%86%E3%81%BE%E3%81%B4%E3%82%87%E3%81%84%E4%BC%9D%E8%AA%AC',
    },
  ];

  let fallbackAudioCtx = null;

  function playTelemetryChime(cadence) {
    if (typeof window.MB?.playSfx === 'function') {
      window.MB.playSfx('confirm');
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      if (!fallbackAudioCtx) {
        fallbackAudioCtx = new AudioCtx();
      }
      if (fallbackAudioCtx.state === 'suspended') {
        fallbackAudioCtx.resume().catch(() => {});
      }

      const now = fallbackAudioCtx.currentTime;
      const notes = Array.isArray(cadence) && cadence.length ? cadence : [523.25, 783.99, 1046.5];

      notes.forEach((freq, idx) => {
        const osc = fallbackAudioCtx.createOscillator();
        const gain = fallbackAudioCtx.createGain();
        const start = now + idx * 0.075;
        const duration = idx === notes.length - 1 ? 0.16 : 0.085;

        osc.type = idx === notes.length - 1 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.045, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

        osc.connect(gain);
        gain.connect(fallbackAudioCtx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
      });
    } catch {
      // Ignore audio errors when blocked by browser autoplay policy
    }
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback
      }
    }

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();

    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function buildVoiceCard(line) {
    return `
      <article class="vd-voice-card" data-line-id="${escapeHtml(line.id)}" data-category="${escapeHtml(line.category)}">
        <div>
          <div class="vd-card-top">
            <span class="vd-cat-tag vd-cat-tag--${escapeHtml(line.category)}">${escapeHtml(line.categoryLabel)}</span>
            <span class="vd-context">${escapeHtml(line.context)}</span>
          </div>
          <div class="vd-quote-body" style="margin-top: 12px;">
            <p class="vd-quote-jp">${escapeHtml(line.jp)}</p>
            <p class="vd-quote-romaji">${escapeHtml(line.romaji)}</p>
            <p class="vd-quote-en">${escapeHtml(line.en)}</p>
          </div>
        </div>
        <div class="vd-card-actions">
          <div class="vd-play-group">
            <button type="button" class="vd-btn vd-btn--play" data-action="play" data-line-id="${escapeHtml(line.id)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"></polygon>
              </svg>
              <span>Play Telemetry Chime</span>
            </button>
            <div class="vd-eq" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
          <button type="button" class="vd-btn vd-btn--copy" data-action="copy" data-line-id="${escapeHtml(line.id)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            <span class="vd-copy-label">Copy</span>
          </button>
        </div>
      </article>
    `;
  }

  function buildTrackCard(track) {
    const tagsHtml = track.tags
      .map((tag) => `<span class="vd-tag">${escapeHtml(tag)}</span>`)
      .join('');

    return `
      <article class="vd-track-card vd-track-card--${escapeHtml(track.variant)}">
        <div>
          <div class="vd-track-top">
            <span class="vd-track-index">${escapeHtml(track.index)}</span>
            <span class="vd-track-role">${escapeHtml(track.role)}</span>
          </div>
          <div class="vd-track-titles" style="margin-top: 12px;">
            <h4 class="vd-track-title">${escapeHtml(track.title)}</h4>
            <p class="vd-track-jp">${escapeHtml(track.jp)}</p>
            <p class="vd-track-desc">${escapeHtml(track.description)}</p>
          </div>
        </div>
        <div class="vd-track-footer">
          <div class="vd-tags" aria-label="Track mood and style tags">${tagsHtml}</div>
          <a
            class="vd-track-link"
            href="${escapeHtml(track.href)}"
            target="_blank"
            rel="noopener noreferrer"
          >${escapeHtml(track.linkLabel)}</a>
        </div>
      </article>
    `;
  }

  function initVoiceDeck() {
    const root = document.getElementById('voice-deck-root');
    if (!root || root.dataset.vdInitialized === 'true') return;
    root.dataset.vdInitialized = 'true';

    let activeCategory = 'all';
    const playTimers = new Map();
    const copyTimers = new Map();

    const categoryCounts = VOICE_LINES.reduce(
      (acc, line) => {
        acc.all += 1;
        acc[line.category] = (acc[line.category] || 0) + 1;
        return acc;
      },
      { all: 0 }
    );

    const filterButtonsHtml = CATEGORIES.map((cat) => {
      const pressed = cat.id === activeCategory ? 'true' : 'false';
      const count = categoryCounts[cat.id] || 0;
      return `
        <button
          type="button"
          class="vd-filter-btn"
          data-filter="${escapeHtml(cat.id)}"
          aria-pressed="${pressed}"
        >
          <span>${escapeHtml(cat.label)}</span>
          <span class="vd-filter-count">${count}</span>
        </button>
      `;
    }).join('');

    root.innerHTML = `
      <div class="vd-block vd-block--voices">
        <div class="vd-block-head">
          <div>
            <p class="vd-kicker">AUDIO LOG // SIGNATURE VOICE LINES ARCHIVE</p>
            <h3 class="vd-title">Telemetry Voice Archive</h3>
          </div>
          <div class="vd-meta-row">
            <span class="vd-badge">CV: IKUMI HASEGAWA <span class="vd-badge-jp">長谷川育美</span></span>
            <span class="vd-badge vd-badge--count" data-vd-count>${VOICE_LINES.length} / ${VOICE_LINES.length} LOGS</span>
          </div>
        </div>

        <div class="vd-filters" role="group" aria-label="Filter voice lines by category">
          ${filterButtonsHtml}
        </div>

        <div class="vd-voice-grid" data-vd-grid>
          ${VOICE_LINES.map(buildVoiceCard).join('')}
        </div>

        <div class="sr-only" aria-live="polite" aria-atomic="true" data-vd-live></div>
      </div>

      <div class="vd-block vd-block--discography">
        <div class="vd-block-head">
          <div>
            <p class="vd-kicker">SOUND MODULE // CHARACTER DISCOGRAPHY</p>
            <h3 class="vd-title">Signature Tracks &amp; Winning Lives</h3>
          </div>
          <div class="vd-meta-row">
            <span class="vd-badge vd-badge--count">${DISCOGRAPHY.length} TRACKS INDEXED</span>
          </div>
        </div>

        <div class="vd-disco-grid">
          ${DISCOGRAPHY.map(buildTrackCard).join('')}
        </div>
      </div>
    `;

    const grid = root.querySelector('[data-vd-grid]');
    const countBadge = root.querySelector('[data-vd-count]');
    const liveRegion = root.querySelector('[data-vd-live]');
    const filterButtons = Array.from(root.querySelectorAll('.vd-filter-btn'));
    const lineById = new Map(VOICE_LINES.map((line) => [line.id, line]));

    function announce(message) {
      if (!liveRegion) return;
      liveRegion.textContent = '';
      window.requestAnimationFrame(() => {
        liveRegion.textContent = message;
      });
    }

    function applyFilter(categoryId) {
      activeCategory = categoryId;
      filterButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', btn.dataset.filter === categoryId ? 'true' : 'false');
      });

      const cards = Array.from(grid.querySelectorAll('.vd-voice-card'));
      let visibleCount = 0;

      cards.forEach((card) => {
        const matches = categoryId === 'all' || card.dataset.category === categoryId;
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      if (countBadge) {
        countBadge.textContent = `${visibleCount} / ${VOICE_LINES.length} LOGS`;
      }

      const activeCat = CATEGORIES.find((c) => c.id === categoryId);
      announce(`Showing ${visibleCount} voice lines in ${activeCat ? activeCat.label : 'All'}.`);
    }

    root.addEventListener('click', async (event) => {
      const filterBtn = event.target.closest('.vd-filter-btn');
      if (filterBtn) {
        applyFilter(filterBtn.dataset.filter || 'all');
        return;
      }

      const actionBtn = event.target.closest('[data-action]');
      if (!actionBtn) return;

      const action = actionBtn.dataset.action;
      const lineId = actionBtn.dataset.lineId;
      const line = lineById.get(lineId);
      const card = actionBtn.closest('.vd-voice-card');
      if (!line || !card) return;

      if (action === 'play') {
        playTelemetryChime(line.cadence);
        card.classList.add('is-playing');

        if (playTimers.has(lineId)) {
          window.clearTimeout(playTimers.get(lineId));
        }
        const timer = window.setTimeout(() => {
          card.classList.remove('is-playing');
          playTimers.delete(lineId);
        }, 1500);
        playTimers.set(lineId, timer);
        return;
      }

      if (action === 'copy') {
        const payload = `${line.jp}\n${line.en} — Mihono Bourbon (${line.context})`;
        const copied = await copyToClipboard(payload);
        const labelEl = actionBtn.querySelector('.vd-copy-label');

        if (copied) {
          actionBtn.classList.add('is-copied');
          if (labelEl) labelEl.textContent = 'Copied!';
          announce(`Copied "${line.context}" quote to clipboard.`);

          if (copyTimers.has(lineId)) {
            window.clearTimeout(copyTimers.get(lineId));
          }
          const timer = window.setTimeout(() => {
            actionBtn.classList.remove('is-copied');
            if (labelEl) labelEl.textContent = 'Copy';
            copyTimers.delete(lineId);
          }, 1800);
          copyTimers.set(lineId, timer);
        } else {
          announce('Clipboard copy failed.');
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVoiceDeck);
  } else {
    initVoiceDeck();
  }
})();
