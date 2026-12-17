(() => {
  'use strict';

  const STORAGE_NAME_KEY = 'mb_trainer_name';
  const DEFAULT_TRAINER_NAME = 'MASTER';
  const CARD_WIDTH = 900;
  const CARD_HEIGHT = 520;

  let canvasEl = null;
  let nameInputEl = null;
  let statusEl = null;
  let eventOverride = null;

  function playSfx(name) {
    try {
      window.MB?.playSfx?.(name);
    } catch {
      /* ignore audio errors */
    }
  }

  function readSavedName() {
    try {
      const saved = window.localStorage.getItem(STORAGE_NAME_KEY);
      return saved && saved.trim() ? saved.trim() : DEFAULT_TRAINER_NAME;
    } catch {
      return DEFAULT_TRAINER_NAME;
    }
  }

  function saveTrainerName(name) {
    try {
      window.localStorage.setItem(STORAGE_NAME_KEY, name);
    } catch {
      /* ignore storage errors */
    }
  }

  function injectStyles() {
    if (document.getElementById('mb-trainer-card-styles')) return;
    const style = document.createElement('style');
    style.id = 'mb-trainer-card-styles';
    style.textContent = `
      .mb-trainer-card-studio {
        flex: 1 0 100%;
        width: 100%;
        margin-top: 8px;
        padding-top: 20px;
        border-top: 1px solid var(--line);
        display: grid;
        grid-template-columns: minmax(220px, 280px) minmax(0, 1fr);
        gap: 20px;
        align-items: center;
      }

      .mb-card-controls {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .mb-card-kicker {
        font: 500 11px/1.2 var(--mono);
        letter-spacing: 0.1em;
        color: var(--cyan);
        text-transform: uppercase;
      }

      .mb-card-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }

      .mb-card-field label {
        font: 500 11px/1.2 var(--mono);
        letter-spacing: 0.08em;
        color: var(--muted);
        text-transform: uppercase;
      }

      .mb-card-input {
        width: 100%;
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        border: 1px solid var(--line-strong);
        background: rgba(11, 15, 25, 0.85);
        color: var(--ink);
        font: 500 13px/1.2 var(--mono);
        letter-spacing: 0.05em;
        transition: border-color 0.16s ease, box-shadow 0.16s ease;
      }

      .mb-card-input:focus {
        outline: none;
        border-color: var(--cyan);
        box-shadow: 0 0 0 3px rgba(92, 242, 235, 0.16);
      }

      .mb-card-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }

      .mb-card-status {
        font: 500 11px/1.3 var(--mono);
        color: var(--cyan);
        min-height: 15px;
      }

      .mb-card-preview-wrap {
        width: 100%;
        display: flex;
        justify-content: center;
      }

      .mb-card-canvas {
        display: block;
        width: 100%;
        max-width: 640px;
        height: auto;
        aspect-ratio: 900 / 520;
        border-radius: var(--radius-md);
        border: 1px solid rgba(92, 242, 235, 0.35);
        box-shadow: 0 18px 42px rgba(0, 0, 0, 0.45);
        background: #090e1a;
      }

      @media (max-width: 820px) {
        .mb-trainer-card-studio {
          grid-template-columns: 1fr;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function getGradeTheme(gradeText) {
    const upper = (gradeText || 'GRADE S').toUpperCase();
    if (upper.includes('S')) {
      return {
        letter: 'S',
        label: 'GRADE S',
        accent: '#f3c16c',
        accentSoft: 'rgba(243, 193, 108, 0.18)',
        accentGlow: 'rgba(243, 193, 108, 0.42)',
        clearance: 'G00 1st. F∞; MAX',
      };
    }
    if (upper.includes('A')) {
      return {
        letter: 'A',
        label: 'GRADE A',
        accent: '#5cf2eb',
        accentSoft: 'rgba(92, 242, 235, 0.16)',
        accentGlow: 'rgba(92, 242, 235, 0.38)',
        clearance: 'CLASS-A FRONT',
      };
    }
    if (upper.includes('B')) {
      return {
        letter: 'B',
        label: 'GRADE B',
        accent: '#ff4fa3',
        accentSoft: 'rgba(255, 79, 163, 0.16)',
        accentGlow: 'rgba(255, 79, 163, 0.38)',
        clearance: 'STANDARD SYNC',
      };
    }
    return {
      letter: 'C',
      label: 'GRADE C',
      accent: '#a78bfa',
      accentSoft: 'rgba(167, 139, 250, 0.16)',
      accentGlow: 'rgba(167, 139, 250, 0.36)',
      clearance: 'RECALIBRATING',
    };
  }

  function extractQuizData() {
    const summaryEl = document.getElementById('quiz-summary');
    const gradeEl = document.getElementById('quiz-grade-badge');
    const titleEl = document.getElementById('quiz-summary-title');
    const descEl = document.getElementById('quiz-summary-desc');
    const progressEl = document.getElementById('quiz-progress-badge');

    const grade =
      (eventOverride && eventOverride.grade) ||
      (gradeEl && gradeEl.textContent.trim()) ||
      'GRADE S';

    const title =
      (eventOverride && eventOverride.title) ||
      (titleEl && titleEl.textContent.trim()) ||
      'SUPREME MASTER CERTIFIED';

    let score =
      (eventOverride && eventOverride.score) ||
      (summaryEl && summaryEl.dataset.score) ||
      '';

    if (!score && descEl && descEl.textContent) {
      const m = descEl.textContent.match(/(\d+\s*\/\s*\d+)/);
      if (m) score = m[1].replace(/\s+/g, ' ');
    }
    if (!score && progressEl && progressEl.textContent) {
      const m = progressEl.textContent.match(/(\d+\s*\/\s*\d+)/);
      if (m) score = m[1].replace(/\s+/g, ' ');
    }
    if (!score) score = '6 / 6';

    const rawName = nameInputEl ? nameInputEl.value.trim() : readSavedName();
    const trainerName = (rawName || DEFAULT_TRAINER_NAME).toUpperCase().slice(0, 28);

    const now = new Date();
    const issueDate = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

    return { grade, title, score, trainerName, issueDate };
  }

  function computeSerialSuffix(seedStr) {
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i += 1) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
    return hex.slice(0, 4);
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function fitFontText(ctx, text, maxWidth, baseSize, fontWeight, fontFamily) {
    let size = baseSize;
    while (size > 16) {
      ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 2;
    }
    return size;
  }

  function redraw() {
    if (!canvasEl) return;
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const data = extractQuizData();
    const theme = getGradeTheme(data.grade);
    const serial = `MB-19890425-${computeSerialSuffix(`${data.trainerName}|${theme.label}|${data.score}`)}`;

    const W = CARD_WIDTH;
    const H = CARD_HEIGHT;

    ctx.clearRect(0, 0, W, H);

    // 1. Base dark cyber gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#080c17');
    bgGrad.addColorStop(0.52, '#10182a');
    bgGrad.addColorStop(1, '#0b1020');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Ambient radial glow behind grade badge & top-left
    const glowTopLeft = ctx.createRadialGradient(130, 80, 10, 130, 80, 320);
    glowTopLeft.addColorStop(0, 'rgba(92, 242, 235, 0.14)');
    glowTopLeft.addColorStop(1, 'rgba(92, 242, 235, 0)');
    ctx.fillStyle = glowTopLeft;
    ctx.fillRect(0, 0, W, H);

    const glowBadge = ctx.createRadialGradient(730, 248, 12, 730, 248, 220);
    glowBadge.addColorStop(0, theme.accentSoft);
    glowBadge.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowBadge;
    ctx.fillRect(0, 0, W, H);

    // 3. Subtle cyber grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    const gridStep = 36;
    for (let x = gridStep; x < W; x += gridStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = gridStep; y < H; y += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Diagonal telemetry stripes on right flank
    ctx.save();
    ctx.beginPath();
    ctx.rect(W - 220, 18, 202, H - 36);
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 79, 163, 0.08)';
    ctx.lineWidth = 8;
    for (let i = -H; i < W + H; i += 28) {
      ctx.beginPath();
      ctx.moveTo(W - 220 + i, 0);
      ctx.lineTo(W - 220 + i - 180, H);
      ctx.stroke();
    }
    ctx.restore();

    // 5. Outer glowing cyan -> pink border frame
    ctx.save();
    const frameGrad = ctx.createLinearGradient(18, 18, W - 18, H - 18);
    frameGrad.addColorStop(0, '#5cf2eb');
    frameGrad.addColorStop(0.55, '#ff4fa3');
    frameGrad.addColorStop(1, theme.accent);
    ctx.strokeStyle = frameGrad;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(92, 242, 235, 0.35)';
    ctx.shadowBlur = 14;
    drawRoundedRect(ctx, 18, 18, W - 36, H - 36, 18);
    ctx.stroke();
    ctx.restore();

    // Inner subtle hairline frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 12);
    ctx.stroke();

    // Corner telemetry brackets
    ctx.strokeStyle = '#5cf2eb';
    ctx.lineWidth = 3;
    const bLen = 20;
    const corners = [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ];
    corners.forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * bLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * bLen, cy);
      ctx.stroke();
    });

    // 6. Header Bar
    ctx.fillStyle = 'rgba(20, 28, 44, 0.78)';
    drawRoundedRect(ctx, 46, 46, W - 92, 54, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Status dot
    ctx.fillStyle = '#5cf2eb';
    ctx.beginPath();
    ctx.arc(68, 73, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5cf2eb';
    ctx.font = '600 15px "DM Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('TRACEN ACADEMY // UNIT MB-19890425', 84, 73);

    ctx.fillStyle = '#f3f6fc';
    ctx.font = '600 14px "DM Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('MASTER CERTIFICATION ID', W - 64, 73);
    ctx.textAlign = 'left';

    // 7. Left Main Telemetry Details
    const leftX = 56;

    // Trainer Name Label
    ctx.fillStyle = '#98a6be';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('CERTIFIED TRAINER', leftX, 136);

    // Trainer Name Value
    ctx.fillStyle = '#f3f6fc';
    fitFontText(ctx, data.trainerName, 510, 52, '800', '"Barlow Condensed", "Impact", sans-serif');
    ctx.fillText(data.trainerName, leftX, 178);

    // Accent divider under name
    const divGrad = ctx.createLinearGradient(leftX, 212, leftX + 440, 212);
    divGrad.addColorStop(0, '#ff4fa3');
    divGrad.addColorStop(0.65, '#5cf2eb');
    divGrad.addColorStop(1, 'rgba(92, 242, 235, 0)');
    ctx.fillStyle = divGrad;
    ctx.fillRect(leftX, 210, 440, 3);

    // Certified Rank Title
    ctx.fillStyle = '#98a6be';
    ctx.font = '500 13px "DM Mono", monospace';
    ctx.fillText('CERTIFIED RANK CLASSIFICATION', leftX, 240);

    ctx.fillStyle = theme.accent;
    fitFontText(ctx, data.title.toUpperCase(), 510, 32, '700', '"Barlow Condensed", "Impact", sans-serif');
    ctx.fillText(data.title.toUpperCase(), leftX, 274);

    // 3 Telemetry Data Pills (Score, Issue Date, Clearance)
    const metaY = 312;
    const metaBoxes = [
      { label: 'EXAM SCORE', value: data.score, w: 146 },
      { label: 'ISSUE DATE', value: data.issueDate, w: 164 },
      { label: 'TELEMETRY LINK', value: theme.clearance, w: 196 },
    ];
    let curX = leftX;
    metaBoxes.forEach((box) => {
      ctx.fillStyle = 'rgba(20, 28, 44, 0.84)';
      drawRoundedRect(ctx, curX, metaY, box.w, 66, 9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = '#98a6be';
      ctx.font = '500 11px "DM Mono", monospace';
      ctx.fillText(box.label, curX + 14, metaY + 21);

      ctx.fillStyle = '#f3f6fc';
      ctx.font = '600 18px "DM Mono", monospace';
      ctx.fillText(box.value, curX + 14, metaY + 46);

      curX += box.w + 12;
    });

    // 8. Right Grade Badge Emblem
    const badgeX = 626;
    const badgeY = 128;
    const badgeW = 220;
    const badgeH = 250;

    ctx.save();
    ctx.fillStyle = 'rgba(13, 19, 34, 0.92)';
    ctx.shadowColor = theme.accentGlow;
    ctx.shadowBlur = 24;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 16);
    ctx.stroke();

    // Inner emblem ring
    ctx.strokeStyle = theme.accentSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(badgeX + badgeW / 2, badgeY + 112, 72, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#98a6be';
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('EVALUATION GRADE', badgeX + badgeW / 2, badgeY + 28);

    // Big Grade Letter
    ctx.save();
    ctx.fillStyle = theme.accent;
    ctx.shadowColor = theme.accentGlow;
    ctx.shadowBlur = 18;
    ctx.font = '800 108px "Barlow Condensed", "Impact", sans-serif';
    ctx.fillText(theme.letter, badgeX + badgeW / 2, badgeY + 122);
    ctx.restore();

    // Grade Pill
    ctx.fillStyle = theme.accentSoft;
    drawRoundedRect(ctx, badgeX + 36, badgeY + 194, badgeW - 72, 34, 999);
    ctx.fill();
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = theme.accent;
    ctx.font = '700 15px "DM Mono", monospace';
    ctx.fillText(theme.label, badgeX + badgeW / 2, badgeY + 211);
    ctx.textAlign = 'left';

    // 9. Bottom Serial & Barcode Footer
    const footY = 408;
    ctx.fillStyle = 'rgba(9, 13, 24, 0.86)';
    drawRoundedRect(ctx, 46, footY, W - 92, 66, 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Stylized deterministic barcode
    const barcodeX = 64;
    const barcodeY = footY + 14;
    const barcodeH = 38;
    let bx = barcodeX;
    for (let i = 0; i < 42; i += 1) {
      const code = serial.charCodeAt(i % serial.length) + i * 17;
      const barW = (code % 3) + 1.5;
      const gap = ((code >> 2) % 2) + 2;
      ctx.fillStyle = i % 9 === 0 ? '#5cf2eb' : i % 13 === 0 ? '#ff4fa3' : 'rgba(243, 246, 252, 0.82)';
      ctx.fillRect(bx, barcodeY, barW, barcodeH);
      bx += barW + gap;
      if (bx > 280) break;
    }

    ctx.fillStyle = '#98a6be';
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillText('SERIAL IDENTIFIER', 310, footY + 24);

    ctx.fillStyle = '#f3f6fc';
    ctx.font = '600 17px "DM Mono", monospace';
    ctx.fillText(serial, 310, footY + 46);

    ctx.fillStyle = '#98a6be';
    ctx.font = '500 12px "DM Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('RITTO TRAINING CENTER // VERIFIED', W - 64, footY + 35);
    ctx.textAlign = 'left';
  }

  function download() {
    if (!canvasEl) return;
    redraw();
    try {
      const dataUrl = canvasEl.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'mihono-bourbon-trainer-id.png';
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      playSfx('confirm');
      if (statusEl) {
        statusEl.textContent = 'Downloaded mihono-bourbon-trainer-id.png';
      }
    } catch {
      if (statusEl) {
        statusEl.textContent = 'Unable to export PNG in this browser.';
      }
    }
  }

  function mountTrainerCard(summaryEl) {
    if (!summaryEl || summaryEl.querySelector('.mb-trainer-card-studio')) return;
    injectStyles();

    const studio = document.createElement('div');
    studio.className = 'mb-trainer-card-studio';
    studio.innerHTML = `
      <div class="mb-card-controls">
        <span class="mb-card-kicker">ID GENERATOR // MB-19890425</span>
        <div class="mb-card-field">
          <label for="mb-trainer-name-input">Trainer Name</label>
          <input
            type="text"
            id="mb-trainer-name-input"
            class="mb-card-input"
            maxlength="28"
            autocomplete="off"
            placeholder="MASTER"
          >
        </div>
        <div class="mb-card-actions">
          <button type="button" class="btn btn-primary btn-sm" id="mb-download-card-btn">
            Download ID Card (.png)
          </button>
        </div>
        <span class="mb-card-status" id="mb-card-status" aria-live="polite"></span>
      </div>
      <div class="mb-card-preview-wrap">
        <canvas
          class="mb-card-canvas"
          id="mb-trainer-card-canvas"
          width="${CARD_WIDTH}"
          height="${CARD_HEIGHT}"
          role="img"
          aria-label="Live preview of downloadable Mihono Bourbon Trainer Certification ID Card"
        ></canvas>
      </div>
    `;

    summaryEl.appendChild(studio);

    canvasEl = studio.querySelector('#mb-trainer-card-canvas');
    nameInputEl = studio.querySelector('#mb-trainer-name-input');
    statusEl = studio.querySelector('#mb-card-status');
    const downloadBtn = studio.querySelector('#mb-download-card-btn');

    nameInputEl.value = readSavedName();

    nameInputEl.addEventListener('input', () => {
      const val = nameInputEl.value.trim();
      saveTrainerName(val || DEFAULT_TRAINER_NAME);
      if (statusEl) statusEl.textContent = '';
      redraw();
    });

    downloadBtn.addEventListener('click', download);

    redraw();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => redraw()).catch(() => {});
    }
  }

  function initTrainerCard() {
    const summaryEl = document.getElementById('quiz-summary');
    if (!summaryEl) return;

    mountTrainerCard(summaryEl);

    // Observe hidden state & data-score updates on #quiz-summary
    const summaryObserver = new MutationObserver(() => {
      if (!summaryEl.hidden) {
        eventOverride = null;
        redraw();
      }
    });
    summaryObserver.observe(summaryEl, {
      attributes: true,
      attributeFilter: ['hidden', 'data-score'],
    });

    // Also observe grade/title/desc text changes in case they update after hidden=false
    const watchedIds = ['quiz-grade-badge', 'quiz-summary-title', 'quiz-summary-desc'];
    const textObserver = new MutationObserver(() => {
      if (!summaryEl.hidden) {
        redraw();
      }
    });
    watchedIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        textObserver.observe(el, { childList: true, characterData: true, subtree: true });
      }
    });

    // Listen for optional MBQuizComplete custom event
    const onQuizComplete = (e) => {
      eventOverride = e && e.detail && typeof e.detail === 'object' ? e.detail : null;
      redraw();
    };
    window.addEventListener('MBQuizComplete', onQuizComplete);
    document.addEventListener('MBQuizComplete', onQuizComplete);
  }

  window.MBTrainerCard = {
    redraw,
    download,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTrainerCard);
  } else {
    initTrainerCard();
  }
})();
