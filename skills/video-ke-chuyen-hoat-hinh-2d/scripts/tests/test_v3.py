import unittest,sys,copy,wave
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from validate_episode import *
from validate_sync import onset,place
from alignment import align
from render_or_resume import cached,render
from qa_report import media,levels,review_gate,qa
from init_v3 import init
from preflight import preflight
def fixture(r):
    shutil.copytree("01_NHAN_VAT/hair-v2",r/"references/hair-v2",ignore=shutil.ignore_patterns("*.zip"))
    (r/'story').write_text('Gold returns')
    with wave.open(str(r/'test.wav'),'wb') as w:
        w.setparams((1,2,48000,0,'NONE',''));w.writeframes(b'\0\0'*2000+b'\0\x21'*46000)
    init(r,'EP099','vi-long',[('script','story'),('vo','test.wav')],{'frames':9000})
    d=load(r);cfg=d['episode'];ids=['S%02d'%i for i in range(1,43)]
    cfg.update(scene_ids=ids,chapters=[dict(chapter_id='C',scene_ids=ids,start_frame=0,end_frame=9000)])
    cfg['locks']['scene_ids_expected']=42
    (r/'rights').write_text('Synthetic fixture only')
    for i in range(3):
        name=str(i);(r/name).write_text('test'+name)
        d['asset-manifest'].append(dict(asset_id=name,kind='fixture',version='1',relative_path=name,origin='fixture',source_or_author='tests',license_status='cleared',license_evidence='rights',layer_role='fx',sha256=sha(r/name),approved_reference=True,dependencies=[],usage_shot_ids=[],lifecycle_status='approved'))
    for i,s in enumerate(ids):
        cfg['beats'].append(dict(beat_id=s,scene_id=s,intent='inspect'))
        d['shot'].append(dict(shot_id=s,beat_id=s,scene_id=s,chapter_id='C',start_frame=i*210,end_frame=(i+1)*210 if i<41 else 9000,visual_type='ENV' if i<30 else 'EXPLAIN' if i<39 else 'BRAND',environment=dict(location_id='museum',time_of_day='day',foreground_id='0',midground_id='1',background_id='2'),story=dict.fromkeys('objective obstacle action reaction change focal_subject'.split(),'inspect'),camera=dict.fromkeys('size angle primary_camera_tag easing cut_reason'.split(),'wide'),cast=[],state_in={},state_out={},asset_ids=['0','1','2'],event_ids=[],text_overlays=[],narration_word_ids=[],transition_out=dict(kind='cut',duration_frames=0)))
    for i,w in enumerate(['Gold','returns']):
        d['words'].append(dict(word_id=w,token_original=w,start_sample=i*48000,end_sample=(i+1)*48000,confidence=1,verified=True,source='fixture',timeline_offset=0))
        d['captions'].append(dict(cue_id=w,word_ids=[w],text=w,start_frame=i*60,end_frame=i*60+30))
    d['shot'][0]['narration_word_ids']=['Gold','returns']
    d['events']=[dict(event_id='snap',shot_id='S18',event_type='impact',absolute_frame=3626,target='1',state_before='taut',state_after='broken',visual_marker='break',required_sfx=['q'])]
    d['shot'][17]['event_ids']=['snap']
    d['cue-sheet']=[dict(cue_id='q',event_id='snap',asset_id='1',stem='foley',sync_requirement='impact',placement_sample=5801360,source_onset_samples=240,intended_offset_samples=0,gain_db=-8)]
    return d
class Tests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory();self.addCleanup(self.tmp.cleanup)
        self.r=Path(self.tmp.name);self.d=fixture(self.r);self.s=self.d['shot'];self.q=self.d['cue-sheet'][0]
    def ok(self,mode='draft'):return validate(self.r,self.d,mode)
    def release_fixture(self):
        self.d['episode']['status']='locked'
        for sh in self.s:
            sh['time_status']='verified';sh['camera'].update(start_transform={},end_transform={})
        for a in self.d['asset-manifest']:a['usage_shot_ids']=[sh['shot_id'] for sh in self.s]
        self.d['events']=[];self.d['cue-sheet']=[];self.s[17]['event_ids']=[]
        self.d['captions'][1].update(start_frame=30,end_frame=60)
    def bad(self,mode='draft'):
        with self.assertRaises((ValueError,KeyError,FileNotFoundError)):self.ok(mode)
    def test01(self):
        self.assertEqual(profile()['format']['language'],'en');self.assertEqual(profile('vi-long')['format']['frames'],32400);self.assertEqual(profile('shorts')['format']['width'],1080)
    def test02(self):
        self.ok()
        for n in [209,211,210.1,False]:self.s[1]['start_frame']=n;self.bad()
    def test03(self):
        self.s[1]['shot_id']='S01';self.bad();self.s[1]['shot_id']='S02';self.s[1]['event_ids']=['x'];self.bad();self.s[1]['event_ids']=[]
        self.d['asset-manifest'][0]['relative_path']='../x';self.bad()
    def test04(self):
        import intro
        self.ok();intro.check(T.parent/intro.NAME)
        for name in ['story','test.wav']:
            p=self.r/name;data=p.read_bytes();p.write_text('changed');self.bad();p.write_bytes(data)
        with self.assertRaises(ValueError):intro.check(self.r/'story')
    def test05(self):
        with self.assertRaises(FileNotFoundError):hair(self.r)
        self.release_fixture();self.ok('release')
        self.d['asset-manifest'][0]['license_status']='unknown';self.bad('release')
    def test06(self):
        self.ok();self.s.pop(4);self.bad()
    def test07(self):
        self.ok();self.q['placement_sample']=3738*1600;self.bad()
    def test08(self):
        self.q['source_onset_samples']=onset(self.r/'test.wav',48000)
        self.assertEqual(self.q['source_onset_samples'],2000)
        self.q['placement_sample']=place(self.d['events'][0],self.q,self.d['episode']['format']);self.ok()
        self.q['placement_sample']=5801600;self.bad()
        self.assertEqual(clock(dict(audio_sample_rate=48000,fps_num=30000,fps_den=1001)),Fraction(8008,5))
    def test09(self):
        r=dict(reveal_id='R',anchor_word_id='returns',anchor_edge='end',min_delay_frames=0,tracks=[])
        self.d['reveals']=[r];self.ok()
        for kind in ['text','visual','caption','sfx','music','expression']:
            r['tracks']=[dict(kind=kind,frame=59)];self.bad();r['tracks'][0]['frame']=60;self.ok()
        self.d['captions'][1]['start_frame']=50;self.bad()
    def alignment(self,cmd):
        return align([dict(id=x,offset=i*10,length=12,expected=[x]) for i,x in enumerate('ab')],list('ab'),[sys.executable,'-c',cmd],self.r/'state/chunks.json',timeout=.25,backoff=0)
    def test10(self):
        cmd="""import json,sys
q=json.load(sys.stdin)
x='a' if len(q)==2 else q[0]['id']
print(json.dumps({x:[dict(token=x,start=0,end=8)]}))"""
        result=self.alignment(cmd);self.assertEqual(result['attempts'],dict(a=1,b=2));self.assertEqual(result['words'][1]['start'],10);self.assertEqual(self.alignment(cmd)['status'],'REVIEW_REQUIRED')
    def test11(self):
        a=self.alignment('import time;time.sleep(1)');self.assertEqual(a['status'],'BLOCKED');self.assertEqual(a['attempts']['a'],3)
    def test12(self):
        def fail(p):p.write_text('partial');raise KeyboardInterrupt
        def job(n,k,fn=lambda p:p.write_text('ok')):return cached(self.r,n,k,fn,lambda p:check(p.read_text()=='ok','bad'))
        with self.assertRaises(KeyboardInterrupt):job('a',1,fail)
        p=job('a',1);job('b',1);self.assertEqual(job('a',1,fail),p);p.write_text('bad');job('a',1);self.assertNotEqual(job('a',2),p);job('b',1,fail)
    def test13(self):
        r=self.ok();self.assertEqual(r['ratios']['ENV'],.7);self.assertIn('repeated layout S03',r['warnings'])
    def test14(self):
        u=dict(anchor=[0,0],actual=[3,4]);self.s[0]['contacts']=[dict(samples=[u])];self.ok();u['actual']=[6,0];self.bad();self.s[0]['contacts']=[{}];self.assertIn('NOT_RUN contact S01',self.ok()['warnings'])
    def test15(self):
        file=self.r/'probe.mp4';f=profile(frames=30)['format']
        args=['ffmpeg','-v','error','-f','lavfi','-i','color=c=green:s=1920x1080:r=30:d=1','-f','lavfi','-i','sine=frequency=330:sample_rate=48000:duration=1','-ac','2','-c:a','aac','-c:v','libx264','-movflags','+faststart']
        run(args+[file]);m=media(file,f);self.assertLess(m['lufs'],0)
        with self.assertRaises(ValueError):media(file,dict(f,width=10))
        run(args+['-an',self.r/'silent.mp4'])
        with self.assertRaises(ValueError):media(self.r/'silent.mp4',f)
    def test16(self):
        t=profile()['targets'];levels(dict(lufs=-15,peak=-1),t)
        for i,p in [(-22,-2),(-15,-.1)]:
            with self.assertRaises(ValueError):levels(dict(lufs=i,peak=p),t)
    def test17(self):
        self.s[0]['text_overlays']=[dict(text='hello',start_frame=1,end_frame=2,width_px=1920)];self.assertIn('overflow S01',self.ok()['warnings'])
    def test18(self):
        self.release_fixture();self.ok('release')
        self.d['asset-manifest'][0]['origin']='placeholder';self.assertIn('TEMP 0',self.ok('pilot')['warnings']);self.bad('release')
    def test19(self):
        r=read(self.r/'qa/review.json');self.assertEqual(r['passes']['silent']['status'],'NOT_RUN')
        with self.assertRaises(KeyError):review_gate(self.r,r)
    def test20(self):
        r=read(self.r/'qa/review.json');r['issues']=[dict(severity='major',status='open')]
        with self.assertRaises(ValueError):review_gate(self.r,r)
        self.assertEqual(qa(self.r,self.r/'missing')['release_status'],'BLOCKED')
    def test21(self):
        self.d['episode']['locks'].pop('scene_ids_expected');self.d['episode']['format']['frames']=32400;self.s[-1]['end_frame']=32400;self.d['episode']['chapters'][0]['end_frame']=32400
        self.s[0]['story']['objective']='Tìm hiểu tiền vỏ sò';self.ok()
    def test22_pcm_srt(self):
        from audio_tools import isolate,srt
        f=profile(frames=75)['format']
        info=isolate(self.r/'test.wav',self.r/'placed.wav',dict(absolute_frame=30),self.q,f)
        self.assertEqual(info['isolated_onset'],48000)
        self.assertIn('00:00:02,000',srt(self.d['captions'],f))
        with self.assertRaises(ValueError):isolate(self.r/'test.wav',self.r/'short.wav',dict(absolute_frame=0),self.q,f)
    def test23_state(self):
        prop=self.d['asset-manifest'][1];prop.update(states=['taut','broken'],transitions=[['taut','broken']]);self.ok()
        prop['transitions']=[];self.bad()
    def test24_hierarchy(self):
        self.d['episode']['chapters'][0]['end_frame']=9001;self.bad()
    def test25_cache_cycle(self):
        self.d['asset-manifest'][1]['dependencies']=['1'];self.bad()
    def test26_schema(self):
        import jsonschema
        for p in T.glob('*.schema.json'):jsonschema.Draft202012Validator.check_schema(read(p))
    def test27_release_caption(self):
        self.release_fixture();self.ok('release');self.d['captions'][1]['start_frame']=40;self.bad('release')
    def test28_badprovider(self):
        self.assertEqual(self.alignment('raise RuntimeError()')['status'],'BLOCKED')
    def test29_overlap(self):
        result=align([dict(id=k,offset=i*5,length=10,expected=['x']) for i,k in enumerate('ab')],['x'],[sys.executable,'-c',"import json;print(json.dumps({k:[dict(token='x',start=0,end=10)] for k in 'ab'}))"],self.r/'state/o.json')
        self.assertEqual(len(result['words']),1)
    def test30_malformed(self):
        self.s[0]['start_frame']='0';self.bad()
    def test31_assembly(self):
        from master import premix,assemble,STEMS
        f=profile(frames=30,width=320,height=180)['format'];r=self.r
        for stem in STEMS:
            with wave.open(str(r/'audio/stems'/(stem+'.wav')),'wb') as w:
                w.setparams((2,2,48000,0,'NONE',''));w.writeframes(bytes(192000))
        run(['ffmpeg','-v','error','-y','-f','lavfi','-i','sine=frequency=440:duration=1:sample_rate=48000','-ac','2',r/'audio/stems/score.wav'])
        mix=premix(r,f,'fixture')
        (r/'cap.srt').write_text('1\n00:00:00,000 --> 00:00:00,800\nTest\n')
        run(['ffmpeg','-v','error','-f','lavfi','-i','color=green:s=320x180:r=30:d=0.5','-c:v','libx264',r/'v.mp4'])
        m=assemble(r,[r/'v.mp4']*2,mix,f,r/'cap.srt',r/'candidate.mp4')
        self.assertLess(m['peak'],0)
        with self.assertRaises(ValueError):assemble(r,[],mix,f,r/'cap.srt',r/'candidate.mp4')
    def test32_intro_audio(self):
        from master import check_intro_audio
        import intro
        shutil.copy(T.parent/intro.NAME,self.r/intro.NAME)
        run(['ffmpeg','-v','error','-i',self.r/intro.NAME,'-vn','-ac','2','-ar','48000','-t','5',self.r/'intro.wav'])
        check_intro_audio(self.r,self.r/'intro.wav',intro.NAME)
        with self.assertRaises(ValueError):check_intro_audio(self.r,self.r/'test.wav',intro.NAME)
    def test33_missing_sync(self):
        self.d['reveals']=[dict(reveal_id='x',anchor_word_id='missing',anchor_edge='end',min_delay_frames=0,tracks=[])]
        self.bad()
    def test34_cache_dependencies(self):
        a=dict(asset='a',version=1);b=dict(asset='b',version=1)
        def call(n,i):
            return cached(self.r,n,i,lambda p:p.write_text('fixture'),lambda p:check(p.stat().st_size>0,'empty'))
        pa=call('A',a);pb=call('B',b);a['version']=2
        self.assertNotEqual(pa,call('A',a));self.assertEqual(pb,call('B',b))
        self.assertEqual(read(self.r/'state/B.json')['status'],'CACHED')
    def test35_adjacent(self):
        self.s[1]['narration_word_ids']=['returns'];self.ok()
        self.s[1]['narration_word_ids']=['Gold'];self.bad()
    def test36_required(self):
        self.release_fixture();self.d['episode']['locks']['required_reveals']=['ending'];self.bad('release')
    def test37_target(self):
        self.d['reveals']=[dict(reveal_id='end',anchor_word_id='returns',anchor_edge='end',min_delay_frames=0,tracks=[],target_overlay_id='message')]
        self.bad();self.s[0]['text_overlays']=[dict(overlay_id='message',start_frame=59,end_frame=81,text='result')];self.bad()
        self.s[0]['text_overlays'][0]['start_frame']=60;self.ok()
if __name__=='__main__':unittest.main(verbosity=2)
