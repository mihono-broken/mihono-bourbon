(function () {
  'use strict';

  const NODES = {
    bourbon: {
      id: 'bourbon',
      kind: 'horse',
      tone: 'root',
      gen: 'GEN 0 · ROOT',
      kicker: 'SUBJECT TELEMETRY // 1989–2017 PROGENITOR',
      name: 'Mihono Bourbon',
      jp: 'ミホノブルボン',
      year: '1989–2017',
      shortMeta: 'Chestnut Colt · 7W–1S · 1992 JRA Horse of the Year',
      eraOrigin: '1989–2017 · Hidaka, Hokkaido (JPN)',
      role: 'Undefeated Two-Crown Classic Champion',
      impact:
        'Swept his first 7 starts wire-to-wire, capturing the Asahi Hai 3yo Stakes, Satsuki Sho, and 2,400m Japanese Derby despite pundits dismissing him as a sprint-bred colt. His sole defeat came by a length and a quarter to Rice Shower in the 3,000m Kikuka Sho.',
      umaConnection:
        'Defines Umamusume Bourbon’s "Cyborg" moniker, metronomic front-running pace control, and relentless stamina conditioning—proving that raw discipline can rewrite statistical expectations.',
      signal: 'LINEAGE // MAGNITUDE × KATSUMI ECHO · 2,400M STAMINA BREAKTHROUGH',
      lineagePath: ['bourbon'],
    },
    magnitude: {
      id: 'magnitude',
      kind: 'horse',
      tone: 'sire',
      gen: 'GEN 1 · SIRE',
      kicker: 'PATERNAL LINE // GENERATION 1 SIRE',
      name: 'Magnitude (IRE)',
      jp: 'マグニチュード',
      year: '1975',
      shortMeta: 'Sprint/mile sire; critics doubted 2,400m stamina',
      eraOrigin: '1975–2002 · Ireland → Japan',
      role: 'Paternal Sire · Speed & Early Maturity',
      impact:
        'An unraced Irish-bred stallion imported to Japan, Magnitude built his reputation as an affordable sire of sharp sprinters and milers. Racing analysts insisted his foals hit a hard stamina ceiling well short of the 2,400m Derby.',
      umaConnection:
        'Anchors the central conflict of Bourbon’s story: being categorized by pedigree charts as a short-distance specialist, then systematically disproving every projection through slope training.',
      signal: 'LINEAGE // MILL REEF × ALTESSE ROYALE → MIHONO BOURBON',
      lineagePath: ['bourbon', 'magnitude'],
    },
    'katsumi-echo': {
      id: 'katsumi-echo',
      kind: 'horse',
      tone: 'dam',
      gen: 'GEN 1 · DAM',
      kicker: 'MATERNAL LINE // GENERATION 1 DAM',
      name: 'Katsumi Echo (JPN)',
      jp: 'カツミエコー',
      year: '1983',
      shortMeta: 'Granddaughter of French classic stamina bloodlines',
      eraOrigin: '1983 · Hokkaido, Japan',
      role: 'Maternal Dam · European Classic Stamina Conduit',
      impact:
        'A regional winner (1 win in 12 starts) by French-bred stallion Chalet out of High Frame, Katsumi Echo was an unfashionable dam whose quiet constitution and French staying influence balanced Magnitude’s sharp early speed.',
      umaConnection:
        'Mirrors the quiet internal resilience beneath Bourbon’s stoic exterior—the unseen structural reserve that lets her hold top gear deep into the Tokyo Yushun homestretch.',
      signal: 'LINEAGE // CHALET × HIGH FRAME → MIHONO BOURBON',
      lineagePath: ['bourbon', 'katsumi-echo'],
    },
    'mill-reef': {
      id: 'mill-reef',
      kind: 'horse',
      tone: 'sire',
      gen: 'GEN 2 · SIRE’S SIRE',
      kicker: 'PATERNAL GRANDSIRE // HIDDEN STAMINA ENGINE',
      name: 'Mill Reef (USA)',
      jp: 'ミルリーフ',
      year: '1968–1986',
      shortMeta: '1971 Epsom Derby & Prix de l’Arc de Triomphe legend',
      eraOrigin: '1968–1986 · USA / Great Britain',
      role: 'Paternal Grandsire · Classic 2,400m Stamina Engine',
      impact:
        'Winner of the 1971 Epsom Derby, Eclipse Stakes, King George VI & Queen Elizabeth Stakes, and Prix de l’Arc de Triomphe. Often overlooked when critics labeled Magnitude a pure sprint sire, Mill Reef was the latent 2,400m staying engine inside Bourbon’s pedigree.',
      umaConnection:
        'Reflects Bourbon’s dormant high-capacity "stamina core"—elite classic hardware waiting to be unlocked once her training protocol pushed beyond short-distance limits.',
      signal: 'LINEAGE // MILL REEF → MAGNITUDE → MIHONO BOURBON',
      lineagePath: ['bourbon', 'magnitude', 'mill-reef'],
    },
    'altesse-royale': {
      id: 'altesse-royale',
      kind: 'horse',
      tone: 'sire',
      gen: 'GEN 2 · SIRE’S DAM',
      kicker: 'PATERNAL GRANDDAM // BRITISH CLASSIC FILLY',
      name: 'Altesse Royale (GB)',
      jp: 'アルテスロワイヤル',
      year: '1968–1988',
      shortMeta: '1971 1000 Guineas & Epsom Oaks winner',
      eraOrigin: '1968–1988 · Great Britain',
      role: 'Paternal Granddam · Dual British Classic Winner',
      impact:
        'Captured the 1971 1000 Guineas, Epsom Oaks, and Irish Oaks. Her mating with Mill Reef produced Magnitude, embedding royal European middle-distance class directly into Bourbon’s top line.',
      umaConnection:
        'Connects to Bourbon’s poised, formal bearing and zero-waste stride geometry—classic thoroughbred pedigree expressed as disciplined mechanical precision.',
      signal: 'LINEAGE // ALTESSE ROYALE → MAGNITUDE → MIHONO BOURBON',
      lineagePath: ['bourbon', 'magnitude', 'altesse-royale'],
    },
    chalet: {
      id: 'chalet',
      kind: 'horse',
      tone: 'dam',
      gen: 'GEN 2 · DAM’S SIRE',
      kicker: 'MATERNAL GRANDSIRE // FRENCH LUTHIER LINE',
      name: 'Chalet (FR)',
      jp: 'シャレー',
      year: '1976',
      shortMeta: 'French-bred son of Luthier imported to Japan',
      eraOrigin: '1976 · France → Japan',
      role: 'Maternal Grandsire · French Luthier Stamina Line',
      impact:
        'A French-bred son of leading sire Luthier imported to Japan, Chalet stood modestly at stud without headline syndicate backing, yet passed sturdy European middle-distance blood through Katsumi Echo.',
      umaConnection:
        'Echoes Bourbon’s sustained cruising output in the final furlongs—providing an overlooked stamina anchor beneath a pedigree analysts wrote off as strictly short-distance.',
      signal: 'LINEAGE // CHALET → KATSUMI ECHO → MIHONO BOURBON',
      lineagePath: ['bourbon', 'katsumi-echo', 'chalet'],
    },
    'high-frame': {
      id: 'high-frame',
      kind: 'horse',
      tone: 'dam',
      gen: 'GEN 2 · DAM’S DAM',
      kicker: 'MATERNAL GRANDDAM // DOMESTIC FOUNDATION LINE',
      name: 'High Frame (JPN)',
      jp: 'ハイフレーム',
      year: '1968',
      shortMeta: 'Japanese broodmare by Your Highness out of Kamiyamato',
      eraOrigin: '1968 · Hokkaido, Japan',
      role: 'Maternal Granddam · Domestic Foundation Mare',
      impact:
        'Bred in Japan by Your Highness out of Kamiyamato, High Frame anchored the maternal foundation behind Katsumi Echo, contributing toughness and domestic turf durability.',
      umaConnection:
        'Mirrors Bourbon’s tireless everyday work ethic—capable of absorbing punishing uphill training blocks without wavering from her target schedule.',
      signal: 'LINEAGE // HIGH FRAME → KATSUMI ECHO → MIHONO BOURBON',
      lineagePath: ['bourbon', 'katsumi-echo', 'high-frame'],
    },
    'tameo-toyama': {
      id: 'tameo-toyama',
      kind: 'human',
      tone: 'human',
      gen: 'TRAINER · RITTO',
      kicker: 'RITTO HUMAN TELEMETRY // TRAINER',
      name: 'Tameo Toyama',
      jp: '戸山為夫',
      year: '1932–1993',
      shortMeta: 'Forged Bourbon on Ritto’s steep uphill woodchip slope until his hindquarters looked sculpted from iron.',
      eraOrigin: '1932–1993 · Ritto Training Center (JRA)',
      role: 'Trainer · Pioneer of Hanro Uphill Conditioning',
      impact:
        'Famously forged Bourbon on Ritto’s steep uphill woodchip slope (hanro), running unprecedented multi-session daily climbs until Bourbon’s hindquarters looked sculpted from iron and his cardiopulmonary engine could conquer 2,400m.',
      umaConnection:
        'The direct inspiration for Bourbon’s "Master" (Trainer) bond, her devotion to relentless uphill drills, and her self-image as a precision machine built through absolute discipline.',
      signal: 'RITTO LEGACY // HANRO UPHILL PROTOCOL · IRON HINDQUARTERS',
      lineagePath: [],
    },
    'sadahiro-kojima': {
      id: 'sadahiro-kojima',
      kind: 'human',
      tone: 'human',
      gen: 'JOCKEY · 8/8 STARTS',
      kicker: 'RITTO HUMAN TELEMETRY // JOCKEY',
      name: 'Sadahiro Kojima',
      jp: '小島貞博',
      year: '1951–2012',
      shortMeta: 'Rode Bourbon in all 8 career starts, guiding his wire-to-wire Satsuki Sho & Japanese Derby triumphs.',
      eraOrigin: '1951–2012 · JRA Jockey & Trainer',
      role: 'Jockey · Undefeated Classic Front-Running Pilot',
      impact:
        'Partnered Mihono Bourbon in all 8 career starts (7 wins, 1 second). Kojima harnessed Bourbon’s fierce natural speed with razor-sharp pace judgment, engineering wire-to-wire victories in both the Satsuki Sho and the Japanese Derby.',
      umaConnection:
        'Reflected in Bourbon’s calm cockpit-like telemetry focus from the lead and her total synchronization with her Trainer’s split-second tactical commands.',
      signal: 'RACE TELEMETRY // 8 STARTS · 7 WINS · WIRE-TO-WIRE CLASSIC DOUBLE',
      lineagePath: [],
    },
    'haraguchi-bokujo': {
      id: 'haraguchi-bokujo',
      kind: 'human',
      tone: 'human',
      gen: 'BREEDER · HIDAKA',
      kicker: 'HIDAKA HUMAN TELEMETRY // BREEDER',
      name: 'Haraguchi Bokujo',
      jp: '原口牧場',
      year: 'Hidaka, JPN',
      shortMeta: 'Small Hidaka farm that raised a budget-sire colt into a national icon.',
      eraOrigin: 'Hidaka District, Hokkaido · Family Breeding Farm',
      role: 'Breeder · Humble Origins of a Champion',
      impact:
        'A small family-operated Hidaka farm that paired Katsumi Echo with the modest-fee stallion Magnitude. Without mega-syndicate backing, they raised a chestnut colt who became the 1992 JRA Horse of the Year and a beloved national icon.',
      umaConnection:
        'Underlies Bourbon’s earnest, grounded heart beneath her futuristic armor—an underdog who earned every crown through effort rather than aristocratic privilege.',
      signal: 'ORIGIN NODE // HIDAKA FAMILY FARM → 1992 JRA HORSE OF THE YEAR',
      lineagePath: [],
    },
  };

  const HUMANS_ORDER = ['tameo-toyama', 'sadahiro-kojima', 'haraguchi-bokujo'];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function playClickSfx() {
    try {
      window.MB?.playSfx?.('click');
    } catch (_) {
      // Ignore audio errors if host SFX is unavailable
    }
  }

  function renderHorseButton(id, selectedId) {
    const n = NODES[id];
    const isSelected = id === selectedId;
    return `
      <button
        type="button"
        class="ped-node ped-node--${escapeHtml(n.tone)}"
        data-ped-node="${escapeHtml(n.id)}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        aria-label="${escapeHtml(n.name)} — ${escapeHtml(n.gen)}"
      >
        <span class="ped-node-top">
          <span class="ped-node-tag">${escapeHtml(n.gen)}</span>
          <span class="ped-node-year">${escapeHtml(n.year)}</span>
        </span>
        <span class="ped-node-name">${escapeHtml(n.name)}</span>
        <span class="ped-node-jp">${escapeHtml(n.jp)}</span>
        <span class="ped-node-meta">${escapeHtml(n.shortMeta)}</span>
      </button>
    `;
  }

  function renderHumanButton(id, selectedId) {
    const n = NODES[id];
    const isSelected = id === selectedId;
    return `
      <button
        type="button"
        class="ped-human-node"
        data-ped-node="${escapeHtml(n.id)}"
        aria-pressed="${isSelected ? 'true' : 'false'}"
        aria-label="${escapeHtml(n.name)} — ${escapeHtml(n.gen)}"
      >
        <span class="ped-human-role">
          <span>${escapeHtml(n.gen)}</span>
          <span>${escapeHtml(n.year)}</span>
        </span>
        <span class="ped-human-name">${escapeHtml(n.name)} <span class="ped-node-jp">${escapeHtml(n.jp)}</span></span>
        <span class="ped-human-summary">${escapeHtml(n.shortMeta)}</span>
      </button>
    `;
  }

  function renderReadoutInner(id) {
    const n = NODES[id] || NODES.bourbon;
    return `
      <div class="ped-readout-head">
        <div>
          <div class="ped-readout-kicker">${escapeHtml(n.kicker)}</div>
          <div class="ped-readout-title-row">
            <h4 class="ped-readout-name">${escapeHtml(n.name)}</h4>
            <span class="ped-readout-jp">${escapeHtml(n.jp)}</span>
          </div>
        </div>
        <div class="ped-readout-pills">
          <span class="ped-pill">${escapeHtml(n.eraOrigin)}</span>
          <span class="ped-pill ped-pill--accent">${escapeHtml(n.role)}</span>
        </div>
      </div>

      <div class="ped-readout-grid">
        <div class="ped-readout-block">
          <h5 class="ped-readout-block-label">Racing &amp; Training Impact</h5>
          <p>${escapeHtml(n.impact)}</p>
        </div>
        <div class="ped-readout-block ped-readout-block--uma">
          <h5 class="ped-readout-block-label">Umamusume: Bourbon Connection</h5>
          <p>${escapeHtml(n.umaConnection)}</p>
        </div>
      </div>

      <div class="ped-readout-foot">
        <span class="ped-signal-chip">${escapeHtml(n.signal)}</span>
        <span>SELECT ANY HORSE OR MENTOR NODE TO INSPECT TELEMETRY</span>
      </div>
    `;
  }

  function initPedigreeTree() {
    const root = document.getElementById('pedigree-tree-root');
    if (!root || root.dataset.pedInit === '1') return;
    root.dataset.pedInit = '1';

    let selectedId = 'bourbon';
    let activeView = 'all';

    root.innerHTML = `
      <section class="ped-panel" aria-label="Mihono Bourbon Real-Life Pedigree and Ritto Legacy Tree">
        <header class="ped-header">
          <div>
            <p class="ped-eyebrow">
              <span class="ped-eyebrow-dot" aria-hidden="true"></span>
              BLOODLINE &amp; MENTOR TELEMETRY // 1989–2017 LEGACY
            </p>
            <h3 class="ped-title">Real-Life Pedigree &amp; Ritto Legacy Tree</h3>
            <p class="ped-subtitle">
              Inspect the three-generation thoroughbred bloodline behind Mihono Bourbon—where European classic stamina hid beneath a "sprint sire" label—alongside the Ritto and Hidaka figures who forged his legend.
            </p>
          </div>
          <div class="ped-view-switch" role="group" aria-label="Telemetry view filter">
            <button type="button" class="ped-view-btn" data-ped-view="all" aria-pressed="true">All Telemetry</button>
            <button type="button" class="ped-view-btn" data-ped-view="pedigree" aria-pressed="false">Pedigree Tree</button>
            <button type="button" class="ped-view-btn" data-ped-view="humans" aria-pressed="false">Ritto Mentors</button>
          </div>
        </header>

        <div class="ped-section" data-ped-section="pedigree">
          <div class="ped-section-bar">
            <h4 class="ped-section-label">01 // 3-Generation Pedigree Matrix</h4>
            <div class="ped-legend" aria-hidden="true">
              <span class="ped-legend-item"><span class="ped-legend-swatch ped-legend-swatch--root"></span>Subject</span>
              <span class="ped-legend-item"><span class="ped-legend-swatch ped-legend-swatch--sire"></span>Sire Line</span>
              <span class="ped-legend-item"><span class="ped-legend-swatch ped-legend-swatch--dam"></span>Dam Line</span>
            </div>
          </div>

          <div class="ped-tree-scroll">
            <div class="ped-gen-headers" aria-hidden="true">
              <span class="ped-gen-col-label">Gen 0 · Progenitor</span>
              <span class="ped-gen-col-label">Gen 1 · Parents</span>
              <span class="ped-gen-col-label">Gen 2 · Grandparents</span>
            </div>

            <div class="ped-branch ped-branch--root">
              <div class="ped-node-slot ped-node-slot--has-children" data-ped-slot="bourbon">
                ${renderHorseButton('bourbon', selectedId)}
              </div>

              <div class="ped-children">
                <div class="ped-child-item" data-ped-branch="magnitude">
                  <div class="ped-branch ped-branch--parent">
                    <div class="ped-node-slot ped-node-slot--has-children" data-ped-slot="magnitude">
                      ${renderHorseButton('magnitude', selectedId)}
                    </div>
                    <div class="ped-children">
                      <div class="ped-child-item" data-ped-branch="mill-reef">
                        ${renderHorseButton('mill-reef', selectedId)}
                      </div>
                      <div class="ped-child-item" data-ped-branch="altesse-royale">
                        ${renderHorseButton('altesse-royale', selectedId)}
                      </div>
                    </div>
                  </div>
                </div>

                <div class="ped-child-item" data-ped-branch="katsumi-echo">
                  <div class="ped-branch ped-branch--parent">
                    <div class="ped-node-slot ped-node-slot--has-children" data-ped-slot="katsumi-echo">
                      ${renderHorseButton('katsumi-echo', selectedId)}
                    </div>
                    <div class="ped-children">
                      <div class="ped-child-item" data-ped-branch="chalet">
                        ${renderHorseButton('chalet', selectedId)}
                      </div>
                      <div class="ped-child-item" data-ped-branch="high-frame">
                        ${renderHorseButton('high-frame', selectedId)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="ped-section" data-ped-section="humans">
          <div class="ped-section-bar">
            <h4 class="ped-section-label">02 // Key Human Connections — Ritto &amp; Hidaka</h4>
          </div>
          <div class="ped-humans-grid">
            ${HUMANS_ORDER.map((id) => renderHumanButton(id, selectedId)).join('')}
          </div>
        </div>

        <article class="ped-readout" data-ped-readout aria-live="polite">
          ${renderReadoutInner(selectedId)}
        </article>
      </section>
    `;

    const readoutEl = root.querySelector('[data-ped-readout]');
    const pedigreeSection = root.querySelector('[data-ped-section="pedigree"]');
    const humansSection = root.querySelector('[data-ped-section="humans"]');

    function updateLineageHighlights() {
      const activeNode = NODES[selectedId];
      const pathSet = new Set(activeNode ? activeNode.lineagePath : []);

      root.querySelectorAll('[data-ped-slot]').forEach((el) => {
        const slotId = el.getAttribute('data-ped-slot');
        const active = pathSet.has(slotId) && pathSet.size > 1;
        el.classList.toggle('is-lineage', active);
      });

      root.querySelectorAll('[data-ped-branch]').forEach((el) => {
        const branchId = el.getAttribute('data-ped-branch');
        el.classList.toggle('is-lineage', pathSet.has(branchId));
      });
    }

    function selectNode(nextId) {
      if (!NODES[nextId]) return;
      selectedId = nextId;

      root.querySelectorAll('[data-ped-node]').forEach((btn) => {
        const isCurrent = btn.getAttribute('data-ped-node') === selectedId;
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });

      updateLineageHighlights();

      if (readoutEl) {
        readoutEl.innerHTML = renderReadoutInner(selectedId);
        readoutEl.style.animation = 'none';
        void readoutEl.offsetWidth;
        readoutEl.style.animation = '';
      }
    }

    function setView(view) {
      activeView = view;
      root.querySelectorAll('[data-ped-view]').forEach((btn) => {
        const isCurrent = btn.getAttribute('data-ped-view') === activeView;
        btn.setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      });

      if (pedigreeSection) {
        pedigreeSection.hidden = activeView === 'humans';
      }
      if (humansSection) {
        humansSection.hidden = activeView === 'pedigree';
      }

      if (activeView === 'humans' && NODES[selectedId]?.kind !== 'human') {
        selectNode('tameo-toyama');
      } else if (activeView === 'pedigree' && NODES[selectedId]?.kind !== 'horse') {
        selectNode('bourbon');
      }
    }

    root.addEventListener('click', (event) => {
      const nodeBtn = event.target.closest('[data-ped-node]');
      if (nodeBtn && root.contains(nodeBtn)) {
        const id = nodeBtn.getAttribute('data-ped-node');
        playClickSfx();
        selectNode(id);
        return;
      }

      const viewBtn = event.target.closest('[data-ped-view]');
      if (viewBtn && root.contains(viewBtn)) {
        const view = viewBtn.getAttribute('data-ped-view');
        playClickSfx();
        setView(view);
      }
    });

    updateLineageHighlights();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPedigreeTree);
  } else {
    initPedigreeTree();
  }
})();
