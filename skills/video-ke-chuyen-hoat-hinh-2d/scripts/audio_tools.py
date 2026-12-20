"""PCM16 onset and isolated placement. No normalization or source edits."""
from core import *
from validate_sync import onset,place
import wave,array
def isolate(source,out,ev,q,f):
    check(out.resolve()!=source.resolve() and not out.exists(),'choose an unused output')
    rate=f['audio_sample_rate'];measured=onset(source,rate)
    q=dict(q,source_onset_samples=measured)
    pos=place(ev,q,f);total=round(f['frames']*clock(f))
    with wave.open(str(source),'rb') as w:
        n=w.getnframes();ch=w.getnchannels()
        check(pos>=0 and pos+n<=total,'pre-roll or tail outside program')
        with tempfile.TemporaryDirectory(dir=out.parent) as td:
            tmp=Path(td)/'event.wav'
            with wave.open(str(tmp),'wb') as dest:
                dest.setparams(w.getparams())
                def silence(size):
                    while size>0:
                        count=min(48000,size);dest.writeframesraw(bytes(2*count*ch));size-=count
                silence(pos)
                while chunk:=w.readframes(8192):dest.writeframesraw(chunk)
                silence(total-pos-n)
            actual=onset(tmp,rate)
            check(abs(actual-ev['absolute_frame']*clock(f)-q['intended_offset_samples'])<=clock(f),'onset')
            tmp.replace(out)
    return dict(placement_sample=pos,source_onset_samples=measured,isolated_onset=actual,sha256=sha(out))
def srt(caps,f):
    def stamp(frame):
        ms=round(Fraction(frame*1000*f['fps_den'],f['fps_num']))
        return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
    return ''.join(f"{i}\n{stamp(c['start_frame'])} --> {stamp(c['end_frame'])}\n{c['text']}\n\n" for i,c in enumerate(caps,1))
if __name__=='__main__':
    from validate_episode import load,validate
    r=Path(sys.argv[1]);d=load(r);validate(r,d);f=d['episode']['format']
    if sys.argv[2]=='srt':
        with path(r,sys.argv[3]).open('x',encoding='utf8') as out:out.write(srt(d['captions'],f))
    else:
        q=index(d['cue-sheet'],'cue_id')[sys.argv[2]]
        asset=index(d['asset-manifest'],'asset_id')[q['asset_id']]
        print(json.dumps(isolate(path(r,asset['relative_path']),path(r,sys.argv[3]),index(d['events'],'event_id')[q['event_id']],q,f)))
