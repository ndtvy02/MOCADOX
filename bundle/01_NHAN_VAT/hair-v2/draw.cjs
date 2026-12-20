const K='#252326',P='#F5EFD8',W='#fffbee',M='#83B6A5',O='#cf6442',Y='#efb647',S='#ffc99b',B='#744032',D='#225851';
let c;
function group(x,y,s,r,fn){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()}
function paint(f,l){if(f){c.fillStyle=f;c.fill('evenodd')}if(l){c.strokeStyle=K;c.lineWidth=l;c.stroke()}}
function e(x,y,a,b,f,l=3){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);paint(f,l)}
function box(x,y,w,h,f,r=6,l=3){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l)}
function p(d,f=null,l=3){let a=new Path2D(d);if(f){c.fillStyle=f;c.fill(a,'evenodd')}if(l){c.strokeStyle=K;c.lineWidth=l;c.stroke(a)}}
function txt(v,x,y,n,f=K){c.font='900 '+n+'px "Arial Black", Arial, sans-serif';c.textAlign='center';c.fillStyle=f;c.fillText(v,x,y)}
const castStyles={
 lina:['#efae81','#442e30','#b75846',0],
 theo:['#a96446','#35282a','#709bb7',1],
 june:['#f8c39e','#55596b','#ebae45',2],
 sam:['#cf8660','#473831','#9783ad',3]
}
const {createCanvas,Path2D}=require(require.resolve('@napi-rs/canvas',{paths:[__dirname,require('path').resolve(__dirname,'../../EP001'),require('path').resolve(__dirname,'../../../EP001')]})),fs=require('fs'),{sin,cos,asin,PI,abs,sqrt}=Math
const ids=['moc','lina','theo','june','sam'],rad=PI/180,sat=x=>Math.min(1,Math.max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x)),wrap=x=>Math.atan2(sin(x),cos(x))
function line(x,y,X,Y,w=2.5,col=K){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function scale(x,y,w,h,fn){if(w<=.001||h<=.001)return;c.save();c.translate(x,y);c.scale(w,h);fn();c.restore()}
function character(ctx,id,deg,{left=0,right=0,blink=0,expression='smile'}={}){
c=ctx;c.lineCap=c.lineJoin='round'
const [skin,hair,top,k]=castStyles[id]||[S,B,M,4],a=((deg%360)+360)%360*rad,s=sin(a),v=cos(a),side=abs(s),front=smooth((v+.08)/.43),order=s>=0?[1,-1]:[-1,1],sx=1-.25*side*side
function arm(j){
let x=j*44*v-4*s,ang=j<0?right:left
group(x,79,1,-j*ang,()=>{
box(-10,1,20,47,skin,10,3);e(0,44,11,12,skin,3);box(-8,30,16,11,skin,1,0);p('M-4 43 Q0 39 5 43',null,1.6)
p('M-13 20L-13 0Q-11 -14 1 -14Q13 -14 14 1L14 20Z',top,3);line(-11,15,12,15,1.8,'#ffffff60')
})}
if(k===0&&v>-.6){c.save();c.globalAlpha=smooth((v+.6)/.47);longHair();c.restore()}
for(let j of order)group(j*18*v,0,1,0,()=>{
box(-13,110,26,48,'#54413f',6);box(-16+s*4-4*side,147,32+8*side,16,'#372e30',7);line(-10+4*s,158,10+4*s,158,2,'#8f7263')})
arm(order[0])
scale(0,0,sx,1,()=>{
p('M-38 119 Q-43 65 -20 58H20Q42 62 38 119Q0 130 -38 119Z',top,3.3)
p('M-36 109Q0 120 36 109L36 118Q0 127 -36 118Z','#40274225',0)
scale(28*s,61,Math.max(.001,v),1,()=>{p('M-27 1L-14 22L0 11L13 22L26 1Z',W,2.7);e(0,25,2,2,W,0)})
})
arm(order[1])
function longHair(){
let dx=-s*30
group(dx,0,1,0,()=>{scale(0,0,1-.41*side,1,()=>{p('M-79 -9Q-79 45 -87 78Q0 101 87 78Q79 45 79 -12Z',hair,3.5);p('M-66 30Q-67 66 -72 74M65 34Q65 55 71 75',null,2)})})}
const bun=()=>group(56*sin(a-2.25),-78+8*cos(a-2.25),1,0,()=>{e(0,0,29,25,hair,3.5);p('M-17 -6Q-11 -19 8 -16',null,2);line(-14,13,14,13,5,Y)})

const head=new Path2D('M-80 4C-80 -47 -44 -75 0 -75C44 -75 80 -47 80 4C89 59 44 68 0 68C-44 68 -89 59 -80 4Z')
c.fillStyle=skin;c.fill(head);c.save();c.clip(head);p('M-84 17Q-48 86 78 33L91 80H-90Z','#9c48321f',0);c.restore();c.lineWidth=3.4;c.strokeStyle=K;c.stroke(head)
function edge(phi){
let f=wrap(phi),l=abs(f),h
if(k==4)h=-20-16*smooth((f+.35)/.91)+12*smooth((f-.54)/.39)-13*Math.exp(-((f+.16)**2)/.009)
if(k==0)h=-18-22*Math.exp(-((f-.21)**2)/.103)
if(k==1)h=-21+4*cos(18*f)
if(k==2)h=-18-18*Math.exp(-((f+.25)**2)/.117)
if(k==3)h=-20+2*sin(13*f)
h+=(12-h)*smooth((l-.86)/.39)
return h+((k===0?88:62)+2*cos(f*6)-h)*smooth((l-1.33)/.89)
}
let d='M-84 -6'
if(k===4)d+='Q-87 -39 -96 -39Q-86 -58 -52 -61Q-60 -78 -54 -84Q-36 -68 -13 -81Q16 -104 45 -76Q78 -74 87 -32L80 -33Q85 -17 84 -6'
if(k===0||k===2||k===3)d+='C-84 -67 -41 -91 2 -84C58 -89 85 -52 84 -6'
if(k===1)d+='Q-103 -24 -83 -44Q-86 -68 -60 -65Q-49 -94 -26 -80Q-6 -106 15 -83Q45 -97 56 -72Q89 -80 85 -49Q103 -31 84 -6'

// Follow the full outer contour on each side before drawing the fringe.
function endpoint(j){
 const y=edge(j*PI/2-a),deep=smooth((y-12)/45)
 const X=84+(k===0?2:-14)*deep-6*smooth((-y-4)/33)
 return [X*j,y]
}
function rim(j,rev){
 const [x,y]=endpoint(j)
 if(y<=0)return rev?'Q'+(84*j)+' '+y+' '+(84*j)+' '+Math.max(-32,y+3):'Q'+(84*j)+' '+y+' '+x+' '+y
 const bend=k===0?82:88
 return rev?'Q'+(bend*j)+' '+(y*.69)+' '+(84*j)+' -6':'Q'+(bend*j)+' '+(y*.69)+' '+x+' '+y
}
for(let j of [-1,1]){
 let y=endpoint(j)[1]
 if(y<0){
 let tail=(84*j)+' -6',tip=(84*j)+' '+Math.max(-32,y+3)
 d=j<0?d.replace(/^M-84 -6/,"M"+tip):d.replace(/84 -6$/,tip)
 }
}
d+=rim(1,false)
for(let i=199;i>0;i--){
 const u=i/100-1, phi=asin(.97*u)+.2455655*u**9, y=edge(phi-a)
 const x=80*u+(endpoint(Math.sign(u)||1)[0]-80*Math.sign(u))*Math.pow(abs(u),5)
 d+='L'+x+' '+y
}
d+='L'+endpoint(-1).join(' ')+rim(-1,true)
p(d+'Z',hair,3.3)
if(k===4)p('M-68 -42Q-49 -59 -26 -56M-10 -65Q10 -74 28 -65',null,3)
if(k===2)p('M-60 -42Q-38 -63 -14 -61M8 -60Q38 -60 56 -43',null,2.8)
if(k===1)p('M-61 -44q4 -13 17 -11M-28 -65q10 -13 21 -3M28 -45q8 -14 19 -5',null,2.6)
if(k===3){p('M-83 -37C-78 -118 78 -118 83 -37Z',D,3.6);p('M-47 -41Q-41 -76 -12 -89 M47 -41Q41 -76 12 -89',null,2.2);p('M-84 -48Q0 -56 84 -48L86 -27Q0 -35 -86 -27Z',M,3.4)}
if(k===0){bun();scale(75*sin(a-.61),-40,Math.max(0,cos(a-.61)),1,()=>box(-13,-4,26,8,Y,4,2))}
for(let j of [-1,1]){
let z=a+j*1.39,vis=smooth((cos(z)+.26)/.61)
scale(73*sin(z),16,vis,vis,()=>{e(0,0,13,16,skin,3);p('M-5 2Q0 -8 6 1',null,2)})
}
for(let j of [-1,1]){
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
}
function put(ctx,id,x,y,z,a){ctx.save();ctx.translate(x,y);ctx.scale(z,z);character(ctx,id,a);ctx.restore()}
function sheet(){
const cv=createCanvas(2880,1710),ctx=cv.getContext('2d');c=ctx;ctx.scale(2,2);box(0,0,1440,855,P,0,0);txt('MOC WONDERS    /    2D TURNAROUNDS',720,40,22,D)
for(let j=0;j<8;j++){let x=142+j*170;txt(j*45+'°',x,77,15,D);ids.forEach((id,i)=>{if(!j)txt(id.toUpperCase(),42,174+i*151,12,D);put(ctx,id,x,141+i*151,.536,j*45)})}
fs.writeFileSync('sheet.png',cv.toBuffer('image/png'))}
if(require.main===module)sheet()
function exportSprites(){
for(let id of ids){
fs.mkdirSync(id,{recursive:true})
let cv=createCanvas(768,960),ctx=cv.getContext('2d')
for(let a=0;a<=360;a+=10){
ctx.clearRect(0,0,768,960);put(ctx,id,384,388,3.25,a)
let png=cv.toBuffer('image/png')
if(a<360)fs.writeFileSync(id+'/'+String(a).padStart(3,'0')+'.png',png)
else {let first=fs.readFileSync(id+'/000.png');console.error(id,first.equals(png))}
}}}
function video(){
let cv=createCanvas(1920,1080),ctx=cv.getContext('2d')
for(let f=0;f<300;f++){
c=ctx;box(0,0,1920,1080,P,0,0)
txt('MOC WONDERS',960,117,49,D);txt('2D   /   CHARACTER TURNAROUND',960,169,24,B)
let a=f*1.2
ids.forEach((id,i)=>{let x=204+i*378;e(x,806,121,15,'#d9cda8',0);put(ctx,id,x,518,1.76,a);txt(id.toUpperCase(),x,885,32,D)})
box(862,945,196,71,D,35,0);txt(a.toFixed(1)+'°',960,994,37,W)
fs.writeFileSync(1,cv.toBuffer('image/jpeg',96))
}}
if(process.argv[2]==='sprites')exportSprites()
if(process.argv[2]==='video')video()
module.exports={character}
