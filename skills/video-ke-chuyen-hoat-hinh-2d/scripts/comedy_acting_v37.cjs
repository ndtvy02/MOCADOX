'use strict';
// ============================================================================
// MOCADOX V3.7 — CLEAN NATIVE HAIR-V2 COMEDY ACTING LIBRARY (comedy_acting_v37.cjs)
// 100% NATIVE Hair-v2 Rig V3.3 eyes, eyelids, brows & mouths — ZERO pasted face masks,
// ZERO double eyebrows, ZERO mismatched skin patches!
// All 13 meme situation actions use real 3-phase timing, expressive body silhouettes
// (leaning, recoiling, peeking, slumping, desk-slamming) and real drawClampedActionArm()
// hand-to-prop contact!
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

// 1. glassesToggle — Kéo kính soi kỹ (Native 'skeptical' asymmetric lids + brows + forward lean!)
function actGlassesToggle(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const uReach = cine.easeInOutCubic(clamp(p / 0.32));
  const uPull = cine.easeOutBack(clamp((p - 0.32) / 0.38), 1.5);

  const deg = dir > 0 ? 18 : 342;
  const kin = { deg, torsoLean: dir * 0.12 * clamp(uPull) };
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit, ...kin,
    expression: p > 0.35 ? 'smug_sly' : 'flat',
    eyeGazeX: dir * (p > 0.35 ? 0.72 : 0.35),
    eyeGazeY: p > 0.35 ? -0.10 : 0,
    headTilt: -dir * 0.10 * clamp(uPull),
    right: dir > 0 ? 0.35 : 0,
    left: dir < 0 ? 0.35 : 0,
    hideLeft: dir > 0, hideRight: dir < 0, glasses: false,
  });

  const gY = charY + (15 + 11 * clamp(uPull)) * scale;
  const gX = x + dir * 24 * scale;
  const handTargetX = lerp(x + dir * 56 * scale, gX + dir * 32 * scale, uReach);
  const handTargetY = lerp(charY + 106 * scale, gY + 4 * scale, uReach);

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
  hairLib.drawClampedActionArm(ctx, x, charY, scale, dir > 0 ? 1 : -1, handTargetX, handTargetY, sleeve, skin, { ...kin, elbowDown: true });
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

// 5. dropPapers — Buông xấp tài liệu rơi lả tả (Native 'tired'!)
function actDropPapers(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const dropped = p >= 0.30;
  const dropU = clamp((p - 0.30) / 0.70);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, 10, {
    ...opts, outfit,
    expression: dropped ? 'dread_gloom' : 'smile',
    eyeGazeY: dropped ? 0.55 : 0,
    torsoLean: dropped ? 0.14 * cine.easeOutCubic(clamp(dropU * 2)) : 0,
    headTilt: dropped ? -0.10 : 0,
    squash: dropped ? -0.07 : 0,
    hideLeft: !dropped, hideRight: !dropped, left: 0.04, right: 0.04,
  });

  if (!dropped) {
    const px = x + 14 * scale, py = charY + 96 * scale;
    ctx.save(); ctx.translate(px, py);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * scale;
      ctx.beginPath(); ctx.roundRect((-34 + k * 2) * scale, (-22 - k * 4) * scale, 68 * scale, 48 * scale, 4 * scale); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    hairLib.drawClampedActionArm(ctx, x, charY, scale, 1, px + 34 * scale, py + 4 * scale, sleeve, skin, { elbowDown: true });
    hairLib.drawClampedActionArm(ctx, x, charY, scale, -1, px - 34 * scale, py + 4 * scale, sleeve, skin, { elbowDown: true });
  } else {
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

// 7. handFreeze — Khựng tay cầm nĩa (Native 'wow' + shifting eyeGaze!)
function actHandFreeze(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const uRaise = cine.easeOutCubic(clamp(p / 0.30));
  const frozen = p >= 0.30;
  const uLookUp = clamp((p - 0.50) / 0.22);
  const shiver = (frozen && p < 0.62) ? Math.sin(p * 135) * 1.8 * scale : 0;

  const kin = { deg: 16, torsoLean: frozen ? -0.12 : 0.04 };
  const charY = drawGrounded(ctx, charFn, id, x + shiver, footY, scale, 16, {
    ...opts, outfit, ...kin,
    expression: frozen ? 'shock_pinpoint' : 'smile',
    eyeGazeX: frozen ? lerp(0.15, 0.85, uLookUp) : 0.2,
    eyeGazeY: frozen ? lerp(0.55, -0.1, uLookUp) : 0.3,
    headTilt: frozen ? -0.09 * uLookUp : 0.04,
    // Controlled comedic stretch on sudden shock!
    headScaleX: frozen ? 0.94 : 1,
    headScaleY: frozen ? 1.09 : 1,
    right: frozen ? 0.38 : 0.1,
    hideLeft: true,
    blink: frozen ? 0 : (opts.blink || 0),
  });

  const hx = x + lerp(58, 46, uRaise) * scale + shiver;
  const hy = charY + lerp(108, 64, uRaise) * scale;
  hairLib.holdPropInHand(ctx, x + shiver, charY, scale, 1, hx, hy, sleeve, skin, { ...kin, elbowDown: true }, (px, py) => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(-0.45);
    ctx.strokeStyle = INK; ctx.lineWidth = 7 * scale; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14 * scale, 12 * scale); ctx.lineTo(28 * scale, -22 * scale); ctx.stroke();
    ctx.strokeStyle = '#DCE4EA'; ctx.lineWidth = 3.5 * scale;
    ctx.beginPath(); ctx.moveTo(-14 * scale, 12 * scale); ctx.lineTo(28 * scale, -22 * scale); ctx.stroke();
    for (const off of [-6, 0, 6]) {
      ctx.beginPath(); ctx.moveTo(26 * scale, (-22 + off) * scale); ctx.lineTo(38 * scale, (-32 + off) * scale); ctx.stroke();
    }
    ctx.restore();
  });
}

// 8. spitTake — Phun nước cực mạnh (Native 'wow' + viseme 'O' + dramatic recoil!)
function actSpitTake(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const spitting = p >= 0.30 && p <= 0.78;
  const spitU = clamp((p - 0.30) / 0.45);

  const deg = dir > 0 ? 24 : 336;
  const kin = {
    deg,
    torsoLean: spitting ? -dir * 0.18 : 0.04,
    squash: spitting ? 0.14 * Math.sin(spitU * Math.PI) : 0,
    bodySkew: spitting ? -dir * 0.10 * Math.sin(spitU * Math.PI) : 0,
  };
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit, ...kin,
    expression: spitting ? 'spit_squeeze' : 'smile',
    headTilt: spitting ? -dir * 0.20 : 0.04,
    headScaleX: spitting ? 1.08 : 1,
    headScaleY: spitting ? 0.92 : 1,
    right: (dir > 0 && spitting) ? 0.52 : 0,
    left: (dir < 0 && spitting) ? 0.52 : 0,
    hideLeft: dir > 0, hideRight: dir < 0,
  });

  // Exact kinematic shoulder + holdPropInHand locks mug 100% into Sam's hand during recoil deformation!
  const sh = hairLib.getShoulderWorld(x, charY, scale, dir > 0 ? 1 : -1, kin);
  const mugTargetX = sh.sx + dir * lerp(26, 48, clamp((p - 0.30) / 0.25)) * scale;
  const mugTargetY = sh.sy + lerp(-24, 18, clamp((p - 0.30) / 0.25)) * scale;
  hairLib.holdPropInHand(ctx, x, charY, scale, dir > 0 ? 1 : -1, mugTargetX, mugTargetY, sleeve, skin, { ...kin, elbowDown: true }, (px, py) => {
    ctx.save(); ctx.translate(px + dir * 10 * scale, py); ctx.rotate(spitting ? dir * 0.34 : 0);
    // Mug handle gripped by hand + mug body cleanly outside palm!
    ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * scale;
    ctx.beginPath(); ctx.arc(-dir * 12 * scale, 0, 9 * scale, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFCD51'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * scale;
    ctx.beginPath(); ctx.roundRect(-14 * scale, -18 * scale, 30 * scale, 34 * scale, 6 * scale); ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  if (spitting) {
    const mouthX = x + dir * 24 * scale;
    const mouthY = charY + 38 * scale;
    ctx.save(); ctx.translate(mouthX, mouthY);
    const reach = (65 + spitU * 235) * scale;
    ctx.fillStyle = `rgba(168, 234, 248, ${(0.55 * (1 - spitU * 0.6)).toFixed(2)})`;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(dir * reach, -46 * scale * spitU); ctx.lineTo(dir * reach, 54 * scale * spitU); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 10; i++) {
      const ang = -0.40 + (i / 9) * 0.80;
      const dist = (34 + spitU * (155 + (i % 4) * 35)) * scale;
      ctx.fillStyle = '#C8F4FF'; ctx.strokeStyle = '#4B9AB5'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(dir * Math.cos(ang) * dist, Math.sin(ang) * dist + spitU * spitU * 42 * scale, 7.5 * scale, 4.5 * scale, ang * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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

// 10. scorecardNegative — Giơ bảng điểm âm -10/10 (Native 'deadpan' + 'sideeye'!)
function actScorecardNegative(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const scoreText = opts.scoreText || '-10/10';
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const pop = cine.springOvershoot(clamp((p - 0.18) / 0.38), { damping: 5.5, freq: 14 });

  const kin = { deg: 14, torsoLean: -0.06 };
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, 14, {
    ...opts, outfit, ...kin,
    expression: 'deadpan_done',
    eyeGazeX: 0.45,
    headTilt: -0.08,
    right: 0.28,
    hideLeft: true,
  });

  const hx = x + 98 * scale;
  const hy = charY + lerp(112, 48, pop) * scale;
  hairLib.holdPropInHand(ctx, x, charY, scale, 1, hx, hy, sleeve, skin, { ...kin, elbowDown: true }, (px, py) => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(lerp(0.32, 0.08, pop));
    ctx.fillStyle = '#C89B63'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * scale;
    ctx.fillRect(-5 * scale, -18 * scale, 10 * scale, 38 * scale); ctx.strokeRect(-5 * scale, -18 * scale, 10 * scale, 38 * scale);
    ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * scale;
    ctx.beginPath(); ctx.roundRect(-54 * scale, -90 * scale, 118 * scale, 74 * scale, 12 * scale); ctx.fill(); ctx.stroke();
    drawSafeText(ctx, scoreText, 5 * scale, -53 * scale, 106 * scale, { size: 38 * scale, color: '#D91E36' });
    ctx.restore();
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

// 12. anachronisticMic — Phỏng vấn nhân vật lịch sử (Native 'smug'!)
function actAnachronisticMic(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const uExtend = cine.easeOutBack(clamp((p - 0.14) / 0.38), 1.4);

  const deg = dir > 0 ? 22 : 338;
  const kin = { deg, torsoLean: dir * 0.14 * clamp(uExtend) };
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts, outfit, ...kin,
    expression: 'smug_sly',
    eyeGazeX: dir * 0.72,
    headTilt: -dir * 0.08,
    right: dir > 0 ? 0.32 : 0,
    left: dir < 0 ? 0.32 : 0,
    hideLeft: dir > 0, hideRight: dir < 0,
  });

  const hx = x + dir * lerp(48, 92, clamp(uExtend)) * scale;
  const hy = charY + lerp(98, 66, clamp(uExtend)) * scale;
  hairLib.holdPropInHand(ctx, x, charY, scale, dir > 0 ? 1 : -1, hx, hy, sleeve, skin, { ...kin, elbowDown: true }, (px, py) => {
    ctx.save(); ctx.translate(px, py); ctx.rotate(dir * 0.65);
    ctx.fillStyle = '#23262E'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * scale;
    ctx.beginPath(); ctx.roundRect(-6 * scale, -34 * scale, 12 * scale, 50 * scale, 4 * scale); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#D91E36';
    ctx.beginPath(); ctx.roundRect(-16 * scale, -32 * scale, 32 * scale, 24 * scale, 4 * scale); ctx.fill(); ctx.stroke();
    drawSafeText(ctx, 'MOC', 0, -20 * scale, 28 * scale, { size: 12 * scale, minSize: 8, color: '#FFFDF8' });
    ctx.fillStyle = '#383E4A';
    ctx.beginPath(); ctx.arc(0, -44 * scale, 14 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  });
}

// 13. secretPhoneCall — TRUE BEHIND-TABLE Z-ORDER! Character + under-table arm drawn BEHIND opaque tabletop!
function actSecretPhoneCall(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const callerLabel = opts.callerLabel || 'ĐẠI SỨ QUÁN Ý';
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const baseFootY = tableTopY + 96 * scale;
  const uPull = cine.easeOutBack(clamp((p - 0.25) / 0.35), 1.5);
  const kin = { deg: 14 };

  // LAYER 1 (BEHIND TABLE): Character + under-table arm + glowing smartphone drawn BEFORE opaque tabletop!
  const charY = drawGrounded(ctx, charFn, id, x, baseFootY, scale, 14, {
    ...opts, outfit, ...kin,
    expression: 'cringe_polite',
    eyeGazeX: p > 0.35 ? 0.65 : 0.25,
    headTilt: 0.06,
    hideLeft: true, shadow: false,
  });

  const px = x + 48 * scale;
  const py = tableTopY + lerp(92, 58, clamp(uPull)) * scale;
  hairLib.holdPropInHand(ctx, x, charY, scale, 1, px, py, sleeve, skin, { ...kin, elbowDown: true }, (hx, hy) => {
    ctx.save(); ctx.translate(hx + 6 * scale, hy + 4 * scale); ctx.rotate(-0.18);
    ctx.fillStyle = '#181B22'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * scale;
    ctx.beginPath(); ctx.roundRect(-14 * scale, -24 * scale, 28 * scale, 46 * scale, 5 * scale); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#7EE8FA'; ctx.fillRect(-10 * scale, -18 * scale, 20 * scale, 34 * scale);
    ctx.restore();
  });

  // LAYER 2 (FRONT OCCLUDER): Opaque wooden tabletop drawn ON TOP of upper arm so arm truly goes BEHIND table!
  const tw = (opts.tableWidth || 380) * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(41, 28, 34, 0.12)';
  ctx.fillRect(x - tw / 2 + 14, tableTopY + 24 * scale, tw - 28, 108 * scale);
  ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.setLineDash([8, 6]);
  ctx.strokeRect(x - tw / 2 + 14, tableTopY + 24 * scale, tw - 28, 108 * scale);
  ctx.setLineDash([]);
  // Solid opaque tabletop strictly covering the upper arm/torso crossing point!
  ctx.fillStyle = '#C28F61'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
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

module.exports = {
  CAST_PERSONALITY_BIBLE,
  drawAnachronisticProp,
  drawCleanCreamPunchlineStage,
  drawSweatDrop,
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
};
