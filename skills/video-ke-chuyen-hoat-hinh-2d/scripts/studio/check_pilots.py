from pathlib import Path
import sys,subprocess as sp,json
from story_plan import choose
from studio_checks import probe
root=Path(sys.argv[1])
intervals={'A':[[0,900,'foot','theo'],[220,789,'support','theo'],[223,789,'grip','lina']],'B':[[0,90,'grip','moc'],[180,461,'grip','moc'],[712,900,'grip','lina']],'C':[[0,900,'foot','sam'],[0,90,'grip','sam'],[750,900,'grip','sam']]}
failed=[]
for tag in 'ABC':
 file=root/('Pilot-'+tag+'.mp4')
 v=next(x for x in probe(file)['streams'] if x['codec_type']=='video')
 assert (v['width'],v['height'],v['nb_frames'],v['avg_frame_rate'])==(1920,1080,'900','30/1')
 src=root/'qa'/(tag+'.json');d=json.loads(src.read_text())
 d['required_contacts']=intervals[tag]
 for i,s in enumerate(d['shots']):
  choose(s);s.update(front=tag=='B' and i in (0,2,8,9),text=[],gaze=("right" if tag!="B" or i<8 else "left"))
  if tag=="B" and i==8:s["reset_reason"]="Mộc quay lại theo tờ giấy"
 p=root/'qa'/tag
 d['audio']={k:str(p/(k+'.wav')) for k in ['music','voice','effects']}
 d['audio']['silence']=json.loads((p/'audio.json').read_text())['silence']
 src.write_text(json.dumps(d,ensure_ascii=False))
 ret=sp.run([sys.executable,str(Path(__file__).resolve().parents[1]/'quality_report.py'),str(src),'--video',str(file),'--out',str(root/('QC-'+tag))])
 if ret.returncode:failed.append(tag)
 sp.run(['ffmpeg','-v','error','-y','-i',str(file),'-vf','fps=1/1.5,scale=256:144,tile=4x5','-frames:v','1',str(root/(tag+'-board.jpg'))],check=True)
if failed:raise SystemExit('review '+str(failed))
