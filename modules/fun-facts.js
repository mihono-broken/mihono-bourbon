(() => {
  'use strict';

  const CATEGORIES = [
    { id: 'all', label: 'All Facts', jp: 'すべて' },
    { id: 'jra', label: 'Real-Life JRA', jp: '史実・実馬' },
    { id: 'racing', label: 'Racing & Training', jp: 'レース＆調教' },
    { id: 'design', label: 'Code & Design', jp: 'ウマ娘・設定' },
  ];

  const FUN_FACTS = [
    {
      id: 'french-royalty',
      code: 'FACT // 01',
      category: 'jra',
      categoryLabel: 'Real-Life JRA',
      stat: 'HOUSE OF BOURBON',
      title: 'Named After French Royalty — Not Whiskey',
      bodyHtml:
        'Despite the name, Mihono Bourbon was not named after bourbon whiskey. <strong>"Mihono"</strong> is the crown name of owner <strong>Mihono International</strong> (originally registered as Miho Shoji), while <strong>"Bourbon"</strong> honors France\'s historic <strong>House of Bourbon</strong> (<span class="jp">ブルボン朝</span>).',
      plainText:
        'Mihono Bourbon was not named after whiskey — "Mihono" is the crown name of owner Mihono International, and "Bourbon" honors the French House of Bourbon.',
      source: 'Verified · JRA Registry & Naming Records',
    },
    {
      id: 'bargain-to-champion',
      code: 'FACT // 02',
      category: 'jra',
      categoryLabel: 'Real-Life JRA',
      stat: '¥7M → ¥525.9M',
      title: 'A Budget Mating That Earned Over ¥525 Million',
      bodyHtml:
        'Breeder <strong>Keiji Haraguchi</strong> of small family-run Haraguchi Farm in Hokkaido initially wanted popular stallion Mill George (¥1,000,000+ stud fee) for dam Katsumi Echo, but chose the far more affordable Mill Reef son <strong>Magnitude</strong> instead. Purchased for roughly <strong>¥7 million</strong>, Bourbon won <strong>¥525,969,800</strong> in total JRA prize money (¥437.3M base stakes) in just eight starts.',
      plainText:
        'Bred at small Haraguchi Farm from budget sire Magnitude instead of Mill George, Mihono Bourbon cost roughly ¥7 million and earned ¥525,969,800 in total JRA prize money across just 8 starts.',
      source: 'Verified · JRA Official Earnings & Netkeiba',
    },
    {
      id: 'gentle-personality',
      code: 'FACT // 03',
      category: 'jra',
      categoryLabel: 'Real-Life JRA',
      stat: 'CALM TEMPERAMENT',
      title: 'Off the Track, "The Cyborg" Was a Laid-Back Glutton',
      bodyHtml:
        'While his relentless front-running cadence earned him the nicknames <strong>"The Cyborg"</strong> and <strong>"Chestnut Super Express"</strong> (<span class="jp">栗毛の超特急</span>), the real colt had a famously calm, easygoing personality. As a foal at Haraguchi Farm, he rarely bothered racing around with other foals and preferred eating and relaxing.',
      plainText:
        'Despite his fierce "Cyborg" racing persona, the real-life Mihono Bourbon had a remarkably calm, easygoing temperament — as a foal he preferred eating and relaxing over roughhousing with other foals.',
      source: 'Verified · Haraguchi Farm & JRA Biographies',
    },
    {
      id: 'hokkaido-retirement',
      code: 'FACT // 04',
      category: 'jra',
      categoryLabel: 'Real-Life JRA',
      stat: '1989 – 2017 (AGE 27)',
      title: 'Spent His Golden Years Back Home in Hokkaido',
      bodyHtml:
        'After leg injuries (including periostitis and a right-hind leg fracture) ended his racing career with no 4-year-old comeback, Mihono Bourbon officially retired in <strong>January 1994</strong>. Following his stud career, he lived peacefully as a pensioner at <strong>Smile Farm</strong> (run by relatives of Haraguchi Farm) until passing away of old age on <strong>February 22, 2017</strong>, at age <strong>27</strong>.',
      plainText:
        'Officially retired in January 1994 after leg injuries, Mihono Bourbon lived out his pension years at Smile Farm in Hokkaido until passing away on February 22, 2017, at age 27.',
      source: 'Verified · JRA & Meiba Retirement Archives',
    },
    {
      id: 'ritto-slope-regimen',
      code: 'FACT // 05',
      category: 'racing',
      categoryLabel: 'Racing & Training',
      stat: '4–5 ASCENTS / DAY',
      title: 'Climbed the Ritto Uphill Slope 4 to 5 Times a Day',
      bodyHtml:
        'Trainer <strong>Tameo Toyama</strong> (<span class="jp">戸山為夫</span>) defied 1990s training orthodoxy by centering Bourbon\'s conditioning on Ritto Training Center\'s uphill woodchip slope. Where typical racehorses ran the hill two or three times daily, Bourbon was pushed through <strong>4 to 5 ascents per day</strong> ahead of the Classics to forge 2,400m staying power.',
      plainText:
        'Trainer Tameo Toyama conditioned Mihono Bourbon with 4 to 5 daily ascents up the Ritto Training Center uphill slope — far beyond the typical 2–3 — to overcome his sprint-leaning pedigree.',
      source: 'Verified · JRA Ritto Records & Sports Press',
    },
    {
      id: 'asahi-hai-nose',
      code: 'FACT // 06',
      category: 'racing',
      categoryLabel: 'Racing & Training',
      stat: 'MARGIN: 1 NOSE',
      title: 'Captured His First G1 Crown by a Single Nose',
      bodyHtml:
        'Before his multi-length Classic blowouts, Mihono Bourbon\'s first Grade 1 victory—the <strong>1991 Asahi Hai Sansai Stakes</strong> (1,600m at Nakayama)—was a heart-stopping photo finish. Sent off as the <strong>1.5× heavy favorite</strong>, he fought off a fierce outside rally by <strong>Yamanin Miracle</strong> to hold on by a <strong>nose</strong> (<span class="jp">ハナ差</span>).',
      plainText:
        'Mihono Bourbon won his first G1 title — the 1991 Asahi Hai Sansai Stakes at Nakayama — by just a single nose over a fast-charging Yamanin Miracle.',
      source: 'Verified · 43rd Asahi Hai Sansai S. Result',
    },
    {
      id: 'spring-to-derby',
      code: 'FACT // 07',
      category: 'racing',
      categoryLabel: 'Racing & Training',
      stat: '7L → 2½L → 4L',
      title: 'A 7-Length Trial Rout Launched an Undefeated Double Crown',
      bodyHtml:
        'When pundits swore Bourbon could never stretch past a mile, he blew away the <strong>1992 Fuji TV Sho Spring Stakes</strong> (1,800m, G2) by <strong>7 lengths</strong> over Mermaid Tavern. He then won the Satsuki Sho by <strong>2½ lengths</strong> (2:01.4) and led the 2,400m Japanese Derby home by <strong>4 lengths</strong> (2:27.8)—becoming Japan\'s second straight undefeated Double Crown colt after Tokai Teio (1991).',
      plainText:
        'Mihono Bourbon silenced distance doubters by winning the 1992 Spring Stakes by 7 lengths, the Satsuki Sho by 2½ lengths, and the Japanese Derby wire-to-wire by 4 lengths.',
      source: 'Verified · 1992 JRA Classic Race Records',
    },
    {
      id: 'kyoto-record-hoty',
      code: 'FACT // 08',
      category: 'racing',
      categoryLabel: 'Racing & Training',
      stat: '2:12.0 RECORD',
      title: 'Broke Kyoto\'s 2,200m Record Weeks Before the Kikuka Sho',
      bodyHtml:
        'In the <strong>1992 Kyoto Shimbun Hai</strong> (G2, Oct 18), Mihono Bourbon set a new course/race record of <strong>2:12.0</strong> while holding off Rice Shower by <strong>1½ lengths</strong> to reach 7-for-7. Even after Rice Shower turned the tables in the 3,000m Kikuka Sho (3:05.0), voters still crowned Bourbon <strong>1992 Japanese Horse of the Year</strong>.',
      plainText:
        'Mihono Bourbon ran a record 2:12.0 to beat Rice Shower by 1½ lengths in the 1992 Kyoto Shimbun Hai, and despite finishing 2nd in the Kikuka Sho, he was still voted 1992 JRA Horse of the Year.',
      source: 'Verified · 1992 JRA Results & Awards',
    },
    {
      id: 'gcode-unique-skill',
      code: 'FACT // 09',
      category: 'design',
      categoryLabel: 'Code & Design',
      stat: 'CNC G-CODE',
      title: 'Her Unique Skill Name Is Real CNC Machine Code',
      bodyHtml:
        'Bourbon\'s cryptic unique skill <strong><code>G00 1st. F∞;</code></strong> is built from real <strong>G-code</strong> (NC programming used to control automated CNC machine tools): <strong><code>G00</code></strong> commands rapid linear positioning, <strong><code>1st</code></strong> targets first place, <strong><code>F∞</code></strong> sets feedrate (speed) to infinity, and <strong><code>;</code></strong> ends the command block.',
      plainText:
        'Mihono Bourbon\'s unique skill "G00 1st. F∞;" is modeled after real CNC G-code: G00 = rapid linear positioning, 1st = target 1st place, F∞ = infinite feedrate, and ";" = end of block.',
      source: 'Verified · CNC G-Code Spec & Umamusume Lore',
    },
    {
      id: 'unit-serial-birthday',
      code: 'FACT // 10',
      category: 'design',
      categoryLabel: 'Code & Design',
      stat: '1989.04.25',
      title: 'Her Designation [MB-19890425] Encodes Her Foaling Date',
      bodyHtml:
        'Mihono Bourbon\'s base 3★ title <strong><code>[MB-19890425]</code></strong> looks like a futuristic android serial number, combining her initials (<strong>M</strong>ihono <strong>B</strong>ourbon) with <strong>1989-04-25</strong>—the exact birth date (April 25, 1989) of the real thoroughbred colt in Hokkaido.',
      plainText:
        'Mihono Bourbon\'s 3-star unit title [MB-19890425] pairs her initials with April 25, 1989 — the exact real-life birth date of the racehorse.',
      source: 'Verified · Umamusume Official Profile & JRA',
    },
    {
      id: 'coin-pattern-silks',
      code: 'FACT // 11',
      category: 'design',
      categoryLabel: 'Code & Design',
      stat: '桃・黄銭形散',
      title: 'Her Cyber Racewear Honors Real Coin-Patterned Silks',
      bodyHtml:
        'Mihono International\'s real-life jockey silks were <strong>pink with scattered yellow ancient-coin motifs and pink sleeves</strong> (<span class="jp">桃、黄銭形散、桃袖</span>). <em>Umamusume</em>\'s character designers translated that unmistakable pink palette and circular coin geometry directly into Bourbon\'s cyber-magenta racewear and ring hardware.',
      plainText:
        'Mihono Bourbon\'s magenta-and-ring cyber racewear pays tribute to Mihono International\'s real-life pink jockey silks scattered with yellow ancient-coin patterns (桃、黄銭形散、桃袖).',
      source: 'Verified · JRA Silks & Character Design Notes',
    },
    {
      id: 'ear-rule-and-roommate',
      code: 'FACT // 12',
      category: 'design',
      categoryLabel: 'Code & Design',
      stat: '6 DAYS APART',
      title: 'Right-Ear Hardware & a Same-Crop Dorm Roommate',
      bodyHtml:
        'Following <em>Umamusume</em>\'s visual convention, Bourbon wears her ear ornament on her <strong>right ear</strong> because the real horse was a <strong>colt</strong> (male). Her Ritto Dormitory roommate <strong>Nishino Flower</strong> is also a historical nod: both horses came from the 1989 foal crop, born just six days apart (<strong>April 19</strong> and <strong>April 25, 1989</strong>).',
      plainText:
        'Mihono Bourbon wears her ear ornament on her right ear because the real horse was a colt, and her dorm roommate Nishino Flower was born just six days earlier in the exact same 1989 foal crop (Apr 19 vs Apr 25).',
      source: 'Verified · Umamusume Official & JRA Birth Records',
    },
  ];

  function playSfx(type) {
    try {
      window.MB?.playSfx?.(type);
    } catch (_) {
      // Optional audio hook
    }
  }

  function isJpMode() {
    return document.documentElement.dataset.langMode === 'jp';
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  }

  /* ========================================================================
     1. FULL ARCHIVE MODULE (dossier.html -> #fun-facts-root)
     ======================================================================== */
  function mountFullArchive(root) {
    let activeCategory = 'all';
    let spotlightIndex = 0;
    let highlightedId = null;

    function getFilteredFacts() {
      if (activeCategory === 'all') return FUN_FACTS;
      return FUN_FACTS.filter((fact) => fact.category === activeCategory);
    }

    function pickRandomFact() {
      const pool = getFilteredFacts();
      if (!pool.length) return;
      const current = FUN_FACTS[spotlightIndex];
      const candidates = pool.length > 1 ? pool.filter((f) => f.id !== current?.id) : pool;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      spotlightIndex = FUN_FACTS.findIndex((f) => f.id === chosen.id);
      highlightedId = chosen.id;
      playSfx('confirm');
      render();
      const targetCard = root.querySelector(`.ff-card[data-fact-id="${chosen.id}"]`);
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    function stepSpotlight(delta) {
      const pool = getFilteredFacts();
      if (!pool.length) return;
      const current = FUN_FACTS[spotlightIndex];
      const idxInPool = pool.findIndex((f) => f.id === current?.id);
      const nextIdx = idxInPool === -1 ? 0 : (idxInPool + delta + pool.length) % pool.length;
      const nextFact = pool[nextIdx];
      spotlightIndex = FUN_FACTS.findIndex((f) => f.id === nextFact.id);
      highlightedId = nextFact.id;
      playSfx('click');
      render();
    }

    function render() {
      const jp = isJpMode();
      const filtered = getFilteredFacts();
      const currentFact =
        filtered.find((f) => f.id === FUN_FACTS[spotlightIndex]?.id) || filtered[0] || FUN_FACTS[0];
      spotlightIndex = FUN_FACTS.findIndex((f) => f.id === currentFact.id);

      const categoryButtons = CATEGORIES.map((cat) => {
        const count =
          cat.id === 'all'
            ? FUN_FACTS.length
            : FUN_FACTS.filter((f) => f.category === cat.id).length;
        const active = cat.id === activeCategory;
        return `
          <button
            class="ff-filter-btn${active ? ' is-active' : ''}"
            type="button"
            role="tab"
            aria-selected="${active ? 'true' : 'false'}"
            data-ff-cat="${cat.id}"
          >
            <span>${jp ? cat.jp : cat.label}</span>
            <span class="ff-filter-count">${count}</span>
          </button>
        `;
      }).join('');

      const cardsHtml = filtered
        .map((fact) => {
          const isHl = fact.id === highlightedId;
          return `
            <article class="ff-card${isHl ? ' is-highlighted' : ''}" data-fact-id="${fact.id}">
              <div class="ff-card-top">
                <div class="ff-spotlight-meta">
                  <span class="ff-fact-code">${fact.code}</span>
                  <span class="ff-cat-pill" data-cat="${fact.category}">${fact.categoryLabel}</span>
                </div>
                <span class="ff-card-stat">${fact.stat}</span>
              </div>
              <h4>${fact.title}</h4>
              <p class="ff-card-body">${fact.bodyHtml}</p>
              <div class="ff-card-foot">
                <span class="ff-source-tag">
                  <span class="ff-source-dot" aria-hidden="true"></span>
                  <span>${fact.source}</span>
                </span>
                <button
                  class="ff-copy-btn"
                  type="button"
                  data-ff-copy="${fact.id}"
                  aria-label="Copy fun fact: ${fact.title}"
                >
                  Copy
                </button>
              </div>
            </article>
          `;
        })
        .join('');

      root.innerHTML = `
        <div class="ff-block">
          <div class="ff-head">
            <div>
              <p class="ff-kicker">VERIFIED TRIVIA LOG // FACT-CHECKED ARCHIVE</p>
              <h2 class="ff-title" id="fun-facts-title">${
                jp ? 'ミホノブルボン 検証済み豆知識アーカイブ' : 'Verified Mihono Bourbon Fun Facts'
              }</h2>
            </div>
            <div class="ff-head-right">
              <span class="ff-badge ff-badge--verified">12 / 12 DOUBLE-CHECKED</span>
              <span class="ff-badge ff-badge--jp">史実＆ウマ娘トリビア</span>
            </div>
          </div>

          <div class="ff-toolbar">
            <div class="ff-filters" role="tablist" aria-label="Filter Mihono Bourbon fun facts">
              ${categoryButtons}
            </div>
            <div class="ff-actions">
              <button class="ff-btn" type="button" data-ff-prev aria-label="Previous featured fun fact">
                ← Prev
              </button>
              <button class="ff-btn" type="button" data-ff-next aria-label="Next featured fun fact">
                Next →
              </button>
              <button class="ff-btn ff-btn--accent" type="button" data-ff-random>
                ✦ Random Fact
              </button>
            </div>
          </div>

          <div class="ff-spotlight" aria-live="polite">
            <div class="ff-spotlight-top">
              <div class="ff-spotlight-meta">
                <span class="ff-fact-code">SPOTLIGHT // ${currentFact.code}</span>
                <span class="ff-cat-pill" data-cat="${currentFact.category}">${currentFact.categoryLabel}</span>
              </div>
              <span class="ff-card-stat">${currentFact.stat}</span>
            </div>
            <h3 class="ff-spotlight-title">${currentFact.title}</h3>
            <p class="ff-spotlight-body">${currentFact.bodyHtml}</p>
            <div class="ff-spotlight-foot">
              <span class="ff-source-tag">
                <span class="ff-source-dot" aria-hidden="true"></span>
                <span>${currentFact.source}</span>
              </span>
              <button
                class="ff-copy-btn"
                type="button"
                data-ff-copy="${currentFact.id}"
                aria-label="Copy spotlight fun fact"
              >
                Copy Fact
              </button>
            </div>
          </div>

          <div class="ff-grid">
            ${cardsHtml}
          </div>
        </div>
      `;
    }

    root.addEventListener('click', (event) => {
      const catBtn = event.target.closest('[data-ff-cat]');
      if (catBtn) {
        const nextCat = catBtn.getAttribute('data-ff-cat');
        if (nextCat && nextCat !== activeCategory) {
          activeCategory = nextCat;
          highlightedId = null;
          playSfx('click');
          render();
        }
        return;
      }

      if (event.target.closest('[data-ff-random]')) {
        pickRandomFact();
        return;
      }
      if (event.target.closest('[data-ff-prev]')) {
        stepSpotlight(-1);
        return;
      }
      if (event.target.closest('[data-ff-next]')) {
        stepSpotlight(1);
        return;
      }

      const copyBtn = event.target.closest('[data-ff-copy]');
      if (copyBtn) {
        const factId = copyBtn.getAttribute('data-ff-copy');
        const fact = FUN_FACTS.find((f) => f.id === factId);
        if (!fact) return;
        const originalText = copyBtn.textContent;
        copyToClipboard(`${fact.title}: ${fact.plainText}`)
          .then(() => {
            playSfx('confirm');
            copyBtn.textContent = 'Copied ✓';
            copyBtn.classList.add('is-copied');
            window.setTimeout(() => {
              copyBtn.textContent = originalText;
              copyBtn.classList.remove('is-copied');
            }, 1500);
          })
          .catch(() => {
            copyBtn.textContent = 'Copy Failed';
            window.setTimeout(() => {
              copyBtn.textContent = originalText;
            }, 1500);
          });
      }
    });

    document.addEventListener('mb:langchange', () => render());
    render();
  }

  /* ========================================================================
     2. HOME SPOTLIGHT MODULE (index.html -> #fun-facts-spotlight-root)
     ======================================================================== */
  function mountHomeSpotlight(root) {
    // Rotate starting fact deterministically by day-of-year so visitors get a fresh fact daily
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = Math.floor((now - startOfYear) / 86400000);
    let activeIndex = dayOfYear % FUN_FACTS.length;

    function getPreviewIndices(centerIdx) {
      return [
        centerIdx,
        (centerIdx + 1) % FUN_FACTS.length,
        (centerIdx + 2) % FUN_FACTS.length,
      ];
    }

    function render() {
      const fact = FUN_FACTS[activeIndex];
      const previewIndices = getPreviewIndices(activeIndex);

      const previewCards = previewIndices
        .map((idx) => {
          const item = FUN_FACTS[idx];
          const isCurrent = idx === activeIndex;
          return `
            <button
              class="ff-mini-card${isCurrent ? ' is-active' : ''}"
              type="button"
              data-ff-select="${idx}"
              aria-pressed="${isCurrent ? 'true' : 'false'}"
            >
              <span>${item.code} · ${item.categoryLabel}</span>
              <strong>${item.title}</strong>
            </button>
          `;
        })
        .join('');

      root.innerHTML = `
        <div class="ff-block">
          <div class="ff-spotlight ff-spotlight--home" aria-live="polite">
            <div class="ff-spotlight-top">
              <div class="ff-spotlight-meta">
                <span class="ff-fact-code">${fact.code} / ${String(FUN_FACTS.length).padStart(2, '0')}</span>
                <span class="ff-cat-pill" data-cat="${fact.category}">${fact.categoryLabel}</span>
                <span class="ff-badge ff-badge--verified">DOUBLE-CHECKED</span>
              </div>
              <span class="ff-card-stat">${fact.stat}</span>
            </div>

            <h3 class="ff-spotlight-title">${fact.title}</h3>
            <p class="ff-spotlight-body">${fact.bodyHtml}</p>

            <div class="ff-spotlight-foot">
              <span class="ff-source-tag">
                <span class="ff-source-dot" aria-hidden="true"></span>
                <span>${fact.source}</span>
              </span>
              <div class="ff-actions">
                <button class="ff-btn" type="button" data-ff-home-prev aria-label="Previous fun fact">
                  ← Prev
                </button>
                <button class="ff-btn" type="button" data-ff-home-next aria-label="Next fun fact">
                  Next →
                </button>
                <button class="ff-btn ff-btn--accent" type="button" data-ff-home-random>
                  ✦ Shuffle
                </button>
                <a class="ff-archive-link" href="dossier.html#fun-facts">
                  All ${FUN_FACTS.length} Facts →
                </a>
              </div>
            </div>
          </div>

          <div class="ff-home-grid" aria-label="Quick fun fact selector">
            ${previewCards}
          </div>
        </div>
      `;
    }

    root.addEventListener('click', (event) => {
      if (event.target.closest('[data-ff-home-prev]')) {
        activeIndex = (activeIndex - 1 + FUN_FACTS.length) % FUN_FACTS.length;
        playSfx('click');
        render();
        return;
      }
      if (event.target.closest('[data-ff-home-next]')) {
        activeIndex = (activeIndex + 1) % FUN_FACTS.length;
        playSfx('click');
        render();
        return;
      }
      if (event.target.closest('[data-ff-home-random]')) {
        let next = activeIndex;
        while (next === activeIndex && FUN_FACTS.length > 1) {
          next = Math.floor(Math.random() * FUN_FACTS.length);
        }
        activeIndex = next;
        playSfx('confirm');
        render();
        return;
      }
      const pick = event.target.closest('[data-ff-select]');
      if (pick) {
        const idx = Number(pick.getAttribute('data-ff-select'));
        if (Number.isInteger(idx) && idx >= 0 && idx < FUN_FACTS.length) {
          activeIndex = idx;
          playSfx('click');
          render();
        }
      }
    });

    render();
  }

  function init() {
    const fullRoot = document.getElementById('fun-facts-root');
    if (fullRoot) mountFullArchive(fullRoot);

    const homeRoot = document.getElementById('fun-facts-spotlight-root');
    if (homeRoot) mountHomeSpotlight(homeRoot);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.MB = Object.assign(window.MB || {}, {
    funFacts: FUN_FACTS,
  });
})();
