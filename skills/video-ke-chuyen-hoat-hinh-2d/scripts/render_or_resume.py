"""Local single-worker shot adapter. Never execute commands from an episode manifest."""
from core import *
import fcntl
def cached(root,name,inputs,build,verify,suffix='.mp4'):
    check(re.fullmatch('[A-Za-z0-9_-]+',name),'unsafe job name')
    state=root/'state';state.mkdir(exist_ok=True)
    with (state/(name+'.lock')).open('a') as guard:
        fcntl.flock(guard,fcntl.LOCK_EX|fcntl.LOCK_NB)
        key=digest(inputs);out=root/'cache'/name/(key+suffix);out.parent.mkdir(exist_ok=True,parents=True)
        log=state/(name+'.json');old=read(log) if log.exists() else {}
        now=time.time();row=dict(key=key,status='RUNNING',attempt=old.get('attempt',0)+1,updated=now,output=str(out.relative_to(root)))
        if old.get('key')==key and out.is_file() and old.get('sha256')==sha(out):
            try:verify(out)
            except Exception:pass
            else:
                save(log,dict(old,status='CACHED',updated=now));return out
        save(log,row)
        try:
            with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
                tmp=Path(tmp)/('work'+suffix);build(tmp);verify(tmp);os.replace(tmp,out)
            row.update(status='SUCCESS',sha256=sha(out));return out
        except BaseException as ex:
            row.update(status='FAILED',error=type(ex).__name__,next_action='Check input or worker then resume');raise
        finally:
            row.update(seconds=time.time()-now,updated=time.time());save(log,row)
def render(root,d,sid,worker,quality='proxy'):
    from validate_episode import validate
    validate(root,d,'release' if quality=='master' else 'pilot')
    cfg=d['episode'];f=cfg['format'];sh=index(d['shot'],'shot_id')[sid];assets=index(d['asset-manifest'],'asset_id')
    if worker.resolve()!=(Path(__file__).parent/'pose_proxy.cjs').resolve():
        from qa_report import evidence
        review=read(root/'qa/review.json')
        check(review['production_hash']==digest(d),'stale preproduction')
        for stage in ['research','rights','safety','animatic']:evidence(root,review['approvals'][stage])
    else:
        import brand
        m=Path.cwd()/'01_NHAN_VAT/hair-v2'
        hair(m if m.is_dir() else brand.ROOT/'01_NHAN_VAT/hair-v2')
    if quality=='master':
        from qa_report import pilots
        pilots(root,d)
    check(sid!='INTRO' and sh['scene_id']!='INTRO','use frozen intro')
    deps={}
    def visit(i):
        if i in deps:return
        a=assets[i];deps[i]=a
        check(a['lifecycle_status']=='approved' and a['license_status']=='cleared' and path(root,a['license_evidence']).is_file() and path(root,a['relative_path']).is_file(),'missing approved asset')
        for j in a['dependencies']:visit(j)
    for i in sh['asset_ids']:visit(i)
    payload=dict(shot=sh,assets=deps,events=[x for x in d['events'] if x['shot_id']==sid],format=f,quality=quality,seed=cfg['seed'],worker=sha(worker))
    if 'brand' in d:
        check(d['brand']==read(root/'production/brand.json'),'stale worker identity')
        payload['brand']=d['brand']
        payload['brand_render']=read(root/'production/brand/render.json')
    if sh['transition_out']['duration_frames']:
        payload['next_shot']=next(x for x in d['shot'] if x['start_frame']==sh['end_frame'])
        for i in payload['next_shot']['asset_ids']:visit(i)
    payload['dependencies']={k:sorted(a['dependencies']) for k,a in deps.items()}
    payload['engine']=run(['node','--version']).decode().strip()
    payload['adapter']=sha(Path(__file__))
    payload['encoder']=run(['ffmpeg','-version']).decode().splitlines()[0]
    def build(out):
        subprocess.run(['node',worker.resolve(),root.resolve(),out],input=json.dumps(payload).encode(),check=True,timeout=cfg['timeout'])
    def verify(out):
        v=next(x for x in probe(out)['streams'] if x['codec_type']=='video')
        divisor=2 if quality=='proxy' else 1
        check(int(v['nb_frames'])==sh['end_frame']-sh['start_frame'] and Fraction(v['avg_frame_rate'])==Fraction(f['fps_num'],f['fps_den']) and all(v[k]==f[k]//divisor for k in ['width','height']),'bad shot')
        run(['ffmpeg','-v','error','-xerror','-i',out,'-f','null','-'])
    return cached(root,sid+'-'+quality,payload,build,verify)
if __name__=='__main__':
    import argparse
    from validate_episode import load
    a=argparse.ArgumentParser();a.add_argument('root',type=Path);a.add_argument('worker',type=Path);a.add_argument('shots',nargs='+');a.add_argument('--master',action='store_true')
    args=a.parse_args();d=load(args.root)
    for i,sid in enumerate(args.shots):print(i+1,len(args.shots),render(args.root,d,sid,args.worker,'master' if args.master else 'proxy'),flush=True)
