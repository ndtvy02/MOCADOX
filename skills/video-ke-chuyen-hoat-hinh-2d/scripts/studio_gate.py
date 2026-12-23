"""Require separately approved pilot evidence and locked storyboard before master."""
from core import read,check,path,sha,probe
from studio_checks import Review
from story_plan import check_plan,choose
from fractions import Fraction
import functools
@functools.lru_cache(maxsize=16)
def media(p,mtime,size):
 streams=probe(p)['streams']
 v=next(x for x in streams if x['codec_type']=='video')
 check((int(v['nb_frames']),v['width'],v['height'],Fraction(v['avg_frame_rate']))==(900,1920,1080,30) and abs(float(v['duration'])-30)<.001,'expected 30s 1080p30')
 check(any(x['codec_type']=='audio' and abs(float(x['duration'])-30)<.08 for x in streams),'pilot audio')
 return sha(p)
def require_pilots(root,approvals):
 hashes=set()
 for key,kind in [('pilotA','river'),('pilotB','office'),('pilotC','street')]:
  row=approvals[key]
  check(row.get('subject')==kind and row.get('status')=='PASS' and row.get('reviewer','').strip() and row.get('silent_checked') is True,'pilot review '+key)
  p=path(root,row['video']);st=p.stat()
  h=media(p,st.st_mtime_ns,st.st_size)
  check(h==row['sha256'] and h not in hashes,'changed or duplicate pilot '+key)
  hashes.add(h)
def production(root,d,review):
 require_pilots(root,review['approvals'])
 p=root/'production/story-plan.json'
 check(p.is_file() and review.get('story_sha256')==sha(p),'story review missing or stale')
 plan=read(p)
 check(not check_plan(plan),'six passes, opening and arc required')
 script=path(root,read(root/'inputs.json')['script'])
 check(plan['source_hash']==sha(script),'script changed')
 check(plan['source_text']==script.read_text(encoding='utf-8-sig'),'original text changed')
 check(plan['lines'] and all(a['end']>a['start']>=0 for a in plan['lines']),'speech timing')
 check([(s['id'],round(s['start']*30),round(s['end']*30)) for s in plan['shots']]==[(s['shot_id'],s['start_frame'],s['end_frame']) for s in sorted(d['shot'],key=lambda s:s['start_frame'])],'timeline mismatch')
 check(abs(plan['duration']-plan['shots'][-1]['end'])<=1/30,'duration mismatch')
 for s in plan['shots']:
  choose(s)
  check(all(s.get(k) for k in ['action','intent','light','focus','environment','beats']),'shot direction '+s['id'])
 report=Review(plan).run(['storyboard_coverage','camera_audit','continuity_audit','dialogue_audit'])
 check('FAIL' not in report['status'].values() and report['status']['storyboard_coverage']=='PASS','storyboard or camera issue')
 check(not any(z['status']=='NOT_RUN' for z in report['issues']),'missing direction metadata')
 if report['issues']:check(review.get('editorial_notes','').strip(),'resolve editorial warnings')
