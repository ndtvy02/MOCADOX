"""Assemble approved shot clips and seven processed PCM stems to a new candidate."""
from core import *
from render_or_resume import cached
from validate_episode import validate,load
from qa_report import pilots,media,levels
from audio_tools import srt
import wave
STEMS='voiceover score ambience foley gadget comedy brand'.split()
def premix(root,fmt,run_id):
    n=round(clock(fmt)*fmt['frames']);rate=fmt['audio_sample_rate']
    paths=[path(root,'audio/stems/'+stem+'.wav') for stem in STEMS]
    def verify(p):
        with wave.open(str(p),'rb') as w:
            check((w.getnframes(),w.getframerate(),w.getnchannels(),w.getsampwidth())==(n,rate,2,2),'PCM length '+p.name)
    for p in paths:verify(p)
    def build(out):
        args=['ffmpeg','-v','error','-nostdin']
        for p in paths:args+=['-i',p]
        graph=''.join(f'[{i}:a]' for i in range(7))+'amix=inputs=7:duration=longest:normalize=0[a]'
        run(args+['-filter_complex',graph,'-map','[a]','-c:a','pcm_s16le',out],900)
    return cached(root,'premix',dict(stems=[sha(p) for p in paths],format=fmt,mix=run_id,adapter=sha(Path(__file__))),build,verify,'.wav')
def assemble(root,clips,mix,f,cap,out,ending=None):
    check(not out.exists() and out.suffix=='.mp4','choose unused candidate filename')
    with tempfile.TemporaryDirectory(dir=out.parent) as name:
        tmp=Path(name);target=tmp/'candidate.mp4';listing=[]
        for i,clip in enumerate(clips):
            p=tmp/f'{i}.mp4';p.symlink_to(clip.resolve());listing.append('file '+p.name)
        (tmp/'list.txt').write_text('\n'.join(listing)+'\n')
        graph=['-map','0:v','-map','1:a','-vf','setsar=1']
        if ending:
            asset,count=ending
            fps=str(f['fps_num'])+'/'+str(f['fps_den'])
            w,h=f['width'],f['height']
            n=round(clock(f)*count)
            rate=f['audio_sample_rate']
            filters=(f"[0:v]setsar=1,setpts=PTS-STARTPTS[v0];"
                     f"[3:v]scale={w}:{h}:force_original_aspect_ratio=decrease:force_divisible_by=2,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2,setsar=1,fps={fps},trim=end_frame={count},setpts=PTS-STARTPTS[v1];"
                     f"[3:a]aresample={rate},atrim=end_sample={n},asetpts=PTS-STARTPTS[a1];"
                     "[v0][v1]concat=n=2:v=1:a=0[v];[1:a][a1]concat=n=2:v=0:a=1[a]")
            graph=['-i',asset,'-filter_complex',filters,'-map','[v]','-map','[a]']
            f=dict(f,frames=f['frames']+count)
        run(['ffmpeg','-v','error','-nostdin','-f','concat','-safe','1','-i',tmp/'list.txt','-i',mix,'-i',cap,*graph,'-map','2:s','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-r',str(f['fps_num'])+'/'+str(f['fps_den']),'-c:a','aac','-b:a','192k','-c:s','mov_text','-movflags','+faststart',target],3600)
        metrics=media(target,f);target.replace(out);return metrics
def check_intro_audio(root,mix,name):
    # Compare the complete pre-encode intro to the locked decoded source.
    ref=run(['ffmpeg','-v','error','-i',root/name,'-vn','-ar','48000','-ac','2','-f','s16le','-'])[:960000]
    with wave.open(str(mix),'rb') as w:
        check(len(ref)==960000 and w.readframes(240000)==ref,'intro PCM mismatch')
def candidate(root,worker,version):
    from render_or_resume import render
    import intro
    check(re.fullmatch('v[0-9]+',version),'version')
    d=load(root);validate(root,d,'release');pilots(root,d)
    cfg=d['episode'];f=cfg['format'];cap=root/'output/captions.srt'
    check(cap.read_text(encoding='utf-8-sig').strip()==srt(d['captions'],f).strip(),'caption evidence')
    mix=premix(root,f,digest(d['cue-sheet']));clips=[]
    for sh in sorted(d['shot'],key=lambda x:x['start_frame']):
        if sh['scene_id']=='INTRO':
            name=intro.filename(cfg['episode_id'])
            intro.check(root/name,cfg['episode_id']);check_intro_audio(root,mix,name);clips.append(root/name)
        else:clips.append(render(root,d,sh['shot_id'],worker,'master'))
    out=root/'output'/((d['brand']['name']+'-'+cfg['episode_id']+'-' if 'brand' in d else '')+'candidate-'+version+'.mp4')
    import brand
    m=assemble(root,clips,mix,f,cap,out,brand.ending(f) if brand.current(cfg['episode_id']) else None)
    save(root/'qa'/(version+'-metrics.json'),m);levels(m,cfg['targets']);print(out)
if __name__=='__main__':candidate(Path(sys.argv[1]),Path(sys.argv[2]),sys.argv[3])
