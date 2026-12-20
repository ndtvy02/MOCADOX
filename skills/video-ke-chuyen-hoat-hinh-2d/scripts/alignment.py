"""Local executable provider. JSON on stdin/stdout, sample offsets relative to each chunk."""
from core import *
def align(chunks,tokens,provider,state,timeout=30,attempts=3,backoff=1):
    ids=index(chunks,'id');key=digest([chunks,tokens,provider])
    s=read(state) if state.exists() else dict(key=key,done={},attempts={})
    check(s['key']==key and ids and tokens,'stale alignment')
    for attempt in range(attempts):
        pending=[k for k in ids if k not in s['done'] and s['attempts'].get(k,0)<attempts]
        if not pending:break
        for k in pending:s['attempts'][k]=s['attempts'].get(k,0)+1
        s['status']='RUNNING';save(state,s)
        try:
            response=json.loads(subprocess.check_output(provider,input=json.dumps([ids[k] for k in pending]).encode(),timeout=timeout,stderr=subprocess.DEVNULL))
            check(isinstance(response,dict),'provider')
        except Exception:response={}
        for k in pending:
            try:
                rows=response[k];offset=ids[k]['offset'];end=0
                check(rows and [x['token'] for x in rows]==ids[k]['expected'],'partial')
                for x in rows:
                    check(type(x['start'])==type(x['end'])==int and end<=x['start']<x['end']<=ids[k]['length'],'local bounds')
                    end=x['end']
                s['done'][k]=[dict(token=x['token'],start=offset+x['start'],end=offset+x['end']) for x in rows]
            except (KeyError,TypeError,ValueError):continue
        s.update(status='PARTIAL',missing=sorted(ids.keys()-s['done'].keys()),completed=len(s['done']),total=len(ids));save(state,s)
        if not s['missing']:break
        if attempt+1<attempts:time.sleep(min(8,backoff*2**attempt))
    words=[]
    for x in sorted(sum(s['done'].values(),[]),key=lambda x:x['start']):
        if words and x['start']<words[-1]['end'] and x['token']==words[-1]['token']:continue
        words.append(x)
    ok=len(ids)==len(s['done']) and [x['token'] for x in words]==tokens and all(x['end']<=y['start'] for x,y in zip(words,words[1:]))
    s.update(words=words,status='REVIEW_REQUIRED' if ok else 'BLOCKED',next_action='Verify on waveform' if ok else 'Supply verified timing or local alignment. Preserve this state.')
    save(state,s);return s
if __name__=='__main__':
    spec=read(sys.argv[1]);result=align(spec['chunks'],spec['tokens'],sys.argv[3:],Path(sys.argv[2]))
    print(result['status']);sys.exit(result['status']=='BLOCKED')
