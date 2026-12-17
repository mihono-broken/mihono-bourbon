(() => {
  'use strict';

  const DEFAULT_CALLSIGN = 'UNIT MB-19890425 // G00 1st. F∞;';

  const FORMATS = [
    {
      id: 'desktop-16x9',
      label: 'Desktop 16:9',
      shortLabel: '16:9',
      width: 1920,
      height: 1080,
      iconClass: 'ws-aspect-icon--16x9',
    },
    {
      id: 'banner-3x1',
      label: 'Social Banner 3:1',
      shortLabel: '3:1',
      width: 1500,
      height: 500,
      iconClass: 'ws-aspect-icon--3x1',
    },
    {
      id: 'mobile-9x16',
      label: 'Mobile Lockscreen 9:16',
      shortLabel: '9:16',
      width: 1080,
      height: 1920,
      iconClass: 'ws-aspect-icon--9x16',
    },
  ];

  const ARTWORKS = [
    {
      id: 'racewear',
      label: 'Signature Racewear',
      tag: 'Cutout',
      mode: 'cutout',
      src: 'assets/gallery/bourbon-racewear.webp',
      code: 'MB-01 // G00',
    },
    {
      id: 'valentine',
      label: 'CODE: ICING',
      tag: 'Cutout',
      mode: 'cutout',
      src: 'assets/gallery/bourbon-valentine.webp',
      code: 'MB-02 // ICING',
    },
    {
      id: 'fighting-spirit',
      label: 'Inorganic Fighting Spirit',
      tag: 'SSR Power',
      mode: 'full',
      src: 'assets/gallery/support-30277.webp',
      code: 'SSR PWR // 30277',
    },
    {
      id: 'nourishing-soul',
      label: 'Mission: Nourishing the Soul',
      tag: 'SSR Wit',
      mode: 'full',
      src: 'assets/gallery/support-30141.webp',
      code: 'SSR WIT // 30141',
    },
    {
      id: 'ghost-cloak',
      label: 'The Ghost Finds Halloween Magic',
      tag: 'SSR Wit',
      mode: 'full',
      src: 'assets/gallery/support-30066.webp',
      code: 'SSR WIT // 30066',
    },
    {
      id: 'fugue-fortune',
      label: 'Fugue of Fortune',
      tag: 'SSR Stamina',
      mode: 'full',
      src: 'assets/gallery/support-30059.webp',
      code: 'SSR STA // 30059',
    },
  ];

  const PALETTES = [
    {
      id: 'racewear-cyber',
      label: 'Racewear Cyber',
      swatches: ['#5cf2eb', '#ff4fa3'],
      bgStart: '#070b14',
      bgMid: '#0f172a',
      bgEnd: '#1a1126',
      primary: '#5cf2eb',
      secondary: '#ff4fa3',
      accent: '#f3c16c',
      ink: '#f4f8ff',
      inkSoft: 'rgba(220, 232, 250, 0.82)',
      grid: 'rgba(92, 242, 235, 0.13)',
      gridMajor: 'rgba(92, 242, 235, 0.26)',
      scanline: 'rgba(4, 10, 20, 0.22)',
    },
    {
      id: 'code-icing',
      label: 'CODE: ICING',
      swatches: ['#5a312c', '#e9a79d'],
      bgStart: '#180d0d',
      bgMid: '#2b1718',
      bgEnd: '#3d2023',
      primary: '#f1b5a8',
      secondary: '#e6c28b',
      accent: '#fff0dc',
      ink: '#fff7f2',
      inkSoft: 'rgba(248, 224, 214, 0.84)',
      grid: 'rgba(241, 181, 168, 0.12)',
      gridMajor: 'rgba(230, 194, 139, 0.25)',
      scanline: 'rgba(24, 10, 10, 0.22)',
    },
    {
      id: 'overdrive-alert',
      label: 'Overdrive Alert',
      swatches: ['#ff2e55', '#42f5ff'],
      bgStart: '#0b070e',
      bgMid: '#1f0b17',
      bgEnd: '#091826',
      primary: '#ff2e55',
      secondary: '#42f5ff',
      accent: '#ffd166',
      ink: '#fff5f7',
      inkSoft: 'rgba(235, 226, 238, 0.84)',
      grid: 'rgba(255, 46, 85, 0.14)',
      gridMajor: 'rgba(66, 245, 255, 0.26)',
      scanline: 'rgba(12, 4, 10, 0.24)',
    },
  ];

  const imageCache = new Map();

  function playSfx(type) {
    try {
      window.MB?.playSfx?.(type);
    } catch (_) {
      // Ignore SFX errors when audio is unavailable
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = hex.replace('#', '');
    const full = clean.length === 3
      ? clean.split('').map((c) => c + c).join('')
      : clean;
    const num = parseInt(full, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function loadArtworkImage(src, onUpdate) {
    const existing = imageCache.get(src);
    if (existing) {
      if (existing.status === 'loading' && onUpdate) {
        existing.listeners.add(onUpdate);
      }
      return existing;
    }

    const entry = {
      img: new Image(),
      status: 'loading',
      listeners: new Set(onUpdate ? [onUpdate] : []),
    };

    entry.img.decoding = 'async';
    entry.img.onload = () => {
      entry.status = 'loaded';
      entry.listeners.forEach((fn) => fn());
      entry.listeners.clear();
    };
    entry.img.onerror = () => {
      entry.status = 'error';
      entry.listeners.forEach((fn) => fn());
      entry.listeners.clear();
    };
    entry.img.src = src;

    imageCache.set(src, entry);
    return entry;
  }

  function traceChamferRect(ctx, x, y, w, h, cut) {
    ctx.beginPath();
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h - cut);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + cut);
    ctx.closePath();
  }

  function drawCornerBrackets(ctx, x, y, w, h, len, color, lineWidth) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    // Top-left
    ctx.moveTo(x, y + len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + len, y);
    // Top-right
    ctx.moveTo(x + w - len, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + len);
    // Bottom-right
    ctx.moveTo(x + w, y + h - len);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w - len, y + h);
    // Bottom-left
    ctx.moveTo(x + len, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, y + h - len);
    ctx.stroke();
    ctx.restore();
  }

  function drawTelemetryGrid(ctx, W, H, palette, focalX, focalY) {
    const unit = Math.min(W, H);
    const minor = Math.max(36, Math.round(unit / 16));
    const major = minor * 4;

    ctx.save();
    // Minor grid
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = minor; x < W; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
    }
    for (let y = minor; y < H; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
    }
    ctx.stroke();

    // Major grid crosshairs
    ctx.strokeStyle = palette.gridMajor;
    ctx.lineWidth = 1.5;
    const cross = Math.max(5, Math.round(unit * 0.008));
    ctx.beginPath();
    for (let x = major; x < W; x += major) {
      for (let y = major; y < H; y += major) {
        ctx.moveTo(x - cross, y);
        ctx.lineTo(x + cross, y);
        ctx.moveTo(x, y - cross);
        ctx.lineTo(x, y + cross);
      }
    }
    ctx.stroke();

    // Tactical radar rings around focal point
    const baseRadius = unit * 0.36;
    ctx.strokeStyle = hexToRgba(palette.primary, 0.24);
    ctx.lineWidth = Math.max(1.5, unit * 0.0022);
    ctx.beginPath();
    ctx.arc(focalX, focalY, baseRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([Math.round(unit * 0.025), Math.round(unit * 0.015)]);
    ctx.strokeStyle = hexToRgba(palette.secondary, 0.28);
    ctx.lineWidth = Math.max(2, unit * 0.003);
    ctx.beginPath();
    ctx.arc(focalX, focalY, baseRadius * 1.18, -0.4, Math.PI * 1.35);
    ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = hexToRgba(palette.primary, 0.16);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(focalX, focalY, baseRadius * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    // Diagonal speed beams
    ctx.strokeStyle = hexToRgba(palette.primary, 0.09);
    ctx.lineWidth = Math.max(2, unit * 0.004);
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H);
    ctx.lineTo(W * 0.32, 0);
    ctx.moveTo(W * 0.12, H);
    ctx.lineTo(W * 0.36, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawScanlines(ctx, W, H, palette) {
    ctx.save();
    ctx.fillStyle = palette.scanline;
    const step = H > 1200 ? 6 : 4;
    for (let y = 0; y < H; y += step) {
      ctx.fillRect(0, y, W, 1.5);
    }
    ctx.restore();
  }

  function drawLoadingPlaceholder(ctx, cx, cy, size, palette, isError) {
    ctx.save();
    const r = size * 0.32;
    ctx.strokeStyle = hexToRgba(palette.primary, 0.55);
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = hexToRgba(palette.ink, 0.75);
    ctx.font = `600 ${Math.round(size * 0.055)}px "DM Mono", ui-monospace, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isError ? 'ASSET UNAVAILABLE' : 'SYNCING VISUAL...', cx, cy);
    ctx.restore();
  }

  function drawImageCover(ctx, img, dx, dy, dw, dh, alignY = 0.25) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(dw / iw, dh / ih);
    const sw = dw / scale;
    const sh = dh / scale;
    const sx = (iw - sw) * 0.5;
    const sy = Math.max(0, Math.min(ih - sh, (ih - sh) * alignY));
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  function fitFontSize(ctx, text, maxWidth, startSize, minSize, fontTemplate) {
    let size = startSize;
    while (size > minSize) {
      ctx.font = fontTemplate.replace('{size}', String(size));
      if (ctx.measureText(text).width <= maxWidth) {
        return size;
      }
      size -= 2;
    }
    return minSize;
  }

  function renderWallpaper(canvas, state, onAssetReady) {
    const format = FORMATS.find((f) => f.id === state.formatId) || FORMATS[0];
    const artwork = ARTWORKS.find((a) => a.id === state.artworkId) || ARTWORKS[0];
    const palette = PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];
    const callsign = (state.callsign || '').trim() || DEFAULT_CALLSIGN;

    const W = format.width;
    const H = format.height;

    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isBanner = format.id === 'banner-3x1';
    const isMobile = format.id === 'mobile-9x16';
    const unit = Math.min(W, H);

    // Focal point for radial glows & radar rings
    const focalX = isMobile ? W * 0.5 : isBanner ? W * 0.74 : W * 0.69;
    const focalY = isMobile ? H * 0.58 : H * 0.52;

    // 1. Base gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, palette.bgStart);
    bgGrad.addColorStop(0.52, palette.bgMid);
    bgGrad.addColorStop(1, palette.bgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. Ambient image bleed for full-art cards
    const assetEntry = loadArtworkImage(artwork.src, onAssetReady);
    const hasImage = assetEntry.status === 'loaded' && assetEntry.img.naturalWidth > 0;

    if (artwork.mode === 'full' && hasImage) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      drawImageCover(ctx, assetEntry.img, 0, 0, W, H, 0.25);
      ctx.restore();

      // Atmospheric veil over ambient bleed
      const veil = ctx.createLinearGradient(0, 0, W, isMobile ? H : 0);
      veil.addColorStop(0, hexToRgba(palette.bgStart, 0.92));
      veil.addColorStop(0.55, hexToRgba(palette.bgMid, 0.72));
      veil.addColorStop(1, hexToRgba(palette.bgEnd, 0.55));
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
    }

    // 3. Radial neon energy blooms
    const glow1 = ctx.createRadialGradient(focalX, focalY, 10, focalX, focalY, unit * 0.82);
    glow1.addColorStop(0, hexToRgba(palette.primary, 0.34));
    glow1.addColorStop(0.5, hexToRgba(palette.primary, 0.09));
    glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, W, H);

    const glow2X = isMobile ? W * 0.2 : W * 0.16;
    const glow2Y = isMobile ? H * 0.85 : H * 0.82;
    const glow2 = ctx.createRadialGradient(glow2X, glow2Y, 10, glow2X, glow2Y, unit * 0.72);
    glow2.addColorStop(0, hexToRgba(palette.secondary, 0.28));
    glow2.addColorStop(0.55, hexToRgba(palette.secondary, 0.06));
    glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, W, H);

    // 4. Optional telemetry grid & tactical radar
    if (state.telemetry) {
      drawTelemetryGrid(ctx, W, H, palette, focalX, focalY);
    }

    // 5. Large watermark display type in background
    ctx.save();
    ctx.font = `700 ${Math.round(isMobile ? W * 0.21 : isBanner ? H * 0.42 : H * 0.24)}px "Barlow Condensed", Impact, sans-serif`;
    ctx.fillStyle = hexToRgba(palette.ink, 0.045);
    ctx.textBaseline = 'alphabetic';
    if (isMobile) {
      ctx.textAlign = 'center';
      ctx.fillText('BOURBON', W * 0.5, H * 0.29);
      ctx.fillText('G00 // 1ST', W * 0.5, H * 0.94);
    } else {
      ctx.textAlign = 'left';
      ctx.fillText('MIHONO BOURBON', W * 0.045, H * 0.9);
    }
    ctx.restore();

    // 6. Artwork composition
    if (!hasImage) {
      drawLoadingPlaceholder(
        ctx,
        focalX,
        focalY,
        isMobile ? W * 0.65 : H * 0.75,
        palette,
        assetEntry.status === 'error'
      );
    } else if (artwork.mode === 'cutout') {
      const img = assetEntry.img;
      let drawH;
      let drawW;
      let dx;
      let dy;

      if (isMobile) {
        drawW = W * 0.96;
        drawH = drawW * (img.naturalHeight / img.naturalWidth);
        dx = (W - drawW) * 0.5;
        dy = H * 0.28;
      } else if (isBanner) {
        drawH = H * 1.24;
        drawW = drawH * (img.naturalWidth / img.naturalHeight);
        dx = W * 0.73 - drawW * 0.5;
        dy = H * 0.02;
      } else {
        drawH = H * 0.96;
        drawW = drawH * (img.naturalWidth / img.naturalHeight);
        dx = W * 0.7 - drawW * 0.5;
        dy = H - drawH + H * 0.04;
      }

      // Subtle rim shadow behind cutout
      ctx.save();
      ctx.shadowColor = hexToRgba(palette.primary, 0.42);
      ctx.shadowBlur = Math.round(unit * 0.055);
      ctx.drawImage(img, dx, dy, drawW, drawH);
      ctx.restore();

      // Grounding gradient fade at very bottom for seamless integration
      const bottomFade = ctx.createLinearGradient(0, H * 0.78, 0, H);
      bottomFade.addColorStop(0, 'rgba(0, 0, 0, 0)');
      bottomFade.addColorStop(1, hexToRgba(palette.bgStart, 0.82));
      ctx.fillStyle = bottomFade;
      ctx.fillRect(0, H * 0.78, W, H * 0.22);
    } else {
      // Full-art chamfered showcase frame
      const img = assetEntry.img;
      let cardX;
      let cardY;
      let cardW;
      let cardH;
      let cut;

      if (isMobile) {
        cardW = W * 0.78;
        cardH = cardW * (4 / 3);
        cardX = (W - cardW) * 0.5;
        cardY = H * 0.285;
        cut = 34;
      } else if (isBanner) {
        cardW = W * 0.42;
        cardH = H * 0.82;
        cardX = W - cardW - W * 0.045;
        cardY = (H - cardH) * 0.5;
        cut = 24;
      } else {
        cardH = H * 0.82;
        cardW = cardH * 0.75;
        cardX = W - cardW - W * 0.075;
        cardY = (H - cardH) * 0.5;
        cut = 32;
      }

      // Outer glow
      ctx.save();
      ctx.shadowColor = hexToRgba(palette.primary, 0.35);
      ctx.shadowBlur = Math.round(unit * 0.045);
      traceChamferRect(ctx, cardX, cardY, cardW, cardH, cut);
      ctx.fillStyle = palette.bgStart;
      ctx.fill();
      ctx.restore();

      // Clipped artwork inside chamfer frame
      ctx.save();
      traceChamferRect(ctx, cardX, cardY, cardW, cardH, cut);
      ctx.clip();
      drawImageCover(ctx, img, cardX, cardY, cardW, cardH, isBanner ? 0.2 : 0.25);

      // Subtle glossy top-left sheen
      const sheen = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      sheen.addColorStop(0, hexToRgba(palette.primary, 0.12));
      sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(1, hexToRgba(palette.bgStart, 0.38));
      ctx.fillStyle = sheen;
      ctx.fillRect(cardX, cardY, cardW, cardH);
      ctx.restore();

      // Neon border around chamfer card
      ctx.save();
      traceChamferRect(ctx, cardX, cardY, cardW, cardH, cut);
      const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
      borderGrad.addColorStop(0, palette.primary);
      borderGrad.addColorStop(1, palette.secondary);
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = Math.max(2.5, unit * 0.0038);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Foreground Typography & Callsign HUD
    ctx.save();
    if (isMobile) {
      // Mobile lockscreen: top minimal header (keeps lockscreen clock clear) + bottom hero title block
      const padX = W * 0.08;
      const topY = H * 0.055;

      // Top micro-telemetry bar
      ctx.font = `500 ${Math.round(W * 0.022)}px "DM Mono", ui-monospace, monospace`;
      ctx.fillStyle = palette.primary;
      ctx.textAlign = 'left';
      ctx.fillText(artwork.code, padX, topY);
      ctx.textAlign = 'right';
      ctx.fillStyle = palette.inkSoft;
      ctx.fillText('LOCKSCREEN // 9:16', W - padX, topY);

      // Bottom title block
      const baseY = H * 0.81;
      const accentGrad = ctx.createLinearGradient(padX, 0, W - padX, 0);
      accentGrad.addColorStop(0, palette.primary);
      accentGrad.addColorStop(1, palette.secondary);
      ctx.fillStyle = accentGrad;
      ctx.fillRect(padX, baseY - 128, W * 0.24, 6);

      ctx.textAlign = 'left';
      ctx.fillStyle = palette.primary;
      ctx.font = `500 ${Math.round(W * 0.028)}px "Noto Sans JP", sans-serif`;
      ctx.fillText('ミホノブルボン  //  CYBER FRONT-RUNNER', padX, baseY - 88);

      ctx.fillStyle = palette.ink;
      ctx.font = `700 ${Math.round(W * 0.118)}px "Barlow Condensed", Impact, sans-serif`;
      ctx.fillText('MIHONO BOURBON', padX, baseY);

      const subSize = fitFontSize(
        ctx,
        callsign,
        W - padX * 2 - 36,
        Math.round(W * 0.03),
        18,
        '500 {size}px "DM Mono", ui-monospace, monospace'
      );
      const pillY = baseY + 26;
      const pillH = subSize + 28;
      ctx.fillStyle = hexToRgba(palette.bgStart, 0.72);
      ctx.strokeStyle = hexToRgba(palette.primary, 0.55);
      ctx.lineWidth = 2;
      traceChamferRect(ctx, padX, pillY, W - padX * 2, pillH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette.ink;
      ctx.font = `500 ${subSize}px "DM Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      ctx.fillText(callsign, padX + 18, pillY + pillH * 0.5 + 1);
    } else if (isBanner) {
      // Social Banner 3:1 (1500x500): crisp left-aligned composition
      const padX = W * 0.055;
      const maxTextW = W * 0.46;

      // Accent bar
      const barGrad = ctx.createLinearGradient(padX, 0, padX + 160, 0);
      barGrad.addColorStop(0, palette.primary);
      barGrad.addColorStop(1, palette.secondary);
      ctx.fillStyle = barGrad;
      ctx.fillRect(padX, H * 0.21, 140, 5);

      // Kicker
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = palette.primary;
      ctx.font = '500 18px "DM Mono", ui-monospace, monospace';
      ctx.fillText(`${artwork.code}  //  ミホノブルボン`, padX, H * 0.31);

      // Main Display Title
      ctx.fillStyle = palette.ink;
      ctx.font = '700 104px "Barlow Condensed", Impact, sans-serif';
      ctx.fillText('MIHONO BOURBON', padX, H * 0.56);

      // Callsign Pill
      const subSize = fitFontSize(
        ctx,
        callsign,
        maxTextW - 30,
        21,
        13,
        '500 {size}px "DM Mono", ui-monospace, monospace'
      );
      const pillY = H * 0.65;
      const pillH = subSize + 24;
      const measuredW = Math.min(maxTextW, ctx.measureText(callsign).width + 36);

      ctx.fillStyle = hexToRgba(palette.bgStart, 0.74);
      ctx.strokeStyle = hexToRgba(palette.primary, 0.58);
      ctx.lineWidth = 1.8;
      traceChamferRect(ctx, padX, pillY, measuredW, pillH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette.ink;
      ctx.font = `500 ${subSize}px "DM Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      ctx.fillText(callsign, padX + 16, pillY + pillH * 0.5 + 1);
    } else {
      // Desktop 16:9 (1920x1080): heroic left editorial stack
      const padX = W * 0.065;
      const maxTextW = W * 0.46;

      // Top system tag
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = palette.primary;
      ctx.font = '500 22px "DM Mono", ui-monospace, monospace';
      ctx.fillText(`VISUAL TELEMETRY // ${artwork.code}`, padX, H * 0.13);

      // Gradient bar
      const barGrad = ctx.createLinearGradient(padX, 0, padX + 240, 0);
      barGrad.addColorStop(0, palette.primary);
      barGrad.addColorStop(1, palette.secondary);
      ctx.fillStyle = barGrad;
      ctx.fillRect(padX, H * 0.34, 210, 7);

      // Japanese tag
      ctx.fillStyle = palette.inkSoft;
      ctx.font = '600 32px "Noto Sans JP", sans-serif';
      ctx.fillText('ミホノブルボン', padX, H * 0.415);

      // Main hero title (2 stacked lines for maximum impact)
      ctx.fillStyle = palette.ink;
      ctx.font = '700 144px "Barlow Condensed", Impact, sans-serif';
      ctx.fillText('MIHONO', padX, H * 0.555);

      const titleGrad = ctx.createLinearGradient(padX, H * 0.57, padX + 540, H * 0.69);
      titleGrad.addColorStop(0, palette.ink);
      titleGrad.addColorStop(0.65, palette.primary);
      titleGrad.addColorStop(1, palette.secondary);
      ctx.fillStyle = titleGrad;
      ctx.fillText('BOURBON', padX, H * 0.685);

      // Callsign Pill
      const subSize = fitFontSize(
        ctx,
        callsign,
        maxTextW - 40,
        26,
        16,
        '500 {size}px "DM Mono", ui-monospace, monospace'
      );
      const pillY = H * 0.74;
      const pillH = subSize + 30;
      const measuredW = Math.min(maxTextW, ctx.measureText(callsign).width + 44);

      ctx.fillStyle = hexToRgba(palette.bgStart, 0.76);
      ctx.strokeStyle = hexToRgba(palette.primary, 0.6);
      ctx.lineWidth = 2;
      traceChamferRect(ctx, padX, pillY, measuredW, pillH, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = palette.ink;
      ctx.font = `500 ${subSize}px "DM Mono", ui-monospace, monospace`;
      ctx.textBaseline = 'middle';
      ctx.fillText(callsign, padX + 20, pillY + pillH * 0.5 + 1);
    }
    ctx.restore();

    // 8. Optional HUD corner brackets, telemetry readouts & scanlines
    if (state.telemetry) {
      const margin = Math.round(unit * 0.032);
      const bracketLen = Math.round(unit * 0.045);
      drawCornerBrackets(
        ctx,
        margin,
        margin,
        W - margin * 2,
        H - margin * 2,
        bracketLen,
        hexToRgba(palette.primary, 0.72),
        Math.max(2, unit * 0.003)
      );

      // Subtle telemetry footer/corner metadata
      ctx.save();
      const metaSize = Math.max(12, Math.round(unit * 0.017));
      ctx.font = `500 ${metaSize}px "DM Mono", ui-monospace, monospace`;
      ctx.fillStyle = hexToRgba(palette.inkSoft, 0.65);

      if (!isMobile) {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(
          `SYS.SYNC 99.8%  //  ${palette.label.toUpperCase()}  //  ${W}×${H}`,
          margin + bracketLen * 0.45,
          H - margin - 10
        );

        // Mini telemetry equalizer bars bottom-right
        const barCount = 12;
        const barW = Math.max(4, Math.round(unit * 0.006));
        const barGap = Math.max(3, Math.round(unit * 0.004));
        const totalBarsW = barCount * (barW + barGap);
        const startX = W - margin - bracketLen * 0.45 - totalBarsW;
        const baseY = H - margin - 10;
        for (let i = 0; i < barCount; i++) {
          const hFactor = 0.35 + ((Math.sin(i * 1.15) + 1) * 0.32);
          const bh = Math.round(unit * 0.028 * hFactor);
          ctx.fillStyle = i % 3 === 0
            ? hexToRgba(palette.secondary, 0.78)
            : hexToRgba(palette.primary, 0.65);
          ctx.fillRect(startX + i * (barW + barGap), baseY - bh, barW, bh);
        }
      }
      ctx.restore();

      drawScanlines(ctx, W, H, palette);
    }

    // 9. Crisp inner hairline frame
    ctx.save();
    ctx.strokeStyle = hexToRgba(palette.ink, 0.14);
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);
    ctx.restore();
  }

  function createStudioMarkup(state) {
    const activeFormat = FORMATS.find((f) => f.id === state.formatId) || FORMATS[0];
    const activeArt = ARTWORKS.find((a) => a.id === state.artworkId) || ARTWORKS[0];
    const activePalette = PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];

    const formatButtons = FORMATS.map((f) => `
      <button
        type="button"
        class="ws-preset-btn${f.id === state.formatId ? ' is-active' : ''}"
        data-ws-format="${f.id}"
        aria-pressed="${f.id === state.formatId}"
      >
        <span class="ws-aspect-icon ${f.iconClass}" aria-hidden="true"></span>
        <span class="ws-preset-name">${f.label}</span>
        <span class="ws-preset-dim">${f.width}×${f.height}</span>
      </button>
    `).join('');

    const artworkButtons = ARTWORKS.map((a) => `
      <button
        type="button"
        class="ws-art-btn${a.id === state.artworkId ? ' is-active' : ''}"
        data-ws-art="${a.id}"
        aria-pressed="${a.id === state.artworkId}"
      >
        <img class="ws-art-thumb" src="${a.src}" alt="" loading="lazy" decoding="async" />
        <span class="ws-art-info">
          <span class="ws-art-name">${a.label}</span>
          <span class="ws-art-tag">${a.tag}</span>
        </span>
      </button>
    `).join('');

    const paletteButtons = PALETTES.map((p) => `
      <button
        type="button"
        class="ws-palette-btn${p.id === state.paletteId ? ' is-active' : ''}"
        data-ws-palette="${p.id}"
        aria-pressed="${p.id === state.paletteId}"
      >
        <span class="ws-swatches" aria-hidden="true">
          <span class="ws-swatch" style="background:${p.swatches[0]}"></span>
          <span class="ws-swatch" style="background:${p.swatches[1]}"></span>
        </span>
        <span class="ws-palette-name">${p.label}</span>
      </button>
    `).join('');

    return `
      <div class="ws-studio">
        <header class="ws-header">
          <div class="ws-header-left">
            <span class="ws-kicker">
              <span class="ws-kicker-dot" aria-hidden="true"></span>
              VISUAL EXPORTER // CYBER WALLPAPER STUDIO
            </span>
            <h3 class="ws-title">Compose &amp; Export Custom Wallpapers</h3>
          </div>
          <div class="ws-header-badges">
            <span class="ws-badge" data-ws-dim-badge>${activeFormat.width} × ${activeFormat.height} · ${activeFormat.shortLabel}</span>
            <span class="ws-badge ws-badge--status" data-ws-status data-state="ready">READY</span>
          </div>
        </header>

        <div class="ws-body">
          <div class="ws-stage">
            <div class="ws-canvas-frame">
              <canvas
                class="ws-canvas"
                data-ws-canvas
                aria-label="Live wallpaper preview canvas"
              ></canvas>
            </div>
            <p class="ws-notice" data-ws-notice hidden></p>
            <div class="ws-stage-meta">
              <span>ARTWORK: <strong data-ws-meta-art>${activeArt.label}</strong></span>
              <span>PALETTE: <strong data-ws-meta-palette>${activePalette.label}</strong></span>
              <span>OUTPUT: <strong>PNG (FULL-RES)</strong></span>
            </div>
          </div>

          <div class="ws-controls">
            <div class="ws-group">
              <div class="ws-label-row">
                <span class="ws-label">Aspect / Format</span>
                <span class="ws-label-hint">Full Resolution</span>
              </div>
              <div class="ws-preset-grid" role="group" aria-label="Aspect and format presets">
                ${formatButtons}
              </div>
            </div>

            <div class="ws-group">
              <div class="ws-label-row">
                <span class="ws-label">Artwork Layer</span>
                <span class="ws-label-hint">5 Gallery Assets</span>
              </div>
              <div class="ws-art-grid" role="group" aria-label="Artwork selector">
                ${artworkButtons}
              </div>
            </div>

            <div class="ws-group">
              <div class="ws-label-row">
                <span class="ws-label">Theme Palette</span>
              </div>
              <div class="ws-palette-grid" role="group" aria-label="Theme palette selector">
                ${paletteButtons}
              </div>
            </div>

            <div class="ws-group">
              <div class="ws-label-row">
                <label class="ws-label" for="ws-callsign-input">Callsign / Subtitle</label>
              </div>
              <div class="ws-input-wrap">
                <input
                  id="ws-callsign-input"
                  class="ws-input"
                  type="text"
                  maxlength="64"
                  value="${state.callsign.replace(/"/g, '&quot;')}"
                  placeholder="${DEFAULT_CALLSIGN.replace(/"/g, '&quot;')}"
                  autocomplete="off"
                />
                <button type="button" class="ws-reset-btn" data-ws-reset title="Reset callsign to default">Reset</button>
              </div>
            </div>

            <label class="ws-toggle">
              <span class="ws-toggle-text">
                <span class="ws-toggle-title">Telemetry Grid &amp; Scanlines</span>
                <span class="ws-toggle-sub">HUD brackets, radar rings &amp; CRT overlay</span>
              </span>
              <input
                type="checkbox"
                class="ws-checkbox"
                data-ws-telemetry
                ${state.telemetry ? 'checked' : ''}
              />
            </label>

            <div class="ws-actions">
              <button type="button" class="ws-download-btn" data-ws-download>
                <svg class="ws-download-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                <span>Download Wallpaper (.png)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function initWallpaperStudio() {
    const root = document.getElementById('wallpaper-studio-root');
    if (!root || root.dataset.wsInit === 'true') return;
    root.dataset.wsInit = 'true';

    const state = {
      formatId: FORMATS[0].id,
      artworkId: ARTWORKS[0].id,
      paletteId: PALETTES[0].id,
      callsign: DEFAULT_CALLSIGN,
      telemetry: true,
    };

    root.innerHTML = createStudioMarkup(state);

    const canvas = root.querySelector('[data-ws-canvas]');
    const dimBadge = root.querySelector('[data-ws-dim-badge]');
    const statusBadge = root.querySelector('[data-ws-status]');
    const metaArt = root.querySelector('[data-ws-meta-art]');
    const metaPalette = root.querySelector('[data-ws-meta-palette]');
    const noticeEl = root.querySelector('[data-ws-notice]');
    const callsignInput = root.querySelector('#ws-callsign-input');
    const resetBtn = root.querySelector('[data-ws-reset]');
    const telemetryCheckbox = root.querySelector('[data-ws-telemetry]');
    const downloadBtn = root.querySelector('[data-ws-download]');

    let rafId = 0;
    let statusTimer = 0;

    function setStatus(text, stateName) {
      if (!statusBadge) return;
      statusBadge.textContent = text;
      statusBadge.dataset.state = stateName;
    }

    function showNotice(message) {
      if (!noticeEl) return;
      if (!message) {
        noticeEl.hidden = true;
        noticeEl.textContent = '';
      } else {
        noticeEl.hidden = false;
        noticeEl.textContent = message;
      }
    }

    function updateMeta() {
      const fmt = FORMATS.find((f) => f.id === state.formatId) || FORMATS[0];
      const art = ARTWORKS.find((a) => a.id === state.artworkId) || ARTWORKS[0];
      const pal = PALETTES.find((p) => p.id === state.paletteId) || PALETTES[0];

      if (dimBadge) dimBadge.textContent = `${fmt.width} × ${fmt.height} · ${fmt.shortLabel}`;
      if (metaArt) metaArt.textContent = art.label;
      if (metaPalette) metaPalette.textContent = pal.label;
    }

    function scheduleRender() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        renderWallpaper(canvas, state, scheduleRender);
      });
    }

    // Event delegation for preset, artwork, and palette buttons
    root.addEventListener('click', (event) => {
      const formatBtn = event.target.closest('[data-ws-format]');
      if (formatBtn) {
        const nextId = formatBtn.dataset.wsFormat;
        if (nextId && nextId !== state.formatId) {
          state.formatId = nextId;
          root.querySelectorAll('[data-ws-format]').forEach((btn) => {
            const active = btn.dataset.wsFormat === nextId;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
          });
          playSfx('click');
          showNotice('');
          updateMeta();
          scheduleRender();
        }
        return;
      }

      const artBtn = event.target.closest('[data-ws-art]');
      if (artBtn) {
        const nextId = artBtn.dataset.wsArt;
        if (nextId && nextId !== state.artworkId) {
          state.artworkId = nextId;
          root.querySelectorAll('[data-ws-art]').forEach((btn) => {
            const active = btn.dataset.wsArt === nextId;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
          });
          playSfx('click');
          showNotice('');
          updateMeta();
          scheduleRender();
        }
        return;
      }

      const paletteBtn = event.target.closest('[data-ws-palette]');
      if (paletteBtn) {
        const nextId = paletteBtn.dataset.wsPalette;
        if (nextId && nextId !== state.paletteId) {
          state.paletteId = nextId;
          root.querySelectorAll('[data-ws-palette]').forEach((btn) => {
            const active = btn.dataset.wsPalette === nextId;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
          });
          playSfx('click');
          showNotice('');
          updateMeta();
          scheduleRender();
        }
      }
    });

    if (callsignInput) {
      callsignInput.addEventListener('input', () => {
        state.callsign = callsignInput.value;
        scheduleRender();
      });
    }

    if (resetBtn && callsignInput) {
      resetBtn.addEventListener('click', () => {
        state.callsign = DEFAULT_CALLSIGN;
        callsignInput.value = DEFAULT_CALLSIGN;
        playSfx('click');
        scheduleRender();
      });
    }

    if (telemetryCheckbox) {
      telemetryCheckbox.addEventListener('change', () => {
        state.telemetry = telemetryCheckbox.checked;
        playSfx('click');
        scheduleRender();
      });
    }

    if (downloadBtn) {
      downloadBtn.addEventListener('click', () => {
        showNotice('');
        try {
          // Ensure latest frame is synchronously drawn before export
          renderWallpaper(canvas, state, scheduleRender);
          const dataUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `mihono-bourbon-wallpaper-${state.formatId}.png`;
          link.href = dataUrl;
          document.body.appendChild(link);
          link.click();
          link.remove();

          playSfx('confirm');
          setStatus('EXPORTED PNG', 'exported');
          clearTimeout(statusTimer);
          statusTimer = setTimeout(() => setStatus('READY', 'ready'), 2400);
        } catch (err) {
          setStatus('EXPORT BLOCKED', 'error');
          showNotice(
            'Browser security blocked direct PNG export (common when opening via file://). Serve the site over HTTP/HTTPS to download full-resolution PNGs.'
          );
        }
      });
    }

    // Re-render once custom web fonts finish loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => scheduleRender()).catch(() => {});
    }

    // Initial render
    scheduleRender();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWallpaperStudio, { once: true });
  } else {
    initWallpaperStudio();
  }
})();
