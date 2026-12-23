"""Offline original synthesized cues. 48 kHz, sample-based mix, immutable input."""
from pathlib import Path
import wave,json,hashlib,sys,subprocess as sp
import numpy as np
R=48000
MUSIC={
 'Curious Comedy':(120,62,[0,4,7,11,9,4,2,7],[0,5,-2,7],.16),
 'Historical Mystery':(80,57,[0,3,7,10,7,5,3,2],[0,-2,-4,-5],.68),
 'Investigation':(100,52,[0,7,3,7,0,6,3,2],[0,0,5,-2],.22),
 'Light Comedy':(120,65,[0,7,4,2,9,7,4,0],[0,5,7,0],.27),
 'Absurd Situation':(96,53,[0,12,1,7,6,3,8,11],[0,1,6,0],.2),
 'Suspense':(144,47,[0,1,0,7,0,1,3,1],[0,0,-2,1],.31),
 'Emotional Reflection':(72,60,[7,12,11,7,4,9,7,2],[0,-3,5,7],.9),
 'Grand Reveal':(120,60,[0,4,7,12,14,16,19,24],[0,5,7,12],.47)}
FX={'steps':['wood','stone','splash'],'cloth':['coat','sleeve'],'paper':['page','throw','crumple'],'impact':['metal','timber','ceramic'],'ambience':['rain','wind','stream'],'prop':['drawer','bell'],'reaction':['ting','boing'],'transition':['wipe','swish']}
def save(p,x):
 x=np.asarray(x)
 if x.ndim==1:x=np.column_stack([x,x])
 with wave.open(str(p),'wb') as f:
  f.setparams((2,2,R,0,'NONE','NONE'));f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def load(p):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(p),'-ar',str(R),'-ac','2','-f','f32le','-']),'<f4').reshape(-1,2)
def song(spec):
 bpm,key,notes,chords,decay=spec
 beat=60/bpm;n=round(32*beat*R);x=np.zeros((n,2))
 for i in range(64):
  chord=chords[(i//8)%4]
  for bass in ([False,True] if i%4==0 else [False]):
   pitch=key+chord+(-12 if bass else notes[(i+(2 if i>=32 else 0))%8])
   freq=440*2**((pitch-69)/12);dur=beat*1.7 if bass else decay
   t=np.arange(int(dur*R))/R;w=2*np.pi*freq*t
   env=(1-np.exp(-t*170))*np.exp(-4*t/dur)*np.minimum(1,(dur-t)*80)
   tone=(np.sin(w+.35*np.sin(w*2)*env)+.21*np.sin(2*w)+.09*np.sin(3*w))*env
   if not bass and i%8 in [3,6] and bpm<110:continue
   pan=0 if bass else .17*np.sin(i*1.7)
   x[(round(i*beat*R/2)+np.arange(len(t)))%n]+=tone[:,None]*np.array([1+pan,1-pan])*(.8 if bass else 1 if i%4==0 else .64)
 return x
def fx(group,name,seed):
 rng=np.random.default_rng(seed);ambient=group=='ambience'
 t=np.arange(int(R*(6 if ambient else 1.4)))/R;noise=rng.normal(size=len(t))
 def smooth(n):return np.convolve(noise,np.ones(n)/np.sqrt(n),'same')
 def ring(f,d):return np.sin(2*np.pi*f*t)*np.exp(-t*d)
 if ambient:
  x={'rain':smooth(4)+.2*noise,'wind':smooth(260)*(.65+.26*np.sin(3*t)),'stream':smooth(31)+.18*smooth(5)}[name]
  for k in range(78 if name!='wind' else 0):
   a=rng.integers(len(t)-4000);f=rng.uniform(440,2200);x[a:a+4000]+=.33*ring(f,55)[:4000]
 elif group in ('cloth','paper','transition') or name in ('drawer','splash'):
  d={'coat':.4,'sleeve':.19,'page':.35,'throw':.49,'crumple':.6,'drawer':.63,'wipe':.37,'swish':.24,'splash':.42}[name]
  x=(smooth(4 if group=='paper' else 33)+.16*noise)*np.sin(np.pi*np.minimum(1,t/d))**2
  if name in ['crumple','page','drawer']:x*=.25+np.sin(t*(48 if name=='crumple' else 24))**6
  if name=='drawer':x+=np.roll(ring(97,29),int(.6*R))
 elif name=='boing':x=np.sin(2*np.pi*215*t+13*np.sin(t*37))*np.exp(-5*t)
 else:
  f={'wood':109,'stone':189,'metal':675,'timber':139,'ceramic':937,'bell':1150,'ting':1480}[name]
  d=32 if f<200 else 4
  x=ring(f,d)+.41*ring(f*2.67,d*1.6)+.15*noise*np.exp(-92*t)
  if group=='steps':x+=.65*np.roll(x,int(.068*R))
 return x*np.minimum(t*500,1)*np.minimum((t[-1]-t)*100,1)
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def build(root):
 root.mkdir(exist_ok=True,parents=True);manifest=json.loads((root/'rights.json').read_text()) if (root/'rights.json').exists() else {}
 for i,(g,k) in enumerate([('music',k) for k in MUSIC]+[(g,k) for g in FX for k in FX[g]]):
  p=root/(k+'.wav')
  if not p.exists():
   x=song(MUSIC[k]) if g=='music' else fx(g,k,i)
   save(p,x*.78/max(abs(x).max(),.001))
  else:
   prior=json.loads((root/'rights.json').read_text())[k]
   if prior['sha256']!=digest(p):raise ValueError('modified asset '+k)
  manifest[k]=dict(group=g,file=p.name,sha256=digest(p),source='sound_library.py v1 / synthesized locally, no external samples',rights='internal original synthesis',commercial_review='pending')
  (root/'rights.json').write_text(json.dumps(manifest,indent=2))
 return manifest
def duck(vo,music=None):
 # 20 ms windows with 80 ms look-ahead, 300 ms recovery
 n=len(vo);r=R//50
 env=np.sqrt(np.mean(np.pad(vo,((0,(-n)%r),(0,0))).reshape(-1,2*r)**2,axis=1))
 g=np.where(env>.007,.23,1.)
 if music is not None:
  bed=np.sqrt(np.mean(np.pad(music,((0,(-n)%r),(0,0))).reshape(-1,2*r)**2,axis=1))
  g=np.minimum(g,np.where(env>.006,.22*env/np.maximum(.0001,bed),1.))
  g=np.minimum.reduce([np.roll(np.pad(g,2,mode='edge'),j)[2:-2] for j in range(-2,3)])
 for i in range(len(g)-2,-1,-1):g[i]=min(g[i],g[i+1]+.18)
 for i in range(1,len(g)):g[i]=min(g[i],g[i-1]+.052)
 return np.interp(np.arange(n),np.arange(len(g))*r,g)
def mix(root,plan,out):
 out.mkdir(exist_ok=True,parents=True);n=round(plan['duration']*R)
 catalog=json.loads((root/'rights.json').read_text())
 cache={}
 def get(k):
  if k not in cache:
   info=catalog[k];p=root/info['file']
   if info['sha256']!=digest(p):raise ValueError('asset checksum '+k)
   cache[k]=load(p)
  return cache[k]
 vo=np.zeros((n,2),np.float32);music=np.zeros_like(vo);effects=np.zeros_like(vo)
 if plan.get('vo'):
  x=load(plan['vo'])
  if len(x)>n:raise ValueError('VO longer than timeline, never truncate')
  vo[:len(x)]=x
 for a,b,k,gain in plan['music']:
  lo,hi=round(R*a),round(R*b)
  if not 0<=lo<hi<=n:raise ValueError('music timing')
  idx=np.arange(hi-lo);x=get(k)
  env=np.minimum(1,np.minimum(idx,len(idx)-1-idx)/(.45*R))
  music[lo:hi]+=x[idx%len(x)]*(gain*env[:,None])
 music*=duck(vo,music)[:,None]
 for a,k,gain in plan['fx']:
  i=round(R*a)
  if not 0<=i<n:raise ValueError('cue outside timeline')
  x=get(k)[:n-i];effects[i:i+len(x)]+=gain*x
 for a,b in plan.get('silence',[]):
  i,j=round(a*R),round(b*R);r=min(i,n-j,round(.035*R))
  if not 0<=i<j<=n:raise ValueError('pause')
  for bus in (music,effects):
   bus[i:j]=0
   if r:
    bus[i-r:i]*=np.linspace(1,0,r)[:,None];bus[j:j+r]*=np.linspace(0,1,r)[:,None]
 total=music+effects+vo
 gain=min(1,.86/max(.001,abs(total).max()))
 for name,bus in [('voice',vo),('music',music),('effects',effects),('mix',total)]:save(out/(name+'.wav'),gain*bus)
 sp.run(['ffmpeg','-loglevel','error','-y','-i',str(out/'mix.wav'),'-af','pan=mono|c0=0.5*c0+0.5*c1,highpass=f=250,lowpass=f=5200',str(out/'phone.wav')],check=True)
if __name__=='__main__':
 root=Path(sys.argv[1])
 if len(sys.argv)==2:print(len(build(root)),'cues')
 else:mix(root,json.loads(Path(sys.argv[2]).read_text()),Path(sys.argv[3]))
