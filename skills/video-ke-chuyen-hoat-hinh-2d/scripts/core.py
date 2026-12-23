import os,sys,json,re,hashlib,shutil,subprocess,tempfile,math,time
from pathlib import Path
from fractions import Fraction
from collections import Counter
T=Path(__file__).resolve().parents[1]/'assets/templates'
def read(p):return json.loads(Path(p).read_text(encoding='utf8'))
def check(condition,message):
    if not condition:raise ValueError(message)
def save(p,obj):
    p=Path(p);p.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile('w',dir=p.parent,delete=False,encoding='utf8') as f:
        json.dump(obj,f,ensure_ascii=False,indent=2,allow_nan=False);f.flush();os.fsync(f.fileno())
    os.replace(f.name,p)
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for b in iter(lambda:f.read(1048576),b''):h.update(b)
    return h.hexdigest()
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,allow_nan=False).encode()).hexdigest()
def path(root,name):
    p=Path(name);check(not p.is_absolute() and '..' not in p.parts and (root/p).resolve().is_relative_to(root.resolve()),'unsafe path '+name)
    return root/p
def run(args,timeout=120):return subprocess.check_output(args,timeout=timeout,stderr=subprocess.STDOUT)
def probe(p):return json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',p]))
def schema(n,x):
    import jsonschema
    errors=jsonschema.Draft202012Validator(read(T/(n+'.schema.json'))).iter_errors(x)
    err=next(errors,None)
    if err:raise ValueError(n+' '+str(list(err.path))+' '+err.message[:140])
def index(rows,k):
    out={x[k]:x for x in rows};check(len(out)==len(rows),'duplicate '+k);return out
def clock(f):return Fraction(f['audio_sample_rate']*f['fps_den'],f['fps_num'])
def profile(name='moc-english-5m',**fmt):
    check(name in ['moc-vi-8m','moc-english-5m','vi-long','shorts'],'unknown profile')
    p=read(T/('profile.'+name+'.json'));p['format'].update(fmt);return p
def hair(root):
    data=read(T/'hair-v2.json')
    for name,h in data['files'].items():check(sha(path(root,name))==h,'Hair-v2 mismatch '+name)
    return len(data['files'])
def lock(root,eid,files):
    out=root/'production/script.lock.json';check(not out.exists(),'lock exists')
    rows=[]
    for role,name in files:
        p=path(root,name);row=dict(role=role,path=name,sha256=sha(p))
        if role in ('intro','vo'):
            streams=probe(p)['streams'];row['streams']=[{k:x.get(k) for k in ('codec_type','sample_rate','channels','duration','nb_frames')} for x in streams]
            check(any(x['codec_type']=='audio' for x in streams),'missing audio')
        rows.append(row)
    save(out,dict(schema_version=3,episode_id=eid,files=rows))
def verify_lock(root,cfg):
    import brand
    brand.verify(root,cfg)
    data=read(root/'production/script.lock.json');schema('script.lock',data)
    check(data['episode_id']==cfg['episode_id'],'lock episode')
    roles=Counter()
    for f in data['files']:
        role=f['role'];roles[role]+=1
        check(sha(path(root,f['path']))==f['sha256'],'changed '+role)
        if role=='intro':
            import intro
            intro.check(path(root,f['path']),cfg['episode_id'])
    check(roles['script']==1 and roles['vo'] and roles['intro']==int(bool(cfg['locks']['intro_frames']) and (not brand.current(cfg['episode_id']) or brand.config()['assets']['intro']['status']=='approved')),'missing locked input')
    return data
