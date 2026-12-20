// Render a diagnostic pose pass with the original, hash-checked Hair-v2 module.
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process')
const [root,out]=process.argv.slice(2),data=JSON.parse(fs.readFileSync(0,'utf8')),s=data.shot,f=data.format
if(data.quality!=='proxy'||!s.cast.length)throw Error('Pose proxy only')
const bundle=path.resolve(__dirname,'../../../bundle')
const {createCanvas}=require(require.resolve('@napi-rs/canvas',{paths:[path.resolve('EP001'),process.cwd(),bundle]}))
const localDraw=path.resolve('01_NHAN_VAT/hair-v2/draw.cjs')
const {character}=require(fs.existsSync(localDraw)?localDraw:path.join(bundle,'01_NHAN_VAT/hair-v2/draw.cjs'))
const cv=createCanvas(f.width/2,f.height/2),ctx=cv.getContext('2d'),dir=path.dirname(out)
const n=s.end_frame-s.start_frame
for(let i=0;i<n;i++){
 ctx.fillStyle='#F5EFD8';ctx.fillRect(0,0,cv.width,cv.height)
 ctx.fillStyle='#225851';ctx.font='bold 18px Arial';ctx.fillText('POSE TEST   /   '+s.shot_id+'   /   '+(i+s.start_frame),25,35)
 s.cast.forEach((actor,j)=>{
  const keys=actor.key_poses,frame=s.start_frame+i
  if(!keys?.length)throw Error('missing key poses')
  const a=keys.filter(x=>x.frame<=frame).at(-1)||keys[0],b=keys.find(x=>x.frame>frame)||a
  const u=Math.max(0,(frame-a.frame)/Math.max(1,b.frame-a.frame)),mix=k=>(a[k]||0)+((b[k]||0)-(a[k]||0))*u*u*(3-2*u)
  ctx.save();ctx.translate(cv.width*(j+1)/(s.cast.length+1),cv.height*.44);ctx.scale(Math.min(cv.height/370,cv.width/(s.cast.length+1)/216),Math.min(cv.height/370,cv.width/(s.cast.length+1)/216))
  character(ctx,actor.character_id.toLowerCase(),mix('angle'),{left:mix('left'),right:mix('right'),blink:mix('blink'),expression:a.expression})
  ctx.restore()
 })
 fs.writeFileSync(path.join(dir,i+'.png'),cv.toBuffer('image/png'))
}
const proc=spawnSync('ffmpeg',['-v','error','-framerate',f.fps_num+'/'+f.fps_den,'-i',path.join(dir,'%d.png'),'-c:v','libx264','-pix_fmt','yuv420p',out],{stdio:'inherit'})
if(proc.status!==0)process.exit(1)
