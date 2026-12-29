'use strict';
// ============================================================================
// MOCADOX V3.7 — COMEDY ACTING & MEME SITUATION LIBRARY (comedy_acting_v37.cjs)
// "Tắt tiếng vẫn hiểu câu đùa và bật cười" (Silent Visual Comedy Engine)
//
// 13 Situation-Named Meme Actions across 4 Comedy Categories:
//   1. NGHI NGỜ (Suspicious):   glassesToggle, cameraGlance, peekFromEdge
//   2. BẤT LỰC (Helpless):      awkwardSmile, dropPapers, slideUnderTable
//   3. BẤT NGỜ (Shock):         handFreeze, spitTake, freezeThenTurn
//   4. CHÂM BIẾM (Sarcastic):   scorecardNegative, deskSlam, anachronisticMic, secretPhoneCall
//
// EVERY action follows strict 3-phase animation (progress p in 0..1):
//   - Phase 1 (0.00 -> 0.30): Setup / Anticipation
//   - Phase 2 (0.30 -> 0.72): Peak Meme Reaction & Real Hand-to-Prop Contact
//   - Phase 3 (0.72 -> 1.00): Comedic Beat / Hold for clean cut to next shot
//
// Uses ONLY the 5 approved Hair-v2 characters (moc, lina, theo, june, sam)
// with real drawClampedActionArm() (hideLeft/hideRight, maxLen <= 76*scale).
// Zero Unicode emojis in Be Vietnam Pro — all meme cues drawn as crisp vectors!
// ============================================================================

const path = require('path');
const fs = require('fs');
const { GlobalFonts } = require('/Users/elank/.gemini/config/plugins/mocadox/bundle/node_modules/@napi-rs/canvas');
const hairLib = require('./hair_v2_costumes.cjs');
const cine = require('./cinematic_engine.cjs');

const INK = '#291C22';
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * clamp(t);

let _fontsLoaded = false;
function ensureComedyFonts() {
  if (_fontsLoaded) return;
  const fontDir = path.resolve(__dirname, '../assets/fonts');
  const pairs = [
    ['BeVietnamPro-ExtraBold.ttf', 'BVExtraBold'],
    ['BeVietnamPro-Bold.ttf', 'BVBold'],
  ];
  for (const [f, fam] of pairs) {
    const fp = path.join(fontDir, f);
    if (fs.existsSync(fp)) {
      try { GlobalFonts.registerFromPath(fp, fam); } catch (_) {}
    }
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
  while (ctx.measureText(text).width > maxW && sz > minSize) {
    sz -= 1;
    ctx.font = `800 ${sz}px "${fam}"`;
  }
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (strokeWidth > 0) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// Clean @VuiVe-inspired minimalist warm-cream punchline stage so the viewer's eye
// locks 100% onto the character's meme expression and prop interaction!
function drawCleanCreamPunchlineStage(ctx, W, H, {
  bgColor = '#F5EFE2',
  subtleGrid = false,
  floorY = null,
} = {}) {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, W, H);
  if (subtleGrid) {
    ctx.strokeStyle = 'rgba(41, 28, 34, 0.055)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  }
  if (floorY !== null) {
    ctx.fillStyle = '#E6DCC8';
    ctx.fillRect(0, floorY, W, H - floorY);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(W, floorY); ctx.stroke();
  }
  ctx.restore();
}

// Helper: ground-anchored Hair-v2 draw returning top-origin charY = footY - 162 * scale
function drawGrounded(ctx, charFn, id, x, footY, scale, deg, opts = {}) {
  if (opts.shadow !== false) {
    ctx.save();
    ctx.fillStyle = 'rgba(30, 20, 26, 0.20)';
    ctx.beginPath();
    ctx.ellipse(x, footY + 4, 46 * scale, 11 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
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

// Helper: crisp cel-shaded anime sweat drop (NO Unicode emoji!)
function drawSweatDrop(ctx, x, y, scale = 1, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#7EE8FA';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.bezierCurveTo(14, 0, 14, 16, 0, 18);
  ctx.bezierCurveTo(-14, 16, -14, 0, 0, -18);
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.ellipse(-4, 4, 3, 6, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ============================================================================
// CATEGORY 1: NGHI NGỜ (SUSPICIOUS / SKEPTICAL)
// ============================================================================

// 1. glassesToggle — Tháo / đeo kính soi kỹ (hand really grips the temple frame!)
function actGlassesToggle(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1; // +1 facing right, -1 facing left
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const uReach = cine.easeInOutCubic(clamp(p / 0.32));
  const uPull = cine.easeOutBack(clamp((p - 0.32) / 0.38), 1.6);

  const deg = dir > 0 ? 18 : 342;
  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts,
    outfit,
    expression: p > 0.35 ? 'skeptical' : 'flat',
    eyelidL: p > 0.35 ? 0.50 : 0.15,
    eyelidR: p > 0.35 ? 0.14 : 0.15,
    eyeGazeX: dir * (p > 0.35 ? 0.72 : 0.35),
    eyeGazeY: p > 0.35 ? -0.14 : 0,
    headTilt: -dir * 0.08 * clamp(uPull),
    hideLeft: dir > 0,
    hideRight: dir < 0,
    glasses: false, // drawn interactively below so hand grips it!
  });

  // Glasses slide slightly down nose as hand pinches the temple!
  const gY = charY + (12 + 12 * clamp(uPull)) * scale;
  const gX = x + dir * 20 * scale;
  const handTargetX = lerp(x + dir * 56 * scale, gX + dir * 32 * scale, uReach);
  const handTargetY = lerp(charY + 106 * scale, gY + 4 * scale, uReach);

  // Draw crisp black-rimmed investigative glasses
  ctx.save();
  ctx.translate(gX, gY);
  ctx.rotate(-dir * 0.06 * clamp(uPull));
  ctx.strokeStyle = INK; ctx.lineWidth = 4.2 * scale;
  ctx.fillStyle = 'rgba(225, 248, 255, 0.35)';
  ctx.beginPath(); ctx.roundRect(-34 * scale, -14 * scale, 30 * scale, 24 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(4 * scale, -14 * scale, 30 * scale, 24 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-4 * scale, -2 * scale); ctx.lineTo(4 * scale, -2 * scale); ctx.stroke();
  // Anime lens glare flash during peak reaction!
  if (p > 0.42 && p < 0.76) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 4 * scale;
    ctx.beginPath(); ctx.moveTo(-26 * scale, -9 * scale); ctx.lineTo(-14 * scale, 5 * scale); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(12 * scale, -9 * scale); ctx.lineTo(24 * scale, 5 * scale); ctx.stroke();
  }
  ctx.restore();

  // Real clamped action arm gripping the glasses rim!
  hairLib.drawClampedActionArm(ctx, x, charY, scale, dir > 0 ? 1 : -1, handTargetX, handTargetY, sleeve, skin, { elbowDown: true });
}

// 2. cameraGlance — Liếc thẳng máy quay kiểu "The Office / @VuiVe"
function actCameraGlance(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const fromSide = opts.fromSide || 1; // +1 starts looking right, turns to camera
  const uEye = cine.easeOutCubic(clamp((p - 0.18) / 0.22));
  const uHead = cine.easeInOutCubic(clamp((p - 0.35) / 0.32));
  const deg = lerp(fromSide * 34, fromSide * 4, uHead);
  const gazeX = lerp(fromSide * 0.85, 0, uEye);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts,
    expression: 'deadpan',
    eyelid: lerp(0.20, 0.54, uHead),
    eyeGazeX: gazeX,
    headTilt: -fromSide * 0.05 * uHead,
    left: 0.08, right: -0.08,
  });

  if (p > 0.58) {
    drawSweatDrop(ctx, x + 56 * scale, charY - 24 * scale + (p - 0.58) * 18 * scale, scale * 0.85, (p - 0.58) / 0.2);
  }
}

// 3. peekFromEdge — Thò đầu từ mép khung hình cà khịa!
function actPeekFromEdge(ctx, charFn, id, W, H, scale, p, opts = {}) {
  const edge = opts.edge || 'left'; // 'left' | 'right' | 'bottom'
  const yPos = opts.y !== undefined ? opts.y : H * 0.62;
  const xPos = opts.x !== undefined ? opts.x : W * 0.50;
  const pop = cine.springOvershoot(clamp((p - 0.12) / 0.42), { damping: 5.0, freq: 13 });
  const bob = Math.sin(p * Math.PI * 4) * 5;

  ctx.save();
  if (edge === 'left') {
    const px = lerp(-125 * scale, 48 * scale, pop);
    ctx.translate(px, yPos + bob);
    ctx.rotate(0.46);
    ctx.scale(scale, scale);
    charFn(ctx, id, 18, { ...opts, expression: 'sideeye', eyeGazeX: 0.80, eyelid: 0.32, left: 0.55 });
  } else if (edge === 'right') {
    const px = lerp(W + 125 * scale, W - 48 * scale, pop);
    ctx.translate(px, yPos + bob);
    ctx.rotate(-0.46);
    ctx.scale(scale, scale);
    charFn(ctx, id, 342, { ...opts, expression: 'sideeye', eyeGazeX: -0.80, eyelid: 0.32, right: 0.55 });
  } else {
    const py = lerp(H + 175 * scale, H - 15 * scale, pop);
    ctx.translate(xPos, py + bob);
    ctx.scale(scale, scale);
    charFn(ctx, id, 4, { ...opts, expression: 'skeptical', eyeGazeY: -0.45, left: 0.3, right: 0.3 });
  }
  ctx.restore();
}

// ============================================================================
// CATEGORY 2: BẤT LỰC (HELPLESS / GIVING UP ON HUMANITY)
// ============================================================================

// 4. awkwardSmile — Cười gượng "chịu hết nổi" (mắt giật + mồ hôi + hồn lìa khỏi xác nhẹ!)
function actAwkwardSmile(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const u = clamp((p - 0.25) / 0.35);
  const jitter = p > 0.30 ? Math.sin(p * 110) * 1.8 * scale : 0;
  const charY = drawGrounded(ctx, charFn, id, x + jitter, footY, scale, opts.deg !== undefined ? opts.deg : 8, {
    ...opts,
    expression: 'smile',
    eyelidL: 0.42 * u,
    eyelidR: 0.12 * u,
    browL: -3 * u,
    browR: 5 * u,
    headTilt: -0.06 * u,
    squash: -0.04 * u,
  });

  if (p > 0.32) {
    const dropU = clamp((p - 0.32) / 0.65);
    drawSweatDrop(ctx, x + 58 * scale, charY - 30 * scale + dropU * 34 * scale, scale * 0.9, 1);
    drawSweatDrop(ctx, x - 54 * scale, charY - 12 * scale + dropU * 26 * scale, scale * 0.65, 0.85);
  }
  // Tiny translucent soul-wisp floating out of head at peak helplessness!
  if (p > 0.55) {
    const su = (p - 0.55) / 0.45;
    ctx.save();
    ctx.globalAlpha = 0.42 * (1 - su * 0.6);
    ctx.fillStyle = '#E8FAFF'; ctx.strokeStyle = '#7AA8B8'; ctx.lineWidth = 2.5;
    const gx = x + Math.sin(su * 8) * 14 * scale;
    const gy = charY - (86 + su * 95) * scale;
    ctx.beginPath(); ctx.arc(gx, gy, 22 * scale, Math.PI, 0);
    ctx.lineTo(gx + 22 * scale, gy + 26 * scale);
    ctx.quadraticCurveTo(gx, gy + 12 * scale, gx - 22 * scale, gy + 26 * scale);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

// 5. dropPapers — Buông xấp tài liệu rơi lả tả xuống đất!
function actDropPapers(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const dropped = p >= 0.32;
  const dropU = clamp((p - 0.32) / 0.68);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, 12, {
    ...opts,
    outfit,
    expression: dropped ? 'tired' : 'smile',
    eyeGazeY: dropped ? 0.55 : 0,
    torsoLean: dropped ? 0.08 * cine.easeOutCubic(clamp(dropU * 2)) : 0,
    headTilt: dropped ? -0.08 : 0,
    hideLeft: !dropped,
    hideRight: !dropped,
    left: dropped ? 0.04 : 0,
    right: dropped ? 0.04 : 0,
  });

  if (!dropped) {
    // Holding neat stack of research papers tightly with both hands!
    const px = x + 14 * scale, py = charY + 96 * scale;
    ctx.save();
    ctx.translate(px, py);
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * scale;
      ctx.beginPath(); ctx.roundRect((-34 + k * 2) * scale, (-22 - k * 4) * scale, 68 * scale, 48 * scale, 4 * scale); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    hairLib.drawClampedActionArm(ctx, x, charY, scale, 1, px + 34 * scale, py + 4 * scale, sleeve, skin, { elbowDown: true });
    hairLib.drawClampedActionArm(ctx, x, charY, scale, -1, px - 34 * scale, py + 4 * scale, sleeve, skin, { elbowDown: true });
  } else {
    // 7 loose pages fluttering & tumbling down to the floor!
    const seeds = [[-75, 0.6], [-38, -0.8], [-12, 0.3], [22, -0.5], [58, 0.9], [92, -0.4], [5, 1.2]];
    for (let i = 0; i < seeds.length; i++) {
      const [dx, rotSpd] = seeds[i];
      const u = clamp(dropU * (1.15 - (i % 3) * 0.12));
      const px = x + (dx * u + Math.sin(u * 9 + i) * 18) * scale;
      const py = lerp(charY + 94 * scale, footY - (6 + (i % 3) * 6) * scale, cine.easeOutCubic(u));
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rotSpd * u * 3.5);
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * scale;
      ctx.fillRect(-22 * scale, -15 * scale, 44 * scale, 30 * scale);
      ctx.strokeRect(-22 * scale, -15 * scale, 44 * scale, 30 * scale);
      ctx.strokeStyle = '#9BA5B0'; ctx.lineWidth = 2 * scale;
      ctx.beginPath(); ctx.moveTo(-14 * scale, -4 * scale); ctx.lineTo(14 * scale, -4 * scale);
      ctx.moveTo(-14 * scale, 5 * scale); ctx.lineTo(8 * scale, 5 * scale); ctx.stroke();
      ctx.restore();
    }
  }
}

// 6. slideUnderTable — Từ từ trượt xuống gầm bàn vì quá bất lực (PEAK @VuiVe COMEDY!)
function actSlideUnderTable(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const slideU = cine.easeInOutCubic(clamp((p - 0.18) / 0.72));
  const dropDist = slideU * 142 * scale;
  const baseFootY = tableTopY + 66 * scale;

  // Clip character cleanly ABOVE the wooden tabletop so they truly disappear behind the desk!
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 240 * scale, 0, 480 * scale, tableTopY);
  ctx.clip();
  drawGrounded(ctx, charFn, id, x, baseFootY + dropDist, scale, opts.deg !== undefined ? opts.deg : 6, {
    ...opts,
    expression: 'deadpan',
    eyelid: lerp(0.35, 0.62, slideU),
    eyeGazeY: -0.25 * slideU,
    shadow: false,
  });
  ctx.restore();

  // Foreground wooden desk surface + front panel
  const tw = (opts.tableWidth || 360) * scale;
  ctx.save();
  ctx.fillStyle = '#B88456'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, tableTopY, tw, 28 * scale, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8F623B';
  ctx.fillRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 130 * scale);
  ctx.strokeRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 130 * scale);
  // Subtle defeated fingers clinging to table edge as they sink!
  if (slideU > 0.55) {
    const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
    ctx.fillStyle = skin; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x + 48 * scale, tableTopY + 2, 14 * scale, 9 * scale, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// CATEGORY 3: BẤT NGỜ (SHOCK / SPIT-TAKE / DOUBLE-TAKE)
// ============================================================================

// 7. handFreeze — Khựng tay giữa chừng (như đang đưa nĩa ăn thì đứng hình!)
function actHandFreeze(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const uRaise = cine.easeOutCubic(clamp(p / 0.30));
  const frozen = p >= 0.30;
  const uLookUp = clamp((p - 0.52) / 0.22);
  const shiver = (frozen && p < 0.55) ? Math.sin(p * 130) * 2.2 * scale : 0;

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, 16, {
    ...opts,
    outfit,
    expression: frozen ? 'wow' : 'smile',
    eyeGazeX: frozen ? lerp(0.15, 0.78, uLookUp) : 0.2,
    eyeGazeY: frozen ? lerp(0.55, -0.15, uLookUp) : 0.35,
    headTilt: frozen ? -0.06 * uLookUp : 0.04,
    hideLeft: true,
    blink: frozen ? 0 : (opts.blink || 0),
  });

  const hx = x + lerp(58, 42, uRaise) * scale + shiver;
  const hy = charY + lerp(108, 66, uRaise) * scale;
  hairLib.drawClampedActionArm(ctx, x, charY, scale, 1, hx, hy, sleeve, skin, { elbowDown: true });

  // Crisp silver fork gripped tightly in the frozen hand!
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(-0.45);
  ctx.strokeStyle = INK; ctx.lineWidth = 7 * scale; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-14 * scale, 12 * scale); ctx.lineTo(28 * scale, -22 * scale); ctx.stroke();
  ctx.strokeStyle = '#DCE4EA'; ctx.lineWidth = 3.5 * scale;
  ctx.beginPath(); ctx.moveTo(-14 * scale, 12 * scale); ctx.lineTo(28 * scale, -22 * scale); ctx.stroke();
  // Fork tines
  for (const off of [-6, 0, 6]) {
    ctx.beginPath(); ctx.moveTo(26 * scale, (-22 + off) * scale); ctx.lineTo(38 * scale, (-32 + off) * scale); ctx.stroke();
  }
  ctx.restore();
}

// 8. spitTake — Phun nước cực mạnh khi nghe tin sốc!
function actSpitTake(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const spitting = p >= 0.30 && p <= 0.78;
  const spitU = clamp((p - 0.30) / 0.45);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, dir > 0 ? 32 : 328, {
    ...opts,
    outfit,
    expression: p >= 0.30 ? 'wow' : 'smile',
    viseme: spitting ? 'O' : 'rest',
    mouthOpen: spitting ? 0.92 : 0,
    headTilt: spitting ? -dir * 0.16 : 0.04,
    squash: spitting ? 0.11 * Math.sin(spitU * Math.PI) : 0,
    hideLeft: dir > 0,
    hideRight: dir < 0,
  });

  // Hand gripping coffee/tea mug near mouth then jerking down slightly during spit-take!
  const mugX = x + dir * lerp(36, 56, clamp((p - 0.30) / 0.25)) * scale;
  const mugY = charY + lerp(58, 92, clamp((p - 0.30) / 0.25)) * scale;
  hairLib.drawClampedActionArm(ctx, x, charY, scale, dir > 0 ? 1 : -1, mugX, mugY, sleeve, skin, { elbowDown: true });

  // Ceramic mug
  ctx.save();
  ctx.translate(mugX, mugY);
  ctx.rotate(spitting ? dir * 0.32 : 0);
  ctx.fillStyle = '#FFCD51'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * scale;
  ctx.beginPath(); ctx.roundRect(-16 * scale, -18 * scale, 32 * scale, 34 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Animated cel-shaded water-spray cone + 12 flying droplets blasting out of mouth!
  if (spitting) {
    const mouthX = x + dir * 32 * scale;
    const mouthY = charY + 38 * scale;
    ctx.save();
    ctx.translate(mouthX, mouthY);
    const reach = (60 + spitU * 240) * scale;
    // Translucent cyan spray cone
    ctx.fillStyle = `rgba(142, 235, 255, ${(0.58 * (1 - spitU * 0.65)).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dir * reach, -46 * scale * spitU);
    ctx.lineTo(dir * reach, 54 * scale * spitU);
    ctx.closePath(); ctx.fill();
    // Crisp flying droplets
    for (let i = 0; i < 12; i++) {
      const ang = -0.42 + (i / 11) * 0.84;
      const dist = (32 + spitU * (160 + (i % 4) * 38)) * scale;
      const dx = dir * Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist + spitU * spitU * 48 * scale;
      ctx.fillStyle = '#B8F2FF'; ctx.strokeStyle = '#2B7A9E'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(dx, dy, 8 * scale, 5 * scale, ang * dir, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}

// 9. freezeThenTurn — Đứng hình 1 nhịp rồi từ từ quay đầu (Comedic Double-Take!)
function actFreezeThenTurn(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const fromSide = opts.fromSide || 1;
  const uTurn = cine.easeInOutCubic(clamp((p - 0.36) / 0.34));
  const deg = lerp(fromSide * 48, 0, uTurn);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, deg, {
    ...opts,
    expression: p > 0.36 ? 'deadpan' : 'flat',
    eyelid: lerp(0.05, 0.48, uTurn),
    headTilt: -0.07 * uTurn,
    blink: p < 0.36 ? 0 : (opts.blink || 0),
  });

  if (p < 0.34) {
    drawSafeText(ctx, '...', x + fromSide * 86 * scale, charY - 18 * scale, 90, { size: 44 * scale, color: '#291C22' });
  } else if (p < 0.68) {
    drawSafeText(ctx, 'KÉT...', x - fromSide * 98 * scale, charY - 16 * scale, 130, { size: 28 * scale, color: '#D91E36' });
  }
}

// ============================================================================
// CATEGORY 4: CHÂM BIẾM (SARCASTIC / SATIRE)
// ============================================================================

// 10. scorecardNegative — Giơ bảng điểm âm (-10/10) đầy châm biếm!
function actScorecardNegative(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const scoreText = opts.scoreText || '-10/10';
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const pop = cine.springOvershoot(clamp((p - 0.18) / 0.38), { damping: 5.5, freq: 14 });

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, 14, {
    ...opts,
    outfit,
    expression: 'deadpan',
    eyelid: 0.48,
    eyeGazeX: 0.35,
    headTilt: -0.05,
    hideLeft: true,
  });

  const hx = x + 98 * scale;
  const hy = charY + lerp(112, 48, pop) * scale;
  // Wooden paddle handle & crisp crimson-on-cream score card gripped right in hand (ZERO face overlap!)
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(lerp(0.32, 0.08, pop));
  ctx.fillStyle = '#C89B63'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5 * scale;
  ctx.fillRect(-5 * scale, -18 * scale, 10 * scale, 38 * scale);
  ctx.strokeRect(-5 * scale, -18 * scale, 10 * scale, 38 * scale);
  // Card board
  ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5 * scale;
  ctx.beginPath(); ctx.roundRect(-54 * scale, -90 * scale, 118 * scale, 74 * scale, 12 * scale); ctx.fill(); ctx.stroke();
  drawSafeText(ctx, scoreText, 5 * scale, -53 * scale, 106 * scale, { size: 38 * scale, color: '#D91E36' });
  ctx.restore();

  hairLib.drawClampedActionArm(ctx, x, charY, scale, 1, hx, hy, sleeve, skin, { elbowDown: true });
}

// 11. deskSlam — Đập bàn rầm một phát (kèm sóng chấn động + trả về shake vector!)
function actDeskSlam(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const slamAt = 0.32;
  const slammed = p >= slamAt;
  const uUp = cine.easeOutCubic(clamp(p / slamAt));
  const uPost = clamp((p - slamAt) / 0.25);
  const baseFootY = tableTopY + 58 * scale;

  const charY = drawGrounded(ctx, charFn, id, x, baseFootY, scale, 6, {
    ...opts,
    expression: slammed ? 'angry' : 'wow',
    squash: slammed ? -0.14 * (1 - uPost) : 0.10 * uUp,
    torsoLean: slammed ? 0.12 : -0.05 * uUp,
    left: slammed ? 0.22 : 1.35 * uUp,
    right: slammed ? 0.22 : 1.35 * uUp,
    shadow: false,
  });

  // Wooden desk in front of character
  const tw = (opts.tableWidth || 390) * scale;
  ctx.save();
  ctx.fillStyle = '#B88456'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, tableTopY, tw, 28 * scale, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8F623B';
  ctx.fillRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 110 * scale);
  ctx.strokeRect(x - tw / 2 + 16, tableTopY + 28 * scale, tw - 32, 110 * scale);

  // Comic impact burst + jumping coffee mug right on slam!
  const mugJump = slammed ? Math.sin(clamp((p - slamAt) / 0.32) * Math.PI) * 58 * scale : 0;
  ctx.save();
  ctx.translate(x + 125 * scale, tableTopY - 18 * scale - mugJump);
  ctx.rotate(slammed ? Math.sin((p - slamAt) * 18) * 0.25 * (1 - uPost) : 0);
  ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-16 * scale, -18 * scale, 32 * scale, 34 * scale, 6 * scale); ctx.fill(); ctx.stroke();
  ctx.restore();

  if (slammed && p < slamAt + 0.24) {
    const bu = (p - slamAt) / 0.24;
    ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 5 * (1 - bu);
    for (const a of [-2.4, -1.9, -1.2, -0.7]) {
      const r1 = 22 * scale, r2 = (48 + bu * 68) * scale;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r1, tableTopY + Math.sin(a) * r1);
      ctx.lineTo(x + Math.cos(a) * r2, tableTopY + Math.sin(a) * r2);
      ctx.stroke();
    }
    drawSafeText(ctx, 'RẦM!!', x + 98 * scale, tableTopY - (125 + bu * 22) * scale, 220, { size: 44 * scale, color: '#D91E36', strokeWidth: 7 });
  }
  ctx.restore();

  const shakeAmp = (slammed && p < slamAt + 0.22) ? (1 - (p - slamAt) / 0.22) * 16 : 0;
  return { dx: Math.sin(p * 190) * shakeAmp, dy: Math.cos(p * 210) * shakeAmp * 0.7, rot: 0 };
}

// 12. anachronisticMic — Cầm micro hiện đại phỏng vấn nhân vật lịch sử (ĐÚNG BÀI @VuiVe!)
function actAnachronisticMic(ctx, charFn, id, x, footY, scale, p, opts = {}) {
  const dir = opts.dir || 1;
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const uExtend = cine.easeOutBack(clamp((p - 0.14) / 0.38), 1.4);

  const charY = drawGrounded(ctx, charFn, id, x, footY, scale, dir > 0 ? 28 : 332, {
    ...opts,
    outfit,
    expression: opts.expression || 'skeptical',
    eyeGazeX: dir * 0.78,
    torsoLean: dir * 0.09 * clamp(uExtend),
    hideLeft: dir > 0,
    hideRight: dir < 0,
  });

  const hx = x + dir * lerp(48, 86, clamp(uExtend)) * scale;
  const hy = charY + lerp(98, 66, clamp(uExtend)) * scale;
  hairLib.drawClampedActionArm(ctx, x, charY, scale, dir > 0 ? 1 : -1, hx, hy, sleeve, skin, { elbowDown: true });

  // Modern Reporter Microphone with crisp MOC flag gripped in hand!
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(dir * 0.65);
  // Black handle
  ctx.fillStyle = '#23262E'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2 * scale;
  ctx.beginPath(); ctx.roundRect(-6 * scale, -34 * scale, 12 * scale, 50 * scale, 4 * scale); ctx.fill(); ctx.stroke();
  // Square crimson news mic flag ("MOC")
  ctx.fillStyle = '#D91E36';
  ctx.beginPath(); ctx.roundRect(-16 * scale, -32 * scale, 32 * scale, 24 * scale, 4 * scale); ctx.fill(); ctx.stroke();
  drawSafeText(ctx, 'MOC', 0, -20 * scale, 28 * scale, { size: 12 * scale, minSize: 8, color: '#FFFDF8' });
  // Foam windscreen ball
  ctx.fillStyle = '#383E4A';
  ctx.beginPath(); ctx.arc(0, -44 * scale, 14 * scale, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// 13. secretPhoneCall — Cười đáp lễ nhưng tay dưới bàn âm thầm rút điện thoại gọi "Đại sứ quán Ý"!
function actSecretPhoneCall(ctx, charFn, id, x, tableTopY, scale, p, opts = {}) {
  const callerLabel = opts.callerLabel || 'ĐẠI SỨ QUÁN Ý';
  const outfit = opts.outfit || 'default';
  const skin = hairLib.CAST_SKIN[id] || '#f4c5a3';
  const sleeve = opts.sleeveColor || hairLib.getSleeveColor(id, outfit);
  const baseFootY = tableTopY + 104 * scale;
  const uPull = cine.easeOutBack(clamp((p - 0.25) / 0.35), 1.5);

  // Character smiling politely above table!
  const charY = drawGrounded(ctx, charFn, id, x, baseFootY, scale, 14, {
    ...opts,
    outfit,
    expression: 'smile',
    eyeGazeX: p > 0.35 ? 0.68 : 0.25,
    headTilt: 0.04,
    hideLeft: true,
    shadow: false,
  });

  // Table in front
  const tw = (opts.tableWidth || 380) * scale;
  ctx.save();
  ctx.fillStyle = '#C28F61'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, tableTopY, tw, 24 * scale, 7); ctx.fill(); ctx.stroke();
  // Semi-transparent cutaway under desk so viewer sees the sneaky hand!
  ctx.fillStyle = 'rgba(41, 28, 34, 0.14)';
  ctx.fillRect(x - tw / 2 + 14, tableTopY + 24 * scale, tw - 28, 108 * scale);
  ctx.restore();

  // Sneaky hand holding glowing smartphone under the table!
  const px = x + 64 * scale;
  const py = tableTopY + lerp(94, 58, clamp(uPull)) * scale;
  hairLib.drawClampedActionArm(ctx, x, charY, scale, 1, px, py, sleeve, skin, { elbowDown: true });
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#181B22'; ctx.strokeStyle = INK; ctx.lineWidth = 3 * scale;
  ctx.beginPath(); ctx.roundRect(-14 * scale, -24 * scale, 28 * scale, 46 * scale, 5 * scale); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#7EE8FA';
  ctx.fillRect(-10 * scale, -18 * scale, 20 * scale, 34 * scale);
  ctx.restore();

  // Crisp pop-out Call Screen Inset Bubble when p > 0.45!
  if (p > 0.45 && opts.showInset !== false) {
    const pop = cine.springOvershoot(clamp((p - 0.45) / 0.32));
    const ix = opts.insetX !== undefined ? opts.insetX : x + 150 * scale;
    const iy = opts.insetY !== undefined ? opts.insetY : tableTopY - 125 * scale;
    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(pop, pop);
    ctx.fillStyle = '#111622'; ctx.strokeStyle = '#FFCD51'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-108, -74, 216, 148, 18); ctx.fill(); ctx.stroke();
    drawSafeText(ctx, 'ĐANG GỌI...', 0, -42, 184, { size: 18, color: '#7EE8FA' });
    drawSafeText(ctx, callerLabel, 0, -4, 192, { size: 24, color: '#FFFDF8' });
    // Pulsing green call button
    const pulse = 1 + 0.08 * Math.sin(p * 30);
    ctx.fillStyle = '#2ECC71';
    ctx.beginPath(); ctx.arc(0, 44, 18 * pulse, 0, Math.PI * 2); ctx.fill();
    drawSafeText(ctx, 'ALO', 0, 44, 34, { size: 12, minSize: 9, color: '#111622' });
    ctx.restore();
  }
}

module.exports = {
  drawCleanCreamPunchlineStage,
  drawSweatDrop,
  // 1. Nghi ngờ
  actGlassesToggle,
  actCameraGlance,
  actPeekFromEdge,
  // 2. Bất lực
  actAwkwardSmile,
  actDropPapers,
  actSlideUnderTable,
  // 3. Bất ngờ
  actHandFreeze,
  actSpitTake,
  actFreezeThenTurn,
  // 4. Châm biếm
  actScorecardNegative,
  actDeskSlam,
  actAnachronisticMic,
  actSecretPhoneCall,
};
