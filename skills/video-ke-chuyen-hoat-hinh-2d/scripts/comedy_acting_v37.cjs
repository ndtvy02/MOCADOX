'use strict';
// ============================================================================
// MOCADOX V3.7 — CLEAN NATIVE HAIR-V2 COMEDY ACTING LIBRARY (comedy_acting_v37.cjs)
// 100% NATIVE Hair-v2 Rig V3.3 eyes, eyelids, brows & mouths — ZERO pasted face masks,
// ZERO double eyebrows, ZERO mismatched skin patches!
// All 13 meme situation actions use real 3-phase timing, expressive body silhouettes
// (leaning, recoiling, peeking, slumping, desk-slamming) and 100% NATIVE Hair-v2 arm(j)
// Z-order (`leftProp`/`rightProp`) — ZERO ugly external arms pasted over torso or chin!
// ============================================================================

const path = require('path');
const fs = require('fs');
const { GlobalFonts } = require('/Users/elank/.gemini/config/plugins/mocadox/bundle/node_modules/@napi-rs/canvas');
const hairLib = require('./hair_v2_costumes.cjs');
const cine = require('./cinematic_engine.cjs');

const INK = '#291C22';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * clamp(t);

// ============================================================================
// MOCADOX V3.8 — 5-CAST PERSONALITY BIBLE (Memorable Cast, Zero Bland Extras!)
// ============================================================================
const CAST_PERSONALITY_BIBLE = {
  moc:  { role: 'Host nghiêm túc → dần bất lực', traits: 'Cố giải thích thế giới logic rồi sụp đổ trước sự vô lý của loài người', defaultExpr: 'deadpan_done', comedyExprs: ['shock_pinpoint', 'dread_gloom', 'cringe_polite', 'deadpan_done'] },
  theo: { role: 'Tự tin thái quá / Hay làm quá', traits: 'Tỷ phú, quý tộc, ông trùm hoặc kẻ ra quyết định đi vào lòng đất với vẻ tự hào', defaultExpr: 'smug_sly', comedyExprs: ['smug_sly', 'joy', 'rage_slam'] },
  lina: { role: 'Sắc sảo / Thực tế / Khịa gắt', traits: 'Tỉnh táo, bắt bài nhanh, chuyên ném bảng điểm âm hoặc bóc mẽ sự phi lý', defaultExpr: 'smug_sly', comedyExprs: ['smug_sly', 'deadpan_done', 'skeptical'] },
  june: { role: 'Mọt sách / Tận tâm quá mức', traits: 'Nghệ nhân, bác sĩ, nhà khoa học làm mấy chuyện kỳ quặc với gương mặt cực kỳ nghiêm túc', defaultExpr: 'smile', comedyExprs: ['smile', 'confused', 'shock_pinpoint'] },
  sam:  { role: 'Người thường đại diện khán giả', traits: 'Hỏi đúng câu khán giả nghĩ, hay gánh hậu quả, quê độ hoặc há hốc mồm chứng kiến', defaultExpr: 'wow', comedyExprs: ['shock_pinpoint', 'dread_gloom', 'cringe_polite'] },
};

// Modern Anachronistic Comedy Props ready to drop into historical / imagined gag scenes!
// type: 'smartphone' | 'mic_moc' | 'milk_tea' | 'warning_cone' | 'credit_card'
function drawAnachronisticProp(ctx, type, x, y, scale = 1, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(opts.rot || 0);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (type === 'smartphone') {
    ctx.fillStyle = '#181B22'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(-16, -28, 32, 56, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7EE8FA'; ctx.fillRect(-12, -21, 24, 42);
    if (opts.label) drawSafeText(ctx, opts.label, 0, 0, 22, { size: 9, minSize: 7, color: '#111622' });
  } else if (type === 'mic_moc') {
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(-6, -34, 12, 50, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D91E36'; ctx.beginPath(); ctx.roundRect(-16, -32, 32, 24, 4); ctx.fill(); ctx.stroke();
    drawSafeText(ctx, 'MOC', 0, -20, 28, { size: 12, minSize: 8, color: '#FFFDF8' });
    ctx.fillStyle = '#383E4A'; ctx.beginPath(); ctx.arc(0, -44, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (type === 'milk_tea') {
    // Iced bubble tea cup with fat straw & tapioca pearls (hilarious in ancient Rome/Egypt!)
    ctx.fillStyle = '#2E7D5B'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.fillRect(-4, -52, 8, 28); ctx.strokeRect(-4, -52, 8, 28);
    ctx.fillStyle = '#DFB68A';
    ctx.beginPath(); ctx.moveTo(-22, -24); ctx.lineTo(22, -24); ctx.lineTo(16, 28); ctx.lineTo(-16, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#291C22';
    for (const [bx, by] of [[-8, 20], [0, 22], [8, 19], [-4, 13], [5, 13]]) { ctx.beginPath(); ctx.arc(bx, by, 3.6, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#FFFDF8'; ctx.fillRect(-25, -28, 50, 7); ctx.strokeRect(-25, -28, 50, 7);
  } else if (type === 'warning_cone') {
    ctx.fillStyle = '#E86A2C'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-24, 24); ctx.lineTo(-6, -32); ctx.lineTo(6, -32); ctx.lineTo(24, 24); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF8'; ctx.fillRect(-14, -10, 28, 10);
    ctx.fillStyle = '#E86A2C'; ctx.beginPath(); ctx.roundRect(-30, 20, 60, 10, 4); ctx.fill(); ctx.stroke();
  } else if (type === 'credit_card') {
    ctx.fillStyle = '#18242E'; ctx.strokeStyle = '#F2C14E'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(-34, -21, 68, 42, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F2C14E'; ctx.fillRect(-24, -4, 14, 10);
    drawSafeText(ctx, 'VIP', 14, -8, 30, { size: 12, minSize: 8, color: '#F2C14E' });
  }
  ctx.restore();
}

let _fontsLoaded = false;
function ensureComedyFonts() {
  if (_fontsLoaded) return;
  const fontDir = path.resolve(__dirname, '../assets/fonts');
  for (const [f, fam] of [['BeVietnamPro-ExtraBold.ttf', 'BVExtraBold'], ['BeVietnamPro-Bold.ttf', 'BVBold']]) {
    const fp = path.join(fontDir, f);
    if (fs.existsSync(fp)) { try { GlobalFonts.registerFromPath(fp, fam); } catch (_) {} }
  }
  _fontsLoaded = true;
}

function drawSafeText(ctx, text, x, y, maxW, {
  size = 34, minSize = 14, color = '#FFFDF8', align = 'center', strokeWidth = 0, strokeColor = INK,
} = {}) {
  ensureComedyFonts();
  const fam = GlobalFonts.has('BVExtraBold') ? 'BVExtraBold' : 'Arial Black, sans-serif';
  let sz = size;
  ctx.save();
  ctx.font = `800 ${sz}px "${fam}"`;
  while (ctx.measureText(text).width > maxW && sz > minSize) { sz -= 1; ctx.font = `800 ${sz}px "${fam}"`; }
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (strokeWidth > 0) { ctx.strokeStyle = strokeColor; ctx.lineWidth = strokeWidth; ctx.strokeText(text, x, y); }
  ctx.fillStyle = color; ctx.fillText(text, x, y);
  ctx.restore();
}

function drawCleanCreamPunchlineStage(ctx, W, H, { bgColor = '#F5EFE2', subtleGrid = false, floorY = null } = {}) {
  ctx.save();
  ctx.fillStyle = bgColor; ctx.fillRect(0, 0, W, H);
  if (subtleGrid) {
    ctx.strokeStyle = 'rgba(41, 28, 34, 0.05)'; ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  if (floorY !== null) {
    ctx.fillStyle = '#E6DCC8'; ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
  }
  ctx.restore();
}

function drawSweatDrop(ctx, x, y, scale = 1, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = '#A8E6F5'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -13); ctx.bezierCurveTo(10, 0, 10, 12, 0, 13); ctx.bezierCurveTo(-10, 12, -10, 0, 0, -13); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(-2.5, 3, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// 100% NATIVE Hair-v2 grounded draw (ZERO pasted face mask!)
function drawGrounded(ctx, charFn, id, x, footY, scale, deg, opts = {}) {
  if (opts.shadow !== false) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 20, 26, 0.18)';
    ctx.beginPath(); ctx.ellipse(x, footY + 4, 46 * scale, 11 * scale, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const charY = footY - 162 * scale;
  ctx.save();
  ctx.translate(x, charY);
  ctx.scale(scale, scale);
  charFn(ctx, id, deg, opts);
  ctx.restore();
  return charY;
}

// ============================================================================
// 13 NATIVE HAIR-V2 MEME SITUATION ACTIONS (3-PHASE, ZERO FACE PATCHES!)
// ============================================================================

// 1. glassesToggle — Kéo kính soi kỹ (Articulated native elbow + frontForearm Z-layer!)
function actGlassesToggle(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const uReach = cine.easeInOutCubic(clamp(p / 0.32));
  const uPull = cine.easeOutBack(clamp((p - 0.32) / 0.38), 1.5);

  const deg = dir > 0 ? 18 : 342;
  const armAng = lerp(0.35, 1.48, uReach);
  const elbowBend = lerp(0.10, 1.85, uReach) - 0.18 * clamp(uPull);
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit,
    torsoLean: dir * 0.12 * clamp(uPull),
    expression: p > 0.35 ? 'smug_sly' : 'flat',
    eyeGazeX: dir * (p > 0.35 ? 0.72 : 0.35),
    eyeGazeY: p > 0.35 ? -0.10 : 0,
    headTilt: -dir * 0.10 * clamp(uPull),
    left: dir > 0 ? armAng : 0.35,
    right: dir < 0 ? armAng : 0.35,
    leftBend: dir > 0 ? elbowBend : 0,
    rightBend: dir < 0 ? elbowBend : 0,
    leftFront: dir > 0 && uReach > 0.55,
    rightFront: dir < 0 && uReach > 0.55,
    leftArmLen: dir > 0 ? 1.28 : 1,
    rightArmLen: dir < 0 ? 1.28 : 1,
    glasses: false,
  });

  const gY = charY + (15 + 11 * clamp(uPull)) * scale;
  const gX = x + dir * 24 * scale;

  ctx.save(); ctx.translate(gX, gY); ctx.rotate(-dir * 0.06 * clamp(uPull));
  ctx.strokeStyle = INK; ctx.lineWidth = 3.6 * scale; ctx.fillStyle = 'rgba(225, 248, 255, 0.32)';
  ctx.beginPath(); ctx.roundRect(-32 * scale, -13 * scale, 28 * scale, 22 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(4 * scale, -13 * scale, 28 * scale, 22 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4 * scale, -2 * scale); ctx.lineTo(4 * scale, -2 * scale); ctx.stroke();
  if (p > 0.42 && p < 0.78) {
    ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 3.8 * scale;
    ctx.beginPath(); ctx.moveTo(-24 * scale, -8 * scale); ctx.lineTo(-14 * scale, 4 * scale); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12 * scale, -8 * scale); ctx.lineTo(22 * scale, 4 * scale); ctx.stroke();
  }
  ctx.restore();
}

// 2. cameraGlance — Liếc thẳng máy quay kiểu @VuiVe (Native 'deadpan' + shifting eyeGaze!)
function actCameraGlance(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const fromSide = opts.fromSide || 1;
  const uEye = cine.easeOutCubic(clamp((p - 0.18) / 0.22));
  const uHead = cine.easeInOutCubic(clamp((p - 0.32) / 0.32));
  const deg = lerp(fromSide * 34, fromSide * 4, uHead);
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts,
    expression: 'deadpan_done',
    eyeGazeX: lerp(fromSide * 0.85, 0, uEye),
    headTilt: -fromSide * 0.11 * uHead,
    torsoLean: -fromSide * 0.07 * uHead,
    left: 0.25, right: -0.18,
  });
  if (p > 0.55) drawSweatDrop(ctx, x + 58 * scale, charY - 22 * scale + (p - 0.55) * 16 * scale, scale * 0.9, (p - 0.55) / 0.2);
}

// 3. peekFromEdge — Thò đầu từ mép khung hình (Native 'sideeye' + 'smug'!)
function actPeekFromEdge(ctx, charFn, id, W, H, scale, p, opts = {}) {
  const edge = opts.edge || 'left';
  const yPos = opts.y !== undefined ? opts.y : H * 0.62;
  const xPos = opts.x !== undefined ? opts.x : W * 0.50;
  const pop = cine.springOvershoot(clamp((p - 0.12) / 0.42), { damping: 5.0, freq: 13 });
  const bob = Math.sin(p * Math.PI * 4) * 5;
  ctx.save();
  if (edge === 'left') {
    ctx.translate(lerp(-125 * scale, 52 * scale, pop), yPos + bob); ctx.rotate(0.45); ctx.scale(scale, scale);
    charFn(ctx, id, 18, { ...opts, expression: 'smug_sly', eyeGazeX: 0.82, left: 0.55 });
  } else if (edge === 'right') {
    ctx.translate(lerp(W + 125 * scale, W - 52 * scale, pop), yPos + bob); ctx.rotate(-0.45); ctx.scale(scale, scale);
    charFn(ctx, id, 342, { ...opts, expression: 'smug_sly', eyeGazeX: -0.82, right: 0.55 });
  } else {
    ctx.translate(xPos, lerp(H + 175 * scale, H - 15 * scale, pop) + bob); ctx.scale(scale, scale);
    charFn(ctx, id, 4, { ...opts, expression: 'smug_sly', eyeGazeY: -0.45, left: 0.3, right: 0.3 });
  }
  ctx.restore();
}

// 4. awkwardSmile — Cười gượng bất lực (100% Native Hair-v2 smile + asymmetric tired lids + single sweat drop!)
function actAwkwardSmile(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const u = clamp((p - 0.20) / 0.35);
  const jitter = p > 0.25 ? Math.sin(p * 110) * 1.4 * scale : 0;
  const charY = drawGrounded(ctx, charFn, id, x + jitter, footY, scale, opts.deg !== undefined ? opts.deg : 8, {
    ...opts,
    expression: p > 0.22 ? 'cringe_polite' : 'smile',
    headTilt: -0.09 * u,
    torsoLean: 0.06 * u,
    squash: -0.06 * u,
    left: 0.38, right: 0.38,
  });
  if (p > 0.28) {
    const dropU = clamp((p - 0.28) / 0.65);
    drawSweatDrop(ctx, x + 58 * scale, charY - 26 * scale + dropU * 28 * scale, scale * 0.95, 1);
  }
}

// 5. dropPapers — Buông xấp tài liệu rơi lả tả (100% NATIVE Hair-v2 arm(j)!)
function actDropPapers(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const dropped = p >= 0.30;
  const dropU = clamp((p - 0.30) / 0.70);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, 10, {
    ...opts, outfit,
    expression: dropped ? 'dread_gloom' : 'smile',
    eyeGazeY: dropped ? 0.55 : 0,
    torsoLean: dropped ? 0.14 * cine.easeOutCubic(clamp(dropU * 2)) : 0,
    headTilt: dropped ? -0.10 : 0,
    squash: dropped ? -0.07 : 0,
    left: dropped ? 0.04 : 0.72,
    right: dropped ? 0.04 : 0.42,
    leftProp: !dropped ? (c) => {
      c.save(); c.translate(4, -6);
      for (let k = 0; k < 3; k++) {
        c.fillStyle = '#FFFDF8'; c.strokeStyle = INK; c.lineWidth = 3;
        c.beginPath(); c.roundRect(-26 + k * 2, -20 - k * 4, 54, 40, 4); c.fill(); c.stroke();
      }
      c.restore();
    } : null,
  });

  if (dropped) {
    const seeds = [[-78, 0.6], [-40, -0.8], [-12, 0.3], [22, -0.5], [58, 0.9], [92, -0.4], [5, 1.2]];
    for (let i = 0; i < seeds.length; i++) {
      const [dx, rotSpd] = seeds[i];
      const u = clamp(dropU * (1.15 - (i % 3) * 0.12));
      const px = x + (dx * u + Math.sin(u * 9 + i) * 18) * scale;
      const py = lerp(charY + 94 * scale, footY - (6 + (i % 3) * 6) * scale, cine.easeOutCubic(u));
      ctx.save(); ctx.translate(px, py); ctx.rotate(rotSpd * u * 3.5);
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * scale;
      ctx.fillRect(-22 * scale, -15 * scale, 44 * scale, 30 * scale); ctx.strokeRect(-22 * scale, -15 * scale, 44 * scale, 30 * scale);
      ctx.restore();
    }
  }
}

// 6. slideUnderTable — Trượt xuống gầm bàn (Native 'deadpan' peeking over desk edge!)
function actSlideUnderTable(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const slideU = cine.easeInOutCubic(clamp((p - 0.16) / 0.72));
  const dropDist = slideU * 108 * scale;
  const baseFootY = tableTopY + 54 * scale;

  ctx.save();
  ctx.beginPath(); ctx.rect(x - 240 * scale, 0, 480 * scale, tableTopY); ctx.clip();
  drawGrounded(ctx, charFn, id, x, baseFootY + dropDist, scale, opts.deg !== undefined ? opts.deg : 6, {
    ...opts,
    expression: 'dread_gloom',
    eyeGazeY: -0.22 * slideU,
    shadow: false,
  });
  ctx.restore();

  const tw = (opts.tableWidth || 360) * scale;
  ctx.save();
  ctx.fillStyle = '#B88456'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, tableTopY, tw, 28 * scale, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8F623B';
  ctx.fillRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 130 * scale);
  ctx.strokeRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 130 * scale);
  if (slideU > 0.35) {
    const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
    ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x + 56 * scale, tableTopY + 2, 14 * scale, 9 * scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// 7. handFreeze — Khựng tay cầm nĩa (100% NATIVE Hair-v2 arm(j) Z-order + leftProp!)
function actHandFreeze(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const uRaise = cine.easeOutCubic(clamp(p / 0.30));
  const frozen = p >= 0.30;
  const uLookUp = clamp((p - 0.50) / 0.22);
  const shiver = (frozen && p < 0.62) ? Math.sin(p * 135) * 1.8 * scale : 0;

  drawGrounded(ctx, charFn, id, x + shiver, footY, scale, 16, {
    ...opts, outfit,
    expression: frozen ? 'shock_pinpoint' : 'smile',
    eyeGazeX: frozen ? lerp(0.15, 0.85, uLookUp) : 0.2,
    eyeGazeY: frozen ? lerp(0.55, -0.1, uLookUp) : 0.3,
    torsoLean: frozen ? -0.12 : 0.04,
    headTilt: frozen ? -0.09 * uLookUp : 0.04,
    headScaleX: frozen ? 0.94 : 1,
    headScaleY: frozen ? 1.09 : 1,
    left: lerp(0.25, 1.52, uRaise),
    leftArmLen: 1.08,
    leftProp: (c) => {
      c.save(); c.rotate(-0.45);
      c.strokeStyle = INK; c.lineWidth = 6.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-12, 10); c.lineTo(28, -22); c.stroke();
      c.strokeStyle = '#DCE4EA'; c.lineWidth = 3.2;
      c.beginPath(); c.moveTo(-12, 10); c.lineTo(28, -22); c.stroke();
      for (const off of [-6, 0, 6]) {
        c.beginPath(); c.moveTo(26, -22 + off); c.lineTo(38, -32 + off); c.stroke();
      }
      c.restore();
    },
    right: frozen ? 0.38 : 0.1,
    blink: frozen ? 0 : (opts.blink || 0),
  });
}

// 8. spitTake — Uống nước chạm môi thật → Sốc phun sặc (Articulated elbow + front-lip Z-layer!)
// Phase 1 (0.00-0.14): Nâng ly lên sát miệng | Phase 2 (0.14-0.36): Ly chạm môi ngửa đầu uống ực |
// Phase 3 (0.36-0.80): Sốc giật đầu hạ ly & phun nước mạnh | Phase 4 (0.80-1.00): Hồi nhịp ho sốc!
function actSpitTake(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const uRaise = cine.easeInOutCubic(clamp(p / 0.14));
  const sipping = p >= 0.12 && p < 0.36;
  const uSip = sipping ? Math.sin(clamp((p - 0.12) / 0.24) * Math.PI) : 0;
  const spitting = p >= 0.36 && p <= 0.80;
  const spitU = clamp((p - 0.36) / 0.44);
  const uDrop = cine.easeOutCubic(clamp((p - 0.36) / 0.18));

  const deg = dir > 0 ? 24 : 336;
  let armAng, elbowBend, mugTilt;
  if (p < 0.36) {
    armAng = lerp(0.68, 1.56, uRaise);
    elbowBend = lerp(0.18, 2.10, uRaise) + 0.08 * uSip;
    mugTilt = -dir * (lerp(0.05, 0.48, uRaise) + 0.24 * uSip);
  } else {
    armAng = lerp(1.56, 1.08, uDrop);
    elbowBend = lerp(2.10, 0.18, uDrop);
    mugTilt = lerp(-dir * 0.48, dir * 0.26, uDrop);
  }

  // Exact Layer Split: upper sleeve stays BEHIND torso/chin; forearm+mug passes IN FRONT OF lips while sipping!
  const bringInFront = elbowBend > 0.85;
  const mugProp = (c) => {
    c.save();
    // Shift mug so handle sits right in palm (0,0) and top rim kisses lips when bent up!
    c.translate(bringInFront ? -dir * 10 : dir * 13, bringInFront ? -4 : 0);
    c.rotate(mugTilt);
    // Handle
    c.strokeStyle = INK; c.lineWidth = 4.0;
    c.beginPath(); c.arc(bringInFront ? dir * 13 : -dir * 12, 0, 8.2, 0, Math.PI * 2); c.stroke();
    // Mug body
    c.fillStyle = '#FFCD51'; c.strokeStyle = INK; c.lineWidth = 3.2;
    c.beginPath(); c.roundRect(-14, -17, 28, 32, 6); c.fill(); c.stroke();
    // Visible water/tea rim inside tilted mug!
    c.fillStyle = '#9ADAF0'; c.strokeStyle = INK; c.lineWidth = 2.0;
    c.beginPath(); c.ellipse(0, -14, 11, 3.8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
  };

  let expr = 'smile';
  if (sipping) expr = 'sip';
  else if (spitting) expr = 'spit_squeeze';
  else if (p > 0.80) expr = 'shock_pinpoint';

  const gulpBob = sipping ? 0.035 * Math.sin((p - 0.12) * 44) : 0;
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit,
    expression: expr,
    torsoLean: spitting ? -dir * 0.18 : (sipping ? -dir * 0.05 * uSip : 0.03),
    headTilt: spitting ? -dir * 0.20 : (sipping ? -dir * 0.13 * uSip : 0.02),
    squash: spitting ? 0.14 * Math.sin(spitU * Math.PI) : gulpBob,
    headScaleX: spitting ? 1.08 : 1,
    headScaleY: spitting ? 0.92 : 1,
    bodySkew: spitting ? -dir * 0.10 * Math.sin(spitU * Math.PI) : 0,
    left: dir > 0 ? armAng : (spitting ? 0.52 : 0.12),
    right: dir < 0 ? armAng : (spitting ? 0.52 : 0.12),
    leftBend: dir > 0 ? elbowBend : 0,
    rightBend: dir < 0 ? elbowBend : 0,
    leftFront: dir > 0 && bringInFront,
    rightFront: dir < 0 && bringInFront,
    leftArmLen: dir > 0 ? (bringInFront ? 1.38 : 1.12) : 1,
    rightArmLen: dir < 0 ? (bringInFront ? 1.38 : 1.12) : 1,
    leftProp: dir > 0 ? mugProp : null,
    rightProp: dir < 0 ? mugProp : null,
  });

  if (sipping && uSip > 0.45) {
    drawSafeText(ctx, 'ực...', x - dir * 106 * scale, charY - 12 * scale, 96, { size: 22 * scale, color: '#4A687A' });
  }

  if (spitting) {
    const mouthX = x + dir * 24 * scale;
    const mouthY = charY + 38 * scale;
    ctx.save(); ctx.translate(mouthX, mouthY);
    const reach = (68 + spitU * 245) * scale;
    ctx.fillStyle = `rgba(168, 234, 248, ${(0.58 * (1 - spitU * 0.55)).toFixed(2)})`;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * reach, -48 * scale * spitU); ctx.lineTo(dir * reach, 54 * scale * spitU); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 12; i++) {
      const ang = -0.40 + (i / 11) * 0.80;
      const dist = (34 + spitU * (160 + (i % 4) * 35)) * scale;
      ctx.fillStyle = '#C8F4FF'; ctx.strokeStyle = '#4B9AB5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(dir * Math.cos(ang) * dist, Math.sin(ang) * dist + spitU * spitU * 42 * scale, 7.8 * scale, 4.6 * scale, ang * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}

// 9. freezeThenTurn — Đứng hình rồi quay đầu (Native 'wow' / 'confused'!)
function actFreezeThenTurn(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const fromSide = opts.fromSide || 1;
  const uTurn = cine.easeInOutCubic(clamp((p - 0.34) / 0.32));
  const deg = lerp(fromSide * 48, 0, uTurn);
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts,
    expression: p > 0.42 ? 'shock_pinpoint' : 'flat',
    headTilt: -0.10 * uTurn,
    torsoLean: -0.08 * uTurn,
    left: p > 0.42 ? 0.45 : 0.05,
    right: p > 0.42 ? 0.45 : 0.05,
  });
  if (p < 0.34) drawSafeText(ctx, '...', x + fromSide * 86 * scale, charY - 18 * scale, 90, { size: 42 * scale, color: '#291C22' });
  else if (p < 0.72) drawSafeText(ctx, 'HẢ?!', x - fromSide * 98 * scale, charY - 16 * scale, 130, { size: 34 * scale, color: '#D91E36' });
}

// 10. scorecardNegative — Giơ bảng điểm âm -10/10 (100% NATIVE Hair-v2 arm(j) Z-order — arm emerges BEHIND torso, card 100% clear of cheek!)
function actScorecardNegative(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const scoreText = opts.scoreText || '-10/10';
  const outfit = opts.outfit || 'default';
  const pop = cine.springOvershoot(clamp((p - 0.18) / 0.38), { damping: 5.5, freq: 14 });

  drawGrounded(ctx, charFn, id, x, footY, scale, 14, {
    ...opts, outfit,
    expression: 'deadpan_done',
    eyeGazeX: 0.45,
    headTilt: -0.08,
    torsoLean: -0.06,
    right: 0.25,
    left: lerp(0.20, 1.62, pop),
    leftArmLen: 1.30,
    leftProp: (c) => {
      c.save(); c.rotate(lerp(0.28, 0.05, pop));
      c.fillStyle = '#C89B63'; c.strokeStyle = INK; c.lineWidth = 3.2;
      c.fillRect(-5, -20, 10, 38); c.strokeRect(-5, -20, 10, 38);
      c.fillStyle = '#FFFDF8'; c.strokeStyle = INK; c.lineWidth = 4.2;
      c.beginPath(); c.roundRect(-24, -92, 124, 74, 12); c.fill(); c.stroke();
      drawSafeText(c, scoreText, 38, -55, 112, { size: 38, color: '#D91E36' });
      c.restore();
    },
  });
}

// 11. deskSlam — Đập bàn RẦM (Native 'angry'!)
function actDeskSlam(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const slamAt = 0.32;
  const slammed = p >= slamAt;
  const uUp = cine.easeOutCubic(clamp(p / slamAt));
  const uPost = clamp((p - slamAt) / 0.25);
  const baseFootY = tableTopY + 58 * scale;

  drawGrounded(ctx, charFn, id, x, baseFootY, scale, 6, {
    ...opts,
    expression: slammed ? 'rage_slam' : 'shock_pinpoint',
    // Controlled comedic squash-on-impact & stretch-on-windup!
    squash: slammed ? -0.18 * (1 - uPost) : 0.13 * uUp,
    headScaleX: slammed ? 1 + 0.10 * (1 - uPost) : 0.95,
    headScaleY: slammed ? 1 - 0.10 * (1 - uPost) : 1.07,
    torsoLean: slammed ? 0.14 : -0.06 * uUp,
    left: slammed ? 0.22 : 1.38 * uUp, right: slammed ? 0.22 : 1.38 * uUp,
    shadow: false,
  });

  const tw = (opts.tableWidth || 390) * scale;
  ctx.save();
  ctx.fillStyle = '#B88456'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, tableTopY, tw, 28 * scale, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8F623B';
  ctx.fillRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 110 * scale);
  ctx.strokeRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 110 * scale);

  const mugJump = slammed ? Math.sin(clamp((p - slamAt) / 0.32) * Math.PI) * 58 * scale : 0;
  ctx.save(); ctx.translate(x + 125 * scale, tableTopY - 18 * scale - mugJump);
  ctx.rotate(slammed ? Math.sin((p - slamAt) * 18) * 0.25 * (1 - uPost) : 0);
  ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-16 * scale, -18 * scale, 32 * scale, 34 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.restore();

  if (slammed && p < slamAt + 0.26) {
    const bu = (p - slamAt) / 0.26;
    drawSafeText(ctx, 'RẦM!!', x + 98 * scale, tableTopY - (125 + bu * 22) * scale, 220, { size: 44 * scale, color: '#D91E36', strokeWidth: 7 });
  }
  ctx.restore();

  const shakeAmp = (slammed && p < slamAt + 0.22) ? (1 - (p - slamAt) / 0.22) * 16 : 0;
  return { dx: Math.sin(p * 190) * shakeAmp, dy: Math.cos(p * 210) * shakeAmp * 0.7, rot: 0 };
}

// 12. anachronisticMic — Phỏng vấn nhân vật lịch sử (100% NATIVE Hair-v2 arm(j) Z-order!)
function actAnachronisticMic(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const uExtend = cine.easeOutBack(clamp((p - 0.14) / 0.38), 1.4);
  const deg = dir > 0 ? 22 : 338;
  const micAng = lerp(0.45, 1.52, clamp(uExtend));
  const micProp = (c) => {
    c.save(); c.rotate(dir * 0.65);
    c.fillStyle = '#23262E'; c.strokeStyle = INK; c.lineWidth = 3.2;
    c.beginPath(); c.roundRect(-6, -34, 12, 50, 4); c.fill(); c.stroke();
    c.fillStyle = '#D91E36';
    c.beginPath(); c.roundRect(-16, -32, 32, 24, 4); c.fill(); c.stroke();
    drawSafeText(c, 'MOC', 0, -20, 28, { size: 12, minSize: 8, color: '#FFFDF8' });
    c.fillStyle = '#383E4A';
    c.beginPath(); c.arc(0, -44, 14, 0, Math.PI * 2); c.fill(); c.stroke();
    c.restore();
  };

  drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit,
    expression: 'smug_sly',
    eyeGazeX: dir * 0.72,
    torsoLean: dir * 0.14 * clamp(uExtend),
    headTilt: -dir * 0.08,
    left: dir > 0 ? micAng : 0.32,
    right: dir < 0 ? micAng : 0.32,
    leftArmLen: dir > 0 ? 1.18 : 1,
    rightArmLen: dir < 0 ? 1.18 : 1,
    leftProp: dir > 0 ? micProp : null,
    rightProp: dir < 0 ? micProp : null,
  });
}

// 13. secretPhoneCall — Hai tay gầm bàn bấm điện thoại thật (100% NATIVE articulated arms + finger tapping 1→1→3→GỌI + TRUE BEHIND-TABLE Z-ORDER!)
function actSecretPhoneCall(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const callerLabel = opts.callerLabel || 'ĐẠI SỨ QUÁN Ý';
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const baseFootY = tableTopY + 98 * scale;
  const uPull = cine.easeOutBack(clamp(p / 0.22), 1.3);

  // 4-step real finger-tapping sequence across the smartphone screen (1 -> 1 -> 3 -> CALL)!
  // Each key coord is relative to phone center (0, 0) in Hair-v2 local units:
  const seq = [
    { id: 0, kx: -11, ky: -10, txt: '1' },
    { id: 1, kx: -11, ky: -10, txt: '11' },
    { id: 2, kx: 11,  ky: -10, txt: '113' },
    { id: 3, kx: 0,   ky: 22,  txt: 'GỌI' },
  ];
  const tapProgress = clamp((p - 0.16) / 0.78);
  const rawIdx = tapProgress * seq.length;
  const stepIdx = Math.min(seq.length - 1, Math.floor(rawIdx));
  const stepFrac = rawIdx - stepIdx; // 0..1 inside current tap
  const prevStep = seq[Math.max(0, stepIdx - 1)];
  const curStep = seq[stepIdx];
  const moveU = cine.easeInOutCubic(clamp(stepFrac / 0.45));
  const fx = lerp(prevStep.kx, curStep.kx, moveU);
  const fy = lerp(prevStep.ky, curStep.ky, moveU);
  // Crisp physical tap dip & rebound on the glass!
  const tapPulse = stepFrac > 0.42 && stepFrac < 0.86 ? Math.sin(((stepFrac - 0.42) / 0.44) * Math.PI) : 0;
  const dialedText = p < 0.22 ? '' : seq[stepIdx].txt;
  const rippleU = stepFrac > 0.50 ? clamp((stepFrac - 0.50) / 0.48) : 0;

  // Map finger (fx, fy) on phone screen to natural right-arm (j=+1) shoulder + elbow angles!
  // Left hand (j=-1) holds phone center right under torso; right hand (j=+1) reaches inward to tap!
  const rightHoldAng = lerp(-0.08, -0.34, clamp(uPull));
  const rightHoldBend = lerp(-0.08, -0.44, clamp(uPull));
  // Positive fy (lower keys like green CALL button) increases bend toward 0 (moves hand DOWN onto button!);
  // negative fy (upper keys 1/3) makes bend more negative (moves hand UP onto top row!).
  const tapArmAng = lerp(-0.05, -0.34, clamp(uPull)) - (fx * 0.013);
  const tapArmBend = lerp(-0.05, -0.76, clamp(uPull)) + (fy * 0.018) - tapPulse * 0.06;

  // LAYER 1 (BEHIND SOLID TABLETOP): Character + BOTH native articulated arms (left holding phone, right finger tapping screen!)
  drawGrounded(ctx, charFn, id, x, baseFootY, scale, 10, {
    ...opts, outfit,
    expression: 'cringe_polite',
    eyeGazeX: p > 0.25 ? 0.72 : 0.30,
    headTilt: 0.05,
    right: rightHoldAng,
    rightBend: rightHoldBend,
    rightArmLen: 1.06,
    rightNoThumb: true,
    rightProp: (c) => {
      c.save();
      c.translate(18, 6);
      c.rotate(-0.08);
      // Phone body & crisp bezel
      c.fillStyle = '#181B22'; c.strokeStyle = INK; c.lineWidth = 3.2;
      c.beginPath(); c.roundRect(-24, -36, 48, 72, 8); c.fill(); c.stroke();
      // Glowing screen
      c.fillStyle = '#16283D';
      c.beginPath(); c.roundRect(-19, -30, 38, 60, 4); c.fill();
      // Top dialed display bar
      c.fillStyle = '#223E5E';
      c.fillRect(-17, -28, 34, 11);
      if (dialedText) drawSafeText(c, dialedText, 0, -22, 32, { size: 9.5, minSize: 7, color: '#7EE8FA' });
      // 3x3 numeric keypad buttons
      const cols = [-11, 0, 11], rows = [-10, 0, 10];
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          const isLit = tapPulse > 0.2 && Math.abs(curStep.kx - cols[col]) < 2 && Math.abs(curStep.ky - rows[r]) < 2;
          c.fillStyle = isLit ? '#FFCD51' : '#3C5B7A';
          c.beginPath(); c.arc(cols[col], rows[r], 4.2, 0, Math.PI * 2); c.fill();
        }
      }
      // Green CALL button at bottom center
      const callLit = stepIdx === 3 && tapPulse > 0.2;
      c.fillStyle = callLit ? '#6BFF9C' : '#2ECC71';
      c.beginPath(); c.arc(0, 22, callLit ? 6.4 : 5.5, 0, Math.PI * 2); c.fill();
      // Touch ripple ring right where the finger taps!
      if (rippleU > 0.01 && p > 0.16) {
        c.strokeStyle = `rgba(126, 232, 250, ${(1 - rippleU).toFixed(2)})`;
        c.lineWidth = 2.2;
        c.beginPath(); c.arc(curStep.kx, curStep.ky, 4 + rippleU * 11, 0, Math.PI * 2); c.stroke();
      }
      // Left thumb gripping bezel cleanly
      c.fillStyle = skin; c.strokeStyle = INK; c.lineWidth = 2.2;
      c.beginPath(); c.ellipse(-22, 6, 5.5, 4.2, -0.2, 0, Math.PI * 2); c.fill(); c.stroke();
      c.restore();
    },
    left: tapArmAng,
    leftBend: tapArmBend,
    leftFront: true,
    leftArmLen: 1.04 + tapPulse * 0.06,
    leftNoThumb: true,
    leftProp: (c) => {
      // Articulated pointing index finger hovering & dipping directly onto phone keys!
      c.save();
      c.translate(-6 - tapPulse * 3, 2 + tapPulse * 2);
      c.rotate(-0.45);
      // Pointed tapping fingertip
      c.fillStyle = skin; c.strokeStyle = INK; c.lineWidth = 2.6;
      c.beginPath(); c.roundRect(-14, -4.5, 16, 9, 4.5); c.fill(); c.stroke();
      // Subtle cyan glow reflection on fingertip from phone screen!
      c.fillStyle = 'rgba(126, 232, 250, 0.38)';
      c.beginPath(); c.arc(-10, 0, 3.2, 0, Math.PI * 2); c.fill();
      c.restore();
    },
    shadow: false,
  });

  // LAYER 2 (FRONT OCCLUDER): Solid opaque tabletop drawn ON TOP of upper sleeves so BOTH arms genuinely go BEHIND table!
  const tw = (opts.tableWidth || 390) * scale;
  ctx.save();
  // Dark under-desk X-ray cutaway frame so phone glow & finger taps pop clearly!
  ctx.fillStyle = 'rgba(18, 22, 34, 0.16)';
  ctx.fillRect(x - tw / 2 + 14, tableTopY + 24 * scale, tw - 28, 126 * scale);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.setLineDash([8, 6]);
  ctx.strokeRect(x - tw / 2 + 14, tableTopY + 24 * scale, tw - 28, 126 * scale);
  ctx.setLineDash([]);
  // Solid wooden tabletop (completely covers upper sleeves above the under-desk window!)
  ctx.fillStyle = opts.tableColor || '#C28F61'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, tableTopY, tw, 24 * scale, 7); ctx.fill(); ctx.stroke();
  ctx.restore();

  if (p > 0.45 && opts.showInset !== false) {
    const pop = cine.springOvershoot(clamp((p - 0.45) / 0.32));
    const ix = opts.insetX !== undefined ? opts.insetX : x + 150 * scale;
    const iy = opts.insetY !== undefined ? opts.insetY : tableTopY - 125 * scale;
    ctx.save(); ctx.translate(ix, iy); ctx.scale(pop, pop);
    ctx.fillStyle = '#111622'; ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-108, -74, 216, 148, 18); ctx.fill(); ctx.stroke();
    drawSafeText(ctx, 'ĐANG GỌI...', 0, -42, 184, { size: 18, color: '#7EE8FA' });
    drawSafeText(ctx, callerLabel, 0, -4, 192, { size: 24, color: '#FFFDF8' });
    const pulse = 1 + 0.08 * Math.sin(p * 30);
    ctx.fillStyle = '#2ECC71'; ctx.beginPath(); ctx.arc(0, 44, 18 * pulse, 0, Math.PI * 2); ctx.fill();
    drawSafeText(ctx, 'ALO', 0, 44, 34, { size: 12, minSize: 9, color: '#111622' });
    ctx.restore();
  }
}

// ============================================================================
// MOCADOX V3.9 — ANIMATED ICONIC EYE FX & ACTIONS (Love Hearts, Dizzy Spirals,
// Money Eyes, Starry Awe, Fire Hype, Crying Waterfall — 100% Native Hair-v2!)
// ============================================================================

function drawVectorHeart(ctx, x, y, r, color = '#E63956', alpha = 1) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.scale(r / 12, r / 12);
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.bezierCurveTo(-13, 2, -14, -10, -6, -12);
  ctx.bezierCurveTo(-2, -13, 0, -9, 0, -6);
  ctx.bezierCurveTo(0, -9, 2, -13, 6, -12);
  ctx.bezierCurveTo(14, -10, 13, 2, 0, 11);
  ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.arc(-4.5, -5.5, 2.0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFloatingHearts(ctx, cx, topY, scale, phase) {
  const seeds = [
    { ox: -76, sp: 1.0, ph: 0.0, r: 12, col: '#E63956' },
    { ox: 78,  sp: 1.2, ph: 0.35, r: 14, col: '#FF6B8B' },
    { ox: -42, sp: 0.9, ph: 0.65, r: 9.5, col: '#FF8FA3' },
    { ox: 46,  sp: 1.1, ph: 0.18, r: 10.5, col: '#E63956' },
    { ox: 4,   sp: 0.85, ph: 0.52, r: 11, col: '#FF6B8B' },
  ];
  for (const s of seeds) {
    const u = (phase * 0.45 * s.sp + s.ph) % 1;
    const hx = cx + (s.ox + Math.sin(u * Math.PI * 3 + s.ph * 6) * 14) * scale;
    const hy = topY - (18 + u * 92) * scale;
    const alpha = Math.sin(u * Math.PI);
    drawVectorHeart(ctx, hx, hy, s.r * scale * (0.75 + 0.35 * Math.sin(u * Math.PI)), s.col, alpha);
  }
}

function drawVertigoVortexBehind(ctx, cx, cy, scale, phase, intensity = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  const s = scale * clamp(intensity, 0.2, 1.3);
  ctx.rotate(phase * 2.8);
  // Soft hypnotic lavender-teal double vertigo vortex spinning behind the head!
  ctx.strokeStyle = 'rgba(118, 102, 178, 0.34)';
  ctx.lineWidth = 6.5 * s;
  ctx.lineCap = 'round';
  for (let arm = 0; arm < 2; arm++) {
    ctx.save();
    ctx.rotate(arm * Math.PI);
    ctx.beginPath();
    for (let k = 0; k <= 44; k++) {
      const th = k * 0.22;
      const rr = (18 + th * 13.5) * s;
      const vx = Math.cos(th) * rr, vy = Math.sin(th) * rr;
      if (k === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawDizzyOrbitStars(ctx, cx, topY, scale, phase) {
  ctx.save();
  ctx.translate(cx, topY - 14 * scale);

  // 1. Brain-overheated cartoon steam puffs ("bốc khói đầu!") rising from center!
  for (let i = 0; i < 3; i++) {
    const u = (phase * 0.55 + i * 0.33) % 1;
    const px = ([-18, 16, 0][i] + Math.sin(u * 8 + i * 2) * 14) * scale;
    const py = (-6 - u * 66) * scale;
    const pr = (9 + u * 11) * scale;
    ctx.save();
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.85;
    ctx.fillStyle = '#EFEBF5'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * scale;
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 2. Tangled "Xoắn Não" (scribbled tangled yarn knot!) vibrating right above the skull!
  ctx.save();
  ctx.translate(0, -18 * scale);
  ctx.rotate(Math.sin(phase * 12) * 0.22);
  ctx.strokeStyle = '#6A4C93'; ctx.lineWidth = 3.2 * scale; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let t = 0; t <= 42; t++) {
    const a = t * 0.45;
    const rx = (Math.cos(a) * 18 + Math.sin(a * 2.7) * 9) * scale;
    const ry = (Math.sin(a * 1.4) * 11 + Math.cos(a * 2.3) * 6) * scale;
    if (t === 0) ctx.moveTo(rx, ry); else ctx.lineTo(rx, ry);
  }
  ctx.stroke();
  ctx.restore();

  // 3. DOUBLE crossed tilted 3D dizzy orbit halos spinning in opposite directions!
  for (const tilt of [0.24, -0.24]) {
    ctx.save(); ctx.rotate(tilt);
    ctx.strokeStyle = 'rgba(41, 28, 34, 0.36)'; ctx.lineWidth = 2.6 * scale;
    ctx.setLineDash([7 * scale, 6 * scale]);
    ctx.beginPath(); ctx.ellipse(0, 0, 92 * scale, 22 * scale, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // 4. Orbiting items: 2 golden stars + 2 mini spinning spirals + 2 bold '?' marks!
  const items = [
    { kind: 'star', tilt: 0.24, off: 0, dir: 1 },
    { kind: 'spiral', tilt: 0.24, off: Math.PI, dir: 1 },
    { kind: 'qmark', tilt: -0.24, off: Math.PI * 0.5, dir: -1 },
    { kind: 'star', tilt: -0.24, off: Math.PI * 1.5, dir: -1 },
    { kind: 'qmark', tilt: 0.24, off: Math.PI * 0.5, dir: 1 },
    { kind: 'spiral', tilt: -0.24, off: 0, dir: -1 },
  ];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const ang = it.dir * phase * 4.4 + it.off;
    const lx = Math.cos(ang) * 92 * scale;
    const ly = Math.sin(ang) * 22 * scale;
    const cT = Math.cos(it.tilt), sT = Math.sin(it.tilt);
    const sx = lx * cT - ly * sT;
    const sy = lx * sT + ly * cT;
    const depthScale = 0.72 + 0.36 * ((Math.sin(ang) + 1) * 0.5);
    ctx.save(); ctx.translate(sx, sy); ctx.scale(depthScale, depthScale);
    if (it.kind === 'star') {
      ctx.rotate(phase * 3.5 + i);
      const sr = 13 * scale;
      ctx.fillStyle = '#FFCD51'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * scale;
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const r = k % 2 === 0 ? sr : sr * 0.42;
        const a = (k * Math.PI) / 4;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (it.kind === 'spiral') {
      ctx.rotate(-phase * 7.5);
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.2 * scale;
      ctx.beginPath(); ctx.arc(0, 0, 11 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      for (let st = 0; st <= 26; st++) {
        const th = st * 0.38, rr = 0.85 * th * scale;
        if (st === 0) ctx.moveTo(Math.cos(th) * rr, Math.sin(th) * rr);
        else ctx.lineTo(Math.cos(th) * rr, Math.sin(th) * rr);
      }
      ctx.stroke();
    } else {
      ctx.rotate(Math.sin(phase * 6 + i) * 0.25);
      drawSafeText(ctx, '?', 0, 0, 26 * scale, { size: 26 * scale, color: '#D91E36', strokeWidth: 4.5 * scale, strokeColor: '#FFFDF8' });
    }
    ctx.restore();
  }
  ctx.restore();
}

// 14. loveStruck — Si mê / Phải lòng (2 mắt trái tim đỏ đập thình thịch + nghiêng người mơ màng + tim bay quanh đầu!)
function actLoveStruck(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const phase = opts.phase !== undefined ? opts.phase : p * 4.0;
  const uPop = cine.springOvershoot(clamp((p - 0.08) / 0.34), { damping: 5.2, freq: 13 });
  const sway = Math.sin(phase * 3.2);
  const beat = Math.sin(phase * 10) * 0.04;
  const deg = opts.deg !== undefined ? opts.deg : (dir > 0 ? 18 : 342);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit,
    expression: p > 0.10 ? 'love_hearts' : 'smile',
    animPhase: phase,
    torsoLean: dir * 0.11 * clamp(uPop) + sway * 0.04,
    headTilt: dir * 0.12 * clamp(uPop) + sway * 0.06,
    squash: beat,
    headScaleX: 1 - beat * 0.6,
    headScaleY: 1 + beat * 0.8,
    // Both elbows bend cutely up toward cheeks / clasped in front of heart!
    left: lerp(0.15, 0.92, clamp(uPop)),
    right: lerp(0.15, 0.92, clamp(uPop)),
    leftBend: lerp(0, 1.48, clamp(uPop)),
    rightBend: lerp(0, 1.48, clamp(uPop)),
    leftFront: p > 0.20,
    rightFront: p > 0.20,
    leftArmLen: 0.95,
    rightArmLen: 0.95,
  });

  if (p > 0.14) {
    drawFloatingHearts(ctx, x, charY - 78 * scale, scale, phase);
  }
}

// 15. dizzySpin — CHÓNG MẶT / XOẮN NÃO MAX (Vòng xoáy vertigo sau đầu + Mắt xoắn ốc lệch pha + Ôm đầu chao đảo + Bốc khói rối não + 2 vòng sao & dấu ?)
function actDizzySpin(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const phase = opts.phase !== undefined ? opts.phase : p * 5.2;
  const uIn = cine.easeOutCubic(clamp(p / 0.18));
  const wobble = Math.sin(phase * 4.8) * uIn;
  const wobble2 = Math.cos(phase * 3.6) * uIn;
  const staggerX = wobble * 16 * scale;
  const deg = opts.deg !== undefined ? opts.deg : Math.round(wobble * 18);

  // LAYER 0 (BEHIND CHARACTER): Spinning hypnotic vertigo vortex behind the spinning head!
  const estHeadY = footY - 162 * scale + 6 * scale;
  drawVertigoVortexBehind(ctx, x + staggerX, estHeadY, scale, phase, uIn);

  // LAYER 1 (CHARACTER): Extreme dizzy stagger — clutching head with left hand while flailing right hand for balance!
  const charY = drawGrounded(ctx, charFn, id, x + staggerX, footY, scale, deg, {
    ...opts, outfit,
    expression: 'dizzy_spiral',
    animPhase: phase,
    torsoLean: wobble * 0.22,
    headTilt: -wobble2 * 0.26,
    bodySkew: wobble * 0.12,
    squash: Math.sin(phase * 7.2) * 0.07 * uIn,
    headScaleX: 1 + wobble * 0.08,
    headScaleY: 1 - wobble * 0.07,
    // Left arm clutches dizzy head/temple (articulated elbow + front layer!); right arm flails wildly for balance!
    left: lerp(0.4, 1.54, uIn) + wobble2 * 0.08,
    leftBend: lerp(0.2, 2.02, uIn),
    leftFront: uIn > 0.45,
    leftArmLen: 1.18,
    right: 0.78 + wobble * 0.52,
    rightBend: 0.48 + Math.abs(wobble2) * 0.35,
    leftLeg: wobble * 0.14,
    rightLeg: -wobble * 0.14,
  });

  // LAYER 2 (OVERHEAD): Double crossed 3D orbit rings + stars + mini spirals + '?' + tangled brain-melt knot + steam puffs!
  drawDizzyOrbitStars(ctx, x + staggerX * 1.18, charY - 82 * scale, scale, phase);
}

function drawBattleFireAura(ctx, cx, footY, scale, phase, intensity = 1) {
  ctx.save();
  ctx.translate(cx, footY);
  const s = scale * clamp(intensity, 0.2, 1.3);

  // 1. Ground shockwave cracks & expanding heat rings under feet!
  const ringU = (phase * 1.4) % 1;
  ctx.strokeStyle = `rgba(255, 107, 43, ${(0.82 * (1 - ringU)).toFixed(2)})`;
  ctx.lineWidth = (4.5 - ringU * 2.5) * s;
  ctx.beginPath();
  ctx.ellipse(0, 2, (58 + ringU * 96) * s, (12 + ringU * 18) * s, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Sharp comic impact cracks on ground around boots!
  ctx.strokeStyle = INK; ctx.lineWidth = 2.8 * s; ctx.lineCap = 'round';
  const cracks = [
    [[-56, 6], [-84, 12], [-104, 8]],
    [[56, 6], [86, 13], [108, 7]],
    [[-34, 14], [-52, 22], [-64, 20]],
    [[36, 14], [54, 23], [68, 19]],
  ];
  for (const cr of cracks) {
    ctx.beginPath();
    ctx.moveTo(cr[0][0] * s, cr[0][1] * s);
    ctx.lineTo(cr[1][0] * s, cr[1][1] * s);
    ctx.lineTo(cr[2][0] * s, cr[2][1] * s);
    ctx.stroke();
  }

  // 2. Blazing 3-Layer Anime Fire Super-Aura roaring behind character!
  const layers = [
    { col: '#C81D25', stroke: INK, lw: 3.4, w: 122, h: 278, spd: 13, amp: 16 },
    { col: '#FF6B2B', stroke: null, lw: 0, w: 98, h: 244, spd: 16, amp: 14 },
    { col: '#FFCD51', stroke: null, lw: 0, w: 72, h: 204, spd: 19, amp: 11 },
  ];
  for (const ly of layers) {
    const f1 = Math.sin(phase * ly.spd) * ly.amp;
    const f2 = Math.cos(phase * ly.spd * 1.2 + 1.4) * ly.amp;
    const f3 = Math.sin(phase * ly.spd * 0.9 + 2.7) * ly.amp;
    const f4 = Math.cos(phase * ly.spd * 1.35 + 4.1) * ly.amp;
    ctx.beginPath();
    ctx.moveTo(-ly.w * 0.72 * s, 4 * s);
    ctx.quadraticCurveTo(-ly.w * 1.12 * s, -72 * s, (-ly.w * 0.88 + f1 * 0.5) * s, (-ly.h * 0.52 + f2 * 0.5) * s);
    ctx.quadraticCurveTo(-ly.w * 0.72 * s, -ly.h * 0.36 * s, (-ly.w * 0.58 + f2 * 0.6) * s, (-ly.h * 0.84 + f3 * 0.6) * s);
    ctx.quadraticCurveTo(-ly.w * 0.28 * s, -ly.h * 0.64 * s, (f3 * 0.7) * s, (-ly.h - Math.abs(f1) * 0.8) * s);
    ctx.quadraticCurveTo(ly.w * 0.28 * s, -ly.h * 0.64 * s, (ly.w * 0.58 + f4 * 0.6) * s, (-ly.h * 0.84 + f1 * 0.6) * s);
    ctx.quadraticCurveTo(ly.w * 0.72 * s, -ly.h * 0.36 * s, (ly.w * 0.88 + f2 * 0.5) * s, (-ly.h * 0.52 + f4 * 0.5) * s);
    ctx.quadraticCurveTo(ly.w * 1.12 * s, -72 * s, ly.w * 0.72 * s, 4 * s);
    ctx.closePath();
    ctx.fillStyle = ly.col; ctx.fill();
    if (ly.stroke) { ctx.strokeStyle = ly.stroke; ctx.lineWidth = ly.lw * s; ctx.stroke(); }
  }
  ctx.restore();
}

// 16b. fireHype — Máu Chiến Cấp Độ MAX (Hào quang lửa Super-Aura 3 tầng + Nứt đất + Gồng nắm đấm rực lửa + Mắt lửa tràn khóe!)
function actFireHype(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const phase = opts.phase !== undefined ? opts.phase : p * 4.8;
  const charge = cine.springOvershoot(clamp(p / 0.24), { damping: 5.0, freq: 15 });
  const pump = Math.sin(phase * 15);
  const vibX = Math.sin(phase * 66) * 2.6 * scale * clamp(charge);
  const deg = opts.deg !== undefined ? opts.deg : 6;

  // LAYER 0 (BEHIND CHARACTER): Blazing 3-layer anime fire aura + ground cracks + shockwave!
  drawBattleFireAura(ctx, x, footY, scale, phase, charge);

  // Clenched fiery fist overlay right at hand origin
  const fistProp = (c, { side }) => {
    c.save();
    // Glowing fiery fist aura ring
    c.fillStyle = 'rgba(255, 107, 43, 0.45)';
    c.beginPath(); c.arc(0, -2, 16 + Math.sin(phase * 20 + side) * 2.5, 0, Math.PI * 2); c.fill();
    // Clenched fist with crisp knuckle crease!
    c.fillStyle = skin; c.strokeStyle = INK; c.lineWidth = 3.0;
    c.beginPath(); c.roundRect(-12, -12, 24, 22, 8); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(-6, -2); c.lineTo(6, -2);
    c.moveTo(-3, -10); c.lineTo(-3, -2);
    c.moveTo(3, -10); c.lineTo(3, -2);
    c.stroke();
    c.restore();
  };

  // LAYER 1 (CHARACTER): Low battle crouch -> explosive power-up pump with roaring eyes & clenched fists!
  const charY = drawGrounded(ctx, charFn, id, x + vibX, footY, scale, deg, {
    ...opts, outfit,
    expression: 'fire_hype',
    animPhase: phase,
    torsoLean: -0.09 * clamp(charge),
    headTilt: -0.05 + pump * 0.03,
    squash: -0.07 * (1 - clamp(charge)) + Math.abs(pump) * 0.08,
    headScaleX: 1 - Math.abs(pump) * 0.04,
    headScaleY: 1 + Math.abs(pump) * 0.06,
    left: lerp(0.35, 1.18, clamp(charge)) + pump * 0.08,
    right: lerp(0.35, 1.18, clamp(charge)) + pump * 0.08,
    leftBend: lerp(0.2, 1.55, clamp(charge)),
    rightBend: lerp(0.2, 1.55, clamp(charge)),
    leftFront: true,
    rightFront: true,
    leftArmLen: 0.96,
    rightArmLen: 0.96,
    leftNoThumb: true,
    rightNoThumb: true,
    leftProp: fistProp,
    rightProp: fistProp,
    shadow: false,
  });

  // LAYER 2 (FOREGROUND): Fast vertical anime energy streaks + roaring sparks flying upward!
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const u = (phase * 1.15 + i * 0.17) % 1;
    const sx = x + [-118, 120, -86, 92, -46, 54][i] * scale;
    const sy = footY - (30 + u * 290) * scale;
    const len = (24 + (i % 3) * 18) * scale;
    ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
    ctx.strokeStyle = i % 2 === 0 ? '#FFCD51' : '#FF5E2B';
    ctx.lineWidth = (3.4 + (i % 2) * 1.5) * scale;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - len); ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const u = (phase * 0.95 + i * 0.16) % 1;
    const fx = x + ([-96, 98, -62, 66, -24, 28][i] + Math.sin(u * 12 + i) * 14) * scale;
    const fy = charY + (40 - u * 185) * scale;
    ctx.globalAlpha = Math.sin(u * Math.PI);
    ctx.save(); ctx.translate(fx, fy);
    ctx.fillStyle = i % 2 === 0 ? '#FF4D1F' : '#FFF07C'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0 * scale;
    ctx.beginPath(); ctx.moveTo(0, -11 * scale); ctx.quadraticCurveTo(8 * scale, 0, 5 * scale, 8 * scale);
    ctx.quadraticCurveTo(0, 11 * scale, -5 * scale, 8 * scale); ctx.quadraticCurveTo(-8 * scale, 0, 0, -11 * scale);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// 16. iconicEyeReaction — Dùng cho 'money_eyes' | 'starry_awe' | 'fire_hype' | 'crying_waterfall' kèm hiệu ứng quanh đầu!
function actIconicEyeReaction(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const type = opts.type || 'money_eyes';
  if (type === 'fire_hype') {
    return actFireHype(ctx, charFn, id, x, footY, scale, p, opts);
  }
  const outfit = opts.outfit || 'default';
  const phase = opts.phase !== undefined ? opts.phase : p * 4.0;
  const pop = cine.springOvershoot(clamp(p / 0.30), { damping: 5.5, freq: 14 });
  const deg = opts.deg !== undefined ? opts.deg : 8;

  const isCry = type === 'crying_waterfall';
  const isFire = type === 'fire_hype';
  const isStar = type === 'starry_awe';
  const bounce = Math.sin(phase * (isFire ? 14 : 8));

  // Draw cartoon water puddle UNDER feet BEFORE character so shoes stand cleanly on top!
  if (isCry) {
    const pGrow = clamp(p * 1.4);
    ctx.save();
    ctx.fillStyle = 'rgba(142, 228, 250, 0.78)'; ctx.strokeStyle = '#4B9AB5'; ctx.lineWidth = 2.6 * scale;
    ctx.beginPath(); ctx.ellipse(x, footY + 4, (56 + 44 * pGrow) * scale, (11 + 5 * pGrow) * scale, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  const charY = drawGrounded(ctx, charFn, id, x + (isCry ? Math.sin(phase * 45) * 2 * scale : 0), footY, scale, deg, {
    ...opts, outfit,
    expression: type,
    animPhase: phase,
    torsoLean: isCry ? 0.08 : (isFire ? -0.08 * clamp(pop) : -0.04 * clamp(pop)),
    headTilt: isCry ? -0.08 : bounce * 0.05,
    squash: isFire ? Math.abs(bounce) * 0.08 : (isCry ? -0.05 : bounce * 0.04),
    left: isCry ? 0.25 : lerp(0.2, isStar ? 1.45 : 1.15, clamp(pop)),
    right: isCry ? 0.25 : lerp(0.2, isStar ? 1.45 : 1.15, clamp(pop)),
    leftBend: isFire ? 1.25 : (type === 'money_eyes' ? 0.95 : 0.2),
    rightBend: isFire ? 1.25 : (type === 'money_eyes' ? 0.95 : 0.2),
    shadow: !isCry,
  });

  // Matching animated overhead comic FX!
  if (type === 'money_eyes') {
    for (let i = 0; i < 4; i++) {
      const u = (phase * 0.5 + i * 0.25) % 1;
      const cx = x + ([-74, 76, -42, 46][i] + Math.sin(u * 8 + i) * 8) * scale;
      const cy = charY - (68 + u * 64) * scale;
      ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.translate(cx, cy);
      ctx.fillStyle = '#FFCD51'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * scale;
      ctx.beginPath(); ctx.arc(0, 0, 11 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawSafeText(ctx, '$', 0, 1, 18 * scale, { size: 14 * scale, minSize: 8, color: '#1F6E43' });
      ctx.restore();
    }
  } else if (isStar) {
    for (let i = 0; i < 4; i++) {
      const tw = 0.5 + 0.5 * Math.sin(phase * 10 + i * 1.6);
      const sx = x + [-84, 86, -54, 62][i] * scale;
      const sy = charY + [-64, -52, -102, -96][i] * scale;
      const r = (9 + 6 * tw) * scale;
      ctx.save(); ctx.translate(sx, sy); ctx.fillStyle = '#FFCD51'; ctx.strokeStyle = INK; ctx.lineWidth = 2.0 * scale;
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.2, -r * 0.2, r, 0);
      ctx.quadraticCurveTo(r * 0.2, r * 0.2, 0, r);
      ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r, 0);
      ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, 0, -r);
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  } else if (isFire) {
    for (let i = 0; i < 5; i++) {
      const u = (phase * 0.8 + i * 0.2) % 1;
      const fx = x + ([-72, 72, -38, 40, 0][i] + Math.sin(u * 10 + i) * 10) * scale;
      const fy = charY - (56 + u * 78) * scale;
      ctx.save(); ctx.globalAlpha = Math.sin(u * Math.PI); ctx.translate(fx, fy);
      ctx.fillStyle = i % 2 === 0 ? '#FF5E2B' : '#FFCD51'; ctx.strokeStyle = INK; ctx.lineWidth = 2 * scale;
      ctx.beginPath(); ctx.moveTo(0, -10 * scale); ctx.quadraticCurveTo(8 * scale, 0, 5 * scale, 8 * scale);
      ctx.quadraticCurveTo(0, 12 * scale, -5 * scale, 8 * scale); ctx.quadraticCurveTo(-8 * scale, 0, 0, -10 * scale);
      ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    }
  }
}

module.exports = {
  CAST_PERSONALITY_BIBLE,
  drawAnachronisticProp,
  drawCleanCreamPunchlineStage,
  drawSweatDrop,
  drawVectorHeart,
  drawFloatingHearts,
  drawVertigoVortexBehind,
  drawDizzyOrbitStars,
  drawBattleFireAura,
  actGlassesToggle,
  actCameraGlance,
  actPeekFromEdge,
  actAwkwardSmile,
  actDropPapers,
  actSlideUnderTable,
  actHandFreeze,
  actSpitTake,
  actFreezeThenTurn,
  actScorecardNegative,
  actDeskSlam,
  actAnachronisticMic,
  actSecretPhoneCall,
  actLoveStruck,
  actDizzySpin,
  actFireHype,
  actIconicEyeReaction,
};
