(() => {
  'use strict';

  const SKIP_TAGS = new Set([
    'SCRIPT',
    'STYLE',
    'NOSCRIPT',
    'TEXTAREA',
    'CANVAS',
    'TEMPLATE'
  ]);

  const ATTR_ONLY_SKIP_TAGS = new Set(['TEXTAREA', 'CANVAS']);

  const RICH_TAGS = new Set([
    'P',
    'H1',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'LI',
    'BLOCKQUOTE',
    'FIGCAPTION',
    'DD',
    'DT',
    'CAPTION',
    'TD',
    'TH',
    'SUMMARY',
    'SMALL',
    'SPAN',
    'DIV'
  ]);

  const TRANS_ATTRS = ['placeholder', 'title', 'aria-label', 'aria-valuetext', 'alt', 'data-title', 'data-caption'];

  const TITLE_MAP = new Map();
  const RICH_MAP = new Map();
  const TEXT_MAP = new Map();
  const TEXT_MAP_LOWER = new Map();
  const ATTR_MAP = new Map();
  const ATTR_MAP_LOWER = new Map();
  const PATTERNS = [];

  // Original EN snapshots for lossless EN <-> JP toggling
  const origText = new WeakMap();
  const origRich = new WeakMap();
  const origAttrs = new WeakMap();
  let origTitle = null;

  // Track translated nodes so restoreToEn() is O(translated) instead of full scan
  const translatedRichSet = new Set();
  const translatedTextSet = new Set();
  const translatedAttrSet = new Set();

  let observer = null;
  let isApplying = false;
  let pendingNodes = new Set();
  let flushScheduled = false;

  function isJpMode() {
    return document.documentElement.dataset.langMode === 'jp';
  }

  function normStr(str) {
    return String(str || '').replace(/\s+/g, ' ').trim();
  }

  function hasLatin(str) {
    return /[A-Za-z]/.test(str);
  }

  function shouldSkipElement(el) {
    if (!el || el.nodeType !== 1) return true;
    const tag = el.tagName ? el.tagName.toUpperCase() : '';
    if (SKIP_TAGS.has(tag)) return true;
    if (
      el.hasAttribute('data-i18n-skip') ||
      el.hasAttribute('data-i18n-native') ||
      el.classList.contains('ff-block') ||
      el.classList.contains('ff-shell') ||
      el.id === 'fun-facts-root' ||
      el.id === 'fun-facts-spotlight-root' ||
      el.classList.contains('vd-quote-en') ||
      el.id === 'lang-toggle-btn'
    ) {
      return true;
    }
    return false;
  }

  function shouldTranslateAttrsEvenIfSkipped(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName ? el.tagName.toUpperCase() : '';
    return ATTR_ONLY_SKIP_TAGS.has(tag) || el.id === 'lang-toggle-btn';
  }

  function isInsideSkipped(node) {
    let cur = node && node.nodeType === 1 ? node : node?.parentElement;
    while (cur && cur !== document.documentElement) {
      if (shouldSkipElement(cur)) return true;
      if (cur.matches && cur.matches('.desktop-nav a, .mobile-nav a')) return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function applyPatternRule(rawNorm, rule, depth) {
    if (!rule.re.test(rawNorm)) return null;
    const replaced = rawNorm.replace(rule.re, (...args) => {
      const groups = args.slice(1, -2);
      return rule.replace.replace(/\$(\d+)/g, (tok, idxStr) => {
        const idx = Number(idxStr) - 1;
        const val = groups[idx];
        if (val === undefined) return tok;
        if (depth < 1 && hasLatin(val)) {
          const translatedGroup = translateTextValue(normStr(val), depth + 1);
          if (translatedGroup) return translatedGroup;
        }
        return val;
      });
    });
    return replaced !== rawNorm ? replaced : null;
  }

  function translateTextValue(rawNorm, depth = 0) {
    if (!rawNorm || !hasLatin(rawNorm)) return null;

    if (TEXT_MAP.has(rawNorm)) {
      return TEXT_MAP.get(rawNorm);
    }

    const lower = rawNorm.toLowerCase();
    if (TEXT_MAP_LOWER.has(lower)) {
      return TEXT_MAP_LOWER.get(lower);
    }

    for (let i = 0; i < PATTERNS.length; i += 1) {
      const replaced = applyPatternRule(rawNorm, PATTERNS[i], depth);
      if (replaced) return replaced;
    }

    return null;
  }

  function translateAttrValue(rawNorm) {
    if (!rawNorm || !hasLatin(rawNorm)) return null;
    if (ATTR_MAP.has(rawNorm)) return ATTR_MAP.get(rawNorm);
    if (TEXT_MAP.has(rawNorm)) return TEXT_MAP.get(rawNorm);
    const lower = rawNorm.toLowerCase();
    if (ATTR_MAP_LOWER.has(lower)) return ATTR_MAP_LOWER.get(lower);
    if (TEXT_MAP_LOWER.has(lower)) return TEXT_MAP_LOWER.get(lower);
    for (let i = 0; i < PATTERNS.length; i += 1) {
      const replaced = applyPatternRule(rawNorm, PATTERNS[i], 0);
      if (replaced) return replaced;
    }
    return null;
  }

  function translateTitle() {
    if (origTitle === null) {
      origTitle = document.title;
    }
    const norm = normStr(origTitle);
    const jpTitle = TITLE_MAP.get(norm) || translateTextValue(norm);
    if (jpTitle) {
      document.title = jpTitle;
    }
  }

  function restoreTitle() {
    if (origTitle !== null) {
      document.title = origTitle;
    }
  }

  function translateElementAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    if (shouldSkipElement(el) && !shouldTranslateAttrsEvenIfSkipped(el)) return;
    let map = origAttrs.get(el);

    for (let i = 0; i < TRANS_ATTRS.length; i += 1) {
      const attr = TRANS_ATTRS[i];
      if (!el.hasAttribute(attr)) continue;
      const curVal = el.getAttribute(attr);
      if (!curVal) continue;

      const saved = map && map.get(attr);
      if (saved && curVal === saved.jp) continue;

      const norm = normStr(curVal);
      const jpVal = translateAttrValue(norm);
      if (jpVal && jpVal !== norm) {
        if (!map) {
          map = new Map();
          origAttrs.set(el, map);
        }
        map.set(attr, { en: curVal, jp: jpVal });
        el.setAttribute(attr, jpVal);
        translatedAttrSet.add(el);
      } else if (saved && curVal !== saved.jp) {
        map.delete(attr);
        if (map.size === 0) {
          origAttrs.delete(el);
          translatedAttrSet.delete(el);
        }
      }
    }
  }

  function tryTranslateRichElement(el) {
    if (!el || el.nodeType !== 1) return false;
    const tag = el.tagName ? el.tagName.toUpperCase() : '';
    if (!RICH_TAGS.has(tag)) return false;
    if (el.childElementCount === 0) return false;
    if (shouldSkipElement(el)) return false;
    // Never replace innerHTML of containers with interactive controls
    if (el.querySelector('a, button, input, select, textarea, canvas, video, audio, iframe')) {
      return false;
    }

    const saved = origRich.get(el);
    if (saved && el.innerHTML === saved.jp) return true;

    const norm = normStr(el.innerHTML);
    const jpHtml = RICH_MAP.get(norm);
    if (jpHtml) {
      origRich.set(el, { en: el.innerHTML, jp: jpHtml });
      el.innerHTML = jpHtml;
      translatedRichSet.add(el);
      return true;
    }
    if (saved && el.innerHTML !== saved.jp) {
      origRich.delete(el);
      translatedRichSet.delete(el);
    }
    return false;
  }

  function translateTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const raw = node.nodeValue;
    const saved = origText.get(node);
    if (!raw || !hasLatin(raw)) {
      if (saved && raw !== saved.jp) {
        origText.delete(node);
        translatedTextSet.delete(node);
      }
      return;
    }

    if (saved && raw === saved.jp) return;

    const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!match) return;
    const [, lead, core, trail] = match;
    const norm = core.replace(/\s+/g, ' ');
    const jp = translateTextValue(norm);
    if (jp && jp !== norm) {
      const nextVal = `${lead}${jp}${trail}`;
      origText.set(node, { en: raw, jp: nextVal });
      node.nodeValue = nextVal;
      translatedTextSet.add(node);
    } else if (saved && raw !== saved.jp) {
      origText.delete(node);
      translatedTextSet.delete(node);
    }
  }

  function translateSubtree(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      if (!isInsideSkipped(root)) {
        translateTextNode(root);
      }
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 11) return;
    if (root.nodeType === 1 && isInsideSkipped(root)) return;

    const stack = [root];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (!cur) continue;

      if (cur.nodeType === 3) {
        translateTextNode(cur);
        continue;
      }

      if (cur.nodeType === 1) {
        if (cur.matches && cur.matches('.desktop-nav a, .mobile-nav a')) continue;
        if (shouldSkipElement(cur)) {
          if (shouldTranslateAttrsEvenIfSkipped(cur)) {
            translateElementAttrs(cur);
          }
          continue;
        }

        translateElementAttrs(cur);

        if (tryTranslateRichElement(cur)) {
          // Entire innerHTML translated as one unit; skip walking its children
          continue;
        }
      }

      const children = cur.childNodes;
      for (let i = children.length - 1; i >= 0; i -= 1) {
        stack.push(children[i]);
      }
    }
  }

  function applyJp(root = document.body) {
    if (!root) return;
    isApplying = true;
    try {
      document.documentElement.setAttribute('lang', 'ja');
      translateTitle();
      translateSubtree(root);
    } finally {
      isApplying = false;
    }
  }

  function restoreEn() {
    isApplying = true;
    try {
      document.documentElement.setAttribute('lang', 'en');
      restoreTitle();

      translatedRichSet.forEach((el) => {
        const saved = origRich.get(el);
        if (saved && el.isConnected) {
          el.innerHTML = saved.en;
        }
        origRich.delete(el);
      });
      translatedRichSet.clear();

      translatedTextSet.forEach((node) => {
        const saved = origText.get(node);
        if (saved && node.isConnected) {
          node.nodeValue = saved.en;
        }
        origText.delete(node);
      });
      translatedTextSet.clear();

      translatedAttrSet.forEach((el) => {
        const map = origAttrs.get(el);
        if (map && el.isConnected) {
          map.forEach((saved, attr) => {
            el.setAttribute(attr, saved.en);
          });
        }
        origAttrs.delete(el);
      });
      translatedAttrSet.clear();
    } finally {
      isApplying = false;
    }
  }

  function pruneDetached() {
    translatedRichSet.forEach((el) => { if (!el.isConnected) translatedRichSet.delete(el); });
    translatedTextSet.forEach((n) => { if (!n.isConnected) translatedTextSet.delete(n); });
    translatedAttrSet.forEach((el) => { if (!el.isConnected) translatedAttrSet.delete(el); });
  }

  function scheduleFlush() {
    if (flushScheduled) return;
    flushScheduled = true;
    const run = () => {
      flushScheduled = false;
      if (!isJpMode()) {
        pendingNodes.clear();
        return;
      }
      const batch = Array.from(pendingNodes);
      pendingNodes.clear();
      isApplying = true;
      try {
        for (let i = 0; i < batch.length; i += 1) {
          const target = batch[i];
          if (target && target.isConnected) {
            translateSubtree(target);
          }
        }
        if (translatedTextSet.size > 400) {
          pruneDetached();
        }
      } finally {
        isApplying = false;
      }
    };
    if (typeof queueMicrotask === 'function') {
      queueMicrotask(run);
    } else {
      window.setTimeout(run, 0);
    }
  }

  function startObserver() {
    if (observer || !document.body || typeof MutationObserver === 'undefined') return;
    observer = new MutationObserver((mutations) => {
      if (isApplying || !isJpMode()) return;
      for (let i = 0; i < mutations.length; i += 1) {
        const m = mutations[i];
        if (m.type === 'characterData') {
          pendingNodes.add(m.target);
        } else if (m.type === 'attributes') {
          pendingNodes.add(m.target);
        } else if (m.type === 'childList') {
          for (let j = 0; j < m.addedNodes.length; j += 1) {
            pendingNodes.add(m.addedNodes[j]);
          }
        }
      }
      if (pendingNodes.size > 0) {
        scheduleFlush();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: TRANS_ATTRS
    });
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    pendingNodes.clear();
  }

  let jpDataLoaded = false;
  let jpDataPromise = null;

  function ensureJpDataLoaded() {
    if (jpDataLoaded || TEXT_MAP.size > 0) {
      jpDataLoaded = true;
      return Promise.resolve();
    }
    if (jpDataPromise) return jpDataPromise;

    jpDataPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[data-mb-i18n-data]');
      if (existing) {
        existing.addEventListener('load', () => {
          jpDataLoaded = true;
          resolve();
        }, { once: true });
        existing.addEventListener('error', () => {
          jpDataPromise = null;
          resolve();
        }, { once: true });
        return;
      }

      const script = document.createElement('script');
      script.src = 'dist/i18n-jp-data.min.js?v=4';
      script.async = true;
      script.setAttribute('data-mb-i18n-data', '1');
      script.onload = () => {
        jpDataLoaded = true;
        resolve();
      };
      script.onerror = () => {
        jpDataPromise = null;
        resolve();
      };
      document.head.appendChild(script);
    });

    return jpDataPromise;
  }

  function syncMode() {
    if (isJpMode()) {
      if (jpDataLoaded || TEXT_MAP.size > 0) {
        jpDataLoaded = true;
        applyJp(document.body);
        startObserver();
      } else {
        ensureJpDataLoaded().then(() => {
          if (isJpMode()) {
            applyJp(document.body);
            startObserver();
          }
        });
      }
    } else {
      stopObserver();
      restoreEn();
    }
  }

  function register(dict) {
    if (!dict || typeof dict !== 'object') return;

    if (dict.titles && typeof dict.titles === 'object') {
      Object.entries(dict.titles).forEach(([k, v]) => {
        if (k && v) TITLE_MAP.set(normStr(k), v);
      });
    }

    if (dict.rich && typeof dict.rich === 'object') {
      Object.entries(dict.rich).forEach(([k, v]) => {
        if (k && v) RICH_MAP.set(normStr(k), v);
      });
    }

    if (dict.text && typeof dict.text === 'object') {
      Object.entries(dict.text).forEach(([k, v]) => {
        if (!k || !v) return;
        const nk = normStr(k);
        TEXT_MAP.set(nk, v);
        const lk = nk.toLowerCase();
        if (!TEXT_MAP_LOWER.has(lk)) {
          TEXT_MAP_LOWER.set(lk, v);
        }
      });
    }

    if (dict.attrs && typeof dict.attrs === 'object') {
      Object.entries(dict.attrs).forEach(([k, v]) => {
        if (!k || !v) return;
        const nk = normStr(k);
        ATTR_MAP.set(nk, v);
        const lk = nk.toLowerCase();
        if (!ATTR_MAP_LOWER.has(lk)) {
          ATTR_MAP_LOWER.set(lk, v);
        }
      });
    }

    if (Array.isArray(dict.patterns)) {
      dict.patterns.forEach((entry) => {
        if (!entry || !entry.regex || typeof entry.replace !== 'string') return;
        try {
          PATTERNS.push({
            re: new RegExp(entry.regex, entry.flags || ''),
            replace: entry.replace
          });
        } catch (_) {
          // Ignore malformed pattern
        }
      });
    }

    if (document.readyState !== 'loading' && isJpMode()) {
      applyJp(document.body);
      startObserver();
    }
  }

  // Drain any dictionaries queued before engine loaded
  if (Array.isArray(window.__MB_I18N_QUEUE__)) {
    window.__MB_I18N_QUEUE__.forEach((d) => register(d));
    window.__MB_I18N_QUEUE__ = [];
  }

  window.MB_I18N = {
    register,
    translate: (str) => translateTextValue(normStr(str)) || str,
    isJp: isJpMode,
    apply: (root) => {
      if (isJpMode()) applyJp(root || document.body);
    }
  };

  document.addEventListener('mb:langchange', () => {
    syncMode();
  });

  function init() {
    if (isJpMode()) {
      syncMode();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
