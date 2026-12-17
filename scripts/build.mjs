#!/usr/bin/env node
/**
 * Reproducible asset code-splitter, bundler & minifier for Mihono Bourbon.
 * Splits page-specific sections of styles.css and app.js into per-page bundles
 * so every page ships only the CSS & JS it actually uses, while keeping all
 * original source files completely intact and standalone.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');

fs.mkdirSync(DIST, { recursive: true });

/* ==================== 1. SECTION SLICERS ==================== */

function parseSections(source, headerRe) {
  const lines = source.split('\n');
  const markers = [];
  lines.forEach((line, idx) => {
    const m = line.match(headerRe);
    if (m) markers.push({ idx, name: m[1].trim() });
  });

  const preamble = markers.length ? lines.slice(0, markers[0].idx).join('\n') : source;
  const sections = markers.map((m, i) => {
    const end = i + 1 < markers.length ? markers[i + 1].idx : lines.length;
    return {
      name: m.name,
      body: lines.slice(m.idx, end).join('\n'),
    };
  });
  return { preamble, sections };
}

// Split styles.css by /* ==================== SECTION ==================== */
const stylesRaw = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const cssParsed = parseSections(stylesRaw, /^\s*\/\* =+ ([^=]+) =+ \*\//);

const CSS_SECTION_TARGET = {
  'SCROLL PROGRESS': 'core',
  'HEADER & NAVIGATION': 'core',
  'SHARED SECTION STYLES': 'core',
  'HERO': 'home',
  'LIVE TELEMETRY & SHRINE RIBBON': 'home',
  'DOSSIER & QUIRKS': 'dossier',
  'APTITUDES & SKILLS': 'aptitudes',
  'TRACEN TRAINING PROTOCOL': 'training',
  'RADAR & UNIQUE SKILLS': 'aptitudes',
  'CAREER CHRONICLE': 'legend',
  'RIVALRY & BONDS': 'rivalry',
  'GALLERY & LIGHTBOX': 'archive',
  'INTERACTIVE MISSION LAB': 'lab',
  'MODULE 03: MASTER CERTIFICATION EXAM': 'lab',
  'MULTIPAGE DIRECTORY, SUBPAGE BAR & PAGER': 'core',
  'FOOTER': 'core',
  'RESPONSIVE BREAKPOINTS': 'responsive',
};

const cssParts = {
  core: [cssParsed.preamble],
  responsive: [],
  home: [],
  dossier: [],
  aptitudes: [],
  training: [],
  legend: [],
  rivalry: [],
  archive: [],
  lab: [],
};

for (const sec of cssParsed.sections) {
  const target = CSS_SECTION_TARGET[sec.name] || 'core';
  cssParts[target].push(sec.body);
}

// Split app.js by   /* ==================== N. SECTION ==================== */
const appRaw = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
// Strip outer IIFE wrapper so slices can be cleanly re-wrapped
const appInner = appRaw
  .replace(/^\(\(\)\s*=>\s*\{\s*'use strict';\s*/, '')
  .replace(/\s*\}\)\(\);\s*$/, '');
const jsParsed = parseSections(appInner, /^\s*\/\* =+ ([^=]+) =+ \*\//);

const JS_SECTION_TARGET = {
  '0. OPT-IN WEB AUDIO CYBER SFX': 'core',
  '1. HERO TELEMETRY CANVAS': 'home',
  '2. SCROLL PROGRESS, NAV SPY & REVEAL': 'core',
  '3. MOBILE NAVIGATION': 'core',
  '4. LIVE BIRTHDAY & SALUTE RIBBON': 'core',
  '5. HERO OUTFIT SWITCHER & TILT': 'home',
  '5B. GROWTH BONUS PROFILE SWITCHER': 'aptitudes',
  '6. SKILL INSPECTOR': 'aptitudes',
  '7. TRACEN TRAINING PROTOCOL BUILD SWITCHER': 'training',
  '8. CAREER LOG FILTERS & ACCORDIONS': 'legend',
  '9. GALLERY FILTERS & LIGHTBOX (SWIPE + ZOOM)': 'archive',
  '10. PACE SIMULATOR v2.0': 'lab',
  '11. MASTER COMMAND TERMINAL': 'lab',
  '12. MODULE 03: MASTER CERTIFICATION EXAM': 'lab',
};

const jsParts = {
  core: [jsParsed.preamble],
  home: [],
  dossier: [],
  aptitudes: [],
  training: [],
  legend: [],
  rivalry: [],
  archive: [],
  lab: [],
};

for (const sec of jsParsed.sections) {
  const target = JS_SECTION_TARGET[sec.name] || 'core';
  jsParts[target].push(sec.body);
}

function wrapCoreApp(chunks) {
  return `(() => {\n  'use strict';\n${chunks.join('\n')}\n})();`;
}

function wrapPageApp(chunks) {
  if (!chunks.length) return '';
  return `(() => {\n  'use strict';\n  const { sfx, prefersReducedMotion, getBirthdayStatus, triggerSalute } = window.MB;\n${chunks.join('\n')}\n})();`;
}

/* ==================== 2. BUNDLE DEFINITIONS ==================== */

const readRel = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const fontsCss = readRel('assets/fonts/fonts.css').replace(
  /url\(['"]\.\/([^'"]+)['"]\)/g,
  "url('../assets/fonts/$1')"
);

const PAGE_EXTRA_CSS = {
  home: ['modules/fun-facts.css'],
  dossier: ['modules/voice-deck.css', 'modules/synth-bgm.css', 'modules/fun-facts.css'],
  aptitudes: ['modules/support-cards.css'],
  training: ['modules/stamina-calc.css', 'modules/career-planner.css'],
  legend: ['modules/pedigree-tree.css', 'modules/course-map.css'],
  rivalry: ['modules/rival-compare.css', 'modules/fan-shrine.css'],
  archive: ['modules/wallpaper-studio.css'],
  lab: ['modules/gate-game.css', 'modules/ritto-drill.css', 'modules/appliance-game.css'],
};

const PAGE_EXTRA_JS = {
  home: ['modules/fun-facts.js'],
  dossier: ['modules/voice-deck.js', 'modules/synth-bgm.js', 'modules/fun-facts.js'],
  aptitudes: ['modules/support-cards.js'],
  training: ['modules/stamina-calc.js', 'modules/career-planner.js'],
  legend: ['modules/pedigree-tree.js', 'modules/course-map.js'],
  rivalry: ['modules/rival-compare.js', 'modules/fan-shrine.js'],
  archive: ['modules/wallpaper-studio.js'],
  lab: [
    'modules/trainer-card.js',
    'modules/gate-game.js',
    'modules/ritto-drill.js',
    'modules/appliance-game.js',
  ],
};

const CSS_OUTPUTS = {
  'core.min.css': [fontsCss, ...cssParts.core, readRel('modules/hud-system.css')].join('\n'),
  'deferred.min.css': [
    readRel('modules/achievements.css'),
    readRel('modules/offline-sw.css'),
  ].join('\n'),
};

for (const [slug, extraFiles] of Object.entries(PAGE_EXTRA_CSS)) {
  // Append shared RESPONSIVE BREAKPOINTS after page-specific styles so cascade matches styles.css identically
  CSS_OUTPUTS[`page-${slug}.min.css`] = [
    ...cssParts[slug],
    ...cssParts.responsive,
    ...extraFiles.map(readRel),
  ].join('\n');
}

const JS_OUTPUTS = {
  'core.min.js': [
    wrapCoreApp(jsParts.core),
    readRel('modules/hud-system.js'),
    readRel('modules/i18n-jp.js'),
    readRel('modules/achievements.js'),
    readRel('modules/offline-sw.js'),
  ].join('\n;\n'),
  'i18n-jp-data.min.js': readRel('modules/i18n-jp-data.js'),
};

for (const [slug, extraFiles] of Object.entries(PAGE_EXTRA_JS)) {
  const parts = [];
  const pageCoreJs = wrapPageApp(jsParts[slug]);
  if (pageCoreJs) parts.push(pageCoreJs);
  for (const f of extraFiles) parts.push(readRel(f));
  JS_OUTPUTS[`page-${slug}.min.js`] = parts.join('\n;\n');
}

/* ==================== 3. MINIFY WITH ESBUILD ==================== */

function minifyWithEsbuild(input, loader) {
  return execFileSync(
    'npx',
    ['--yes', 'esbuild', `--loader=${loader}`, '--minify', '--charset=utf8', '--target=es2020'],
    {
      input,
      encoding: 'utf8',
      maxBuffer: 20 * 1024 * 1024,
    }
  );
}

const fmtKB = (b) => `${(b / 1024).toFixed(1)} KB`;

for (const [outName, src] of Object.entries(CSS_OUTPUTS)) {
  const min = minifyWithEsbuild(src, 'css');
  fs.writeFileSync(path.join(DIST, outName), min);
  const gz = zlib.gzipSync(min, { level: 9 }).length;
  console.log(
    `CSS ${outName.padEnd(24)} ${fmtKB(Buffer.byteLength(src)).padStart(9)} -> ${fmtKB(Buffer.byteLength(min)).padStart(9)} (gzip ${fmtKB(gz).padStart(8)})`
  );
}

for (const [outName, src] of Object.entries(JS_OUTPUTS)) {
  const min = minifyWithEsbuild(src, 'js');
  fs.writeFileSync(path.join(DIST, outName), min);
  const gz = zlib.gzipSync(min, { level: 9 }).length;
  console.log(
    `JS  ${outName.padEnd(24)} ${fmtKB(Buffer.byteLength(src)).padStart(9)} -> ${fmtKB(Buffer.byteLength(min)).padStart(9)} (gzip ${fmtKB(gz).padStart(8)})`
  );
}
