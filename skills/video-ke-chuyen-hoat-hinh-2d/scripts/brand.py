"""Versioned production identity. No media approval or dialogue edits."""
from core import T,read,check,path,sha,save,probe,digest
import os,re,sys,json,shutil
from pathlib import Path
def _resolve_root():
    if os.environ.get('MOC_ROOT'):
        return Path(os.environ['MOC_ROOT']).resolve()
    cwd=Path.cwd()
    if (cwd/'brand.json').is_file():
        return cwd
    bundle=Path(__file__).resolve().parents[3]/'bundle'
    if (bundle/'brand.json').is_file():
        return bundle
    p4=Path(__file__).resolve().parents[4]
    if (p4/'brand.json').is_file():
        return p4
    return cwd
ROOT=_resolve_root()

def config():
    b=read(ROOT/'brand.json')
    check(b['version'] in (1,2) and b['from_episode']==3 and b['characters']=='01_NHAN_VAT/hair-v2','brand contract')
    check(all(b[x].strip() for x in ('name','handle','tagline','style','category','language')),'identity')
    check(re.fullmatch('@[a-zA-Z0-9_.-]+',b['handle']),'handle')
    check(all(re.fullmatch('#[a-fA-F0-9]{6}',x) for x in b['colors'].values()),'palette')
    required_slots={'logo','intro','outro','watermark'}
    allowed_slots=required_slots|{'banner'}
    check(required_slots.issubset(set(b['assets'])) and set(b['assets']).issubset(allowed_slots),'brand slots')
    for role,x in b['assets'].items():
        if role=='intro':
            check(x['status']=='disabled' and x['path'] is None,'intro disabled')
            continue
        p=path(ROOT,x['path'])
        check(p.resolve().is_relative_to((ROOT/'Branding/current').resolve()),'asset outside current identity')
        check(x['status'] in ('pending','approved'),'asset status')
        if x['status']=='approved':
            check(p.is_file() and sha(p)==x['sha256']!=b['legacy']['sha256'],'invalid or legacy '+role)
            streams=probe(p)['streams']
            v=next(s for s in streams if s['codec_type']=='video')
            if role=='intro':
                check((v['width'],v['height'],v['nb_frames'],v['avg_frame_rate'])==(1920,1080,'150','30/1') and any(s['codec_type']=='audio' for s in streams),'intro format')
    check((b['assets']['intro']['frames'],b['assets']['intro']['fps'])==(0,30),'intro timeline')
    return b

def current(code):
    check(re.fullmatch('EP[0-9]{3,}',code),'episode id')
    return int(code[2:])>=config()['from_episode']

def pack(cfg,topic='{topic}',summary='{summary}'):
    b=config()
    ctx=dict(b,**b['assets'],episode=cfg['episode_id'],format=cfg['format'],audio_language=cfg['format']['language'],intro_frames=cfg['locks']['intro_frames'],topic=topic,summary=summary)
    if not ctx['intro_frames']:ctx['intro']=None
    def expand(x):
        if isinstance(x,dict):return {k:expand(v) for k,v in x.items()}
        if isinstance(x,list):return [expand(v) for v in x]
        if not isinstance(x,str):return x
        if re.fullmatch(r'\{\w+\}',x):return ctx[x[1:-1]]
        return x.format_map(ctx)
    ctx['metadata']=expand(b['metadata'])
    return expand(read(T/'brand-pack.json'))

def snapshot():
    return {key:value for key,value in config().items() if key!='legacy'}

def write_pack(root,cfg):
    for k,v in pack(cfg).items():save(root/'production/brand'/(k+'.json'),v)
    save(root/'production/brand.json',snapshot())

def bind(root):
    cfg=read(root/'production/episode.json');code=cfg['episode_id']
    check(current(code) and root.name==code and cfg['status']=='planned','only planned new episodes')
    lock=root/'production/script.lock.json';data=read(lock)
    check(data['episode_id']==code,'wrong episode')
    for row in data['files']:check(sha(path(root,row['path']))==row['sha256'],'changed locked input')
    b=config();intro=b['assets']['intro']
    if cfg['locks']['intro_frames']:
        check(intro['status']=='approved','pending intro')
        existing=[r for r in data['files'] if r['role']=='intro']
        if existing:
            check(len(existing)==1 and existing[0]['path']=='intro.mp4' and existing[0]['sha256']==intro['sha256'],'cannot replace locked intro')
            write_pack(root,cfg)
            return
        dest=root/'intro.mp4'
        if not dest.exists():
            with dest.open('xb') as o, path(ROOT,intro['path']).open('rb') as i:shutil.copyfileobj(i,o)
        check(sha(dest)==intro['sha256'],'intro conflict')
        data['files'].append(dict(role='intro',path=dest.name,sha256=sha(dest),streams=[{k:x.get(k) for k in ('codec_type','sample_rate','channels','duration','nb_frames')} for x in probe(dest)['streams']]))
        save(lock,data)
    write_pack(root,cfg)

def verify(root,cfg,ready=False):
    if not current(cfg['episode_id']):return
    b=config()
    check(cfg['locks']['intro_frames']==0,'intro disabled')
    check(read(root/'production/brand.json')==snapshot(),'stale identity snapshot')
    for k,v in pack(cfg).items():check(read(root/'production/brand'/(k+'.json'))==v,'stale template '+k)
    if ready and cfg['locks']['intro_frames']:check(b['assets']['intro']['status']=='approved','pending intro')

def legacy_hits(s):
    old=config()['legacy']
    patterns=[r'[\W_]*'.join(re.findall(r'\w+',old[k])) for k in ('name','tagline')]
    return [i for i,l in enumerate(s.splitlines(),1) if re.search('|'.join(patterns),l,re.I)]

if __name__=='__main__':
    if sys.argv[1]=='bind':bind(Path(sys.argv[2]).resolve())
    elif sys.argv[1]=='show':print(json.dumps(config(),indent=2))
    elif sys.argv[1]=='youtube':
        root=Path(sys.argv[2]);cfg=read(root/'production/episode.json')
        check(current(cfg['episode_id']),'historical episode');verify(root,cfg)
        result=pack(cfg,sys.argv[3],sys.argv[4])['youtube']
        check(not legacy_hits(json.dumps(result,ensure_ascii=False)),'legacy metadata')
        print(json.dumps(result,ensure_ascii=False,indent=2))
    else:raise SystemExit('brand show | bind EPxxx | youtube EPxxx TOPIC SUMMARY')

def ending(f):
    slot=config()['assets']['outro']
    check(slot['status']=='approved' and slot['automatic'] and slot['audio'],'approved outro required')
    count=slot['frames']*f['fps_num']/(slot['fps']*f['fps_den'])
    check(count.is_integer(),'outro frame rate')
    return path(ROOT,slot['path']),int(count)

def delivered(cfg):
    f=cfg['format']
    if not current(cfg['episode_id']):return f
    return dict(f,frames=f['frames']+ending(f)[1])
