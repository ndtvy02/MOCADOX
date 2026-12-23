"""Common loader for MOCADOX artistic QC. JSON seconds, contact frames at 30 fps."""
from pathlib import Path
import argparse,subprocess as sp,json,re,sys,math,unicodedata,collections
from functools import cached_property
from story_plan import choose,CAM,check_plan
def ff(*args):
 return sp.check_output(['ffmpeg','-nostdin','-v','error',*map(str,args)],timeout=1200)
def probe(p):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
def norm(s):
 return ' '.join(re.findall(r'\w+',unicodedata.normalize('NFC',s).casefold()))
def code(t):
 n=round(30*t);return f'{n//108000:02}:{n//1800%60:02}:{n//30%60:02}:{n%30:02}'
class Review:
 def __init__(self,d,video=None,out=None):
  self.d=d;self.v=video;self.out=out;self.shots=d.get('shots',[]);self.issues=[];self.metrics={}
  if not self.shots: return
  for s in self.shots:
   if 'intent' in s:choose(s)
 def note(self,reason,shot=None,t=None,level='WARN'):
  if t is None:t=(shot or {}).get('start',0)
  if shot is None:shot=next((s for s in self.shots if s['start']<=t<s['end']),{})
  self.issues.append(dict(tool=self.tool,status=level,shot=shot.get('id','episode'),timecode=code(t),issue=reason))
 def skip(self,msg):self.note(msg,level='NOT_RUN')
 @cached_property
 def frames(self):
  import numpy as np
  raw=ff('-i',self.v,'-an','-vf','fps=10,scale=96:54,format=gray','-f','rawvideo','-')
  return np.frombuffer(raw,np.uint8).reshape(-1,54,96)
 def run(self,names):
  status={}
  for n in names:
   self.tool=n;before=len(self.issues)
   try:getattr(self,n)()
   except (ValueError,TypeError,KeyError,IndexError,ImportError,OSError,sp.SubprocessError) as exc:
    self.note('Không thể kiểm tra '+str(exc)[:160],level='FAIL')
   levels=[z['status'] for z in self.issues[before:]]
   status[n]=next((x for x in ['FAIL','WARN','NOT_RUN'] if x in levels),'PASS')
  return dict(status=status,metrics=self.metrics,issues=self.issues,review='REVIEW_REQUIRED')
 def storyboard_coverage(self):
  lines=self.d['lines'];lookup={a['id']:a for a in lines}
  if not lines:
   self.skip('Không có thoại để đối chiếu');return
  if len(lookup)!=len(lines):self.note('Trùng mã lời',level='FAIL')
  if self.d.get('source_text') is not None:
   if ' '.join(self.d['source_text'].split())!=' '.join(' '.join(a['text'] for a in lines).split()):self.note('Thiếu hoặc đổi lời so với nguồn',level='FAIL')
  else:self.skip('Thiếu bản nguồn độc lập để kiểm tra danh sách câu')
  seen=collections.defaultdict(list);prev=0;ids=set()
  for s in self.shots:
   if s['id'] in ids or abs(s['start']-prev)>1/30 or s['end']<=s['start']:self.note('Mã shot hoặc biên dựng sai',s,level='FAIL')
   ids.add(s['id']);prev=s['end']
   if not s.get('action','').strip():self.note('Thiếu hành động',s,level='FAIL');continue
   for k in s['line_ids']:
    if k not in lookup:self.note('Mã thoại lạ '+k,s,level='FAIL')
    seen[k].append(s)
  for k,a in lookup.items():
   if not seen[k]:self.note('Chưa minh họa '+k+' '+a['text'][:60],t=a.get('start',0),level='FAIL');continue
   if 'start' not in a or 'end' not in a:self.note('Chưa có mốc VO '+k,seen[k][0],level='NOT_RUN');continue
   cursor=a['start']
   for s in seen[k]:
    if s['start']>cursor+1/30:break
    cursor=max(cursor,s['end'])
   if cursor<a['end']-1/30:self.note('Hình chưa phủ hết câu '+k,t=cursor,level='FAIL')
  if 'hook' in self.d:
   for key in check_plan(self.d):self.note('Chưa hoàn thành '+key,level='FAIL')
 def dialogue_audit(self):
  lines=self.d['lines']
  if not lines:return self.skip('Pilot không có lời')
  stems=collections.Counter();counts=collections.Counter()
  for a in lines:
   words=norm(a['text']);prefix=' '.join(words.split()[:3]);t=a.get('start',0)
   stems[prefix]+=1
   def flag(m):self.note(a['id']+' '+m,t=t)
   if len(prefix.split())==3 and stems[prefix]>=3:flag('Mở câu lặp '+prefix)
   for s in ['các bạn thấy quen không','cơ mà','nói cách khác','nếu là tôi','bây giờ giả sử']:
    if ' '+s+' ' in ' '+words+' ':flag('Xem lại câu đệm “'+s+'”')
   counts['delivery']+=len(re.findall(r'\b(?:shipper|ship hàng|đặt xe|giao hàng hiện đại)\b',words))
   if counts['delivery']>1 and re.search('shipper|ship hàng|đặt xe|giao hàng hiện đại',words):flag('Lặp so sánh giao nhận hiện đại')
 def visual_repetition(self):
  if not self.v or len(self.shots)<2:return self.skip('Cần video và nhiều shot')
  import numpy as np
  history=[]
  for s in self.shots:
   k=int(5*(s['start']+s['end']));x=self.frames[k].astype('float32')
   tile=x.reshape(9,6,16,6).mean((1,3))
   for prior,y in reversed(history[-20:]):
    if np.abs(tile-y).mean()<5 and not s.get('callback'):
     self.note('Bố cục gần '+prior['id'],s);break
   history.append((s,tile))
 def motion_audit(self):
  if not self.v:return self.skip('Cần MP4')
  import numpy as np
  data=np.abs(np.diff(self.frames.astype('int16'),axis=0))
  movement=(data>7).mean((1,2))
  still=0
  for k,val in enumerate(movement):
   still=still+1 if val<.003 else 0
   if still==12:self.note('Kiểm tra khoảng gần tĩnh ≥1,2 giây',t=(k-11)/10)
  self.metrics['low_motion_pct']=round(float((movement<.003).mean()*100),2)
  if self.shots and abs(len(self.frames)/10-self.d['duration'])>.11:self.note('Video lệch thời lượng',level='FAIL')
 def contact_audit(self):
  data=self.d.get('contacts',[])
  if not data:return self.skip('Thiếu tọa độ thực và đích')
  peaks={};anchors={};observed=set()
  for q in data:
   if q['kind']=='reach':continue
   f=q['frame'];p=q['point'];target=q['target']
   if not 0<=f<self.d['duration']*30 or len(p)!=2 or len(target)!=2 or not all(map(math.isfinite,p+target)):raise ValueError('invalid contact sample')
   key=(q['kind'],q['who']);observed.add((f,*key))
   e=math.dist(p,target)
   if key[0]=='foot':
    plant=key+(q['plant'],)
    e=max(e,math.dist(p,anchors.setdefault(plant,p)))
   if key not in peaks or e>peaks[key][0]:peaks[key]=(e,f)
  if not peaks:return self.skip('Không có tiếp xúc đo được')
  for (kind,who),(e,f) in peaks.items():
   self.metrics[kind+'_'+who]=round(e,4)
   if e>self.d.get('tolerance',2):self.note(f'{kind} {who} lệch {e:.1f} đơn vị cảnh',t=f/30,level='FAIL')
  for a,b,k,w in self.d.get('required_contacts',[]):
   missing=[i for i in range(a,b) if (i,k,w) not in observed]
   if missing:self.note('Thiếu mẫu '+w+' '+k,t=missing[0]/30,level='FAIL')
  if not self.d.get('required_contacts'):self.skip('Chưa khai báo khoảng tiếp xúc bắt buộc')
 def camera_audit(self):
  if not self.shots:return self.skip('Chưa có shot')
  front=zoom=0
  for s in self.shots:
   m=s.get('move','static');cam=s.get('camera')
   if cam not in CAM.values():self.note('Góc máy chưa xác định',s,level='FAIL')
   if m!='static' and not s.get('reason','').strip():self.note('Máy chạy thiếu lý do',s,level='FAIL')
   zoom=zoom+1 if 'zoom' in m.lower() else 0
   front=front+1 if s.get('front') else 0
   if zoom>=2:self.note('Zoom liên tiếp',s)
   if front>=3:self.note('Chính diện liên tiếp',s)
   if s.get('intent') and CAM[s['intent']]!=cam and not s.get('reason'):self.note('Góc máy khác mục đích, cần giải thích',s)
  if not all('front' in s for s in self.shots):self.skip('Thiếu hướng máy trong shot list')
 def continuity_audit(self):
  if len(self.shots)<2:return self.skip('Cần ít nhất hai shot')
  for a,b in zip(self.shots,self.shots[1:]):
   if b.get('reset_reason'):continue
   for k in ['axis','direction','gaze']:
    if k in a and k in b and a[k]!=b[k]:self.note('Đứt liên tục '+k,b)
   for key,p in a.get('exit',{}).items():
    if key not in b.get('entry',{}):continue
    prev=a.get('previous',{}).get(key,p)
    predicted=[2*v-u for u,v in zip(prev,p)]
    if min(math.dist(x,b['entry'][key]) for x in [p,predicted])>self.d.get('continuity_tolerance',8):self.note('Nhảy vị trí '+key,b)
  if not all(all(k in s for k in ('entry','exit','axis','direction','gaze')) for s in self.shots):self.skip('Thiếu tọa độ hoặc trục nhìn, cần xem tay')
 def mobile_preview(self):
  if not self.v:return self.skip('Cần video')
  if not self.out:return self.skip('Thiếu thư mục xuất')
  self.out.mkdir(exist_ok=True,parents=True)
  file=self.out/'phone.mp4'
  if file.resolve()==Path(self.v).resolve():raise ValueError('input collision')
  ff('-y','-i',self.v,'-vf','scale=480:270','-c:v','libx264','-crf','23','-ac','1','-movflags','+faststart',file)
  for s in self.shots:
   for x in s.get('text',[]):
    if x['height']<40 or x['contrast']<4.5 or min(x['bounds'][:2])<0 or x['bounds'][2]>1920 or x['bounds'][3]>1080:self.note('Rà chữ trên màn nhỏ',s)
  self.metrics['phone']=str(file)
  if not all('text' in s for s in self.shots):self.skip('Chưa khai báo vùng chữ để đo. Xem MP4 thu nhỏ.')
 def audio_audit(self):
  import numpy as np
  a=self.d.get('audio',{})
  if self.v:
   if not any(x['codec_type']=='audio' for x in probe(self.v)['streams']):return self.note('Video mất âm thanh',level='FAIL')
   log=sp.run(['ffmpeg','-nostdin','-hide_banner','-nostats','-i',str(self.v),'-vn','-af','loudnorm=I=-15:TP=-1.5:LRA=9:print_format=json','-f','null','-'],stderr=sp.PIPE,check=True,text=True).stderr
   l=json.loads(log[log.rfind('{'):]);lu,peak=float(l['input_i']),float(l['input_tp'])
   if not math.isfinite(lu):return self.note('Không đo được âm thanh',level='FAIL')
   self.metrics.update(lufs=lu,peak=peak)
   if not -16<=lu<=-14 or peak>-1:self.note('Âm lượng hoặc true peak ngoài chuẩn',level='FAIL')
   stereo=np.frombuffer(ff('-i',self.v,'-vn','-ac','2','-ar','8000','-f','f32le','-'),'<f4').reshape(-1,2)
   if np.mean(stereo.mean(axis=1)**2)<.15*np.mean(stereo**2):self.note('Suy hao khi gộp mono',level='FAIL')
  if not a:return self.skip('Thiếu stem')
  def rms(file):
   x=np.frombuffer(ff('-i',file,'-vn','-ac','1','-ar','8000','-f','f32le','-'),'<f4')
   return 10*np.log10(1e-12+np.mean(x[:len(x)//400*400].reshape(-1,400)**2,axis=1))
  m=rms(a['music']);v=rms(a['voice']);e=rms(a['effects'])
  if not len(m)==len(v)==len(e) or abs(len(m)/20-self.d['duration'])>.06:raise ValueError('stem duration mismatch')
  if not np.any(v>-43):self.skip('Không có lời để đo độ rõ')
  else:
   mask=(v>-43)&(m>v-8)
   for k in np.where(mask&~np.r_[False,mask[:-1]])[0]:self.note('Nhạc gần hoặc lấn giọng',t=float(k)/20)
  for start,end in a.get('silence',[]):
   lo,hi=math.ceil(start*20),int(end*20)
   if not 0<=lo<hi<=len(m):raise ValueError('pause bounds')
   if max(m[lo:hi].max(),e[lo:hi].max())>-45:self.note('Khoảng nghỉ còn nhạc hoặc SFX',t=start)
TOOLS=['storyboard_coverage','visual_repetition','motion_audit','contact_audit','camera_audit','continuity_audit','dialogue_audit','audio_audit','mobile_preview']
def cli(name):
 p=argparse.ArgumentParser();p.add_argument('plan',type=Path);p.add_argument('--video',type=Path);p.add_argument('--out',type=Path);args=p.parse_args()
 d=json.loads(args.plan.read_text());out=args.out or args.plan.parent/('qc-'+args.plan.stem)
 result=Review(d,args.video,out).run(TOOLS if name=='quality_report' else [name])
 out.mkdir(exist_ok=True,parents=True)
 (out/(name+'.json')).write_text(json.dumps(result,indent=2,ensure_ascii=False,allow_nan=False))
 rows=['# '+name,'',' | '.join(k+' '+v for k,v in result['status'].items()),'','|Shot|TC 30fps|Mức|Kiểm tra|Ghi chú|','|---|---|---|---|---|']
 for z in sorted(result['issues'],key=lambda i:i['timecode']):rows.append('|{shot}|{timecode}|{status}|{tool}|{issue}|'.format(**z))
 (out/(name+'.md')).write_text('\n'.join(rows)+'\n')
 print(json.dumps(result['status']))
 if 'FAIL' in result['status'].values():sys.exit(1)
