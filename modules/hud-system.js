(() => {
  'use strict';

  const STORAGE_HUD = 'mb_hud_mode';
  const STORAGE_LANG = 'mb_lang_mode';

  const VALID_HUDS = ['racewear', 'icing', 'overdrive'];
  const HUD_META = {
    racewear: { label: 'Racewear', themeColor: '#0b0f19', outfit: 'racewear' },
    icing: { label: 'CODE: ICING', themeColor: '#150e12', outfit: 'valentine' },
    overdrive: { label: 'Overdrive', themeColor: '#070910', outfit: 'overdrive' }
  };

  const OUTFIT_TO_HUD = {
    racewear: 'racewear',
    valentine: 'icing',
    icing: 'icing',
    overdrive: 'overdrive'
  };

  const NAV_JP_MAP = {
    home: { desktop: 'ホーム', mobile: 'コマンドホーム' },
    dossier: { desktop: 'プロフィール', mobile: 'キャラクター・プロフィール' },
    'voice-deck': { desktop: 'ボイス＆楽曲', mobile: 'ボイス＆楽曲デッキ' },
    aptitudes: { desktop: '適性・スキル', mobile: '適性・スキル詳細' },
    training: { desktop: '育成ガイド', mobile: 'トレセン育成ガイド' },
    legend: { desktop: '1992年の軌跡', mobile: '1991–1992 ターフ伝説' },
    rivalry: { desktop: 'ライバルと絆', mobile: '京都の宿敵と絆' },
    archive: { desktop: 'アーカイブ', mobile: 'ビジュアルアーカイブ' },
    lab: { desktop: 'ミッションラボ', mobile: 'ペース解析・端末・クイズ' },
    // Legacy hash aliases
    '#dossier': { desktop: 'プロフィール', mobile: 'キャラクター・プロフィール' },
    '#voice-deck': { desktop: 'ボイス＆楽曲', mobile: 'ボイス＆楽曲デッキ' },
    '#aptitudes': { desktop: '適性・スキル', mobile: '適性・スキル詳細' },
    '#guide': { desktop: '育成ガイド', mobile: 'トレセン育成ガイド' },
    '#career': { desktop: '1992年の軌跡', mobile: '1991–1992 ターフ伝説' },
    '#rivalry': { desktop: 'ライバルと絆', mobile: '京都の宿敵と絆' },
    '#gallery': { desktop: 'アーカイブ', mobile: 'ビジュアルアーカイブ' },
    '#lab': { desktop: 'ミッションラボ', mobile: 'ペース解析・端末・クイズ' }
  };

  const HEADING_JP_MAP = {
    sectors: 'すべての記録へ。<br><em>アーカイブを探索せよ。</em>',
    'fun-facts-home': '知っていましたか？<br><em>検証済みブルボン豆知識。</em>',
    dossier: '外見は精密な機械。<br><em>ターフに宿る熱い心。</em>',
    'voice-deck': 'サイボーグの鼓動。<br><em>声と楽曲のアーカイブ。</em>',
    aptitudes: '先頭を奪うための設計。<br><em>決して譲らない逃げ脚。</em>',
    guide: 'ビルドを最適化せよ。<br><em>クラシック三冠を制覇。</em>',
    career: '8戦7勝。<br><em>不滅のターフ伝説。</em>',
    rivalry: '孤高のヒーロー、宿敵、<br><em>そして静かな品格。</em>',
    gallery: 'すべてのストライドに、<br><em>ミホノブルボンの輝き。</em>',
    lab: 'テレメトリを検証せよ。<br><em>サイボーグを指揮しろ。</em>'
  };

  let currentHud = 'racewear';
  let currentLang = 'en';
  let syncingOutfit = false;
  let transitionTimer = null;
  let toastTimer = null;

  // Palette state
  let paletteEl = null;
  let inputEl = null;
  let listEl = null;
  let countEl = null;
  let hudPillEl = null;
  let langPillEl = null;
  let toastEl = null;
  let isPaletteOpen = false;
  let activeIndex = 0;
  let filteredCommands = [];
  let previousFocus = null;

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage quota or private mode restrictions
    }
  }

  function playSfx(type) {
    try {
      window.MB?.playSfx?.(type);
    } catch (_) {
      // Optional audio hook
    }
  }

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'mb-hud-toast';
      toastEl.className = 'mb-hud-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      toastEl.innerHTML = '<span class="mb-hud-toast-dot" aria-hidden="true"></span><span class="mb-hud-toast-text"></span>';
      document.body.appendChild(toastEl);
    }
    const textNode = toastEl.querySelector('.mb-hud-toast-text');
    if (textNode) textNode.textContent = message;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl?.classList.remove('is-visible');
    }, 2100);
  }

  /* -------------------- 1. HUD MODE SWITCHER -------------------- */
  function updateThemeColorMeta(mode) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && HUD_META[mode]) {
      meta.setAttribute('content', HUD_META[mode].themeColor);
    }
  }

  function syncOutfitButton(mode) {
    const targetOutfit = HUD_META[mode]?.outfit;
    if (!targetOutfit) return;
    const btn = document.querySelector(`[data-outfit="${targetOutfit}"]`);
    if (btn && !btn.classList.contains('is-active')) {
      syncingOutfit = true;
      try {
        btn.click();
      } finally {
        syncingOutfit = false;
      }
    }
  }

  function setHud(mode, options = {}) {
    const next = VALID_HUDS.includes(mode) ? mode : 'racewear';
    const animate = options.animate !== false;
    const changed = currentHud !== next || document.documentElement.dataset.hud !== next;

    currentHud = next;

    if (animate && changed) {
      document.documentElement.classList.add('hud-transitioning');
      window.clearTimeout(transitionTimer);
      transitionTimer = window.setTimeout(() => {
        document.documentElement.classList.remove('hud-transitioning');
      }, 360);
    }

    document.documentElement.dataset.hud = next;
    safeStorageSet(STORAGE_HUD, next);
    updateThemeColorMeta(next);

    if (!options.fromOutfit && !options.silentSync) {
      syncOutfitButton(next);
    }

    if (hudPillEl) {
      hudPillEl.textContent = `HUD: ${HUD_META[next].label}`;
    }

    if (isPaletteOpen) {
      renderCommandList(inputEl ? inputEl.value : '');
    }

    if (options.announce) {
      showToast(`HUD MODE // ${HUD_META[next].label.toUpperCase()}`);
    }

    document.dispatchEvent(
      new CustomEvent('mb:hudchange', { detail: { hud: next, initial: Boolean(options.initial) } })
    );
    return next;
  }

  /* -------------------- 2. EN / JP DISPLAY MODE -------------------- */
  function resolveNavKey(link) {
    if (link.dataset.navKey) return link.dataset.navKey;
    const href = link.getAttribute('href') || '';
    if (NAV_JP_MAP[href]) return href;
    if (href.includes('#voice-deck')) return 'voice-deck';
    const file = href.split('#')[0].split('?')[0].replace(/^\.\//, '');
    if (file === 'index.html' || file === '' || file === './') return 'home';
    const base = file.replace(/\.html$/i, '');
    if (NAV_JP_MAP[base]) return base;
    return null;
  }

  function applyLangToNav(lang) {
    const navLinks = document.querySelectorAll('.desktop-nav a, .mobile-nav a');
    navLinks.forEach((link) => {
      const key = resolveNavKey(link);
      const mapping = key && NAV_JP_MAP[key];
      if (!mapping) return;

      if (link.dataset.enHtml === undefined) {
        link.dataset.enHtml = link.innerHTML;
      }

      if (lang === 'jp') {
        const idxSpan = link.querySelector('.nav-idx');
        if (idxSpan) {
          link.innerHTML = `${idxSpan.outerHTML} ${mapping.mobile}`;
        } else {
          link.textContent = mapping.desktop;
        }
      } else {
        link.innerHTML = link.dataset.enHtml;
      }
    });
  }

  function applyLangToHeadings(lang) {
    Object.keys(HEADING_JP_MAP).forEach((sectionId) => {
      const heading =
        document.getElementById(`${sectionId}-title`) ||
        document.querySelector(`#${sectionId} h1, #${sectionId} h2`);
      if (!heading) return;

      if (heading.dataset.enHtml === undefined) {
        heading.dataset.enHtml = heading.innerHTML;
      }

      if (lang === 'jp') {
        heading.innerHTML = HEADING_JP_MAP[sectionId];
      } else {
        heading.innerHTML = heading.dataset.enHtml;
      }
    });
  }

  function syncLangButton(lang) {
    const btn = document.getElementById('lang-toggle-btn');
    if (!btn) return;
    const isJp = lang === 'jp';
    btn.setAttribute('aria-pressed', String(isJp));
    btn.dataset.langMode = lang;
    const labelEl = btn.querySelector('[data-lang-label], #lang-toggle-label');
    if (labelEl) {
      labelEl.textContent = isJp ? 'JP' : 'EN';
    } else if (btn.childElementCount === 0) {
      btn.textContent = isJp ? 'JP / EN' : 'EN / JP';
    }
  }

  function setLang(lang, options = {}) {
    const next = lang === 'jp' ? 'jp' : 'en';
    currentLang = next;
    document.documentElement.dataset.langMode = next;
    safeStorageSet(STORAGE_LANG, next);

    applyLangToNav(next);
    applyLangToHeadings(next);
    syncLangButton(next);

    if (langPillEl) {
      langPillEl.textContent = `LANG: ${next.toUpperCase()}`;
    }

    if (isPaletteOpen) {
      renderCommandList(inputEl ? inputEl.value : '');
    }

    if (options.announce) {
      showToast(next === 'jp' ? 'DISPLAY // 日本語モード (JP)' : 'DISPLAY // ENGLISH MODE (EN)');
    }

    document.dispatchEvent(new CustomEvent('mb:langchange', { detail: { lang: next } }));
    return next;
  }

  function toggleLang(options = {}) {
    playSfx('click');
    return setLang(currentLang === 'jp' ? 'en' : 'jp', { announce: true, ...options });
  }

  /* -------------------- 3. TELEMETRY COMMAND PALETTE -------------------- */
  function navigateTo(pageFile, hashSelector) {
    if (hashSelector) {
      const localTarget = document.querySelector(hashSelector);
      if (localTarget) {
        localTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (hashSelector.startsWith('#')) {
          try {
            window.history.replaceState(null, '', hashSelector);
          } catch (_) {
            // Ignore history restrictions on file://
          }
        }
        return;
      }
    }

    const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    const targetFile = (pageFile || 'index.html').toLowerCase();
    const isSamePage =
      currentFile === targetFile ||
      (targetFile === 'index.html' && (currentFile === '' || currentFile === '/'));

    if (isSamePage && !hashSelector) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const url = hashSelector ? `${pageFile}${hashSelector}` : pageFile;
    window.location.href = url;
  }

  function getCommands() {
    const sfxBtn = document.getElementById('sfx-toggle');
    const sfxOn = sfxBtn ? sfxBtn.getAttribute('aria-pressed') === 'true' : false;

    return [
      // Navigate (Pages & Modules)
      {
        id: 'nav-home',
        group: 'Navigate',
        tag: '00',
        title: 'Command Center (Home)',
        sub: 'ホーム · Hero showcase, live telemetry & archive hub',
        keywords: 'home index top hero outfit switcher birthday salute',
        run: () => navigateTo('index.html')
      },
      {
        id: 'nav-dossier',
        group: 'Navigate',
        tag: '01',
        title: 'Character Dossier',
        sub: 'プロフィール · Bio, specs, quirks & Tracen profile',
        keywords: 'dossier bio profile character specs mihono bourbon',
        run: () => navigateTo('dossier.html', '#dossier')
      },
      {
        id: 'nav-fun-facts',
        group: 'Navigate',
        tag: 'FF',
        title: 'Verified Fun Facts',
        sub: '豆知識 · 12 fact-checked JRA & Umamusume trivia entries',
        keywords: 'fun facts trivia jra bourbon gcode silks magnitude ritto',
        run: () => navigateTo('dossier.html', '#fun-facts')
      },
      {
        id: 'nav-voice',
        group: 'Navigate',
        tag: 'VO',
        title: 'Voice & Discography Deck',
        sub: 'ボイス＆楽曲 · 10 voice lines & character songs',
        keywords: 'voice music audio song deck lines seiyuu ikumi hasegawa',
        run: () => navigateTo('dossier.html', '#voice-deck')
      },
      {
        id: 'nav-aptitudes',
        group: 'Navigate',
        tag: '02',
        title: 'Aptitudes & Skills',
        sub: '適性・スキル · G00 1st. F∞; & Front Runner ratings',
        keywords: 'aptitudes skills turf front runner unique g00 cacao',
        run: () => navigateTo('aptitudes.html', '#aptitudes')
      },
      {
        id: 'nav-support',
        group: 'Navigate',
        tag: 'SC',
        title: 'Support Card Inspector',
        sub: 'サポートカード · SSR cards & event choices',
        keywords: 'support cards events choices ssr deck',
        run: () => navigateTo('aptitudes.html', '#support-cards')
      },
      {
        id: 'nav-guide',
        group: 'Navigate',
        tag: '03',
        title: 'Training Protocol',
        sub: '育成ガイド · Grand Masters / URA builds & career roadmap',
        keywords: 'training guide build triple crown ura grand masters',
        run: () => navigateTo('training.html', '#guide')
      },
      {
        id: 'nav-stamina',
        group: 'Navigate',
        tag: 'HP',
        title: 'Stamina & Spark Calculator',
        sub: 'スタミナ計算機 · Live HP survival check (2000m–3200m)',
        keywords: 'stamina calc calculator hp spark survival recovery',
        run: () => navigateTo('training.html', '#stamina-calc')
      },
      {
        id: 'nav-career',
        group: 'Navigate',
        tag: '04',
        title: '1992 Turf Legend',
        sub: '1992年の軌跡 · Eight starts, seven wins & Ritto slope',
        keywords: 'career 1992 legend races satsuki derby kikuka sho history',
        run: () => navigateTo('legend.html', '#career')
      },
      {
        id: 'nav-pedigree',
        group: 'Navigate',
        tag: 'PD',
        title: 'Pedigree & Ritto Legacy Tree',
        sub: '血統図 · Magnitude, Mill Reef, Toyama & Kojima',
        keywords: 'pedigree bloodline tree magnitude mill reef toyama kojima',
        run: () => navigateTo('legend.html', '#pedigree-tree')
      },
      {
        id: 'nav-rivalry',
        group: 'Navigate',
        tag: '05',
        title: 'Rivalry & Bonds',
        sub: 'ライバルと絆 · Rice Shower & Tracen Academy bonds',
        keywords: 'rivalry rice shower bonds kyoto story nishino flower bakushin',
        run: () => navigateTo('rivalry.html', '#rivalry')
      },
      {
        id: 'nav-rival-compare',
        group: 'Navigate',
        tag: 'VS',
        title: '1992 Rival Comparison',
        sub: 'ライバル比較 · Dual-layer radar & pace curves',
        keywords: 'rival compare radar pace velocity rice shower mcqueen',
        run: () => navigateTo('rivalry.html', '#rival-compare')
      },
      {
        id: 'nav-gallery',
        group: 'Navigate',
        tag: '06',
        title: 'Visual Archive Gallery',
        sub: 'アーカイブ · Racewear, seasonal variants & SSR art',
        keywords: 'archive gallery art images lightbox racewear',
        run: () => navigateTo('archive.html', '#gallery')
      },
      {
        id: 'nav-wallpaper',
        group: 'Navigate',
        tag: 'WP',
        title: 'Cyber Wallpaper Studio',
        sub: '壁紙スタジオ · Export desktop, banner & mobile PNGs',
        keywords: 'wallpaper studio banner png export download canvas',
        run: () => navigateTo('archive.html', '#wallpaper-studio')
      },
      {
        id: 'nav-lab',
        group: 'Navigate',
        tag: '07',
        title: 'Mission Lab & Pace Sim',
        sub: 'ミッションラボ · Pace simulator, terminal & lore exam',
        keywords: 'lab simulator pace terminal quiz telemetry trainer card',
        run: () => navigateTo('lab.html', '#lab')
      },
      {
        id: 'nav-gate',
        group: 'Navigate',
        tag: 'GT',
        title: 'Gate Launch Reflex Game',
        sub: 'ゲート発進 · 5-LED starting gate timing drill',
        keywords: 'gate launch game reaction minigame start reflex',
        run: () => navigateTo('lab.html', '#gate-game')
      },
      {
        id: 'nav-ritto',
        group: 'Navigate',
        tag: 'RT',
        title: 'Ritto Uphill Slope Drill',
        sub: '栗東坂路ドリル · 800m alternating-stride climb',
        keywords: 'ritto uphill slope drill game minigame climb',
        run: () => navigateTo('lab.html', '#ritto-drill')
      },
      {
        id: 'nav-appliance',
        group: 'Navigate',
        tag: 'AP',
        title: 'Appliance Defense Arcade',
        sub: '家電防衛ゲーム · Contain sparking dorm electronics',
        keywords: 'appliance containment defense game minigame arcade',
        run: () => navigateTo('lab.html', '#appliance-game')
      },

      // HUD Mode
      {
        id: 'hud-racewear',
        group: 'HUD Mode',
        tag: 'CY',
        title: 'HUD: Racewear',
        sub: 'Cyber-Cyan & Neon Magenta on Deep Navy',
        keywords: 'hud theme racewear default cyan magenta blue',
        badge: currentHud === 'racewear' ? 'ACTIVE' : 'MODE',
        isCurrent: currentHud === 'racewear',
        run: () => setHud('racewear', { announce: true })
      },
      {
        id: 'hud-icing',
        group: 'HUD Mode',
        tag: 'IC',
        title: 'HUD: CODE: ICING',
        sub: 'Warm Cocoa, Rose-Pink, Cream Gold & Mint',
        keywords: 'hud theme icing valentine cocoa pink gold mint chocolate',
        badge: currentHud === 'icing' ? 'ACTIVE' : 'MODE',
        isCurrent: currentHud === 'icing',
        run: () => setHud('icing', { announce: true })
      },
      {
        id: 'hud-overdrive',
        group: 'HUD Mode',
        tag: 'OD',
        title: 'HUD: Overdrive',
        sub: 'Alert Crimson & Electric Cyan on Deep Obsidian',
        keywords: 'hud theme overdrive crimson red obsidian ssr alert',
        badge: currentHud === 'overdrive' ? 'ACTIVE' : 'MODE',
        isCurrent: currentHud === 'overdrive',
        run: () => setHud('overdrive', { announce: true })
      },

      // Display & Audio
      {
        id: 'sys-lang',
        group: 'Display & Audio',
        tag: 'JP',
        title: 'Toggle EN / JP Mode',
        sub: currentLang === 'jp' ? 'Switch full site display back to English' : 'サイト全体を日本語表示に切替',
        keywords: 'language lang en jp japanese english display toggle',
        badge: currentLang.toUpperCase(),
        isCurrent: currentLang === 'jp',
        run: () => toggleLang()
      },
      {
        id: 'sys-sfx',
        group: 'Display & Audio',
        tag: 'FX',
        title: 'Toggle Cyber UI SFX',
        sub: 'Enable or mute Web Audio cybernetic UI sounds',
        keywords: 'sfx audio sound mute toggle web audio',
        badge: sfxOn ? 'ON' : 'OFF',
        isCurrent: sfxOn,
        run: () => {
          const btn = document.getElementById('sfx-toggle');
          if (btn) {
            btn.click();
            const nowOn = btn.getAttribute('aria-pressed') === 'true';
            showToast(`CYBER UI SFX // ${nowOn ? 'ONLINE' : 'MUTED'}`);
          } else {
            showToast('SFX control unavailable');
          }
        }
      },
      {
        id: 'sys-salute',
        group: 'Display & Audio',
        tag: 'SL',
        title: 'Salute Bourbon',
        sub: 'Transmit a telemetry salute to Unit MB-19890425',
        keywords: 'salute bourbon cheer tribute telemetry',
        badge: 'ACTION',
        run: () => {
          const btn = document.getElementById('salute-btn');
          if (btn) {
            btn.click();
            showToast('SALUTE TRANSMITTED // UNIT MB-19890425');
          } else if (typeof window.MB?.triggerSalute === 'function') {
            window.MB.triggerSalute();
            showToast('SALUTE TRANSMITTED // UNIT MB-19890425');
          }
        }
      }
    ];
  }

  function buildPaletteDOM() {
    if (paletteEl) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'mb-cmd-palette';
    wrapper.className = 'mb-cmd-palette';
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'true');
    wrapper.setAttribute('aria-label', 'Telemetry Command Palette');
    wrapper.hidden = true;

    wrapper.innerHTML = `
      <div class="mb-cmd-dialog">
        <div class="mb-cmd-bar">
          <span class="mb-cmd-bar-left">
            <span class="mb-cmd-dot" aria-hidden="true"></span>
            <span>TELEMETRY COMMAND PALETTE // MB-19890425</span>
          </span>
          <span class="mb-cmd-bar-meta">
            <span class="mb-cmd-pill" data-cmd-hud-pill>HUD: ${HUD_META[currentHud].label}</span>
            <span class="mb-cmd-pill" data-cmd-lang-pill>LANG: ${currentLang.toUpperCase()}</span>
            <button type="button" class="mb-cmd-close" data-cmd-close aria-label="Close command palette">ESC</button>
          </span>
        </div>
        <div class="mb-cmd-search-wrap">
          <span class="mb-cmd-prompt" aria-hidden="true">&gt;_</span>
          <input
            type="text"
            class="mb-cmd-input"
            id="mb-cmd-input"
            placeholder="Jump to section, switch HUD mode, or run command..."
            autocomplete="off"
            spellcheck="false"
            aria-label="Filter telemetry commands"
            aria-controls="mb-cmd-list"
          />
          <span class="mb-cmd-count" data-cmd-count>0 CMD</span>
        </div>
        <div class="mb-cmd-list" id="mb-cmd-list" role="listbox" aria-label="Available commands"></div>
        <div class="mb-cmd-footer">
          <div class="mb-cmd-hints">
            <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
            <span><kbd>↵</kbd> Execute</span>
            <span><kbd>Esc</kbd> Close</span>
          </div>
          <span>CTRL+K / ⌘K</span>
        </div>
      </div>
    `;

    document.body.appendChild(wrapper);

    paletteEl = wrapper;
    inputEl = wrapper.querySelector('#mb-cmd-input');
    listEl = wrapper.querySelector('#mb-cmd-list');
    countEl = wrapper.querySelector('[data-cmd-count]');
    hudPillEl = wrapper.querySelector('[data-cmd-hud-pill]');
    langPillEl = wrapper.querySelector('[data-cmd-lang-pill]');

    // Backdrop click closes palette
    wrapper.addEventListener('click', (e) => {
      if (e.target === wrapper || e.target.closest('[data-cmd-close]')) {
        closePalette();
      }
    });

    // Live filter
    inputEl.addEventListener('input', () => {
      activeIndex = 0;
      renderCommandList(inputEl.value);
    });

    // Keyboard navigation inside palette
    wrapper.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePalette();
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          activeIndex = (activeIndex + 1) % filteredCommands.length;
          updateActiveItem();
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
          updateActiveItem();
        }
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[activeIndex]) {
          executeCommand(filteredCommands[activeIndex]);
        }
        return;
      }

      if (e.key === 'Tab') {
        // Keep focus inside palette while open
        e.preventDefault();
        inputEl.focus();
      }
    });

    // Click / hover on items
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.mb-cmd-item');
      if (!btn) return;
      const idx = Number(btn.dataset.cmdIdx);
      if (Number.isInteger(idx) && filteredCommands[idx]) {
        executeCommand(filteredCommands[idx]);
      }
    });

    listEl.addEventListener('mousemove', (e) => {
      const btn = e.target.closest('.mb-cmd-item');
      if (!btn) return;
      const idx = Number(btn.dataset.cmdIdx);
      if (Number.isInteger(idx) && idx !== activeIndex) {
        activeIndex = idx;
        updateActiveItem(false);
      }
    });
  }

  function renderCommandList(query = '') {
    if (!listEl) return;
    const q = query.trim().toLowerCase();
    const all = getCommands();

    filteredCommands = q
      ? all.filter((cmd) => {
          const hay = `${cmd.title} ${cmd.sub} ${cmd.group} ${cmd.keywords || ''}`.toLowerCase();
          return q.split(/\s+/).every((term) => hay.includes(term));
        })
      : all;

    if (activeIndex >= filteredCommands.length) {
      activeIndex = Math.max(0, filteredCommands.length - 1);
    }

    if (countEl) {
      countEl.textContent = `${filteredCommands.length} CMD`;
    }

    if (filteredCommands.length === 0) {
      listEl.innerHTML = '<div class="mb-cmd-empty">NO MATCHING TELEMETRY COMMANDS FOUND.</div>';
      return;
    }

    const groups = [];
    const byGroup = new Map();
    filteredCommands.forEach((cmd, idx) => {
      if (!byGroup.has(cmd.group)) {
        const list = [];
        byGroup.set(cmd.group, list);
        groups.push({ name: cmd.group, items: list });
      }
      byGroup.get(cmd.group).push({ cmd, idx });
    });

    listEl.innerHTML = groups
      .map(
        (group) => `
          <div class="mb-cmd-group" role="group" aria-label="${group.name}">
            <div class="mb-cmd-group-label">${group.name}</div>
            ${group.items
              .map(({ cmd, idx }) => {
                const isActive = idx === activeIndex;
                const badgeHtml = cmd.badge
                  ? `<span class="mb-cmd-badge${cmd.isCurrent ? ' is-current' : ''}">${cmd.badge}</span>`
                  : '';
                return `
                  <button
                    type="button"
                    class="mb-cmd-item${isActive ? ' is-active' : ''}"
                    role="option"
                    aria-selected="${isActive ? 'true' : 'false'}"
                    data-cmd-idx="${idx}"
                  >
                    <span class="mb-cmd-item-main">
                      <span class="mb-cmd-tag" aria-hidden="true">${cmd.tag}</span>
                      <span class="mb-cmd-item-text">
                        <span class="mb-cmd-item-title">${cmd.title}</span>
                        <span class="mb-cmd-item-sub">${cmd.sub}</span>
                      </span>
                    </span>
                    ${badgeHtml}
                  </button>
                `;
              })
              .join('')}
          </div>
        `
      )
      .join('');
  }

  function updateActiveItem(scrollIntoView = true) {
    if (!listEl) return;
    const items = listEl.querySelectorAll('.mb-cmd-item');
    items.forEach((el) => {
      const idx = Number(el.dataset.cmdIdx);
      const active = idx === activeIndex;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-selected', active ? 'true' : 'false');
      if (active && scrollIntoView) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function executeCommand(cmd) {
    playSfx('confirm');
    closePalette({ silent: true });
    window.requestAnimationFrame(() => {
      cmd.run();
    });
  }

  function openPalette() {
    buildPaletteDOM();
    if (isPaletteOpen) return;

    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    isPaletteOpen = true;
    activeIndex = 0;

    if (hudPillEl) hudPillEl.textContent = `HUD: ${HUD_META[currentHud].label}`;
    if (langPillEl) langPillEl.textContent = `LANG: ${currentLang.toUpperCase()}`;

    inputEl.value = '';
    renderCommandList('');

    paletteEl.hidden = false;
    window.requestAnimationFrame(() => {
      paletteEl.classList.add('is-open');
      inputEl.focus();
    });

    playSfx('click');
  }

  function closePalette(options = {}) {
    if (!isPaletteOpen || !paletteEl) return;
    isPaletteOpen = false;
    paletteEl.classList.remove('is-open');

    if (!options.silent) {
      playSfx('click');
    }

    const finish = () => {
      if (!isPaletteOpen && paletteEl) {
        paletteEl.hidden = true;
      }
    };
    window.setTimeout(finish, 180);

    if (previousFocus && document.contains(previousFocus)) {
      previousFocus.focus();
    }
    previousFocus = null;
  }

  /* -------------------- GLOBAL LISTENERS & BOOTSTRAP -------------------- */
  function bindGlobalEvents() {
    // Ctrl+K / Cmd+K shortcut
    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isPaletteOpen) {
          closePalette();
        } else {
          openPalette();
        }
      }
    });

    // Delegated clicks for Hero Outfit Switcher + Header buttons (#hud-palette-btn, #lang-toggle-btn)
    document.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;

      const paletteBtn = target.closest('#hud-palette-btn');
      if (paletteBtn) {
        e.preventDefault();
        openPalette();
        return;
      }

      const langBtn = target.closest('#lang-toggle-btn');
      if (langBtn) {
        e.preventDefault();
        toggleLang();
        return;
      }

      const outfitBtn = target.closest('[data-outfit]');
      if (outfitBtn && !syncingOutfit) {
        const outfitKey = outfitBtn.getAttribute('data-outfit');
        const mappedHud = outfitKey && OUTFIT_TO_HUD[outfitKey];
        if (mappedHud) {
          setHud(mappedHud, { fromOutfit: true });
        }
      }
    });
  }

  function init() {
    const savedHud = safeStorageGet(STORAGE_HUD);
    const initialHud = VALID_HUDS.includes(savedHud) ? savedHud : 'racewear';
    setHud(initialHud, { animate: false, initial: true });

    const savedLang = safeStorageGet(STORAGE_LANG);
    const initialLang = savedLang === 'jp' ? 'jp' : 'en';
    setLang(initialLang);

    bindGlobalEvents();
  }

  // Expose public API immediately
  window.MBHud = {
    openPalette,
    closePalette,
    setHud: (mode) => setHud(mode, { announce: true }),
    toggleLang,
    setLang: (lang) => setLang(lang, { announce: true }),
    getHud: () => currentHud,
    getLang: () => currentLang
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
