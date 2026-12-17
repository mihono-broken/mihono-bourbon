(function () {
  'use strict';

  const ROOT_ID = 'fan-shrine-root';
  const STORAGE_ENTRIES_KEY = 'mb_shrine_entries_v1';
  const STORAGE_TORCHES_KEY = 'mb_shrine_torches';
  const STORAGE_TRAINER_KEY = 'mb_trainer_name';
  const SEED_TORCH_COUNT = 1992;
  const MAX_MESSAGE_LEN = 240;
  const MAX_AUTHOR_LEN = 32;

  const TAGS = ['TRIBUTE', 'RACE PREP', 'BIRTHDAY WISH', 'APPLIANCE REPORT'];
  const TAG_CLASS_MAP = {
    TRIBUTE: 'fs-tag--tribute',
    'RACE PREP': 'fs-tag--race-prep',
    'BIRTHDAY WISH': 'fs-tag--birthday-wish',
    'APPLIANCE REPORT': 'fs-tag--appliance-report',
  };

  const SEED_ENTRIES = [
    {
      id: 'seed-tracen-trainer',
      author: 'Tracen Trainer',
      tag: 'TRIBUTE',
      message:
        'From the undefeated 1992 Classic Double Crown to every hillside sprint since—thank you, Mihono Bourbon (1989–2017). Precision built the Cyborg, but pure heart carried every furlong.',
      createdAt: '1992-05-31T06:40:00.000Z',
      pinned: true,
      isUser: false,
    },
    {
      id: 'seed-rice-shower',
      author: 'Rice Shower',
      tag: 'RACE PREP',
      message:
        'Bourbon-san... chasing your silhouette down the Kyoto stretch taught me how to keep running without looking back. I logged 12km of hill intervals today so I can stand beside you again.',
      createdAt: '1992-11-08T06:40:00.000Z',
      pinned: false,
      isUser: false,
    },
    {
      id: 'seed-nishino-flower',
      author: 'Nishino Flower',
      tag: 'APPLIANCE REPORT',
      message:
        'Notice for Master: Bourbon-san gently pressed "Start" on the dorm carrot steamer for her April 25 celebration and it emitted sparks again. No injuries! I brought chilled carrots and fresh tulips instead.',
      createdAt: '2025-04-25T03:00:00.000Z',
      pinned: false,
      isUser: false,
    },
  ];

  function playSfx(name) {
    try {
      window.MB?.playSfx?.(name);
    } catch (_) {
      // Ignore SFX errors if host audio context is unavailable.
    }
  }

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage quota / privacy mode errors.
    }
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function createFlameSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('fs-torch-flame');

    const path = document.createElementNS(ns, 'path');
    path.setAttribute(
      'd',
      'M12.8 2.3c.2 2.4-.9 4.2-2.3 5.7-1.2 1.3-2.5 2.7-2.5 4.8 0 2.3 1.8 4.2 4 4.2 2.3 0 4.2-1.9 4.2-4.4 0-1.9-.9-3.6-2-4.8-.1 1.4-.9 2.4-1.9 2.9.6-1.5.9-3.4.5-5.6-.1-.8-.3-1.8 0-2.8zM12 22c-4.4 0-7.5-3.2-7.5-7.4 0-3.2 1.8-5.7 3.7-7.7 1.6-1.7 3.2-3.4 3.4-5.9.1-.6.8-.9 1.3-.5 2.4 1.9 4.2 4.7 4.7 7.8.4-.5.7-1.1.9-1.8.2-.6 1-.7 1.4-.2 1.1 1.5 1.6 3.5 1.6 5.6C21.5 18.2 17.5 22 12 22z'
    );
    svg.appendChild(path);
    return svg;
  }

  function loadTorchCount() {
    const raw = safeGetStorage(STORAGE_TORCHES_KEY);
    const parsed = raw === null ? NaN : Number.parseInt(raw, 10);
    if (Number.isFinite(parsed) && parsed >= SEED_TORCH_COUNT) {
      return parsed;
    }
    safeSetStorage(STORAGE_TORCHES_KEY, String(SEED_TORCH_COUNT));
    return SEED_TORCH_COUNT;
  }

  function saveTorchCount(count) {
    safeSetStorage(STORAGE_TORCHES_KEY, String(count));
  }

  function normalizeEntry(item, fallbackIdx) {
    if (!item || typeof item !== 'object') return null;
    const message = String(item.message || '').trim().slice(0, MAX_MESSAGE_LEN);
    if (!message) return null;
    const author = String(item.author || 'Master').trim().slice(0, MAX_AUTHOR_LEN) || 'Master';
    const tag = TAGS.includes(item.tag) ? item.tag : 'TRIBUTE';
    const createdAt =
      typeof item.createdAt === 'string' && !Number.isNaN(Date.parse(item.createdAt))
        ? item.createdAt
        : new Date().toISOString();
    return {
      id: typeof item.id === 'string' && item.id ? item.id : `entry-${Date.now()}-${fallbackIdx}`,
      author,
      tag,
      message,
      createdAt,
      pinned: Boolean(item.pinned),
      isUser: Boolean(item.isUser),
    };
  }

  function loadEntries() {
    const raw = safeGetStorage(STORAGE_ENTRIES_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const normalized = parsed
            .map((item, idx) => normalizeEntry(item, idx))
            .filter(Boolean);
          if (normalized.length > 0) {
            return normalized;
          }
        }
      } catch (_) {
        // Fall back to seed entries on invalid JSON.
      }
    }
    const seeded = SEED_ENTRIES.map((e) => ({ ...e }));
    saveEntries(seeded);
    return seeded;
  }

  function saveEntries(entries) {
    safeSetStorage(STORAGE_ENTRIES_KEY, JSON.stringify(entries));
  }

  function getDefaultTrainerName() {
    const saved = safeGetStorage(STORAGE_TRAINER_KEY);
    const trimmed = saved ? saved.trim() : '';
    return trimmed ? trimmed.slice(0, MAX_AUTHOR_LEN) : 'Master';
  }

  function formatTimestamp(isoString) {
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'LOGGED';
    try {
      return d.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
      });
    } catch (_) {
      return isoString.slice(0, 10);
    }
  }

  function initShrine() {
    const root = document.getElementById(ROOT_ID);
    if (!root || root.dataset.fsInitialized === 'true') return;
    root.dataset.fsInitialized = 'true';

    let torchCount = loadTorchCount();
    let entries = loadEntries();
    let activeFilter = 'ALL';
    let pendingDeleteId = null;
    let pendingDeleteTimer = null;
    let igniteTimer = null;

    // Clear mount node safely
    while (root.firstChild) {
      root.removeChild(root.firstChild);
    }

    const shell = el('section', 'fs-shell');
    shell.setAttribute('aria-label', "Master's Logbook and Dedication Shrine");

    // --- Header ---
    const header = el('header', 'fs-header');
    const titleWrap = el('div');

    const kicker = el('p', 'fs-kicker');
    kicker.appendChild(el('span', 'fs-kicker-dot'));
    kicker.appendChild(document.createTextNode("MASTER'S LOGBOOK // DEDICATION SHRINE"));

    const title = el('h2', 'fs-title', 'MIHONO BOURBON MEMORIAL & TRAINER LOG');
    const subtitle = el(
      'p',
      'fs-subtitle',
      'Light a virtual turf torch and transmit a log entry honoring both Tracen’s Cyborg and the legendary 1992 undefeated Classic Double Crown champion.'
    );

    titleWrap.append(kicker, title, subtitle);

    const memorial = el('div', 'fs-memorial-pill');
    memorial.append(
      el('span', 'fs-memorial-jp', 'ミホノブルボン // 栗毛のサイボーグ'),
      el('span', 'fs-memorial-dates', '1989.04.25 – 2017.02.22 • 8 STARTS 7 WINS')
    );

    header.append(titleWrap, memorial);

    // --- Virtual Turf Torch / Offering Bar ---
    const torchBar = el('div', 'fs-torch-bar');
    const torchInfo = el('div', 'fs-torch-info');

    const torchEmblem = el('div', 'fs-torch-emblem');
    torchEmblem.appendChild(createFlameSvg());
    const emberLayer = el('div', 'fs-ember-layer');
    emberLayer.setAttribute('aria-hidden', 'true');
    torchEmblem.appendChild(emberLayer);

    const torchCopy = el('div', 'fs-torch-copy');
    const torchLabel = el('p', 'fs-torch-label', 'VIRTUAL TURF TORCH // OFFERING COUNTER');
    const torchCountRow = el('div', 'fs-torch-count-row');
    const torchCountEl = el('span', 'fs-torch-count', torchCount.toLocaleString());
    const torchUnitEl = el('span', 'fs-torch-unit', 'turf torches lit since 1992');
    torchCountRow.append(torchCountEl, torchUnitEl);

    const torchFeedback = el(
      'p',
      'fs-torch-feedback',
      'Tap to ignite an ember in tribute to the Chestnut Cyborg.'
    );
    torchFeedback.setAttribute('aria-live', 'polite');

    torchCopy.append(torchLabel, torchCountRow, torchFeedback);
    torchInfo.append(torchEmblem, torchCopy);

    const torchBtn = el('button', 'fs-torch-btn', 'Light Turf Torch');
    torchBtn.type = 'button';

    torchBar.append(torchInfo, torchBtn);

    // --- Main 2-Column Grid ---
    const grid = el('div', 'fs-grid');

    // Left: Compose Form Card
    const composeCard = el('div', 'fs-card');
    const composeHead = el('div', 'fs-card-head');
    composeHead.append(
      el('h3', 'fs-card-title', 'Transmit Log Entry'),
      el('span', 'fs-card-code', 'TX // 240 MAX')
    );

    const form = el('form', 'fs-form');
    form.setAttribute('novalidate', 'novalidate');

    // Callsign Field
    const authorField = el('div', 'fs-field');
    const authorLabel = el('label', 'fs-label', 'Trainer Callsign');
    authorLabel.htmlFor = 'fs-author-input';
    const authorInput = el('input', 'fs-input');
    authorInput.id = 'fs-author-input';
    authorInput.type = 'text';
    authorInput.maxLength = MAX_AUTHOR_LEN;
    authorInput.placeholder = 'Master';
    authorInput.value = getDefaultTrainerName();
    authorField.append(authorLabel, authorInput);

    // Tag Field
    const tagField = el('div', 'fs-field');
    const tagLabel = el('label', 'fs-label', 'Transmission Tag');
    tagLabel.htmlFor = 'fs-tag-select';
    const tagSelect = el('select', 'fs-select');
    tagSelect.id = 'fs-tag-select';
    TAGS.forEach((tag) => {
      const opt = el('option', '', tag);
      opt.value = tag;
      tagSelect.appendChild(opt);
    });
    tagField.append(tagLabel, tagSelect);

    // Message Field
    const msgField = el('div', 'fs-field');
    const msgLabelRow = el('div', 'fs-label-row');
    const msgLabel = el('label', 'fs-label', 'Log Message');
    msgLabel.htmlFor = 'fs-message-input';
    const charCounter = el('span', 'fs-char-count', `0 / ${MAX_MESSAGE_LEN}`);
    msgLabelRow.append(msgLabel, charCounter);

    const msgInput = el('textarea', 'fs-textarea');
    msgInput.id = 'fs-message-input';
    msgInput.maxLength = MAX_MESSAGE_LEN;
    msgInput.rows = 4;
    msgInput.placeholder =
      'Leave a tribute, training report, April 25 wish, or dorm appliance incident...';
    msgField.append(msgLabelRow, msgInput);

    const submitBtn = el('button', 'fs-submit-btn', 'Transmit Entry');
    submitBtn.type = 'submit';

    const formStatus = el('p', 'fs-form-status', '');
    formStatus.setAttribute('aria-live', 'polite');

    form.append(authorField, tagField, msgField, submitBtn, formStatus);
    composeCard.append(composeHead, form);

    // Right: Logbook Feed Card
    const feedCard = el('div', 'fs-card');
    const feedTop = el('div', 'fs-feed-top');
    const feedTitle = el('h3', 'fs-card-title', 'Logbook Feed');
    const exportBtn = el('button', 'fs-export-btn', 'Export Logbook');
    exportBtn.type = 'button';
    feedTop.append(feedTitle, exportBtn);

    const filterBar = el('div', 'fs-filters');
    filterBar.setAttribute('role', 'tablist');
    filterBar.setAttribute('aria-label', 'Filter logbook entries by tag');

    const entriesList = el('div', 'fs-entries');
    entriesList.setAttribute('aria-live', 'polite');

    feedCard.append(feedTop, filterBar, entriesList);
    grid.append(composeCard, feedCard);
    shell.append(header, torchBar, grid);
    root.appendChild(shell);

    // --- Helper UI Functions ---
    function setStatus(message, isError) {
      formStatus.textContent = message;
      formStatus.classList.toggle('is-error', Boolean(isError));
    }

    function updateCharCounter() {
      const len = msgInput.value.length;
      charCounter.textContent = `${len} / ${MAX_MESSAGE_LEN}`;
      charCounter.classList.toggle('is-warn', len >= 200 && len < MAX_MESSAGE_LEN);
      charCounter.classList.toggle('is-max', len >= MAX_MESSAGE_LEN);
    }

    function spawnEmbers() {
      const reducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducedMotion) return;

      for (let i = 0; i < 7; i += 1) {
        const spark = el('span', 'fs-ember');
        const dx = Math.round((Math.random() - 0.5) * 64);
        const dy = -Math.round(28 + Math.random() * 34);
        spark.style.setProperty('--fs-dx', `${dx}px`);
        spark.style.setProperty('--fs-dy', `${dy}px`);
        spark.style.animationDelay = `${i * 40}ms`;
        emberLayer.appendChild(spark);
        window.setTimeout(() => {
          if (spark.parentNode) spark.parentNode.removeChild(spark);
        }, 1000 + i * 40);
      }
    }

    function renderFilters() {
      while (filterBar.firstChild) {
        filterBar.removeChild(filterBar.firstChild);
      }

      const counts = { ALL: entries.length };
      TAGS.forEach((t) => {
        counts[t] = 0;
      });
      entries.forEach((entry) => {
        if (Object.prototype.hasOwnProperty.call(counts, entry.tag)) {
          counts[entry.tag] += 1;
        }
      });

      const filterOptions = [{ key: 'ALL', label: 'All' }].concat(
        TAGS.map((t) => ({ key: t, label: t }))
      );

      filterOptions.forEach((opt) => {
        const btn = el('button', 'fs-filter-btn');
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        const isActive = activeFilter === opt.key;
        btn.setAttribute('aria-selected', String(isActive));
        if (isActive) btn.classList.add('is-active');

        btn.appendChild(document.createTextNode(opt.label));
        btn.appendChild(el('span', 'fs-filter-count', String(counts[opt.key] || 0)));

        btn.addEventListener('click', () => {
          if (activeFilter === opt.key) return;
          activeFilter = opt.key;
          playSfx('click');
          renderFilters();
          renderEntries();
        });

        filterBar.appendChild(btn);
      });
    }

    function renderEntries() {
      while (entriesList.firstChild) {
        entriesList.removeChild(entriesList.firstChild);
      }

      const filtered = entries
        .filter((entry) => activeFilter === 'ALL' || entry.tag === activeFilter)
        .slice()
        .sort((a, b) => {
          if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
          return Date.parse(b.createdAt) - Date.parse(a.createdAt);
        });

      if (filtered.length === 0) {
        const empty = el(
          'div',
          'fs-empty',
          'No log entries match this filter yet. Transmit the first entry from the console.'
        );
        entriesList.appendChild(empty);
        return;
      }

      filtered.forEach((entry) => {
        const card = el('article', 'fs-entry');
        if (entry.pinned) card.classList.add('is-pinned');

        const head = el('div', 'fs-entry-head');
        const meta = el('div', 'fs-entry-meta');

        meta.appendChild(el('span', 'fs-author', entry.author));

        const tagClass = TAG_CLASS_MAP[entry.tag] || 'fs-tag--tribute';
        meta.appendChild(el('span', `fs-tag ${tagClass}`, entry.tag));

        if (entry.pinned) {
          meta.appendChild(el('span', 'fs-pin-badge', '★ PINNED'));
        }

        const actions = el('div', 'fs-entry-actions');

        const pinBtn = el('button', 'fs-action-btn', entry.pinned ? '★ Starred' : '☆ Star');
        pinBtn.type = 'button';
        pinBtn.setAttribute('aria-pressed', String(entry.pinned));
        if (entry.pinned) pinBtn.classList.add('is-pinned');
        pinBtn.addEventListener('click', () => {
          entry.pinned = !entry.pinned;
          saveEntries(entries);
          playSfx('click');
          renderEntries();
        });
        actions.appendChild(pinBtn);

        if (entry.isUser) {
          const isConfirming = pendingDeleteId === entry.id;
          const delBtn = el(
            'button',
            'fs-action-btn fs-action-btn--delete',
            isConfirming ? 'Confirm?' : 'Delete'
          );
          delBtn.type = 'button';
          if (isConfirming) delBtn.classList.add('is-confirming');

          delBtn.addEventListener('click', () => {
            if (pendingDeleteId !== entry.id) {
              pendingDeleteId = entry.id;
              if (pendingDeleteTimer) window.clearTimeout(pendingDeleteTimer);
              pendingDeleteTimer = window.setTimeout(() => {
                pendingDeleteId = null;
                renderEntries();
              }, 3500);
              playSfx('click');
              renderEntries();
              return;
            }

            if (pendingDeleteTimer) window.clearTimeout(pendingDeleteTimer);
            pendingDeleteId = null;
            entries = entries.filter((item) => item.id !== entry.id);
            saveEntries(entries);
            playSfx('click');
            setStatus('Log entry removed from local memory.', false);
            renderFilters();
            renderEntries();
          });

          actions.appendChild(delBtn);
        }

        head.append(meta, actions);

        const body = el('p', 'fs-entry-body', entry.message);

        const foot = el('div', 'fs-entry-foot');
        foot.append(
          el('span', '', entry.isUser ? 'LOCAL TRANSMISSION' : 'ARCHIVE RECORD'),
          el('time', '', formatTimestamp(entry.createdAt))
        );

        card.append(head, body, foot);
        entriesList.appendChild(card);
      });
    }

    // --- Event Listeners ---
    torchBtn.addEventListener('click', () => {
      torchCount += 1;
      saveTorchCount(torchCount);
      torchCountEl.textContent = torchCount.toLocaleString();
      torchFeedback.textContent = `Torch #${torchCount.toLocaleString()} lit — Turf embers glowing for Mihono Bourbon.`;

      torchEmblem.classList.remove('is-ignited');
      void torchEmblem.offsetWidth;
      torchEmblem.classList.add('is-ignited');
      if (igniteTimer) window.clearTimeout(igniteTimer);
      igniteTimer = window.setTimeout(() => {
        torchEmblem.classList.remove('is-ignited');
      }, 650);

      spawnEmbers();
      playSfx('salute');
    });

    tagSelect.addEventListener('change', () => {
      playSfx('click');
    });

    msgInput.addEventListener('input', updateCharCounter);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const rawMsg = msgInput.value.trim();
      if (!rawMsg) {
        setStatus('Mission halted: please enter a message before transmitting.', true);
        msgInput.focus();
        return;
      }

      const callsign = authorInput.value.trim().slice(0, MAX_AUTHOR_LEN) || 'Master';
      const selectedTag = TAGS.includes(tagSelect.value) ? tagSelect.value : 'TRIBUTE';

      const newEntry = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        author: callsign,
        tag: selectedTag,
        message: rawMsg.slice(0, MAX_MESSAGE_LEN),
        createdAt: new Date().toISOString(),
        pinned: false,
        isUser: true,
      };

      entries.unshift(newEntry);
      saveEntries(entries);

      if (activeFilter !== 'ALL' && activeFilter !== selectedTag) {
        activeFilter = 'ALL';
      }

      msgInput.value = '';
      updateCharCounter();
      playSfx('confirm');
      setStatus(`Transmission logged under [${selectedTag}] for ${callsign}.`, false);

      renderFilters();
      renderEntries();
    });

    exportBtn.addEventListener('click', () => {
      const payload = {
        shrine: "Master's Logbook // Dedication Shrine — Mihono Bourbon",
        exportedAt: new Date().toISOString(),
        torches: torchCount,
        entries,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `mihono-bourbon-logbook-${dateStamp}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      playSfx('confirm');
      setStatus(`Exported ${entries.length} logbook entries as JSON.`, false);
    });

    // Initial Render
    updateCharCounter();
    renderFilters();
    renderEntries();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShrine, { once: true });
  } else {
    initShrine();
  }
})();
