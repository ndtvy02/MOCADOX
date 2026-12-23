import json,sys,unittest,copy,tempfile,subprocess as sp
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from studio_checks import Review
from story_plan import draft,check_plan,choose,CAM,GAGS
from studio_gate import require_pilots
from sound_library import duck,MUSIC,FX
import numpy as np
class Studio(unittest.TestCase):
 def setUp(self):
  self.d=draft('Cơ mà. Bây giờ giả sử… Mộc hiểu ra.')
  for i,s in enumerate(self.d['lines']):
   s.update(start=i,end=i+1)
   self.d['shots'].append(dict(id=str(i),start=i,end=i+1,intent='body',action='nhìn',line_ids=[s['id']],front=False))
 def test_editor(self):
  self.assertEqual(len(GAGS),10);self.assertEqual(len(CAM),12);self.assertEqual(len(self.d['arc']),8)
  self.assertTrue(check_plan(self.d))
  self.assertEqual([a['end'] for a in self.d['hook']],[3,8,15,25,30])
  self.assertEqual(len(Review(self.d).run(['dialogue_audit'])['issues']),2)
 def test_timing(self):
  self.d.pop('hook')
  def status():return Review(self.d).run(['storyboard_coverage'])['status']['storyboard_coverage']
  self.assertEqual(status(),'PASS');self.d['lines'][1]['end']=2.1;self.assertEqual(status(),'FAIL')
  self.d['shots'][1]['line_ids']=[]
  self.assertEqual(status(),'FAIL')
 def test_camera(self):
  for intent in CAM:self.assertEqual(choose(dict(intent=intent))['camera'],CAM[intent])
  for s in self.d['shots']:s.update(front=True,move='zoom',axis=s['id'],gaze=1)
  r=Review(self.d).run(['continuity_audit','camera_audit'])
  self.assertEqual(r['status']['camera_audit'],'FAIL');self.assertEqual(r['status']['continuity_audit'],'WARN')
  self.assertTrue(any('Zoom' in z['issue'] for z in r['issues']))
 def test_contacts(self):
  self.d.update(contacts=[dict(kind='foot',plant=1,frame=i,point=[i*7,0],target=[i*7,0],who='sam') for i in range(2)],required_contacts=[[0,3,'foot','sam']])
  self.assertEqual(len(Review(self.d).run(['contact_audit'])['issues']),2)
 def test_duck(self):
  signal=np.zeros((48000,2));signal[14000:27000]=.2
  env=duck(signal);self.assertGreater(env[0],.9);self.assertLess(env[17000],.3);self.assertGreater(env[-1],.9)
  self.assertEqual(len(MUSIC),8);self.assertEqual(len(FX),8)
 def test_video(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp)/'still.mp4'
   sp.run(['ffmpeg','-v','error','-f','lavfi','-i','color=blue:s=320x180:r=30:d=3','-c:v','libx264',str(p)],check=True)
   self.d['duration']=3
   for s in self.d['shots']:s['text']=[dict(height=19,contrast=3,bounds=[0,1,20,50])]
   r=Review(self.d,p,Path(tmp)).run(['visual_repetition','motion_audit','mobile_preview','audio_audit'])
   self.assertEqual(list(r['status'].values()),['WARN','WARN','WARN','FAIL'])
 def test_missing_review(self):
  with self.assertRaises((KeyError,ValueError)):require_pilots(Path('.'),{})
 def test_audio(self):
  from sound_library import save
  with tempfile.TemporaryDirectory() as tmp:
   p=Path(tmp)/'loud.wav';save(p,np.full(48000,.15))
   self.d.update(duration=1,audio=dict(voice=p,music=p,effects=p,silence=[[.1,.4]]))
   r=Review(self.d).run(['audio_audit'])
   self.assertEqual(len(r['issues']),2)
if __name__=='__main__':unittest.main()
