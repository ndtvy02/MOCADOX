from core import *
import wave,array
def onset(file,rate,threshold=256):
    with wave.open(str(file),'rb') as w:
        check(w.getsampwidth()==2 and w.getframerate()==rate,'expected PCM16 at program rate')
        count=0
        while chunk:=w.readframes(8192):
            for i,val in enumerate(array.array('h',chunk)):
                if abs(val)>=threshold:return count+i//w.getnchannels()
            count+=len(chunk)//(2*w.getnchannels())
    raise ValueError('silent SFX')
def place(event,cue,f):
    return round(clock(f)*event['absolute_frame'])+cue['intended_offset_samples']-cue['source_onset_samples']
def sync(d,root,strict,warnings):
    f=d['episode']['format'];step=clock(f);end=step*f['frames']
    words=index(d['words'],'word_id');last=step*d['episode']['voiceover_start_frame']
    for word in words.values():
        check(last<=word['start_sample']<word['end_sample']<=end,'word ordering '+word['word_id'])
        if strict:check(word['verified'] is True and word['source'] not in ['estimated','provisional'],'unverified word')
        last=word['end_sample']
    caps=index(d['captions'],'cue_id');last=0;seen=[]
    for cap in caps.values():
        ids=cap['word_ids'];seen+=ids
        check(ids and last<=cap['start_frame']<cap['end_frame']<=f['frames'],'caption order')
        check(cap['text'].split()==' '.join(words[i]['token_original'] for i in ids).split(),'caption text')
        if strict:
            check(abs(cap['start_frame']-words[ids[0]]['start_sample']/step)<=2 or cap.get('reveal_id'),'caption onset')
            check(abs(cap['end_frame']-words[ids[-1]]['end_sample']/step)<=2,'caption end')
        last=cap['end_frame'];lines=cap['text'].splitlines()
        if len(lines)>2 or max(map(len,lines))>42 or len(cap['text'])*f['fps_num']>20*(last-cap['start_frame'])*f['fps_den']:warnings.append('mobile '+cap['cue_id'])
    if strict or caps:check(seen==list(words) and words,'incomplete captions')
    events=index(d['events'],'event_id');cues=index(d['cue-sheet'],'cue_id');assets=index(d['asset-manifest'],'asset_id')
    shots=index(d['shot'],'shot_id')
    for key,event in events.items():
        sh=shots[event['shot_id']]
        check(key in sh['event_ids'] and sh['start_frame']<=event['absolute_frame']<sh['end_frame'],'event boundary')
        check(event['target'] in sh['asset_ids'],'event target')
        for q in event['required_sfx']:check(cues[q]['event_id']==key,'event cue mismatch')
        prop=assets[event['target']]
        if 'states' in prop:
            pair=[event['state_before'],event['state_after']]
            check(all(x in prop['states'] for x in pair) and pair in prop['transitions'],'illegal prop transition')
    for q in cues.values():
        ev=events[q['event_id']];asset=assets[q['asset_id']]
        check(q['placement_sample']+q['source_onset_samples']<end,'audio bounds')
        if strict:
            if q['sync_requirement']=='music':
                check(all(k in q for k in ('mood','intensity','transition','loop','ducking','sidechain')),'music plan')
            check(q['stem'] in 'voiceover score ambience foley gadget comedy brand'.split(),'unknown stem')
            check(q['placement_sample']+q['duration_samples']<=end and q['duration_samples']>0,'cue tail')
        if q['sync_requirement']=='impact':
            check(q['intended_offset_samples']==0,'impact offset')
            check(abs(q['placement_sample']-place(ev,q,f))<=step,'impact drift')
            if strict:
                check(onset(path(root,asset['relative_path']),f['audio_sample_rate'])==q['source_onset_samples'],'source onset')
                measured=onset(path(root,q['isolated_program_wav']),f['audio_sample_rate'])
                check(abs(measured-ev['absolute_frame']*step-q['intended_offset_samples'])<=step,'measured drift')
    reveals=index(d['reveals'],'reveal_id')
    for rid,r in reveals.items():
        w=words[r['anchor_word_id']]
        earliest=math.ceil(w[r['anchor_edge']+'_sample']/step)+r['min_delay_frames']
        if strict:check(r['tracks'] and w['verified'],'unverified reveal')
        times=[a['frame'] for a in r['tracks']]
        for sh in shots.values():
            times.extend(o['start_frame'] for o in sh['text_overlays'] if o.get('reveal_id')==rid)
        times.extend(a['start_frame'] for a in caps.values() if a.get('reveal_id')==rid or r['anchor_word_id'] in a['word_ids'])
        if r.get('target_overlay_id'):
            related=[o['start_frame'] for sh in shots.values() for o in sh['text_overlays'] if o.get('overlay_id')==r['target_overlay_id']]
            check(related,'missing reveal overlay');times.extend(related)
        for ev_id in r.get('related_event_ids',[]):times.append(events[ev_id]['absolute_frame'])
        times.extend(a['absolute_frame'] for a in events.values() if a.get('reveal_id')==rid)
        times.extend(Fraction(q['placement_sample']+q['source_onset_samples'],1)/step for q in cues.values() if q.get('reveal_id')==rid)
        check(times and min(times)>=earliest and max(times)<f['frames'],'spoiler '+rid)
    for o in [y for sh in shots.values() for y in sh['text_overlays']]+list(caps.values())+list(events.values())+list(cues.values()):
        if 'reveal_id' in o or o.get('kind')=='reveal':check(o.get('reveal_id') in reveals,'missing reveal')
if __name__=='__main__':
    from validate_episode import cli
    cli()
