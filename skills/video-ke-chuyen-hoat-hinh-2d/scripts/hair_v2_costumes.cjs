'use strict';
// Non-destructive in-memory Hair-v2 Rig V3.3 (MOCADOX V3.3)
// - Preserves approved 01_NHAN_VAT/hair-v2/draw.cjs on disk untouched (SHA-256 intact).
// - Uses ONLY the 5 approved Hair-v2 cast members (moc, lina, theo, june, sam) roleplaying every era.
//
// NEW IN V3.3 (100% backward compatible with V3.1 & V3.2 calls):
// 1. Eye Gaze: eyeGazeX (-1..1), eyeGazeY (-1..1) with crisp clipped sclera + shifting pupil
// 2. Sarcastic/Deadpan Eyelids: eyelid (0..1), eyelidL, eyelidR, eyelidTilt, browL, browR
//    + Rich expression presets: 'smile'|'joy'|'wow'|'frown'|'sad'|'flat'|'talk'
//      |'deadpan'|'skeptical'|'smug'|'sideeye'|'tired'|'angry'|'confused'
// 3. Head Tilt, Torso Lean & Contact-Locked Squash/Stretch:
//    headTilt (rad), torsoLean (rad), squash (e.g. -0.15..0.15, feet stay pinned to ground y=162)
// 4. Articulated Legs (Walk Cycle & Sitting):
//    walkPhase (rad), walkAmp (0..1), sit (0..1), leftLeg (rad), rightLeg (rad)
// 5. Audio-Driven Lip-Sync / 8-Viseme Mouth System:
//    viseme ('rest'|'M'|'A'|'E'|'I'|'O'|'U'|'FV'), mouthOpen (0..1)
//    + Pure Node.js WAV analyzer: extractLipSyncFromWav(wavPath, fps=30)
//
// Outfits: 'default'|'scientist'|'doctor'|'engineer'|'date'|'bride'|'robe'|'groom'|'wedding_guest'|'victorian'
// Accessories: glasses, eyetrack, headphones, gradCap, topHat, veil, hideBeanie, hold, hideLeft, hideRight, brow

const fs = require('fs');
const path = require('path');
const Module = require('module');

const CAST_SKIN = {
  moc: '#ffc99b',
  lina: '#efae81',
  theo: '#a96446',
  june: '#f8c39e',
  sam: '#cf8660',
};

function getSleeveColor(id, outfit = 'default') {
  if (outfit === 'scientist' || outfit === 'doctor') return '#FBFDFC';
  if (outfit === 'engineer') return '#34495C';
  if (outfit === 'date') return id === 'lina' ? '#8C434E' : '#2F5E62';
  if (outfit === 'bride') return '#FFFDF8';
  if (outfit === 'robe') return '#F6DCE0';
  if (outfit === 'groom') return '#25394D';
  if (outfit === 'wedding_guest') return (id === 'june' || id === 'lina') ? '#D99379' : '#4A8396';
  if (outfit === 'victorian') return id === 'theo' ? '#5A313B' : id === 'june' ? '#3B4D50' : '#3E363B';
  if (outfit === 'roman_emperor') return '#F7EFE0';
  if (outfit === 'roman_citizen') return '#DFCFAF';
  if (outfit === 'roman_architect') return '#3C546B';
  if (outfit === 'inspector') return '#542E3A';
  return id === 'moc' ? '#83B6A5' : id === 'lina' ? '#b75846' : id === 'theo' ? '#709bb7' : id === 'june' ? '#ebae45' : '#9783ad';
}

function loadHairV2WithCostumes(hairDrawPath) {
  const hairFile = hairDrawPath || path.resolve(__dirname, '../../../bundle/01_NHAN_VAT/hair-v2/draw.cjs');
  let src = fs.readFileSync(hairFile, 'utf8');

  // 1. Expanded signature with V3.3 controls (all default to exact original Hair-v2 look)
  const oldSig = "function character(ctx,id,deg,{left=0,right=0,blink=0,expression='smile'}={}){";
  const newSig = `function character(ctx,id,deg,{
    left=0,right=0,blink=0,expression='smile',
    hold=false,hideLeft=false,hideRight=false,
    brow=0,browL=null,browR=null,
    eyeGazeX=0,eyeGazeY=0,eyelid=null,eyelidL=null,eyelidR=null,eyelidTilt=null,
    headTilt=0,torsoLean=0,squash=0,headScaleX=1,headScaleY=1,bodySkew=0,
    walkPhase=0,walkAmp=0,sit=0,leftLeg=0,rightLeg=0,
    viseme='rest',mouthOpen=0,
    outfit='default',glasses=false,eyetrack=false,headphones=false,gradCap=false,topHat=false,veil=false,laurel=false,hideBeanie=false,
    leftProp=null,rightProp=null,leftArmLen=1,rightArmLen=1,
    leftBend=0,rightBend=0,leftFront=false,rightFront=false,leftNoThumb=false,rightNoThumb=false,
    animPhase=0
  }={}){`;
  if (!src.includes(oldSig)) throw new Error('hair_v2_costumes V3.3: signature anchor mismatch');
  src = src.replace(oldSig, newSig);

  // 2. Derived expression presets, walk-bob, squash/stretch wrapper around ground contact (y=162)
  const oldInit = "const [skin,hair,top,k]=castStyles[id]||[S,B,M,4],a=((deg%360)+360)%360*rad,s=sin(a),v=cos(a),side=abs(s),front=smooth((v+.08)/.43),order=s>=0?[1,-1]:[-1,1],sx=1-.25*side*side";
  const newInit = `${oldInit}
const walkBob=-Math.abs(sin(walkPhase))*7*walkAmp+16*sit;
const _sqX=1-squash*0.65,_sqY=1+squash;
let _lidL=eyelid!==null?eyelid:0,_lidR=eyelid!==null?eyelid:0,_lidTilt=eyelidTilt!==null?eyelidTilt:0;
let _gazeX=eyeGazeX,_gazeY=eyeGazeY,_bL=browL!==null?browL:0,_bR=browR!==null?browR:brow;
if(expression==='deadpan'){if(eyelid===null){_lidL=.46;_lidR=.46}}
else if(expression==='skeptical'){if(eyelid===null){_lidL=.52;_lidR=.12}if(eyeGazeX===0)_gazeX=.52;if(browR===null)_bR+=5;if(browL===null)_bL-=2}
else if(expression==='smug'){if(eyelid===null){_lidL=.42;_lidR=.42}if(eyeGazeX===0)_gazeX=.45;if(browR===null)_bR+=3}
else if(expression==='sideeye'){if(eyelid===null){_lidL=.30;_lidR=.30}if(eyeGazeX===0)_gazeX=.85}
else if(expression==='tired'){if(eyelid===null){_lidL=.52;_lidR=.52}if(eyelidTilt===null)_lidTilt=.26}
else if(expression==='angry'){if(eyelid===null){_lidL=.38;_lidR=.38}if(eyelidTilt===null)_lidTilt=-.34}
else if(expression==='confused'){if(browL===null)_bL-=2;if(browR===null)_bR+=5;if(eyeGazeY===0)_gazeY=-.25}
if(eyelidL!==null)_lidL=eyelidL;
if(eyelidR!==null)_lidR=eyelidR;
c.save();c.translate(0,162);if(bodySkew)c.transform(1,0,bodySkew,1,0,0);c.scale(_sqX,_sqY);c.translate(0,-162);`;
  if (!src.includes(oldInit)) throw new Error('hair_v2_costumes V3.3: init anchor mismatch');
  src = src.replace(oldInit, newInit);

  // 3. Integrated sleeves inside arm(j) + hideLeft/hideRight
  const oldArm = `function arm(j){
let x=j*44*v-4*s,ang=j<0?right:left
group(x,79,1,-j*ang,()=>{
box(-10,1,20,47,skin,10,3);e(0,44,11,12,skin,3);box(-8,30,16,11,skin,1,0);p('M-4 43 Q0 39 5 43',null,1.6)
p('M-13 20L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 20Z',top,3);line(-11,15,12,15,1.8,'#ffffff60')
})}`;

  const newArm = `function drawArmSleeve(shortBent){
let cap=shortBent?22:35;
if(outfit==='scientist'||outfit==='doctor'){
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z','#FBFDFC',3);line(-11,cap-5,12,cap-5,2,'#C7D6D8')
}else if(outfit==='engineer'){
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z','#34495C',3);line(-11,cap-5,12,cap-5,2.2,'#82BEC8')
}else if(outfit==='date'){
 let dc=k===0?'#8C434E':'#2F5E62'
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z',dc,3);line(-11,cap-5,12,cap-5,2,'#FFF3D888')
}else if(outfit==='bride'){
 p('M-16 23 Q-20 0 -10 -15 Q0 -19 10 -15 Q20 0 16 23 Z','#FFFDF8',3);line(-13,18,13,18,2,'#DFD1B8')
}else if(outfit==='robe'){
 p('M-14 '+cap+'L-14 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z','#F6DCE0',3);line(-11,cap-5,12,cap-5,2.2,'#FFFDF8')
}else if(outfit==='groom'){
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z','#25394D',3);line(-11,cap-5,12,cap-5,2.2,'#FFFDF8')
}else if(outfit==='wedding_guest'){
 let gc=(k===0||k===2)?'#D99379':'#4A8396'
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z',gc,3);line(-11,cap-5,12,cap-5,2,'#FFF5E199')
}else if(outfit==='victorian'){
 let vc=k===1?'#5A313B':k===2?'#3B4D50':'#3E363B'
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z',vc,3);box(-13,cap-8,26,8,'#EFE3C8',2,2.2)
}else if(outfit==='roman_emperor'){
 p('M-14 23L-14 0Q-11 -14 1 -14Q14 -14 15 1L15 23Z','#F7EFE0',3);line(-12,18,13,18,3,'#E8B93E')
}else if(outfit==='roman_citizen'){
 p('M-14 22L-14 0Q-11 -14 1 -14Q13 -14 14 1L14 22Z','#DFCFAF',3);line(-12,17,12,17,2,'#A68963')
}else if(outfit==='roman_architect'){
 p('M-14 '+Math.min(cap,26)+'L-14 0Q-11 -14 1 -14Q13 -14 14 1L14 '+Math.min(cap,26)+'Z','#3C546B',3);line(-12,Math.min(cap,26)-5,12,Math.min(cap,26)-5,2.4,'#E8B93E')
}else if(outfit==='inspector'){
 p('M-13 '+cap+'L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 '+cap+'Z','#542E3A',3);line(-11,cap-5,12,cap-5,2,'#F2C97D')
}else{
 p('M-13 20L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 20Z',top,3);line(-11,15,12,15,1.8,'#ffffff60')
}
}
function drawForearmSegment(j,ang,bend,aLen,propFn,noThumb){
let upperLen=22,foreLen=Math.max(18,24*aLen);
group(0,upperLen,1,-j*bend,()=>{
 box(-9.5,-8,19,foreLen+10,skin,9.5,3);
 e(0,foreLen,11,12,skin,3);
 box(-8,foreLen-13,16,11,skin,1,0);
 e(0,-1,7.8,7.8,skin,0);
 if(!propFn)p('M-4 '+(foreLen-1)+' Q0 '+(foreLen-5)+' 5 '+(foreLen-1),null,1.6);
 if(typeof propFn==='function'){
  c.save();c.translate(0,foreLen);c.rotate(j*(ang+bend));
  propFn(c,{side:j,armAngle:-j*(ang+bend)});
  c.restore();
  if(!noThumb)e(-j*2,foreLen+1,6.5,5.2,skin,2.4);
 }
});
}
function arm(j){
if(hold||(j<0&&hideRight)||(j>0&&hideLeft))return;
let x=j*44*v-4*s,walkSwing=walkAmp>0?j*sin(walkPhase)*0.34*walkAmp:0,ang=(j<0?right:left)+walkSwing
let aLen=j<0?rightArmLen:leftArmLen,handY=44*aLen,propFn=j<0?rightProp:leftProp
let bend=j<0?rightBend:leftBend,isFront=j<0?rightFront:leftFront,noThumb=j<0?rightNoThumb:leftNoThumb
group(x,79,1,-j*ang,()=>{
if(Math.abs(bend)>0.01||isFront){
 let upperLen=22;
 box(-10,1,20,upperLen+8,skin,10,3);
 drawArmSleeve(true);
 if(!isFront)drawForearmSegment(j,ang,bend,aLen,propFn,noThumb);
}else{
 box(-10,1,20,3+handY,skin,10,3);e(0,handY,11,12,skin,3);box(-8,handY-14,16,11,skin,1,0);if(!propFn)p('M-4 '+(handY-1)+' Q0 '+(handY-5)+' 5 '+(handY-1),null,1.6)
 drawArmSleeve(false);
 if(typeof propFn==='function'){
  c.save();c.translate(0,handY);c.rotate(j*ang);
  propFn(c,{side:j,armAngle:-j*ang});
  c.restore();
  if(!noThumb)e(-j*2,handY+1,6.5,5.2,skin,2.4);
 }
}
})}
function armForearmFront(j){
if(hold||(j<0&&hideRight)||(j>0&&hideLeft))return;
let isFront=j<0?rightFront:leftFront;
if(!isFront)return;
let x=j*44*v-4*s,walkSwing=walkAmp>0?j*sin(walkPhase)*0.34*walkAmp:0,ang=(j<0?right:left)+walkSwing;
let aLen=j<0?rightArmLen:leftArmLen,propFn=j<0?rightProp:leftProp,bend=j<0?rightBend:leftBend,noThumb=j<0?rightNoThumb:leftNoThumb;
group(x,79,1,-j*ang,()=>{
 drawForearmSegment(j,ang,bend,aLen,propFn,noThumb);
});
}`;
  if (!src.includes(oldArm)) throw new Error('hair_v2_costumes V3.3: arm anchor mismatch');
  src = src.replace(oldArm, newArm);

  // 4. Back veil + back longHair follow torsoLean & headTilt smoothly, followed by articulated legs!
  const oldBackAndLegs = `if(k===0&&v>-.6){c.save();c.globalAlpha=smooth((v+.6)/.47);longHair();c.restore()}
for(let j of order)group(j*18*v,0,1,0,()=>{
box(-13,110,26,48,'#54413f',6);box(-16+s*4-4*side,147,32+8*side,16,'#372e30',7);line(-10+4*s,158,10+4*s,158,2,'#8f7263')})`;

  const newBackAndLegs = `c.save();c.translate(0,114+walkBob);c.rotate(torsoLean);c.translate(0,-114);
c.save();c.translate(0,58);c.rotate(headTilt*0.85);c.translate(0,-58);
if(veil){p('M-72 -68 Q-114 22 -98 150 Q0 166 98 150 Q114 22 72 -68 Q0 -96 -72 -68 Z','#FFFDF8E4',2.8);p('M-56 -58 Q-86 20 -78 136 Q0 150 78 136 Q86 20 56 -58 Z','#F3EBDC88',0)}
if(k===0&&v>-.6){c.save();c.globalAlpha=smooth((v+.6)/.47);longHair();c.restore()}
c.restore();c.restore();
for(let j of order){
 let wAng=walkAmp>0?j*sin(walkPhase)*0.56*walkAmp:0;
 let lift=walkAmp>0?Math.max(0,-j*cos(walkPhase))*14*walkAmp:0;
 let manAng=j<0?rightLeg:leftLeg;
 let strideX=walkAmp>0?j*sin(walkPhase)*18*walkAmp*(0.45+0.55*side):0;
 if(sit>0.01){
  group(j*21*v+s*14*sit,114+14*sit,1,0,()=>{
   box(-13,-4,26,34-10*sit,'#54413f',7);
   box(-16+s*8*sit-4*side,22-8*sit,34+8*side,17,'#372e30',8);
   line(-10+4*s,34-8*sit,10+4*s,34-8*sit,2,'#8f7263');
  });
 }else{
  group(j*18*v+strideX,114+walkBob*0.4-lift,1,wAng+manAng,()=>{
   box(-13,-4,26,48,'#54413f',6);
   box(-16+s*4-4*side,33,32+8*side,16,'#372e30',7);
   line(-10+4*s,44,10+4*s,44,2,'#8f7263');
  });
 }
}
c.save();c.translate(0,114+walkBob);c.rotate(torsoLean);c.translate(0,-114);`;
  if (!src.includes(oldBackAndLegs)) throw new Error('hair_v2_costumes V3.3: back/legs anchor mismatch');
  src = src.replace(oldBackAndLegs, newBackAndLegs);

  // 5. Integrated torso outfits in exact Z-order
  const oldTorso = `scale(0,0,sx,1,()=>{
p('M-38 119 Q-43 65 -20 58H20Q42 62 38 119Q0 130 -38 119Z',top,3.3)
p('M-36 109Q0 120 36 109L36 118Q0 127 -36 118Z','#40274225',0)
scale(28*s,61,Math.max(.001,v),1,()=>{p('M-27 1L-14 22L0 11L13 22L26 1Z',W,2.7);e(0,25,2,2,W,0)})
})`;

  const newTorso = `scale(0,0,sx,1,()=>{
if(outfit==='scientist'){
 p('M-40 133 Q-44 65 -21 58H21Q44 65 40 133 L6 133 L4 117 L-4 117 L-6 133 Z','#FBFDFC',3.3)
 p('M-38 122 Q0 128 38 122 L38 131 Q0 136 -38 131 Z','#40556224',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-16 0 L0 30 L16 0 Z','#1F5F5B',2.2)
  p('M-4 6 L0 29 L4 6 L0 2 Z','#CF6442',1.8)
  p('M-23 0 L-16 0 L-2 28 L-15 30 L-26 10 Z','#F2F7F6',2.3)
  p('M23 0 L16 0 L2 28 L15 30 L26 10 Z','#F2F7F6',2.3)
  line(0,29,0,58,2.2,'#9FB3B6')
  e(0,39,2.4,2.4,'#4A5D66',0);e(0,51,2.4,2.4,'#4A5D66',0)
  box(11,31,16,17,'#EEF5F4',3,2)
  line(17,24,17,33,2.5,'#195D54');line(22,26,22,33,2.2,'#CF6442')
 })
}else if(outfit==='doctor'){
 p('M-40 133 Q-44 65 -21 58H21Q44 65 40 133 L6 133 L4 117 L-4 117 L-6 133 Z','#FBFDFC',3.3)
 p('M-38 122 Q0 128 38 122 L38 131 Q0 136 -38 131 Z','#40556224',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-16 0 L0 30 L16 0 Z','#195D54',2.2)
  p('M-22 0 L-15 0 L-2 28 L-14 30 L-25 10 Z','#F2F7F6',2.2)
  p('M22 0 L15 0 L2 28 L14 30 L25 10 Z','#F2F7F6',2.2)
  p('M-18 2 Q-20 34 0 38 Q20 34 18 2',null,3.4,'#34495C')
  e(0,42,5,5,'#82BEC8',2)
 })
}else if(outfit==='engineer'){
 p('M-39 122 Q-43 65 -20 58H20Q43 65 39 122 Q0 132 -39 122 Z','#34495C',3.3)
 p('M-37 112 Q0 122 37 112 L37 121 Q0 129 -37 121 Z','#18232E44',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-14 0 L0 24 L14 0 Z','#FFF3D8',2.2)
  line(0,24,0,58,2.2,'#1D2B36')
  line(-10,4,0,29,2,'#CF6442');line(10,4,0,29,2,'#CF6442')
  box(-11,28,22,17,'#FFCD51',3,2)
  line(-6,35,6,35,2,'#291C22')
 })
}else if(outfit==='date'){
 let dc=k===0?'#8C434E':'#2F5E62'
 p('M-39 122 Q-43 65 -20 58H20Q43 65 39 122 Q0 132 -39 122 Z',dc,3.3)
 p('M-37 112 Q0 122 37 112 L37 121 Q0 129 -37 121 Z','#26182230',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-15 0 L0 28 L15 0 Z','#FFF3D8',2.2)
  p('M-22 1 L-14 0 L-2 27 L-14 29 Z',dc,2.2)
  p('M22 1 L14 0 L2 27 L14 29 Z',dc,2.2)
 })
}else if(outfit==='bride'){
 p('M-52 146 Q-44 82 -21 58 H21 Q44 82 52 146 Q0 158 -52 146 Z','#FFFDF8',3.3)
 p('M-48 132 Q0 144 48 132 L50 144 Q0 154 -50 144 Z','#D6C8AE38',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-20 4 Q0 24 20 4',null,2.4,'#D6C29C')
  for(let px of [-10,0,10])e(px,12,2.6,2.6,'#FFF6DC',1.2)
  line(-34,46,34,46,2.8,'#E2D2B7')
  line(-16,48,-24,84,2,'#E5D9C3');line(16,48,24,84,2,'#E5D9C3')
 })
}else if(outfit==='robe'){
 p('M-42 134 Q-44 66 -21 58 H21 Q44 66 42 134 Q0 142 -42 134 Z','#F6DCE0',3.3)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-18 0 L0 32 L18 0 Z','#FFFDF8',2.4)
  line(-26,42,26,42,4.5,'#DF9FA9');p('M-2 42 L-12 62 M2 42 L10 64',null,3,'#DF9FA9')
 })
}else if(outfit==='groom'){
 p('M-40 124 Q-44 65 -21 58H21Q44 65 40 124 Q0 134 -40 124 Z','#25394D',3.3)
 p('M-38 114 Q0 124 38 114 L38 123 Q0 131 -38 123 Z','#131F2B40',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-15 0 L0 32 L15 0 Z','#FFFDF8',2.2)
  p('M-23 0 L-15 0 L-2 29 L-14 31 L-25 10 Z','#1C2D3D',2.2)
  p('M23 0 L15 0 L2 29 L14 31 L25 10 Z','#1C2D3D',2.2)
  p('M-11 7 L0 12 L11 7 L11 17 L0 12 L-11 17 Z','#CF6442',1.8)
  e(17,28,4.6,4.6,'#FFF6DC',1.6);line(17,33,17,38,2.2,'#83B6A5')
 })
}else if(outfit==='wedding_guest'){
 let gc=(k===0||k===2)?'#D99379':'#4A8396'
 p('M-39 124 Q-43 65 -20 58H20Q43 65 39 124 Q0 134 -39 124 Z',gc,3.3)
 p('M-37 114 Q0 124 37 114 L37 123 Q0 131 -37 123 Z','#2A1E2428',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-15 0 L0 26 L15 0 Z','#FFF6E6',2.2)
  p('M-22 1 L-14 0 L-2 25 L-13 27 Z',gc,2.2)
  p('M22 1 L14 0 L2 25 L13 27 Z',gc,2.2)
  line(0,26,0,58,2,'#291C2244')
 })
}else if(outfit==='victorian'){
 let vc=k===1?'#5A313B':k===2?'#3B4D50':'#3E363B'
 p('M-41 134 Q-45 65 -21 58H21Q45 65 41 134 Q0 142 -41 134 Z',vc,3.3)
 p('M-39 124 Q0 132 39 124 L39 133 Q0 139 -39 133 Z','#1F151835',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-15 0 L-13 58 L13 58 L15 0 Z','#C9AC7C',2.2)
  p('M-11 0 L0 22 L11 0 Z','#FAF2DF',2.2)
  p('M-6 12 Q0 27 6 12 Q0 17 -6 12 Z','#FAF2DF',1.8)
  p('M-12 42 Q0 52 12 42',null,2.2,'#E2B44B')
  e(-18,24,2.6,2.6,'#FFCD51',1.4);e(-18,40,2.6,2.6,'#FFCD51',1.4)
  e(18,24,2.6,2.6,'#FFCD51',1.4);e(18,40,2.6,2.6,'#FFCD51',1.4)
 })
}else if(outfit==='roman_emperor'){
 p('M-42 135 Q-45 66 -22 58H22Q45 66 42 135 Q0 144 -42 135 Z','#F7EFE0',3.3)
 p('M-40 123 Q0 132 40 123 L40 133 Q0 141 -40 133 Z','#C9B89A48',0)
 scale(24*s,60,Math.max(.001,v),1,()=>{
  p('M-34 2 L-16 0 L34 62 L14 66 Z','#7D263C',2.5)
  line(-26,4,24,62,2.4,'#E8B93E')
  line(-34,58,34,58,4.2,'#E8B93E')
  e(-20,14,6,6,'#E8B93E',2.2)
 })
}else if(outfit==='roman_citizen'){
 p('M-40 130 Q-44 65 -21 58H21Q44 65 40 130 Q0 139 -40 130 Z','#DFCFAF',3.3)
 p('M-38 120 Q0 128 38 120 L38 129 Q0 136 -38 129 Z','#7E664833',0)
 scale(24*s,60,Math.max(.001,v),1,()=>{
  p('M-16 1 Q0 14 16 1',null,2.6,'#A68963')
  box(-34,36,68,9,'#6E4A32',3,2.4)
  box(-7,35,14,11,'#D9A84E',2,2)
 })
}else if(outfit==='roman_architect'){
 p('M-41 134 Q-45 66 -21 58H21Q45 66 41 134 Q0 142 -41 134 Z','#3C546B',3.3)
 p('M-39 124 Q0 132 39 124 L39 133 Q0 139 -39 133 Z','#1E2C3A38',0)
 scale(24*s,60,Math.max(.001,v),1,()=>{
  p('M-32 1 L-12 0 L12 60 L-10 62 Z','#EFE4CC',2.4)
  e(-18,12,5.2,5.2,'#E8B93E',2)
  line(16,24,10,44,2.4,'#E8B93E');line(16,24,24,44,2.4,'#E8B93E')
 })
}else if(outfit==='press_host'){
 p('M-39 122 Q-43 65 -20 58H20Q43 65 39 122Q0 132 -39 122Z',top,3.3)
 p('M-37 112Q0 122 37 112L37 121Q0 129 -37 121Z','#40274225',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-24 1 L-14 0 L-8 56 L-32 54 Z','#2C3640',2.4)
  p('M24 1 L14 0 L8 56 L32 54 Z','#2C3640',2.4)
  p('M-16 1 L-6 18 L0 10 L6 18 L16 1 Z',W,2.4)
  line(-8,3,0,26,2,'#D91E36');line(8,3,0,26,2,'#D91E36')
  box(-10,26,20,14,'#FFCD51',3,2);line(-5,32,5,32,2,'#291C22')
 })
}else if(outfit==='inspector'){
 p('M-40 126 Q-44 65 -21 58H21Q44 65 40 126 Q0 135 -40 126 Z','#542E3A',3.3)
 p('M-38 116 Q0 125 38 116 L38 125 Q0 133 -38 125 Z','#24121938',0)
 scale(26*s,60,Math.max(.001,v),1,()=>{
  p('M-15 0 L0 28 L15 0 Z','#FFFDF8',2.2)
  p('M-23 0 L-15 0 L-2 27 L-14 29 L-25 10 Z','#3D1E28',2.2)
  p('M23 0 L15 0 L2 27 L14 29 L25 10 Z','#3D1E28',2.2)
  e(17,28,5.5,5.5,'#F2C97D',2)
 })
}else{
 p('M-38 119 Q-43 65 -20 58H20Q42 62 38 119Q0 130 -38 119Z',top,3.3)
 p('M-36 109Q0 120 36 109L36 118Q0 127 -36 118Z','#40274225',0)
 scale(28*s,61,Math.max(.001,v),1,()=>{p('M-27 1L-14 22L0 11L13 22L26 1Z',W,2.7);e(0,25,2,2,W,0)})
}
})`;
  if (!src.includes(oldTorso)) throw new Error('hair_v2_costumes V3.3: torso anchor mismatch');
  src = src.replace(oldTorso, newTorso);

  // 6. Start independent headTilt pivot around neck joint (0, 58) + Studio Emotion Face Lighting clipped cleanly inside head (UNDER hair!)
  const oldHeadStart = "const head=new Path2D('M-80 4C-80 -47 -44 -75 0 -75C44 -75 80 -47 80 4C89 59 44 68 0 68C-44 68 -89 59 -80 4Z')\nc.fillStyle=skin;c.fill(head);c.save();c.clip(head);p('M-84 17Q-48 86 78 33L91 80H-90Z','#9c48321f',0);c.restore();c.lineWidth=3.4;c.strokeStyle=K;c.stroke(head)";
  const newHeadStart = `c.save();c.translate(0,58);c.rotate(headTilt);if(headScaleX!==1||headScaleY!==1)c.scale(headScaleX,headScaleY);c.translate(0,-58);
const head=new Path2D('M-80 4C-80 -47 -44 -75 0 -75C44 -75 80 -47 80 4C89 59 44 68 0 68C-44 68 -89 59 -80 4Z')
c.fillStyle=skin;c.fill(head);c.save();c.clip(head);
p('M-84 17Q-48 86 78 33L91 80H-90Z','#9c48321f',0);
if(expression==='dread_gloom'){
 let gg=c.createLinearGradient(0,-66,0,22);
 gg.addColorStop(0,'rgba(44,50,92,0.72)');gg.addColorStop(0.68,'rgba(56,64,108,0.34)');gg.addColorStop(1,'rgba(56,64,108,0)');
 c.fillStyle=gg;c.fillRect(-95,-82,190,115);
 c.strokeStyle='rgba(36,40,74,0.28)';c.lineWidth=2.0;
 for(let gx=-64;gx<=64;gx+=14){c.beginPath();c.moveTo(gx,-72);c.lineTo(gx,-4+Math.abs(gx)*0.18);c.stroke();}
}else if(expression==='shock_pinpoint'){
 let sg=c.createLinearGradient(0,-66,0,16);
 sg.addColorStop(0,'rgba(82,132,168,0.38)');sg.addColorStop(1,'rgba(82,132,168,0)');
 c.fillStyle=sg;c.fillRect(-95,-82,190,104);
}else if(expression==='rage_slam'){
 let rg=c.createLinearGradient(0,-50,0,40);
 rg.addColorStop(0,'rgba(218,52,64,0.32)');rg.addColorStop(1,'rgba(218,52,64,0)');
 c.fillStyle=rg;c.fillRect(-95,-68,190,115);
}else if(expression==='fire_hype'){
 let fg=c.createLinearGradient(0,68,0,-65);
 fg.addColorStop(0,'rgba(255,94,43,0.34)');fg.addColorStop(0.55,'rgba(255,190,64,0.16)');fg.addColorStop(1,'rgba(255,94,43,0)');
 c.fillStyle=fg;c.fillRect(-95,-75,190,150);
}else if(expression==='dizzy_spiral'){
 // Woozy pale-lavender vertigo wash across upper face (clipped neatly under hair!)
 let dg=c.createLinearGradient(0,-66,0,28);
 dg.addColorStop(0,'rgba(126,112,184,0.44)');dg.addColorStop(0.65,'rgba(148,186,176,0.22)');dg.addColorStop(1,'rgba(148,186,176,0)');
 c.fillStyle=dg;c.fillRect(-95,-82,190,118);
}
c.restore();c.lineWidth=3.4;c.strokeStyle=K;c.stroke(head)`;
  if (!src.includes(oldHeadStart)) throw new Error('hair_v2_costumes V3.8: head anchor mismatch');
  src = src.replace(oldHeadStart, newHeadStart);

  // 7. Auto-hide Sam's modern beanie when wearing period topHat/gradCap or hideBeanie:true
  const oldBeanie = "if(k===3){p('M-83 -37C-78 -118 78 -118 83 -37Z',D,3.6);p('M-47 -41Q-41 -76 -12 -89 M47 -41Q41 -76 12 -89',null,2.2);p('M-84 -48Q0 -56 84 -48L86 -27Q0 -35 -86 -27Z',M,3.4)}";
  const newBeanie = "if(k===3&&!topHat&&!gradCap&&!hideBeanie){p('M-83 -37C-78 -118 78 -118 83 -37Z',D,3.6);p('M-47 -41Q-41 -76 -12 -89 M47 -41Q41 -76 12 -89',null,2.2);p('M-84 -48Q0 -56 84 -48L86 -27Q0 -35 -86 -27Z',M,3.4)}";
  if (!src.includes(oldBeanie)) throw new Error('hair_v2_costumes V3.3: beanie anchor mismatch');
  src = src.replace(oldBeanie, newBeanie);

  // 8. Ears + Headphones + GradCap + Bridal Floral Wreath + Fitted Victorian Top Hat
  const earsAnchor = "for(let j of [-1,1]){\nlet z=a+j*1.39,vis=smooth((cos(z)+.26)/.61)\nscale(73*sin(z),16,vis,vis,()=>{e(0,0,13,16,skin,3);p('M-5 2Q0 -8 6 1',null,2)})\n}";
  const newEars = `if(headphones){
 p('M-80 12 C-90 -106 90 -106 80 12',null,9,'#35495C')
 p('M-78 8 C-86 -100 86 -100 78 8',null,3,'#6F8A9C')
}
if(gradCap){
 p('M-76 -84 L0 -114 L76 -84 L0 -58 Z','#291C22',3)
 p('M-38 -72 L-36 -54 Q0 -44 36 -54 L38 -72 Z','#35495C',2.8)
 p('M4 -86 Q44 -80 62 -46',null,3,'#FFCD51')
 e(63,-42,6,8,'#FFCD51',2)
}
for(let j of [-1,1]){
let z=a+j*1.39,vis=smooth((cos(z)+.26)/.61)
scale(73*sin(z),16,vis,vis,()=>{e(0,0,13,16,skin,3);p('M-5 2Q0 -8 6 1',null,2)})
if(headphones&&vis>.05){
 scale(79*sin(z),16,vis,vis,()=>{
  box(-12,-24,24,48,'#CF6442',10,3)
  box(-6,-18,12,36,'#FFCD51',5,2)
 })
}
}
if(veil){
 p('M-56 -64 Q0 -78 56 -64',null,4.5,'#83B6A5')
 for(let fx of [-38,-14,14,38])e(fx,-69,7,7,'#FFFDF8',2.2)
 e(0,-72,8,8,'#FFCD51',2.2)
}
if(topHat){
 p('M-84 -66 Q0 -52 84 -66 Q72 -78 0 -75 Q-72 -78 -84 -66 Z','#2D272B',3)
 p('M-52 -70 L-56 -134 Q0 -142 56 -134 L52 -70 Q0 -62 -52 -70 Z','#3B3439',3)
 p('M-53 -82 Q0 -73 53 -82 L52 -70 Q0 -62 -52 -70 Z','#6B3A42',2.2)
}
if(laurel||outfit==='roman_emperor'){
 for(let li=-3;li<=3;li++){
  c.save();c.translate(li*18*v+16*s,-44+Math.abs(li)*3.6);c.rotate(li*0.20);
  e(0,0,12,5.5,'#F2C94C',2.4);
  c.restore();
 }
}`;
  if (!src.includes(earsAnchor)) throw new Error('hair_v2_costumes V3.3: ears anchor mismatch');
  src = src.replace(earsAnchor, newEars);

  // 9. Eyes with Eye-Gaze (sclera + shifting pupil) + Sarcastic/Deadpan Eyelids + Asymmetric Brows + 3D Glasses
  const oldEyesAndMouth = `for(let j of [-1,1]){
let z=a+j*.432,depth=cos(z),show=smooth((depth-.01)/.4),x=75*sin(z),w=show*sqrt(Math.max(0,depth))
scale(x,12,w,show,()=>{
e(0,19,12,5,k===1?'#cc7355':'#f08971',0)
if(expression==='joy')p('M-7 1Q0 -10 7 1',null,3.5)
else{e(0,0,6,1+(1-blink)*(expression==='wow'?13:10),K,0);if(blink<.4)e(-1,-4,1.7,1.7,W,0)}
group(0,expression==='wow'?-23:-19,1,expression==='frown'?-.32*j:0,()=>p('M-8 0Q0 -5 8 0',null,2.7))
})
if(k===2&&show>.01){let xx=80*sin(z);if(j*s<0&&side>.2)line(xx+j*21*w,11,73*sin(a+j*1.39),9,2.6);e(xx,12,23*w,21*show,null,2.8)}
}
if(k===2&&v>.42)line(80*sin(a-.432)+21*sqrt(Math.max(0,cos(a-.432))),12,80*sin(a+.432)-21*sqrt(Math.max(0,cos(a+.432))),12,2.6)
scale(80*s,23,smooth((v+.34)/.43),smooth((v+.34)/.43),()=>e(0,0,2+2*side,2+side,side>.8?skin:K,side>.8?2:0))
scale(70*s,40,smooth((v+.1)/.81),smooth((v+.12)/.38),()=>{if(expression==='wow')e(0,0,5,7,B);else if(expression==='joy')p('M-12 -4H12Q0 20 -12 -4Z',B);else p(expression==='frown'?'M-10 3Q0 -6 10 3':'M-10 -2Q0 9 10 -2',null,3)})
}`;

  const newEyesAndMouth = `for(let j of [-1,1]){
let z=a+j*.432,depth=cos(z),show=smooth((depth-.01)/.4),x=75*sin(z),w=show*sqrt(Math.max(0,depth))
let lid=sat(j<0?_lidL:_lidR),bOff=j<0?_bL:_bR;
let useSclera=Math.abs(_gazeX)>0.06||Math.abs(_gazeY)>0.06||lid>0.04;
scale(x,12,w,show,()=>{
e(0,19,12,5,expression==='rage_slam'||expression==='love_hearts'?'#f06c82':(k===1?'#cc7355':'#f08971'),0)
if(expression==='love_hearts')e(0,19,15,7,'rgba(242,102,130,0.42)',0)
if(expression==='tired'||expression==='dread_gloom')p('M-9 11 Q0 16 9 11',null,1.9,'#6E4F5E99')
if(expression==='joy'||expression==='sip'){p('M-7 1Q0 -10 7 1',null,3.5)}
else if(expression==='love_hearts'){
 // Animated beating crimson-rose anime hearts inside eyes!
 let hb=1+0.13*Math.sin(animPhase*10);
 c.save();c.scale(hb,hb);
 c.beginPath();
 c.moveTo(0,11.5);
 c.bezierCurveTo(-13.5,2.5,-14.5,-10,-6.2,-12);
 c.bezierCurveTo(-2,-13,0,-9.2,0,-6);
 c.bezierCurveTo(0,-9.2,2,-13,6.2,-12);
 c.bezierCurveTo(14.5,-10,13.5,2.5,0,11.5);
 c.closePath();
 c.fillStyle='#E63956';c.fill();
 c.lineWidth=2.4;c.strokeStyle=K;c.stroke();
 c.fillStyle='#FF8FA3';c.beginPath();c.ellipse(-4.8,-5.5,3.4,2.4,-0.45,0,Math.PI*2);c.fill();
 e(-5.5,-6.2,1.9,1.9,W,0);
 c.restore();
}
else if(expression==='dizzy_spiral'){
 // EXTREME HYPNOTIC DIZZY SPIRAL EYES: oversized, alternating comedic size-pulse + fast dual-direction spin!
 let pulse=1+0.16*Math.sin(animPhase*11+j*Math.PI*0.5);
 let wobbleY=Math.cos(animPhase*9+j)*1.8;
 c.save();
 c.translate(0,wobbleY);
 c.scale(pulse,pulse);
 c.beginPath();c.ellipse(0,0,13.6,13.6,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 // Soft lilac-cyan hypnotic inner tint
 c.fillStyle='rgba(170,155,235,0.22)';c.beginPath();c.arc(0,0,13.6,0,Math.PI*2);c.fill();
 c.rotate(j*animPhase*9.8);
 c.strokeStyle=K;c.lineWidth=2.5;c.lineCap='round';
 c.beginPath();
 for(let st=0;st<=46;st++){
  let th=st*0.30,rr=0.82*th;
  let sx2=Math.cos(th)*rr,sy2=Math.sin(th)*rr;
  if(st===0)c.moveTo(sx2,sy2);else c.lineTo(sx2,sy2);
 }
 c.stroke();
 c.restore();
 c.lineWidth=2.6;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='money_eyes'){
 // Animated gleaming golden dollar coin eyes!
 let mp=1+0.10*Math.sin(animPhase*9);
 c.save();
 c.beginPath();c.ellipse(0,0,12.2,12.2,0,0,Math.PI*2);
 c.fillStyle='#248F52';c.fill();c.lineWidth=2.4;c.strokeStyle=K;c.stroke();
 c.scale(mp,mp);
 c.strokeStyle='#FFCD51';c.lineWidth=2.6;c.lineCap='round';c.lineJoin='round';
 c.beginPath();
 c.moveTo(0,-8.5);c.lineTo(0,8.5);
 c.moveTo(4.8,-4.6);c.bezierCurveTo(4.2,-7.6,-4.8,-7.6,-4.8,-3.6);
 c.bezierCurveTo(-4.8,0.4,5.0,0.0,5.0,4.0);
 c.bezierCurveTo(5.0,7.8,-4.4,7.8,-5.0,4.6);
 c.stroke();
 e(-5.5,-5.8,1.7,1.7,'rgba(255,255,255,0.85)',0);
 c.restore();
}
else if(expression==='starry_awe'){
 // Deep glossy eyes filled with pulsing 4-point golden anime sparkle stars!
 let sp=1+0.15*Math.sin(animPhase*9.5);
 c.save();
 c.beginPath();c.ellipse(0,0,11.6,12.8,0,0,Math.PI*2);
 c.fillStyle='#2A2136';c.fill();
 c.save();c.clip();
 c.save();c.scale(sp,sp);
 c.fillStyle='#FFCD51';c.strokeStyle='#FFFDF8';c.lineWidth=1.0;
 c.beginPath();
 c.moveTo(0,-9.5);c.quadraticCurveTo(1.6,-1.6,9.2,0);
 c.quadraticCurveTo(1.6,1.6,0,9.5);
 c.quadraticCurveTo(-1.6,1.6,-9.2,0);
 c.quadraticCurveTo(-1.6,-1.6,0,-9.5);
 c.closePath();c.fill();c.stroke();
 c.restore();
 let tw=1+0.25*Math.cos(animPhase*11);
 e(-5.2,-5.8,2.1*tw,2.1*tw,W,0);
 e(5.4,5.2,1.4,1.4,'#FFF3B0',0);
 c.restore();
 c.lineWidth=2.4;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='fire_hype'){
 // ULTRA FIERCE BLAZING BATTLE EYES: angled sharp V-cut lid + overflowing roaring flame wisp!
 let fl=Math.sin(animPhase*18+j*1.6)*2.4;
 let fl2=Math.cos(animPhase*22+j)*1.6;
 c.save();
 // Fierce flaming aura trail shooting diagonally out from outer eye corner!
 c.fillStyle='#FF4D1F';c.strokeStyle=K;c.lineWidth=1.8;
 c.beginPath();
 c.moveTo(j*6,-4);
 c.quadraticCurveTo(j*18,-10+fl,j*21,-17+fl2);
 c.quadraticCurveTo(j*14,-3,j*18,1+fl*0.5);
 c.quadraticCurveTo(j*11,5,j*5,4);
 c.closePath();c.fill();c.stroke();
 c.fillStyle='#FFCD51';
 c.beginPath();
 c.moveTo(j*7,-2);c.quadraticCurveTo(j*15,-7+fl*0.6,j*16,-12+fl2*0.6);c.quadraticCurveTo(j*11,-1,j*6,2);c.closePath();c.fill();
 // Sharp angular fierce battle eye shape (V-cut diagonal brow-lid!)
 c.beginPath();
 c.moveTo(-12.5,j>0?1:-8);
 c.lineTo(12.5,j>0?-8:1);
 c.quadraticCurveTo(13.5,11,0,12.5);
 c.quadraticCurveTo(-13.5,11,-12.5,j>0?1:-8);
 c.closePath();
 c.fillStyle='#24141A';c.fill();
 c.save();c.clip();
 // Roaring 3-layer flame core blazing inside the eye!
 c.fillStyle='#E62E2D';
 c.beginPath();c.moveTo(fl,-12);c.quadraticCurveTo(12,0,9,12);c.quadraticCurveTo(0,15,-9,12);c.quadraticCurveTo(-12,0,fl,-12);c.closePath();c.fill();
 c.fillStyle='#FF7A1A';
 c.beginPath();c.moveTo(fl*0.8,-7.5);c.quadraticCurveTo(8,2,6,11.5);c.quadraticCurveTo(0,13.5,-6,11.5);c.quadraticCurveTo(-8,2,fl*0.8,-7.5);c.closePath();c.fill();
 c.fillStyle='#FFF275';
 c.beginPath();c.moveTo(fl*0.4,-2.5);c.quadraticCurveTo(4.2,4,3.2,10.5);c.quadraticCurveTo(0,12,-3.2,10.5);c.quadraticCurveTo(-4.2,4,fl*0.4,-2.5);c.closePath();c.fill();
 c.restore();
 c.lineWidth=2.8;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='crying_waterfall'){
 // Shimmering teary eyes + cascading animated pastel-blue tear waterfalls!
 let flow=(animPhase*26)%16;
 c.save();
 // Cascading waterfall streams down cheeks
 c.fillStyle='rgba(142,228,250,0.88)';c.strokeStyle='#4B9AB5';c.lineWidth=1.8;
 c.beginPath();c.roundRect(-8.5,6,17,44,6);c.fill();c.stroke();
 c.strokeStyle='#FFFFFF';c.lineWidth=2.0;c.lineCap='round';
 for(let wy=10;wy<44;wy+=14){
  let yy=10+((wy-10+flow)%34);
  c.beginPath();c.moveTo(-3.5,yy);c.lineTo(-3.5,Math.min(46,yy+6));c.stroke();
  c.beginPath();c.moveTo(3.5,yy+4);c.lineTo(3.5,Math.min(46,yy+10));c.stroke();
 }
 // Watery oval eyes on top
 c.beginPath();c.ellipse(0,0,11.2,11.8,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 e(0,1.5,5.8,6.8,K,0);
 c.fillStyle='#8CE4FA';c.beginPath();c.ellipse(0,10,12,5.5,0,0,Math.PI*2);c.fill();
 e(-3.2,-3.2,3.1,3.1,W,0);
 e(3.8,3.6,1.8,1.8,W,0);
 c.restore();
 c.lineWidth=2.4;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='spit_squeeze'){
 // Clean tapered anime '> <' squeezed eyes!
 c.strokeStyle=K;c.lineWidth=3.6;c.lineCap='round';c.lineJoin='round';
 c.beginPath();c.moveTo(j*9,-9);c.lineTo(-j*7,0);c.lineTo(j*9,9);c.stroke();
}
else if(expression==='shock_pinpoint'){
 // Crisp large expressive white almond eyes + tiny delicate pinpoint pupil + micro highlight!
 c.save();
 c.beginPath();c.ellipse(0,0,11.8,13.5,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();c.lineWidth=2.6;c.strokeStyle=K;c.stroke();
 let px=Math.max(-5,Math.min(5,_gazeX*5)),py=Math.max(-5,Math.min(5,_gazeY*5));
 e(px,py,2.8,2.8,K,0);e(px-1.1,py-1.1,0.9,0.9,W,0);
 c.restore();
}
else if(expression==='dread_gloom'){
 // Heavy shadowed dead eyes (NO white sparkle = instant comedic helplessness!)
 c.save();
 c.beginPath();c.ellipse(0,1,10.8,11.2,0,0,Math.PI*2);
 c.fillStyle='#F2F0F5';c.fill();
 c.save();c.clip();
 let px=Math.max(-4,Math.min(4,_gazeX*4)),py=Math.max(-4,Math.min(4,_gazeY*4));
 e(px,py+2,3.4,3.4,K,0);
 // Smooth dark top eyelid shadow
 c.fillStyle=skin;c.fillRect(-16,-24,32,20);
 c.fillStyle='rgba(44,50,92,0.34)';c.fillRect(-16,-24,32,20);
 line(-15,-4,15,-4,2.8,K);
 c.restore();
 c.lineWidth=2.4;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='smug_sly'){
 // Gorgeous sweeping half-lidded sly eyes with sharp glinting side-eye pupils!
 c.save();
 c.beginPath();c.ellipse(0,1,11.2,10.2,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 let px=Math.max(-5,Math.min(5,(_gazeX||0.65)*5.2)),py=Math.max(-3,Math.min(3,_gazeY*3));
 e(px,py+1,5.2,6.4,K,0);e(px-1.5,py-1.5,1.7,1.7,W,0);
 // Sweeping curved sly upper lid!
 c.fillStyle=skin;c.beginPath();c.moveTo(-16,-16);c.lineTo(16,-16);c.lineTo(16,-2);c.quadraticCurveTo(0,1,-16,-4);c.closePath();c.fill();
 c.strokeStyle=K;c.lineWidth=3.0;c.beginPath();c.moveTo(-15,-4);c.quadraticCurveTo(0,1,15,-2);c.stroke();
 c.restore();
 c.lineWidth=2.3;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='cringe_polite'){
 // Adorable "smiling while dying inside" strained eyes (asymmetrical twitch + shiny tear glint!)
 c.save();
 let eh=j<0?8.2:11.2;
 c.beginPath();c.ellipse(0,0,10.5,eh,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 let px=Math.max(-4.5,Math.min(4.5,_gazeX*4.5)),py=Math.max(-3,Math.min(3,_gazeY*3));
 e(px,py,4.4,Math.min(eh*0.72,6.2),K,0);e(px-1.3,py-1.8,1.5,1.5,W,0);
 c.restore();
 c.lineWidth=2.3;c.strokeStyle=K;c.stroke();
 // Strained lower-lid crease + cute tiny pastel tear glint at outer corner!
 p('M-9 '+(eh+2)+' Q0 '+(eh-1.5)+' 9 '+(eh+2),null,2.0,K);
 e(j*8.5,eh-1.5,2.6,2.2,'#9EEBFF',0);
 c.restore();
}
else if(expression==='rage_slam'){
 // Fierce focused angry eyes clipped by sharp diagonal V-brows!
 c.save();
 c.beginPath();c.ellipse(0,1,11.2,10.8,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 e(0,2,3.6,3.6,K,0);
 c.fillStyle=skin;c.beginPath();c.moveTo(-18,-18);c.lineTo(18,-18);c.lineTo(18,j>0?-9:1);c.lineTo(-18,j>0?1:-9);c.closePath();c.fill();
 line(-16,j>0?0:-9,16,j>0?-9:0,3.2,K);
 c.restore();
 c.lineWidth=2.4;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(expression==='deadpan_done'){
 // Classic @VuiVe dead-fish half-lidded eyes (zero sparkle = pure comedic deadpan!)
 c.save();
 c.beginPath();c.ellipse(0,1,11.0,10.0,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 let px=Math.max(-4.8,Math.min(4.8,_gazeX*4.8)),py=Math.max(-3,Math.min(3,_gazeY*3));
 e(px,py+2,4.4,5.0,K,0);
 c.fillStyle=skin;c.fillRect(-16,-22,32,20);
 line(-16,-2,16,-2,3.0,K);
 c.restore();
 c.lineWidth=2.3;c.strokeStyle=K;c.stroke();
 c.restore();
}
else if(useSclera&&blink<.82){
 let eyeH=Math.max(3,1+(1-blink)*(expression==='wow'?13:11.5));
 let eyeW=10.5;
 c.save();
 c.beginPath();c.ellipse(0,0,eyeW,eyeH,0,0,Math.PI*2);
 c.fillStyle='#FFFDF8';c.fill();
 c.save();c.clip();
 let px=Math.max(-4.8,Math.min(4.8,_gazeX*4.8)),py=Math.max(-4.5,Math.min(4.5,_gazeY*4.2));
 e(px,py,5.4,Math.min(eyeH*0.86,8.4),K,0);
 if(blink<.4)e(px-1.6,py-3.2,1.8,1.8,W,0);
 if(lid>0.02){
  let lidY=-eyeH+lid*(eyeH*1.58);
  c.save();c.translate(0,lidY);c.rotate(_lidTilt*j);
  c.fillStyle=skin;c.fillRect(-18,-28,36,28);
  line(-16,0,16,0,2.8,K);
  c.restore();
 }
 c.restore();
 c.lineWidth=2.3;c.strokeStyle=K;c.stroke();
 c.restore();
}else{
 e(0,0,6,1+(1-blink)*(expression==='wow'?13:10),K,0);
 if(blink<.4)e(-1,-4,1.7,1.7,W,0);
}
// Studio Eyebrows (expressive, tapered, single pair — NEVER doubled!)
let browRot=expression==='frown'||expression==='sad'||expression==='tired'||expression==='dread_gloom'||expression==='cringe_polite'||expression==='dizzy_spiral'||expression==='crying_waterfall'?.34*j:expression==='fire_hype'?-.52*j:expression==='angry'||expression==='rage_slam'?-.42*j:expression==='skeptical'||expression==='smug_sly'?(j<0?-.18:.22):0;
let browY=(expression==='wow'||expression==='shock_pinpoint'||expression==='love_hearts'||expression==='starry_awe'?-25:expression==='dizzy_spiral'?(j>0?-23:-16):expression==='fire_hype'?-15:expression==='smug_sly'?(j>0?-23:-15):expression==='deadpan_done'?-14:-19)-bOff+(lid>0.35&&expression!=='skeptical'?3*lid:0);
let browPath=(expression==='deadpan'||expression==='deadpan_done'||expression==='sideeye')?'M-10 0 L10 0':(expression==='rage_slam'||expression==='fire_hype'?'M-12 0 L12 0':'M-10 1 Q0 -6 10 1');
group(0,browY,1,browRot,()=>p(browPath,null,expression==='fire_hype'?4.4:expression==='rage_slam'?3.6:2.9))
})
if(eyetrack&&show>.01){
 let xx=80*sin(z),rw=26*w,rh=20*show
 if(j*s<=0&&side>.15)line(xx+j*rw,10,73*sin(a+j*1.39),11,3.2,'#291C22')
 box(xx-rw,12-rh,rw*2,rh*2,'rgba(130,190,200,0.34)',8,3.2)
 e(xx+j*(rw-5),12-rh+6,3.2*w,3.2*show,'#CF6442',0)
}else if(glasses&&show>.01){
 let xx=80*sin(z),rw=24*w,rh=20*show
 if(j*s<=0&&side>.15)line(xx+j*rw,11,73*sin(a+j*1.39),11,2.8,'#291C22')
 e(xx,12,rw,rh,'rgba(255,255,255,0.22)',3.0)
}else if(k===2&&show>.01){let xx=80*sin(z);if(j*s<0&&side>.2)line(xx+j*21*w,11,73*sin(a+j*1.39),9,2.6);e(xx,12,23*w,21*show,null,2.8)}
}
// Clean delicate crimson anime anger spark tucked on upper right temple for 'rage_slam'
if(expression==='rage_slam'&&v>.3){
 let ax=46*v+60*s,ay=-24;
 c.save();c.strokeStyle='#D91E36';c.lineWidth=3.0;c.lineCap='round';
 c.beginPath();
 c.moveTo(ax-7,ay-2);c.quadraticCurveTo(ax-2,ay-2,ax-2,ay-7);
 c.moveTo(ax+7,ay-2);c.quadraticCurveTo(ax+2,ay-2,ax+2,ay-7);
 c.moveTo(ax-7,ay+2);c.quadraticCurveTo(ax-2,ay+2,ax-2,ay+7);
 c.moveTo(ax+7,ay+2);c.quadraticCurveTo(ax+2,ay+2,ax+2,ay+7);
 c.stroke();c.restore();
}
if(eyetrack&&v>.35){
 let xl=80*sin(a-.432)+25*sqrt(Math.max(0,cos(a-.432))),xr=80*sin(a+.432)-25*sqrt(Math.max(0,cos(a+.432)))
 line(xl,10,xr,10,3.4,'#291C22')
}else if(glasses&&v>.35){
 let xl=80*sin(a-.432)+23*sqrt(Math.max(0,cos(a-.432))),xr=80*sin(a+.432)-23*sqrt(Math.max(0,cos(a+.432)))
 line(xl,11,xr,11,2.8,'#291C22')
}else if(k===2&&v>.42)line(80*sin(a-.432)+21*sqrt(Math.max(0,cos(a-.432))),12,80*sin(a+.432)-21*sqrt(Math.max(0,cos(a+.432))),12,2.6)
scale(80*s,23,smooth((v+.34)/.43),smooth((v+.34)/.43),()=>e(0,0,2+2*side,2+side,side>.8?skin:K,side>.8?2:0))
scale(70*s,40,smooth((v+.1)/.81),smooth((v+.12)/.38),()=>{
 let _v=viseme;
 if(_v==='rest'&&mouthOpen>0.08){_v=mouthOpen>0.68?'A':mouthOpen>0.38?'E':'O';}
 if(_v==='M'){line(-9,1,9,1,3,K)}
 else if(_v==='A'){
  let mh=6.5+4.5*sat(mouthOpen||0.75);
  c.save();c.beginPath();c.ellipse(0,1,11.5,mh,0,0,Math.PI*2);c.fillStyle='#6B3429';c.fill();
  c.save();c.clip();box(-10,-mh-1,20,4.5,'#FFFDF8',2,0);e(0,mh*0.72,8.5,5.5,'#DF7A6E',0);c.restore();
  c.lineWidth=2.6;c.strokeStyle=K;c.stroke();c.restore();
 }
 else if(_v==='E'){
  let mh=4.5+3*sat(mouthOpen||0.55);
  c.save();c.beginPath();c.roundRect(-12,-mh*0.65,24,mh*1.5,6);c.fillStyle='#6B3429';c.fill();
  c.save();c.clip();box(-11,-mh*0.65,22,3.6,'#FFFDF8',1,0);c.restore();
  c.lineWidth=2.5;c.strokeStyle=K;c.stroke();c.restore();
 }
 else if(_v==='I'){
  box(-11,-2.2,22,5.6,'#FFFDF8',3,2.4);line(-8,0.6,8,0.6,1.5,'#D6CFC2');
 }
 else if(_v==='O'){
  let r=4.8+3.2*sat(mouthOpen||0.6);
  e(0,1,r*0.86,r,'#6B3429',2.6);
 }
 else if(_v==='U'){
  e(0,1,4.6,5.2,'#6B3429',2.5);
 }
 else if(_v==='FV'){
  p('M-10 -2 Q0 -1 10 -2',null,2.4,K);box(-6,-2,12,4.4,'#FFFDF8',1.5,1.8);p('M-9 3 Q0 5 9 3',null,2.4,K);
 }
 else if(expression==='shock_pinpoint'){e(0,2,6.2,8.6,'#6B3429',2.6)}
 else if(expression==='dread_gloom'){p('M-12 2 Q-6 -2 0 2 Q6 6 12 1',null,2.8,K)}
 else if(expression==='smug_sly'){p('M-12 2 Q3 6 16 -5',null,3.2,K);line(14,-7,18,-2,2.2,K)}
 else if(expression==='cringe_polite'){
  // Clean aesthetic gleaming strained grin — smooth curved white band, ZERO checkerboard grid lines!
  c.save();c.beginPath();c.moveTo(-14,-2);c.quadraticCurveTo(0,2,14,-2);c.quadraticCurveTo(15,8,0,9);c.quadraticCurveTo(-15,8,-14,-2);c.closePath();
  c.fillStyle='#FFFDF8';c.fill();c.lineWidth=2.6;c.strokeStyle=K;c.stroke();c.restore();
 }
 else if(expression==='spit_squeeze'){e(0,2,8.5,10,'#6B3429',2.8)}
 else if(expression==='rage_slam'){
  c.save();c.beginPath();c.moveTo(-15,-5);c.lineTo(15,-5);c.quadraticCurveTo(15,13,0,13);c.quadraticCurveTo(-15,13,-15,-5);c.closePath();
  c.fillStyle='#7A242D';c.fill();c.save();c.clip();
  box(-14,-5,28,4.2,'#FFFDF8',1,0);e(0,11,10,6,'#F28482',0);c.restore();
  c.lineWidth=2.8;c.strokeStyle=K;c.stroke();c.restore();
 }
 else if(expression==='deadpan_done'){line(-9,2,11,1,3.0,K)}
 else if(expression==='wow'){e(0,0,5.5,7.5,B,2.4)}
 else if(expression==='flat'||expression==='deadpan'||expression==='sideeye'){line(-10,1,10,1,3,K)}
 else if(expression==='skeptical'){p('M-10 3 Q-2 0 10 -2',null,3,K)}
 else if(expression==='smug'){p('M-10 2 Q2 6 12 -4',null,3,K)}
 else if(expression==='confused'){p('M-9 2 Q-4 -2 0 2 Q4 6 9 1',null,2.8,K)}
 else if(expression==='angry'){p('M-10 4 Q0 -4 10 4',null,3,K)}
 else if(expression==='talk'){e(0,1,7,4.5,B,2.2)}
 else if(expression==='love_hearts'){p('M-11 -2 Q0 11 11 -2',null,3.0,K)}
 else if(expression==='dizzy_spiral'){
  // Animated woozy wavy noodle mouth + tiny dizzy tongue poke!
  let wv=Math.sin(animPhase*13)*2.6;
  p('M-13 '+(2+wv*0.4)+' Q-6 '+(-5-wv)+' 0 '+(2+wv*0.5)+' Q6 '+(9+wv)+' 13 '+(1-wv*0.4),null,3.0,K);
  // Cute tiny dizzy tongue peeking below wavy lip
  c.fillStyle='#F28482';c.strokeStyle=K;c.lineWidth=2.2;
  c.beginPath();c.arc(4,7+wv*0.25,4.2,0,Math.PI);c.fill();c.stroke();
 }
 else if(expression==='money_eyes'){p('M-13 -2 Q0 13 13 -2 Z','#FFFDF8',2.6)}
 else if(expression==='starry_awe'){p('M-12 -3 H12 Q0 18 -12 -3 Z','#6B3429',2.6)}
 else if(expression==='fire_hype'){
  // Fierce roaring battle mouth with crisp top teeth + subtle anime fang!
  let roar=1+0.08*Math.sin(animPhase*20);
  c.save();c.scale(roar,roar);
  c.beginPath();
  c.moveTo(-16,-4);c.quadraticCurveTo(0,-7,16,-4);
  c.quadraticCurveTo(17,14,0,14.5);c.quadraticCurveTo(-17,14,-16,-4);c.closePath();
  c.fillStyle='#6E1622';c.fill();
  c.save();c.clip();
  // Gleaming white upper tooth bar with sharp little battle fang!
  c.fillStyle='#FFFDF8';
  c.beginPath();c.moveTo(-16,-6);c.lineTo(16,-6);c.lineTo(16,1.5);c.lineTo(10,5.2);c.lineTo(6.5,1.2);c.lineTo(-6.5,1.2);c.lineTo(-10,5.2);c.lineTo(-16,1.5);c.closePath();c.fill();
  c.strokeStyle=K;c.lineWidth=1.6;c.stroke();
  e(0,12,10.5,6.2,'#E65C65',0);
  c.restore();
  c.lineWidth=2.9;c.strokeStyle=K;c.stroke();
  c.restore();
 }
 else if(expression==='crying_waterfall'){
  c.save();c.beginPath();c.ellipse(0,3,8.5,6.8,0,0,Math.PI*2);c.fillStyle='#7A242D';c.fill();c.lineWidth=2.6;c.strokeStyle=K;c.stroke();c.restore();
 }
 else if(expression==='sip'){e(0,1,4.8,5.2,'#6B3429',2.4)}
 else if(expression==='joy'){p('M-12 -4H12Q0 20 -12 -4Z',B,2.5)}
 else{p(expression==='frown'||expression==='sad'||expression==='tired'?'M-10 3Q0 -6 10 3':'M-10 -2Q0 9 10 -2',null,3,K)}
})
c.restore(); // close headTilt
for(let j of order)armForearmFront(j);
c.restore(); // close torsoLean
c.restore(); // close squash/stretch
}`;
  if (!src.includes(oldEyesAndMouth)) throw new Error('hair_v2_costumes V3.3: eyes/mouth anchor mismatch');
  src = src.replace(oldEyesAndMouth, () => newEyesAndMouth);

  const m = new Module(hairFile, module);
  m.filename = hairFile;
  m._compile(src, hairFile);
  return m.exports.character;
}

// Exact 3D/Kinematic shoulder joint projection matching character() in draw.cjs!
// Guarantees action arms NEVER detach from shoulder during deg rotation, torsoLean, squash, bodySkew or walkBob!
function getShoulderWorld(charX, charY, sc, side, kin = {}) {
  const deg = kin.deg || 0;
  const a = (((deg % 360) + 360) % 360) * Math.PI / 180;
  const s = Math.sin(a), v = Math.cos(a);
  const walkBob = -Math.abs(Math.sin(kin.walkPhase || 0)) * 7 * (kin.walkAmp || 0) + 16 * (kin.sit || 0);
  const torsoLean = kin.torsoLean || 0;
  const squash = kin.squash || 0;
  const bodySkew = kin.bodySkew || 0;
  let x = side * 44 * v - 4 * s;
  let y = 79;
  const dx = x, dy = y - 114;
  const cT = Math.cos(torsoLean), sT = Math.sin(torsoLean);
  x = dx * cT - dy * sT;
  y = dx * sT + dy * cT + 114 + walkBob;
  const sqX = 1 - squash * 0.65, sqY = 1 + squash;
  const gx = x * sqX, gy = (y - 162) * sqY;
  const fx = gx + bodySkew * gy;
  const fy = gy + 162;
  return { sx: charX + fx * sc, sy: charY + fy * sc };
}

// Clamped articulated interactive arm (prevents rubber-hose arm stretching & shoulder detachment!)
// Always pair with hideLeft:true (side=+1) or hideRight:true (side=-1) on the character call,
// and pass the same { deg, torsoLean, squash, bodySkew, walkPhase, walkAmp, sit } used on character()!
function drawClampedActionArm(ctx, charX, charY, sc, side, targetX, targetY, sleeveColor, skinColor, opts = {}) {
  const { sx, sy } = getShoulderWorld(charX, charY, sc, side, opts);
  const rawDx = targetX - sx;
  const rawDy = targetY - sy;
  const rawDist = Math.hypot(rawDx, rawDy) || 1;
  const maxLen = (opts.maxLenFactor || 76) * sc;
  const clampDist = Math.min(rawDist, maxLen);
  const hx = sx + (rawDx / rawDist) * clampDist;
  const hy = sy + (rawDy / rawDist) * clampDist;
  const bend = (opts.bend || 0.20) * clampDist * (opts.elbowDown ? 1 : -1);
  const mx = (sx + hx) * 0.5 - ((hy - sy) / (clampDist || 1)) * bend * 0.45;
  const my = (sy + hy) * 0.5 + Math.abs(bend) * 0.35;
  const armW = 20 * sc;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#291C22';
  ctx.lineWidth = armW + 6 * sc;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();
  ctx.strokeStyle = skinColor;
  ctx.lineWidth = armW;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.stroke();

  const slT = opts.longSleeve ? 0.68 : 0.44;
  const slx = (1 - slT) * (1 - slT) * sx + 2 * (1 - slT) * slT * mx + slT * slT * hx;
  const sly = (1 - slT) * (1 - slT) * sy + 2 * (1 - slT) * slT * my + slT * slT * hy;
  ctx.strokeStyle = '#291C22';
  ctx.lineWidth = armW + 9 * sc;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(slx, sly); ctx.stroke();
  ctx.strokeStyle = sleeveColor;
  ctx.lineWidth = armW + 3 * sc;
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(slx, sly); ctx.stroke();

  ctx.fillStyle = skinColor;
  ctx.strokeStyle = '#291C22';
  ctx.lineWidth = 3 * sc;
  ctx.beginPath(); ctx.arc(hx, hy, 12 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (opts.point) {
    const ang = Math.atan2(hy - my, hx - mx);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.fillStyle = skinColor;
    ctx.beginPath(); ctx.ellipse(10 * sc, -2 * sc, 7 * sc, 3.8 * sc, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
  return { x: hx, y: hy, hx, hy, sx, sy, angle: Math.atan2(hy - my, hx - mx) };
}

// ZERO-FLOATING-PROP HELPER: Draws kinematically locked arm -> draws prop AT EXACT (hx, hy) -> draws front gripping thumb!
// Makes floating props & detached hands mathematically IMPOSSIBLE!
function holdPropInHand(ctx, charX, charY, sc, side, targetX, targetY, sleeveColor, skinColor, opts, drawPropFn) {
  const hand = drawClampedActionArm(ctx, charX, charY, sc, side, targetX, targetY, sleeveColor, skinColor, opts);
  if (typeof drawPropFn === 'function') {
    drawPropFn(hand.hx, hand.hy, hand.angle);
  }
  // Small front gripping thumb/finger pad over handle so hand visibly holds the prop!
  if (!opts || opts.showThumb !== false) {
    ctx.save();
    ctx.fillStyle = skinColor;
    ctx.strokeStyle = '#291C22';
    ctx.lineWidth = 2.6 * sc;
    ctx.beginPath();
    ctx.ellipse(hand.hx - side * 2 * sc, hand.hy + 1 * sc, 6.2 * sc, 4.8 * sc, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  return hand;
}

// Pure Node.js 16-bit PCM WAV Lip-Sync Analyzer (zero external deps!)
// Reads any mono/stereo 16-bit PCM WAV and returns per-frame [{ open: 0..1, viseme: 'rest'|'M'|'A'|'E'|'I'|'O'|'U'|'FV' }]
// synced to exact video frame rate (default 30fps) with 2-frame hold smoothing to prevent jitter.
function extractLipSyncFromWav(wavPath, fps = 30, opts = {}) {
  const buf = fs.readFileSync(wavPath);
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') {
    throw new Error('extractLipSyncFromWav: not a valid WAV file');
  }
  let pos = 12, channels = 1, sampleRate = 48000, bitsPerSample = 16, dataOffset = -1, dataSize = 0;
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4);
    const sz = buf.readUInt32LE(pos + 4);
    if (id === 'fmt ') {
      channels = buf.readUInt16LE(pos + 10);
      sampleRate = buf.readUInt32LE(pos + 12);
      bitsPerSample = buf.readUInt16LE(pos + 22);
    } else if (id === 'data') {
      dataOffset = pos + 8;
      dataSize = sz;
      break;
    }
    pos += 8 + sz + (sz % 2);
  }
  if (dataOffset < 0 || bitsPerSample !== 16) {
    throw new Error(`extractLipSyncFromWav: requires 16-bit PCM WAV (got ${bitsPerSample}-bit)`);
  }
  const bytesPerFrameSample = channels * 2;
  const totalSamples = Math.floor(dataSize / bytesPerFrameSample);
  const samplesPerVideoFrame = sampleRate / fps;
  const totalFrames = Math.ceil(totalSamples / samplesPerVideoFrame);
  const rmsArr = new Float32Array(totalFrames);
  const zcrArr = new Float32Array(totalFrames);

  let maxRms = 1e-6;
  for (let f = 0; f < totalFrames; f++) {
    const s0 = Math.floor(f * samplesPerVideoFrame);
    const s1 = Math.min(totalSamples, Math.floor((f + 1) * samplesPerVideoFrame));
    let sumSq = 0, zc = 0, prev = 0, count = 0;
    for (let s = s0; s < s1; s++) {
      let val = 0;
      const off = dataOffset + s * bytesPerFrameSample;
      for (let ch = 0; ch < channels; ch++) val += buf.readInt16LE(off + ch * 2);
      val /= (channels * 32768);
      sumSq += val * val;
      if (count > 0 && ((val >= 0 && prev < 0) || (val < 0 && prev >= 0))) zc++;
      prev = val;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rmsArr[f] = rms;
    zcrArr[f] = count > 1 ? zc / (count - 1) : 0;
    if (rms > maxRms) maxRms = rms;
  }

  // Use 92nd percentile RMS as speaking reference so occasional loud peaks don't squash quiet speech
  const sorted = Array.from(rmsArr).filter(v => v > 0.003).sort((a, b) => a - b);
  const refRms = sorted.length > 0 ? sorted[Math.floor(sorted.length * 0.90)] : maxRms;
  const noiseFloor = opts.noiseFloor || Math.max(0.008, refRms * 0.08);

  const out = new Array(totalFrames);
  let prevOpen = 0;
  let lastViseme = 'rest';
  for (let f = 0; f < totalFrames; f++) {
    const raw = rmsArr[f];
    const norm = raw <= noiseFloor ? 0 : Math.min(1, (raw - noiseFloor) / Math.max(1e-4, refRms - noiseFloor));
    const open = prevOpen * 0.35 + norm * 0.65;
    prevOpen = open;

    // Hold viseme on twos (every 2 frames = 15 pose updates/s) for authentic 2D animation cadence
    if (f % 2 === 0 || open < 0.06) {
      const zcr = zcrArr[f];
      if (open < 0.06) lastViseme = 'rest';
      else if (open < 0.14) lastViseme = 'M';
      else if (zcr > 0.22) lastViseme = open > 0.42 ? 'FV' : 'I';
      else if (open > 0.66) lastViseme = zcr < 0.08 ? 'O' : 'A';
      else if (open > 0.36) lastViseme = zcr > 0.13 ? 'E' : 'O';
      else lastViseme = zcr < 0.07 ? 'U' : 'E';
    }
    out[f] = { open: Number(open.toFixed(3)), viseme: lastViseme };
  }
  return out;
}

module.exports = {
  loadHairV2WithCostumes,
  CAST_SKIN,
  getSleeveColor,
  getShoulderWorld,
  drawClampedActionArm,
  holdPropInHand,
  extractLipSyncFromWav,
};
