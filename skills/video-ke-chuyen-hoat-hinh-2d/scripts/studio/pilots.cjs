'use strict'
// Stage choreography for the unmodified Hair-v2 V3.3 renderer.
const fs=require('fs'),pathlib=require('path'),{createCanvas}=require('@napi-rs/canvas')
const {loadHairV2WithCostumes,drawClampedActionArm}=require('../hair_v2_costumes.cjs')
const office=require('./office.cjs'),draw=loadHairV2WithCostumes()
const id=process.argv[2],out=process.argv[3],sample=process.argv[4]==='sample'
const cv=createCanvas(1920,1080),c=cv.getContext('2d')
c.scale(2,2)
const {line,box,path,sheet,oval,at,grad,pool}=office.tools(c),{PI,sin,cos}=Math
const ink='#291C22',blue='#285462',red='#bd5042',cream='#fff0c6',teal='#286762',gold='#f4ba56',wood='#955137'
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(x,y,t)=>x+(y-x)*t
const contacts=[],cuts={A:[0,3,6,9,13,16,20,24,27,30],B:[0,3,6,9,12,15,17,20,23,26,30],C:[0,3,6,10,13,16,20,23,26,30]}
const intents={A:['scale','emotion','body','pursuit','information','body','emotion','pursuit','scale'],B:['scale','information','emotion','involvement','body','information','body','surprise','emotion','dialogue'],C:['scale','surprise','pursuit','body','subjective','pursuit','vulnerable','pursuit','body']}
const shots=cuts[id].slice(1).map((end,i)=>({id:id+(i+1),start:cuts[id][i],end,intent:intents[id][i],line_ids:[],action:({
 A:['Bến và mực nước','Khách nhìn lưng người phu','Hạ vai nhận khách','Bước vào dòng','Cọc báo nước dâng','Chống lại dòng chảy','Khách bám chặt','Bước lên bờ','Khách xuống, phu thở ra'],
 B:['Phát hiện hồ sơ','Đối chiếu ảnh','Đọc dấu gạch','Nhìn về sọt giấy','Lấy đà','Nhả tờ giấy','Giấy rơi vào sọt','Quạt thổi giấy','Mộc ngạc nhiên','Lina trả lại hồ sơ'],
 C:['Phố buổi sáng','Thư tuột tay','Sam đuổi theo','Lách qua xe hàng','Thư cuốn lên','Chạy giữa đám đông','Sam mất dấu','Đuổi kịp thư','Sam bắt và giơ thư lên']
 })[id][i],axis:'east',direction:1}))
let frame,t,stage,offset
function mark(kind,point,target,who,extra={}){contacts.push({frame,kind,who,point,target,...extra})}
function person(who,x,y,z,deg,opt={}){stage[who]=[x+offset,y];at(x,y,0,()=>draw(c,who,deg,{blink:Math.exp(-Math.pow(((t+(who==='moc'?0:1.2))%3.8-1.4)/.065,2)),...opt}),z)}
function hand(who,x,y,z,j,X,Y,sleeve,skin,kind='grip'){
 const h=drawClampedActionArm(c,x,y,z,j,X,Y,sleeve,skin,{elbowDown:true,longSleeve:true})
 mark(kind,[h.x,h.y],[X,Y],who)
 return h
}
// Match the stance shoe's rotated sole to a fixed world x. Uses V3.3 leftLeg/rightLeg only.
function steps(who,d,z,floor){
 const stride=54*z,u=d/stride,idx=Math.floor(u*2),f=u*2-idx,v=70*PI/180
 const angle=Math.atan2(4*sin(v),41)-Math.asin((13.5-27*f)/Math.hypot(4*sin(v),41))
 const swing=Math.atan2(4*sin(v),41)-Math.asin((27*ease(f)-13.5+7*sin(PI*f))/Math.hypot(4*sin(v),41))
 const j=idx%2?-1:1
 const sole=114+41*cos(angle)+4*sin(v)*sin(angle)+(9+4*sin(v))*Math.abs(sin(angle))+Math.abs(cos(angle))+7
 const y=floor-sole*z
 const foot=d+z*(18*j*cos(v)+4*sin(v)*cos(angle)-41*sin(angle))
 mark('foot',[foot,y+z*sole],[(idx*.5+.25)*stride+z*18*j*cos(v),floor],who,{plant:idx})
 return {y,phase:2*PI*u,opt:{leftLeg:j===1?angle:swing,rightLeg:j===1?swing:angle,left:.15+.5*sin(2*PI*u),right:.15-.5*sin(2*PI*u)}}
}
function view(x,y,k,fn){c.save();c.translate(480,270);c.scale(k,k);c.translate(-Math.max(480/k,Math.min(960-480/k,x)),-Math.max(270/k,Math.min(540-270/k,y)));fn();c.restore()}
function sky(){
 box(-5,-5,975,560,grad(0,0,0,320,'#76b5bf','#ffe1a4'),0,0)
 pool(734,89,141,'#ffe591bb','#ffe59100');oval(734,89,57,57,'#ffe8a1',0)
 for(let i=0;i<8;i++)at(((i*227+t*3)%1200)-120,39+i%4*35,0,()=>path('M-80 10Q-57 1 -31 2Q-19 -21 8 -5Q44 -8 48 3Q73 3 87 10Z','#ffefccae',0))
 for(let j=0;j<3;j++)for(let i=-1;i<7;i++)at(185*i+23*j,184+47*j+16*sin(i*13+j),0,()=>path('M-187 79L-33 -37L0 -71L29 -48L168 79Z',['#729598','#4c8581','#326d69'][j],0))
}
function shop(x,y,s,k){
 at(x,y,0,()=>{
 box(-90,-113,180,114,'#f3c780',1)
 for(let j=-2;j<=2;j++)box(32*j-13,-89,26,86,k%2?'#795349':'#6d4c41',1,1.4)
 for(let j=-3;j<=3;j++)line(j*21,-82,j*21,-6,'#be8653',2)
 box(-91,-104,182,13,wood,1)
 path('M-112 -97Q-83 -98 -67 -148H67Q83 -98 112 -97Q5 -77 -112 -97Z',blue,3)
 for(let j=-5;j<=5;j++)line(j*12,-143,j*17,-99,'#608987',2)
 line(-72,-150,72,-150,ink,6)
 for(const j of [-1,1]){
 box(j*83-5,-95,10,96,red,1);line(j*71,-88,j*71,-38,ink)
 oval(j*71,-65,11,16,k%2?gold:red);line(j*71-8,-66,j*71+8,-66,cream)
 }
 box(-51,-91,102,23,k%2?red:teal,1)
 for(let j=-2;j<=2;j++)box(j*20-9,-85,17,23,k%2?red:teal,2,1)
 },s)
}
function river(i){
 const d=clamp((t-7)/19)*570,load=ease((t-5.9)/1.4)*(1-ease((t-26.3)/1.4))
 const x=212+d,z=.88,step=steps('theo',d,z,443),bob=sin(step.phase),y=step.y
 const ask=ease((t-.2)/1.25)*(1-ease((t-1.57)/1.37)),nod=ease((t-3.5)/.9)*(1-ease((t-5.2)/.82)),bye=ease((t-27.1)/.85)
 const lean=.09*load+.19*nod-.16*ask+.14*bye*sin(5*t)
 const px=x-118+load*37,py=mix(325,y-76,load)
 const cam=[[480,270,1],[199,289,1.8],[191,302,1.34],[x,285,1.48],[502,333,1.76],[x,311,1.28],[x-43,269,1.83],[x,291,1.45],[480,270,1]][i]
 view(...cam,()=>{
 sky()
 for(let j=0;j<6;j++)shop(94+150*j,273,.5+.07*sin(j),j)
 box(-2,274,965,272,grad(0,274,0,540,'#67b7b1','#275a73'),0,0)
 for(let j=0;j<78;j++){
 const a=(j*153+t*29)%1080-60,b=283+(j*71)%250
 line(a,b,a+12+(j%4)*9,b+sin(t*2+j)*3,'#ffeeb679',2)
 }
 for(const side of [-1,1])at(side<0?0:960,0,0,()=>{c.scale(side<0?1:-1.38,1)
 path('M-3 295Q189 302 244 381Q290 467 118 546H-8Z','#b58250',3)
 path('M-5 295Q185 307 236 381Q266 449 98 515L-8 533Z','#e3b56c',2)
 for(let j=0;j<15;j++)oval(10+j*29%138,327+j*21%160,10,4,'#97614788',0)
 })
 box(490,277,23,165,wood,2);box(485,276,33,12,'#c58b56',2)
 for(let n=0;n<10;n++)line(493,296+n*14,n%2?503:511,296+n*14,n<3?red:cream,3)
 const submerged=ease((t-7.3)/2)*(1-ease((t-23.8)/2)),depth=35+25*ease((t-12)/3)*(1-ease((t-19)/3))
 const surface=442-depth*submerged+2*sin(t*6)
 oval(x,447,68,10,'#22213544',0);oval(px,445,38*(1-load),6,'#22213544',0)
 person('theo',x,y,z,70,{...step.opt,hideRight:true,outfit:'engineer',headTilt:lean,torsoLean:lean*.43,expression:load>.5?'tired':bye>.4?'joy':nod>.5?'smug':'smile',eyeGazeX:.62-1.45*nod,left:load*.53+.2*bob+1.68*ask+bye*(1+.42*sin(8*t))})
 person('lina',px,py,.72,load*39+9+36*ask+23*nod,{outfit:'robe',sit:load,hideLeft:true,eyeGazeX:.72,headTilt:.12*load-.18*nod+.16*ask-.10*bye*sin(6*t),expression:ask>.4||t>16&&t<22?'wow':'smile',left:.3+load*.98,right:.16})
 const reach=ease((t-6.85)/.55)*(1-ease((t-26.3)/.35))
 hand('lina',px,py,.72,1,mix(px+43+24*nod+22*bye,x-31,reach),mix(py+91-43*nod-37*bye,y+31,reach),'#f6dce0','#efae81',reach>.999?'grip':'reach')
 const grip=[px+15,py+114]
 const k=ease((t-6.65)/.65)*(1-ease((t-26.3)/.65))
 hand('theo',x,y,z,-1,mix(x-58-20*nod,grip[0],k),mix(y+106-38*nod,grip[1],k),'#34495c','#a96446',k>.999?'support':'reach')
 if(submerged>.01){
 at(x,surface,0,()=>{
 c.globalAlpha=submerged
 path('M-95 4Q-66 -9 -35 0Q0 8 28 -3Q61 -11 97 4L103 145L-152 145Z',grad(0,0,0,248,'#438b96','#34708300'),0)
 for(let j=0;j<4;j++)oval(0,5+j*8,51+9*j+6*sin(5*t+j),6+j*2,null,2,'#ccf2deaa')
 for(let j=0;j<14;j++){const u=(t*2+j*.27)%1;oval((j%2?1:-1)*(27+u*46),3-95*u*(1-u),2,4*(1-u)+1,cream,0)}
 })
 }
 for(let j=0;j<7;j++)at(j*161-10,516+sin(t*2+j)*6,0,()=>path('M-61 5Q-25 -12 0 0T76 1',null,4,'#97cac6'))
 })
}
function bureau(i){
 const x=548,y=200,z=1.34,p=ease((t-12.5)/1.6),r=ease((t-14.1)/1.26),back=ease((t-15.36)/1.15)
 let X=mix(594-30*p+119*r,619,back),Y=mix(310+14*p-56*r,351,back)
 const viewports=[[480,270,1],[507,126,2.55],[553,219,1.96],[698,299,1.43],[565,242,1.29],[733,235,1.8],[724,294,1.29],[806,253,1.86],[540,201,1.6],[369,277,1.25]]
 view(...viewports[i],()=>{
 office.background(c,t)
 if(i===1){
  const u=ease((t-3.15)/1.8)
  at(389+147*u,77-32*u+48*sin(u*PI),0,()=>{
   oval(0,0,34,34,'#ffeebb44',4,cream)
   line(24,24,49,49,ink,10);line(25,25,49,49,wood,6)
  })
  stage.moc=[548,200];stage.lina=[157,284];stage.file=[594,310]
  return
 }
 box(448,160,194,258,'#29353c',34,4);box(460,176,170,205,'#436269',27)
 const turn=ease((t-9.4)/.65)-ease((t-22.42)/.58)*1.7
 person('moc',x,y,z,8+turn*23,{hideLeft:true,outfit:'groom',headTilt:.05*sin(t*2)-.12*p+.12*r,eyeGazeX:.16+.65*turn,eyeGazeY:.48*(1-ease((t-9)/.25)),expression:t<8?'skeptical':t<21?'smug':t<25?'wow':'deadpan'})
 const lx=157,ly=284
 person('lina',lx,ly,1.19,29,{outfit:'engineer',expression:t<17?'tired':t<22?'wow':'deadpan',eyeGazeX:.8,headTilt:.04*sin(t*2),hideLeft:true})
 office.desk(c,t)
 oval(865,501,61,11,'#39243c42',0);oval(862,394,56,14,'#482c39')
 const u=clamp((t-15.36)/2.1),v=clamp((t-20.16)/3.54)
 const lx2=lx+74-18*ease((t-24)/2)+31*ease((t-26)/1.3),ly2=ly+105+15*ease((t-24)/2)
 const tx=v>=1?lx2:mix(mix(683,852,u),lx+74,ease(v)),ty=v>=1?ly2:mix(mix(268,416,u)-681*u*(1-u),ly+105,v)-760*v*(1-v)
 const held=t<15.36
 function doc(a,b,angle){at(a,b,angle,()=>sheet(25,-21,0,1.18,true))}
 stage.file=held?[X,Y]:[tx,ty];if(!held)doc(tx,ty,.12+u*PI*2+v*PI*4)
 path('M806 394Q862 420 918 394L905 489Q862 508 821 489Z','#98473d',3)
 for(let j=0;j<7;j++)line(817+15*j,409,830+11*j,484,'#d69059',4)
 path('M806 394Q862 420 918 394',null,7,ink);path('M806 394Q862 420 918 394',null,4,gold)
 if(held)doc(X,Y,.12)
 hand('moc',x,y,z,1,X,Y,'#25394D','#ffc99b',held?'grip':'reach')
 hand('lina',lx,ly,1.19,1,lx2,ly2,'#34495c','#efae81',v>=1?'grip':'reach')
 if(v>0&&v<1)for(let j=0;j<3;j++)at(tx+66,ty+10*j,0,()=>path('M0 0q34 -9 58 0',null,2,'#fff8d7bb'))
 })
}
function letter(X,Y,a){at(X,Y,a,()=>{box(-29,-19,58,38,cream,3,2.6);line(-27,-17,0,4,wood);line(0,4,27,-17,wood);oval(0,4,7,7,red,2)})}
function street(i){
 const d=Math.max(0,Math.min(21,t-4))*119,travel=Math.max(0,d-181),x=150+d-travel+120*ease((t-26)/2.5)
 offset=travel;const z=1.05,step=steps('sam',d+120*ease((t-26)/2.5),z,456),y=step.y
 const fly=ease((t-3)/1.5)*(1-ease((t-23)/2))
 const X=x+111+fly*(153+60*sin(1.55*t)),Y=y+93-fly*(121+71*sin(t*1.7))
 const cam=[[480,270,1],[X-105,279,1.46],[460,280,1.24],[480,270,1],[X,244,2.15],[465,316,1.35],[377,275,1.16],[455,298,1.38],[489,273,1.1]][i]
 view(...cam,()=>{
 sky()
 for(let n=0;n<9;n++)shop((n*170-travel*.28%170)-140,260,.85,n)
 box(-10,271,980,280,grad(0,280,0,540,'#ae7762','#edbe83'),0,0)
 for(let j=0;j<8;j++){
 const b=278+4.8*j*j;line(0,b,960,b,'#80453577',1.6)
 for(let q=0;q<11;q++){const a=q*130-(travel+60*(j%2))%130;line(a,b,a-17,b+5+9.6*j,'#80453566',1.4)}
 }
 for(let n=0;n<8;n++)shop(n*211-((travel*.68)%211)-104,315,1.15,n+Math.floor(travel*.68/211))
 for(let n=0;n<4;n++){
 const xx=((n*309+75-travel*.85%1236+1236)%1236)-126
 person(['lina','june','theo','moc'][n],xx,250+n%2*23,.61,n%2?25:-25,{outfit:['robe','victorian','engineer','groom'][n],headTilt:.065*sin(t*2+n),expression:Math.abs(xx-x)<110?'wow':'smile',eyeGazeX:xx<x?.62:-.62})
 }
 for(let j=0;j<4;j++){
 const cx=550+864*j-travel
 if(cx< -140||cx>1110)continue
 for(const a of [-59,59]){oval(cx+a,372,22,22,wood);oval(cx+a,372,10,10,gold)}
 box(cx-94,314,188,51,wood,4,3)
 for(let n=0;n<9;n++)oval(cx+n*20-80,312-8*(n%2),13,13,n%2?gold:red,2)
 line(cx-91,331,cx+91,331,'#eaab64',5)
 }
 oval(x,456,55,8,'#48262555',0)
 person('sam',x,y,z,70-45*ease((t-28.5)/1),{...step.opt,expression:t<3?'smile':t<6?'wow':t<24?'angry':'joy',hideLeft:true,headTilt:.075*sin(step.phase),eyeGazeY:-.68*fly,eyeGazeX:.76})
 stage.letter=[X+travel,Y];letter(X,Y,fly*sin(4*t)*1.28)
 hand('sam',x,y,z,1,fly===0?X-24:x+87+17*sin(step.phase)*fly,fly===0?Y:y+93-32*fly,'#9783ad','#cf8660',fly===0?'grip':'reach')
 for(let j=0;j<11;j++)at(j*129-(travel*1.19%129),22+8*sin(t*2+j),.1*sin(t+j),()=>{line(0,-36,0,-7);oval(0,0,18,24,red,2.6);line(-11,0,11,0,gold,3);box(-7,23,14,6,gold,1)})
 for(let j=0;j<6;j++)at(j*271-(travel*1.4%271),548,0,()=>{for(let b=0;b<5;b++)at(b*15,-10,b*.33-.5,()=>oval(0,-10,11,34,teal,2))})
 })
}
const director={A:river,B:bureau,C:street}
for(frame=0;frame<900;frame++){
 t=frame/30
 const i=shots.findIndex(s=>t<s.end)
 if(sample&&frame%45!==15)continue
 stage={};offset=0
 director[id](i)
 if(id==='C')for(const k of ['moc','june','lina','theo'])delete stage[k]
 const shot=shots[i]
 if(!shot.entry)shot.entry=stage
 if(shot.exit)shot.previous=shot.exit
 shot.exit=stage
 if(sample)fs.writeFileSync(pathlib.join(out,id+String(frame).padStart(3,'0')+'.jpg'),cv.toBuffer('image/jpeg',88))
 else fs.writeFileSync(1,cv.toBuffer('image/jpeg',95))
}
if(sample){console.log(id,contacts.filter(q=>Math.hypot(q.point[0]-q.target[0],q.point[1]-q.target[1])>1).slice(0,2))}
if(!sample)fs.writeFileSync(pathlib.join(out,id+'.json'),JSON.stringify({duration:30,pilot:id,lines:[],shots,contacts}))
