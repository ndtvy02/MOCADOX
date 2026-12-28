'use strict';
// MOCADOX V3.5 — High-CTR Thumbnail Engine & Dynamic Bridge End-Screen Helper
// Core YouTube CTR Rules baked directly into code:
// - NO PowerPoint top dark banner boxes
// - ONE single unforgettable visual paradox (never 3 scattered props)
// - Huge Rig V3.3 foreground face whose eyeGaze points directly at the mystery object
// - Max 2-3 punchy words with heavy 3D ink outline + drop shadow (auto-fit via measureText)
// - Bottom-right corner kept clear of YouTube's duration badge (x>80%, y>82%)
// - Includes drawBridgeEndScreen() replacing static 5s Outros with live next-video lead-ins!

const path = require('path');
const { createCanvas, GlobalFonts } = require('/Users/elank/.gemini/config/plugins/mocadox/bundle/node_modules/@napi-rs/canvas');
const cine = require('./cinematic_engine.cjs');

let _fontsLoaded = false;
function ensureThumbFonts(extraFontDir) {
  if (_fontsLoaded) return;
  const dirs = [
    extraFontDir,
    path.resolve(__dirname, '../assets/fonts'),
    '/Users/elank/Documents/Gemini/EP006_Weird_Traditions_Part1/assets/fonts',
  ].filter(Boolean);
  const fs = require('fs');
  for (const d of dirs) {
    const eb = path.join(d, 'BeVietnamPro-ExtraBold.ttf');
    const bd = path.join(d, 'BeVietnamPro-Bold.ttf');
    if (fs.existsSync(eb)) {
      try { GlobalFonts.registerFromPath(eb, 'MocadoxDisplay'); } catch (_) {}
      if (fs.existsSync(bd)) {
        try { GlobalFonts.registerFromPath(bd, 'MocadoxBold'); } catch (_) {}
      }
      _fontsLoaded = true;
      return;
    }
  }
  _fontsLoaded = true;
}

// Draw dramatic radial cinema backdrop (zero flat split-slide PowerPoint look!)
function drawHighCtrBackdrop(ctx, W, H, {
  bgCore = '#1D4F5E',
  bgEdge = '#0B1D26',
  accentGlowX = 0.34,
  accentGlowY = 0.56,
  accentColor = 'rgba(255, 205, 81, 0.52)',
  speedLines = true,
  speedCx = 0.34,
  speedCy = 0.54,
} = {}) {
  const g = ctx.createRadialGradient(W * accentGlowX, H * accentGlowY, 30, W * 0.5, H * 0.5, W * 0.78);
  g.addColorStop(0, bgCore);
  g.addColorStop(1, bgEdge);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (speedLines) {
    cine.drawSpeedLines(ctx, W, H, {
      cx: W * speedCx,
      cy: H * speedCy,
      color: '#FFCD51',
      opacity: 0.13,
      count: 42,
      innerR: 170,
    });
  }

  // Warm hero glow behind the paradox object
  const halo = ctx.createRadialGradient(W * accentGlowX, H * accentGlowY, 18, W * accentGlowX, H * accentGlowY, 330);
  halo.addColorStop(0, accentColor);
  halo.addColorStop(0.55, 'rgba(255, 205, 81, 0.14)');
  halo.addColorStop(1, 'rgba(255, 205, 81, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(W * accentGlowX, H * accentGlowY, 330, 0, Math.PI * 2);
  ctx.fill();
}

// Draw free-floating punchy 2-line CTR headline (max 2-3 words total, NO PowerPoint box!)
function drawPunchyHeadline(ctx, lines, {
  x = 64,
  y = 112,
  maxWidth = 680,
  align = 'left',
  tilt = -0.045,
  colors = ['#FFFDF5', '#FFCD51'],
  baseSizes = [88, 118],
  lineGap = 104,
} = {}) {
  const family = GlobalFonts.has('MocadoxDisplay') ? 'MocadoxDisplay' : 'Arial Black, sans-serif';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  lines.forEach((text, i) => {
    let sz = baseSizes[i] || 96;
    ctx.font = `800 ${sz}px "${family}"`;
    while (ctx.measureText(text).width > maxWidth && sz > 44) {
      sz -= 2;
      ctx.font = `800 ${sz}px "${family}"`;
    }
    const ly = i * lineGap;
    // Deep extruded shadow for instant mobile readability
    ctx.fillStyle = '#0A141A';
    ctx.strokeStyle = '#0A141A';
    ctx.lineWidth = Math.max(16, sz * 0.19);
    ctx.strokeText(text, 6, ly + 8);
    ctx.fillText(text, 6, ly + 8);

    // Crisp dark ink outline
    ctx.strokeStyle = '#23171D';
    ctx.lineWidth = Math.max(12, sz * 0.14);
    ctx.strokeText(text, 0, ly);

    // Bright fill
    ctx.fillStyle = colors[i] || '#FFCD51';
    ctx.fillText(text, 0, ly);
  });
  ctx.restore();
}

// Draw subtle warm character rim-light behind foreground hero face
function drawCharacterRimGlow(ctx, cx, cy, r = 270, color = 'rgba(255, 224, 130, 0.55)') {
  const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  g.addColorStop(0, color);
  g.addColorStop(0.6, 'rgba(255, 205, 81, 0.15)');
  g.addColorStop(1, 'rgba(255, 205, 81, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
}

// Subtle brand corner badge placed safely TOP-RIGHT (never bottom-right duration zone!)
function drawSafeBrandTag(ctx, W, text = 'MOCADOX') {
  const family = GlobalFonts.has('MocadoxDisplay') ? 'MocadoxDisplay' : 'Arial Black, sans-serif';
  ctx.save();
  ctx.fillStyle = 'rgba(17, 45, 56, 0.78)';
  ctx.strokeStyle = 'rgba(255, 205, 81, 0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(W - 196, 22, 172, 42, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF3D8';
  ctx.font = `800 22px "${family}"`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, W - 110, 44);
  ctx.restore();
}

// ============================================================================
// DYNAMIC BRIDGE END-SCREEN (Replaces static 5s Outro on YouTube Long-form!)
// Leaves clean exact YouTube End-Screen video-card placeholders on the right while
// Mộc stays alive on the left pointing toward the next video to maximize binge-watch!
// ============================================================================
function drawBridgeEndScreen(ctx, charFn, W, H, t, {
  hookLine = 'CÒN 1 BÍ MẬT KỲ LẠ HƠN NỮA...',
  nextVideoPrompt = 'Bấm xem tiếp ngay tại đây →',
  charId = 'moc',
  viseme = 'E',
  mouthOpen = 0.5,
} = {}) {
  ensureThumbFonts();
  const family = GlobalFonts.has('MocadoxDisplay') ? 'MocadoxDisplay' : 'Arial Black, sans-serif';
  const boldFam = GlobalFonts.has('MocadoxBold') ? 'MocadoxBold' : 'Arial, sans-serif';

  // Warm cinema teal gradient
  drawHighCtrBackdrop(ctx, W, H, { bgCore: '#1D5C58', bgEdge: '#0E242C', accentGlowX: 0.25, accentGlowY: 0.62, speedLines: false });

  // Living host on the left pointing straight at the YouTube End-Screen card slot on the right!
  const pop = cine.springOvershoot(cine.clamp(t * 2.5));
  drawCharacterRimGlow(ctx, W * 0.24, H * 0.62, 260);
  ctx.save();
  ctx.translate(W * 0.24, H * 0.65);
  ctx.scale(1.85 * (0.94 + 0.06 * pop), 1.85 * (0.94 + 0.06 * pop));
  charFn(ctx, charId, 24, {
    expression: 'smug',
    eyeGazeX: 0.78,
    headTilt: -0.06 + Math.sin(t * 4) * 0.02,
    left: 1.05,
    right: 0.2,
    viseme,
    mouthOpen,
  });
  ctx.restore();

  // Top-left bridge hook text (keeps momentum high so viewers don't bounce!)
  ctx.save();
  ctx.fillStyle = '#FFCD51';
  ctx.strokeStyle = '#18242E';
  ctx.lineWidth = 8;
  ctx.lineJoin = 'round';
  ctx.font = `800 44px "${family}"`;
  ctx.textAlign = 'left';
  ctx.strokeText(hookLine, 86, 130);
  ctx.fillText(hookLine, 86, 130);

  ctx.fillStyle = '#FFF3D8';
  ctx.font = `700 28px "${boldFam}"`;
  ctx.fillText(nextVideoPrompt, 86, 182);
  ctx.restore();

  // Subtle dashed frame guides aligned to YouTube Studio's standard 16:9 End-Screen video element
  const cardW = 640, cardH = 360;
  const cardX = W - cardW - 110, cardY = Math.round(H * 0.30);
  const pulse = 0.65 + 0.35 * Math.sin(t * 6);
  ctx.save();
  ctx.fillStyle = 'rgba(255, 243, 216, 0.07)';
  ctx.strokeStyle = `rgba(255, 205, 81, ${pulse.toFixed(2)})`;
  ctx.lineWidth = 5;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 20);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated directional arrow pointing from Mộc to the next video card
  const arrowX = cardX - 95 + Math.sin(t * 7) * 14;
  const arrowY = cardY + cardH * 0.5;
  ctx.fillStyle = '#FFCD51';
  ctx.strokeStyle = '#291C22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(arrowX - 38, arrowY - 16);
  ctx.lineTo(arrowX + 8, arrowY - 16);
  ctx.lineTo(arrowX + 8, arrowY - 34);
  ctx.lineTo(arrowX + 46, arrowY);
  ctx.lineTo(arrowX + 8, arrowY + 34);
  ctx.lineTo(arrowX + 8, arrowY + 16);
  ctx.lineTo(arrowX - 38, arrowY + 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  cine.applyPaperGrain(ctx, W, H, { opacity: 0.34, boilFrame: Math.floor(t * 7.5) });
}

// Draw a crisp circular archival/prop badge (for EP014+ Zero-Text A/B Test Thumbnails!)
function drawCircleBadge(ctx, imgOrDrawFn, cx, cy, r, {
  ringColor = '#23171D',
  ringWidth = 8,
  bgColor = '#FFFDF8',
  shadow = true,
  microLabel = '',
  labelColor = '#181014',
} = {}) {
  ensureThumbFonts();
  const boldFam = GlobalFonts.has('MocadoxBold') ? 'MocadoxBold' : 'Arial, sans-serif';
  ctx.save();
  if (shadow) {
    ctx.fillStyle = 'rgba(10, 14, 22, 0.28)';
    ctx.beginPath(); ctx.arc(cx + 5, cy + 7, r + ringWidth * 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = bgColor;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r - 2, 0, Math.PI * 2); ctx.clip();
  if (typeof imgOrDrawFn === 'function') {
    imgOrDrawFn(ctx, cx, cy, r);
  } else if (imgOrDrawFn && imgOrDrawFn.width && imgOrDrawFn.height) {
    const ir = imgOrDrawFn.width / imgOrDrawFn.height;
    const d = r * 2;
    let dw = d, dh = d;
    if (ir > 1) dw = d * ir; else dh = d / ir;
    ctx.drawImage(imgOrDrawFn, cx - dw / 2, cy - dh / 2, dw, dh);
  }
  ctx.restore();

  ctx.strokeStyle = ringColor;
  ctx.lineWidth = ringWidth;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

  if (microLabel) {
    ctx.fillStyle = labelColor;
    ctx.font = `700 20px "${boldFam}"`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(microLabel, cx, cy + r + 10);
  }
  ctx.restore();
}

// ============================================================================
// V8 EDITORIAL HELPERS (Veteran Million-View Documentary Thumbnail Standard)
// - High-contrast silver-gelatin archival monochrome (toArchivalBW)
// - Flat matte crimson redaction bar across eyes/paradox (drawCensorBar)
// - Authentic subtle 35mm film grain (applyFineFilmGrain)
// ============================================================================
function toArchivalBW(img, { contrast = 1.30, brightness = -5, warmTint = 0 } = {}) {
  const c = createCanvas(img.width, img.height);
  const ctx = c.getContext('2d');
  ctx.drawImage(img, 0, 0);
  const id = ctx.getImageData(0, 0, c.width, c.height);
  const d = id.data;
  for (let i = 0; i < d.length; i += 4) {
    let l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    l = Math.max(0, Math.min(255, (l - 128) * contrast + 128 + brightness));
    d[i] = Math.min(255, l + warmTint * 10);
    d[i + 1] = Math.min(255, l + warmTint * 4);
    d[i + 2] = Math.max(0, l - warmTint * 8);
  }
  ctx.putImageData(id, 0, 0);
  return c;
}

function drawCensorBar(ctx, cx, cy, w, h, text = '', {
  bg = '#D91E36',
  fg = '#FFFFFF',
  rot = -0.018,
  fontSize = 42,
} = {}) {
  ensureThumbFonts();
  const family = GlobalFonts.has('MocadoxDisplay') ? 'MocadoxDisplay' : 'Arial Black, sans-serif';
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.fillStyle = bg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  if (text) {
    let sz = fontSize;
    ctx.font = `900 ${sz}px "${family}"`;
    while (ctx.measureText(text).width > w - 24 && sz > 18) {
      sz -= 2;
      ctx.font = `900 ${sz}px "${family}"`;
    }
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 2);
  }
  ctx.restore();
}

function applyFineFilmGrain(ctx, W, H, alpha = 0.04) {
  const g = createCanvas(320, 180);
  const gctx = g.getContext('2d');
  const id = gctx.createImageData(320, 180);
  const d = id.data;
  let s = 1337;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 16807) % 2147483647;
    const v = s & 255;
    d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = Math.round(255 * alpha);
  }
  gctx.putImageData(id, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(g, 0, 0, W, H);
  ctx.restore();
}

module.exports = {
  ensureThumbFonts,
  drawHighCtrBackdrop,
  drawPunchyHeadline,
  drawCharacterRimGlow,
  drawSafeBrandTag,
  drawCircleBadge,
  toArchivalBW,
  drawCensorBar,
  applyFineFilmGrain,
  drawBridgeEndScreen,
};
