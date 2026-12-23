'use strict'
const {createCanvas,Path2D}=require('@napi-rs/canvas')
const I='#291C22',paper='#fff1cb',red='#c65745',wood='#b66947',gold='#f7b74e',teal='#296468'
const location={location_id:'bureau-evening',time_of_day:'dusk',light_direction:'left window and right task lamp',floor:490,camera_bounds:[0,0,960,540],layers:{background:['window','cabinet','investigation board','fan'],midground:['lina','moc','chair','monitor','lamp'],foreground:['desktop','casefile','mug','bin']},
 motion:['blades','steam','loose document'],story:['crossed files','linked photographs','sticky notes'],
 contact:['floor/shoes','mug/desktop','hand/file','bin/floor'],focus:'discarded evidence',props:['casefile','cup','fan','lamp','monitor','bin'],occlusion:['desk','bin rim'],palette:[I,paper,red,wood,gold,teal]}
require('./environment.cjs').check(location)
function tools(c){
 c.lineCap=c.lineJoin='round'
 function paint(fill,w=2.4,col=I){if(fill){c.fillStyle=fill;c.fill()}if(w){c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
 function box(x,y,w,h,f,r=4,l=2.4,col){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l,col)}
 function oval(x,y,w,h,f,l=2.4,col){c.beginPath();c.ellipse(x,y,w,h,0,0,7);paint(f,l,col)}
 function line(x,y,X,Y,f=I,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);paint(null,w,f)}
 function path(d,f,l=2.4,col=I){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke(p)}}
 function at(x,y,a,fn,s=1){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
 function grad(x,y,X,Y,a,b){const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function pool(x,y,r,a,b){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);oval(x,y,r,r,g,0)}
 function sheet(x,y,r,s=1,cross=false){at(x,y,r,()=>{
 box(-31,-39,62,78,paper,1,1.9)
 box(-22,-30,22,5,teal,1,0)
 for(let i=0;i<5;i++)line(-21,-16+7*i,i%2?10:22,-16+7*i,'#795d50',1.7)
 if(cross){line(-19,-19,18,20,red,5);line(-18,19,19,-18,red,5)}
 else{oval(14,22,10,10,null,2,red);line(9,22,13,26,red,2);line(13,26,20,17,red,2)}
 },s)}
 return {box,oval,line,path,at,grad,pool,sheet}
}
function background(c,t){
 const {box,oval,line,path,at,grad,pool,sheet}=tools(c)
 box(-2,-2,965,545,grad(0,0,0,430,'#25444c','#75968a'),0,0)
 for(let i=0;i<960;i+=32)line(i,0,i,370,'#ffffff0d',1)
 box(0,322,960,76,'#32474a',0)
 for(let i=0;i<960;i+=44)box(i,327,41,65,'#395454',1,1,'#22363e')
 box(-2,396,964,146,grad(0,396,0,540,'#70534a','#b68359'),0)
 for(let j=0;j<6;j++)line(0,400+j*j*6,960,400+j*j*6,'#513c39',1)
 for(let j=-10;j<11;j++)line(440+j*58,396,440+j*122,540,'#513c39',1)
 // City through the Venetian blinds
 box(-16,12,332,290,'#a76e47',6,4)
 box(-9,24,311,263,grad(0,15,0,285,'#7b91ad','#ffbd7a'),1)
 oval(123,170,53,53,'#ffe9ac',0)
 for(let j=0;j<10;j++){
 const h=35+((j*29)%91),x=j*30
 box(x,286-h,31,h,j%2?'#485870':'#66637b',1,0)
 for(let i=1;i<h/18;i++)box(x+6,286-h+i*16,13,5,i%2?'#ffce7a':'#94aba6',1,0)
 }
 box(137,24,9,264,wood,1)
 for(let y=28;y<265;y+=24){box(-9,y,315,8,'#45616a',1,1.6);line(0,y,303,y,'#e5ba82',1.7)}
 line(283,23,283,253,paper,1.6);oval(283,257,4,7,gold,1)
 box(-5,286,329,14,'#b27656')
 for(let i=0;i<7;i++)at(0,118+26*i,.37,()=>box(0,0,640,13,'#ffdb8a18',0,0))
 pool(115,170,225,'#ffbf664d','#ffc46100')
 // Evidence board, photographs and red thread
 box(341,26,353,225,'#22373c',7)
 box(336,19,353,225,'#975838',6,3)
 box(346,29,333,204,'#cb9262',3)
 for(let i=0;i<126;i++)oval(350+(i*83)%323,35+(i*i*31)%190,1.3,1,'#8a463d50',0)
 sheet(453,96,.12,.95,true);sheet(579,161,-.12,1.05)
 for(const [x,y,r] of [[395,110,-.16],[538,79,.1],[630,89,.18],[463,183,-.08]]){
 at(x,y,r,()=>{box(-31,-33,62,69,paper,1,1.4);box(-26,-28,52,50,'#394e60',1,0)
 oval(11,-16,7,7,gold,0);path('M-26 5 L-8 -11 L3 0 L15 -6 L26 8 V22 H-26Z',teal,0)
 box(-12,2,20,17,wood,1,1);path('M-17 3 L-2 -8 L12 3Z','#ebbb89',1);box(-5,9,5,10,I,0,0)
 box(-12,-37,23,9,'#fde19dab',0,0)})
 }
 for(const [x,y,X,Y] of [[389,77,458,62],[458,62,536,45],[536,45,580,124],[580,124,630,58],[580,124,464,150],[464,150,389,77]]){
 line(x,y,X,Y,'#a43936',2);oval(x,y,4,4,red,1)
 }
 for(let i=0;i<2;i++)at(367+i*260,169+i*9,.1,()=>{box(0,0,34,34,gold,1,1);for(let j=0;j<3;j++)line(6,8+j*6,25-j*3,8+j*6,wood,1)})
 // Cabinet
 box(730,123,218,278,'#24393e',8)
 for(let j=0;j<4;j++)for(let i=0;i<2;i++)at(738+i*103,131+j*66,0,()=>{
 box(0,0,98,61,'#477278',4,2);line(4,4,94,4,'#86a697',2)
 box(26,8,46,17,'#2c474d',3,1);box(30,11,38,10,'#eac68f',1,0)
 box(31,36,36,9,'#ce9c66',3,1.6)
 })
 for(let i=0;i<4;i++)box(850+i*20,55-i*3,19,68+i*3,[red,teal,wood,gold][i],2)
 // Oscillating desk fan
 at(786,62,0,()=>{
 box(-10,12,20,44,teal);box(-32,52,64,9,'#497f7a')
 oval(0,0,47,47,'#203841')
 at(0,0,t*5,()=>{for(let j=0;j<3;j++)at(0,0,Math.PI*2*j/3,()=>path('M0 0Q-30 -41 0 -40Q26 -37 0 0','#79aba0',1))})
 for(let i=1;i<5;i++)oval(0,0,i*11,i*11,null,1.3,'#bad2bf')
 for(let i=0;i<8;i++)at(0,0,i*.7854,()=>line(0,0,0,44,'#b4c3af',1))
 oval(0,0,9,9,gold,2)})
}
function desk(c,t){
 const {box,oval,line,path,at,grad,pool,sheet}=tools(c)
 path('M293 333H762L818 415H245Z','#d9955e',3)
 box(245,414,573,22,wood,4,3)
 box(264,436,534,110,'#8e4e3f',3,3)
 box(286,451,490,88,'#ab6144',4,2)
 for(let i=0;i<6;i++)line(300,457+i*15,760,457+i*15,'#723e3335',2)
 oval(569,379,166,25,'#ffcf773e',0)
 c.save();c.translate(42,0)
 // Lamp
 oval(735,357,35,10,I);oval(735,353,33,8,teal)
 for(const w of [11,6]){line(735,347,778,237,w===11?I:'#427575',w);line(778,237,710,186,w===11?I:'#427575',w)}
 for(const [x,y] of [[778,237],[710,186]])oval(x,y,8,8,gold)
 path('M634 201L707 235L732 392L467 392Z',grad(660,210,578,396,'#ffdf9177','#ffcb5a03'),0)
 at(682,210,.47,()=>{box(-13,-44,26,25,teal);path('M-45 12Q-30 -45 0 -32Q30 -39 45 12Z','#286a64',3)
 oval(0,12,45,8,gold);oval(0,15,17,9,'#fff9b4',1.5)})
 pool(678,224,93,'#ffe58266','#ffdc6000')
 c.restore()
 // Monitor, folders, mug
 oval(376,387,84,9,'#4d303843',0);box(363,320,27,58,'#324850')
 box(321,375,105,10,'#487178');box(276,244,161,108,'#263e48',10,3)
 box(282,249,146,96,'#467079',8,1.5)
 for(let i=0;i<5;i++)line(311,282+i*6,361,282+i*6,'#233942',3)
 box(393,315,25,16,gold,2,1);line(376,331,376,368,I,4)
 box(452,377,116,17,'#394952')
 for(let i=0;i<10;i++)box(458+10*i,379,7,10,'#91a59b',1,0)
 for(let i=0;i<3;i++)at(678,396-i*7,.06-i*.07,()=>{box(-65,-6,130,12,[wood,red,gold][i],2);box(-58,-4,113,7,paper,1,0)})
 sheet(681,380,-1.2+.03*sin(5*t),.69,true)
 oval(484,370,31,6,'#4a323851',0);oval(506,346,13,13,paper);oval(506,346,8,8,wood,1)
 box(463,323,40,46,paper,9);oval(483,325,19,5,'#663d30',2);box(465,338,36,11,red,1,0)
 for(let i=0;i<2;i++)at(477+i*10,317,0,()=>path('M0 0 q'+(11*sin(4*t+i))+' -9 0 -17 t0 -17',null,2.2,'#fff8de9c'))
}
const {sin,cos,PI}=Math
module.exports={background,desk,tools,location}
