'use strict';
// MOCADOX V3.4 — Cinematic Camera, Directional Lighting, Paper Texture & Comedy Motion Engine
// Breaks flat side-stage layouts with true filmic framing, cached organic paper grain,
// directional key-light shafts, Over-The-Shoulder silhouettes, anticipation/overshoot springs,
// punchline camera shake, and whip-pan / match-cut transitions.

const { createCanvas } = require('/Users/elank/.gemini/config/plugins/mocadox/bundle/node_modules/@napi-rs/canvas');

const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

// ============================================================================
// 1. COMEDY TIMING, ANTICIPATION, OVERSHOOT & IMPACT SHAKE CURVES
// ============================================================================

function easeOutCubic(t) {
  const x = clamp(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutCubic(t) {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

// Snappy cartoon overshoot (default c1=1.70158 -> ~10% overshoot; c1=2.4 -> punchy comedy pop)
function easeOutBack(t, c1 = 1.85) {
  const x = clamp(t);
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

// Anticipation -> Launch -> Overshoot -> Settle curve (returns 0 -> -dip -> 1.09 -> 1.0)
function anticipationOvershoot(t, { dip = 0.14, dipEnd = 0.22, overshoot = 1.9 } = {}) {
  const x = clamp(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (x < dipEnd) {
    const u = x / dipEnd;
    return -dip * Math.sin(u * Math.PI);
  }
  const u = (x - dipEnd) / (1 - dipEnd);
  return easeOutBack(u, overshoot);
}

// Damped harmonic spring (returns 0 -> overshoots 1 -> settles cleanly)
function springOvershoot(t, { damping = 5.5, freq = 14 } = {}) {
  const x = clamp(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  return 1 - Math.exp(-damping * x) * Math.cos(freq * x);
}

// Punchline impact micro-shake (returns { dx, dy, rot } decaying over `duration` frames)
function punchlineShake(frame, impactFrame, { amp = 14, rotAmp = 0.012, duration = 10 } = {}) {
  const dt = frame - impactFrame;
  if (dt < 0 || dt >= duration) return { dx: 0, dy: 0, rot: 0 };
  const decay = Math.pow(1 - dt / duration, 1.8);
  const dx = Math.sin(dt * 2.9 + 0.4) * amp * decay;
  const dy = Math.cos(dt * 3.7 + 1.1) * amp * 0.72 * decay;
  const rot = Math.sin(dt * 2.5) * rotAmp * decay;
  return { dx, dy, rot };
}

// ============================================================================
// 2. CINEMATIC FRAMING PRESETS (BREAKS FLAT SIDE-STAGE SYNDROME)
// ============================================================================
// Recommended episode camera mix:
//   MEDIUM: 30-40% | CLOSE_UP / ECU: 25-30% | INSERT_PROP: 15% | OTS: 10% | WIDE: 10% | DUTCH/ANGLE: 5%

const SHOT_PRESETS = {
  WIDE:             { zoom: 1.00, tilt: 0,      focusBiasY: 0.50, bgSoftness: 0.00 },
  MEDIUM:           { zoom: 1.18, tilt: 0,      focusBiasY: 0.48, bgSoftness: 0.06 },
  CLOSE_UP:         { zoom: 1.88, tilt: 0,      focusBiasY: 0.40, bgSoftness: 0.16 },
  EXTREME_CLOSE_UP: { zoom: 2.65, tilt: 0,      focusBiasY: 0.36, bgSoftness: 0.24 },
  INSERT_PROP:      { zoom: 2.05, tilt: 0,      focusBiasY: 0.52, bgSoftness: 0.20 },
  OTS:              { zoom: 1.48, tilt: 0,      focusBiasY: 0.44, bgSoftness: 0.12 },
  DUTCH_SHOCK:      { zoom: 1.65, tilt: -0.075, focusBiasY: 0.42, bgSoftness: 0.14 },
  LOW_HERO:         { zoom: 1.42, tilt: 0.025,  focusBiasY: 0.42, bgSoftness: 0.10 },
};

// Apply cinematic camera transform centered around focal target (fx, fy) in world space (default W/2, H/2)
function withCamera(ctx, W, H, cam, drawFn) {
  const preset = SHOT_PRESETS[cam.preset || 'MEDIUM'] || SHOT_PRESETS.MEDIUM;
  const zoom = cam.zoom !== undefined ? cam.zoom : preset.zoom;
  const fx = cam.fx !== undefined ? cam.fx : W * 0.5;
  const fy = cam.fy !== undefined ? cam.fy : H * preset.focusBiasY;
  const screenX = cam.screenX !== undefined ? cam.screenX : W * 0.5;
  const screenY = cam.screenY !== undefined ? cam.screenY : H * 0.5;
  const tilt = cam.tilt !== undefined ? cam.tilt : preset.tilt;
  const shake = cam.shake || { dx: 0, dy: 0, rot: 0 };

  ctx.save();
  ctx.translate(screenX + (shake.dx || 0), screenY + (shake.dy || 0));
  ctx.rotate(tilt + (shake.rot || 0));
  ctx.scale(zoom, zoom);
  ctx.translate(-fx, -fy);
  drawFn();
  ctx.restore();
}

// Soft atmospheric depth veil drawn between Background and Midground Hero to separate planes cleanly
function drawDepthSeparation(ctx, W, H, { color = '#FFF5E1', opacity = 0.14 } = {}) {
  if (opacity <= 0.001) return;
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = opacity;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// Over-The-Shoulder (OTS) foreground character silhouette framing the speaker in midground!
// side: 'left' | 'right'
function drawOtsForeground(ctx, charFn, id, W, H, opts = {}) {
  const side = opts.side || 'left';
  const deg = side === 'left' ? (opts.deg !== undefined ? opts.deg : 138) : (opts.deg !== undefined ? opts.deg : 222);
  const x = side === 'left' ? W * 0.14 : W * 0.86;
  const y = H * 0.86;
  const sc = opts.scale || 3.35;

  ctx.save();
  // Draw character silhouette in foreground, darkened slightly to push focus onto midground hero
  const off = createCanvas(W, H);
  const octx = off.getContext('2d');
  octx.save();
  octx.translate(x, y);
  octx.scale(sc, sc);
  charFn(octx, id, deg, Object.assign({ expression: 'flat', blink: 0 }, opts.charOpts || {}));
  octx.restore();

  // Subtle shadow tint over foreground OTS figure for cinematic depth separation
  octx.save();
  octx.globalCompositeOperation = 'source-atop';
  octx.fillStyle = opts.tint || 'rgba(22, 34, 44, 0.42)';
  octx.fillRect(0, 0, W, H);
  octx.restore();

  // Soft edge feathering via dual slightly offset alpha stamp (fast, zero filter lag)
  ctx.globalAlpha = 0.25;
  ctx.drawImage(off, -4, 0);
  ctx.drawImage(off, 4, 0);
  ctx.globalAlpha = 0.96;
  ctx.drawImage(off, 0, 0);
  ctx.restore();
}

// ============================================================================
// 3. DIRECTIONAL LIGHTING, SUNBEAMS & ATMOSPHERIC MOOD GRADING
// ============================================================================
// Moods: 'warm_day' | 'gallery_spot' | 'golden_hour' | 'moody_night' | 'comedy_pop'

function drawDirectionalLight(ctx, W, H, {
  mood = 'warm_day',
  sourceX = 0.18,
  sourceY = -0.05,
  targetX = 0.56,
  targetY = 0.72,
  intensity = 0.42,
  shafts = 3,
} = {}) {
  const sx = W * sourceX, sy = H * sourceY;
  const tx = W * targetX, ty = H * targetY;

  const palette = {
    warm_day:     { key: 'rgba(255, 244, 206, 1)', rim: 'rgba(255, 219, 132, 0.35)', shadow: 'rgba(24, 38, 52, 0.28)' },
    gallery_spot: { key: 'rgba(255, 238, 178, 1)', rim: 'rgba(255, 205, 81, 0.42)',  shadow: 'rgba(18, 25, 34, 0.46)' },
    golden_hour:  { key: 'rgba(255, 202, 128, 1)', rim: 'rgba(232, 124, 72, 0.34)',  shadow: 'rgba(42, 26, 44, 0.38)' },
    moody_night:  { key: 'rgba(146, 210, 232, 1)', rim: 'rgba(130, 190, 200, 0.35)', shadow: 'rgba(12, 22, 34, 0.52)' },
    comedy_pop:   { key: 'rgba(255, 232, 140, 1)', rim: 'rgba(255, 205, 81, 0.45)',  shadow: 'rgba(26, 24, 36, 0.24)' },
  }[mood] || { key: 'rgba(255, 244, 206, 1)', rim: 'rgba(255, 219, 132, 0.32)', shadow: 'rgba(24, 38, 52, 0.28)' };

  ctx.save();
  // A. Directional volumetric light shafts
  if (shafts > 0 && intensity > 0.02) {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < shafts; i++) {
      const spread = (i - (shafts - 1) * 0.5) * 0.16;
      const dx = tx - sx, dy = ty - sy;
      const bx1 = tx + spread * W - 120;
      const bx2 = tx + spread * W + 165;
      const g = ctx.createLinearGradient(sx, sy, tx, H * 0.92);
      g.addColorStop(0, palette.key);
      g.addColorStop(0.55, palette.rim);
      g.addColorStop(1, 'rgba(255, 240, 200, 0)');
      ctx.globalAlpha = intensity * (i === Math.floor(shafts / 2) ? 0.44 : 0.26);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(sx + spread * W * 0.35 - 55, sy);
      ctx.lineTo(sx + spread * W * 0.35 + 65, sy);
      ctx.lineTo(bx2 + dx * 0.12, H);
      ctx.lineTo(bx1 + dx * 0.12, H);
      ctx.closePath();
      ctx.fill();
    }
  }

  // B. Radial key-light falloff around hero focal area + soft directional vignette
  ctx.globalCompositeOperation = 'source-over';
  const rad = Math.max(W, H) * 0.72;
  const vig = ctx.createRadialGradient(tx, ty * 0.85, rad * 0.22, tx, ty * 0.85, rad);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.68, 'rgba(0,0,0,0.04)');
  vig.addColorStop(1, palette.shadow);
  ctx.globalAlpha = 1;
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ============================================================================
// 4. ORGANIC PAPER GRAIN / HAND-DRAWN TEXTURE OVERLAY (CACHED, ZERO FLICKER)
// ============================================================================
const _grainCache = new Map();

function getPaperGrainTile(seed = 1, tileSize = 256) {
  const key = `${seed}_${tileSize}`;
  if (_grainCache.has(key)) return _grainCache.get(key);
  const cv = createCanvas(tileSize, tileSize);
  const gctx = cv.getContext('2d');
  const img = gctx.createImageData(tileSize, tileSize);
  const d = img.data;
  // Deterministic LCG PRNG for reproducible grain without random frame flicker
  let s = (seed * 1664525 + 1013904223) >>> 0;
  for (let i = 0; i < d.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const n = (s >>> 24) & 255;
    // Subtle warm cream/sepia paper fiber tooth
    const val = 112 + Math.floor((n - 128) * 0.42);
    d[i] = Math.min(255, val + 12);
    d[i + 1] = Math.min(255, val + 6);
    d[i + 2] = Math.max(0, val - 8);
    d[i + 3] = 34;
  }
  gctx.putImageData(img, 0, 0);

  // Subtle horizontal & diagonal paper fibers
  gctx.strokeStyle = 'rgba(110, 88, 62, 0.08)';
  gctx.lineWidth = 1;
  for (let k = 0; k < 28; k++) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const x = (s >>> 16) % tileSize;
    s = (s * 1664525 + 1013904223) >>> 0;
    const y = (s >>> 16) % tileSize;
    gctx.beginPath();
    gctx.moveTo(x, y);
    gctx.lineTo(x + 14 + (k % 18), y + ((k % 3) - 1) * 3);
    gctx.stroke();
  }
  _grainCache.set(key, cv);
  return cv;
}

// Apply paper texture across full frame. Pass `boilFrame` (e.g. Math.floor(frame / 4)) for gentle 7.5fps hand-drawn boil, or 0 for static grain.
function applyPaperGrain(ctx, W, H, { opacity = 0.38, boilFrame = 0 } = {}) {
  const tile = getPaperGrainTile((boilFrame % 3) + 1, 256);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = opacity;
  const pat = ctx.createPattern(tile, 'repeat');
  ctx.fillStyle = pat;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ============================================================================
// 5. COMEDY REACTION FX & SPEED-LINES (FOR EXTREME CLOSE-UPS & PUNCHLINES)
// ============================================================================

function drawSpeedLines(ctx, W, H, { cx = W * 0.5, cy = H * 0.45, color = '#291C22', opacity = 0.18, count = 36, innerR = 320, phase = 0 } = {}) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = opacity;
  const outerR = Math.hypot(W, H) * 0.72;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + phase * 0.15;
    const jitter = ((i * 73) % 19) * 8;
    const r0 = innerR + jitter;
    ctx.lineWidth = (i % 3 === 0) ? 5.5 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.stroke();
  }
  ctx.restore();
}

// Stylized comic cues: 'shock' | 'sweat' | 'idea' | 'anger' | 'question'
function drawComicCue(ctx, x, y, type, t = 1, sc = 1) {
  const pop = easeOutBack(clamp(t * 2.2), 2.1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop * sc, pop * sc);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (type === 'shock') {
    ctx.strokeStyle = '#CF6442'; ctx.lineWidth = 6;
    for (const a of [-0.9, -0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 42, Math.sin(a) * 42);
      ctx.stroke();
    }
  } else if (type === 'sweat') {
    const dropY = Math.sin(clamp(t) * Math.PI * 0.5) * 12;
    ctx.translate(0, dropY);
    ctx.fillStyle = '#9ED8E8'; ctx.strokeStyle = '#291C22'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.quadraticCurveTo(15, 2, 11, 12);
    ctx.arc(0, 11, 11, 0, Math.PI);
    ctx.quadraticCurveTo(-15, 2, 0, -18);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(-3.5, 4, 2.5, 5, -0.2, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'idea') {
    ctx.fillStyle = '#FFCD51'; ctx.strokeStyle = '#291C22'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, -6, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8C9BA5';
    ctx.beginPath(); ctx.roundRect(-8, 10, 16, 10, 3); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI + (i / 5) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 24, -6 + Math.sin(a) * 24);
      ctx.lineTo(Math.cos(a) * 36, -6 + Math.sin(a) * 36);
      ctx.stroke();
    }
  } else if (type === 'anger') {
    ctx.strokeStyle = '#CF6442'; ctx.lineWidth = 5;
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 2 + 0.4);
      ctx.beginPath(); ctx.moveTo(6, -14); ctx.quadraticCurveTo(6, -6, 14, -6); ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

// ============================================================================
// 6. WHIP-PAN TRANSITION & CAMERA MIX AUDITOR
// ============================================================================

function drawWhipPanOverlay(ctx, W, H, progress, dir = 1) {
  const p = clamp(progress);
  const strength = Math.sin(p * Math.PI);
  if (strength <= 0.02) return;
  ctx.save();
  ctx.fillStyle = 'rgba(25, 36, 46, 0.22)';
  ctx.globalAlpha = strength;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255, 243, 216, 0.45)';
  ctx.lineWidth = 6;
  for (let y = 40; y < H; y += 64) {
    const off = ((y * 13) % 240) * dir * p;
    ctx.beginPath(); ctx.moveTo(off, y); ctx.lineTo(off + W * 0.65, y); ctx.stroke();
  }
  ctx.restore();
}

// Audits storyboard camera variety so episodes NEVER collapse into flat side-stage repetition
function auditCameraMix(shots) {
  const total = shots.length || 1;
  const counts = {};
  let maxConsecutiveMedium = 0, cur = 0;
  for (const s of shots) {
    const t = s.camera_preset || s.shot_type || 'MEDIUM';
    counts[t] = (counts[t] || 0) + 1;
    if (t === 'MEDIUM') { cur++; maxConsecutiveMedium = Math.max(maxConsecutiveMedium, cur); }
    else cur = 0;
  }
  const mediumRatio = (counts.MEDIUM || 0) / total;
  const closeupRatio = ((counts.CLOSE_UP || 0) + (counts.EXTREME_CLOSE_UP || 0)) / total;
  const warnings = [];
  if (mediumRatio > 0.50) warnings.push(`MEDIUM ratio too high (${(mediumRatio * 100).toFixed(1)}% > 50%) — break up flat side-stage shots`);
  if (closeupRatio < 0.18) warnings.push(`Close-up / reaction ratio too low (${(closeupRatio * 100).toFixed(1)}% < 18%) — add face close-ups on punchlines`);
  if (maxConsecutiveMedium > 3) warnings.push(`Found ${maxConsecutiveMedium} consecutive MEDIUM shots — insert CU/OTS/Insert cutaways`);
  return { total, counts, mediumRatio, closeupRatio, maxConsecutiveMedium, pass: warnings.length === 0, warnings };
}

module.exports = {
  clamp,
  lerp,
  easeOutCubic,
  easeInOutCubic,
  easeOutBack,
  anticipationOvershoot,
  springOvershoot,
  punchlineShake,
  SHOT_PRESETS,
  withCamera,
  drawDepthSeparation,
  drawOtsForeground,
  drawDirectionalLight,
  getPaperGrainTile,
  applyPaperGrain,
  drawSpeedLines,
  drawComicCue,
  drawWhipPanOverlay,
  auditCameraMix,
};
