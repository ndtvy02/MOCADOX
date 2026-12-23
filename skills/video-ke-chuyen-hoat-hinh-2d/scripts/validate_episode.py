from core import *
from validate_sync import sync
FILES={'episode':'episode','shot':'shots','asset-manifest':'asset-manifest','words':'words','events':'events','cue-sheet':'cues','captions':'captions-plan','reveals':'reveals'}
def load(root):
    d={}
    for key,name in FILES.items():
        value=read(root/'production'/(name+'.json'))
        if key!='episode':
            check(value['episode_id']==d['episode']['episode_id'] and value['schema_version']==3,'wrong envelope')
            value=value['items']
        d[key]=value
    import brand
    if brand.current(d['episode']['episode_id']):d['brand']=read(root/'production/brand.json')
    return d
def validate(root,d,mode='draft'):
    strict=mode=='release';warnings=[]
    for key in FILES:
        if key=='shot':
            for sh in d[key]:schema(key,sh)
        else:schema(key,d[key])
    cfg=d['episode'];f=cfg['format'];frames=f['frames'];targets=cfg['targets'];locks=cfg['locks']
    import brand
    if brand.current(cfg['episode_id']):check(all(sh['scene_id'] not in ('INTRO','OUTRO') for sh in d['shot']),'intro disabled')
    base=verify_lock(root,cfg)
    if strict:
        import brand
        brand.verify(root,cfg,True)
        check(all(sh.get('time_status')=='verified' for sh in d['shot']),'unverified shot timing')
        check(cfg.get('status')=='locked','episode not locked')
        check(cfg['release_policy'].get('allow_placeholder_final') is False,'placeholder policy')
        for entry in base['files']:
            if entry['role']=='vo':
                audio=next(x for x in probe(path(root,entry['path']))['streams'] if x['codec_type']=='audio')
                check(float(audio['duration'])*f['fps_num']/f['fps_den']<=frames-cfg['voiceover_start_frame']+1,'VO exceeds budget')
        check(cfg['voiceover_start_frame']<frames,'VO offset')
        check(cfg.get('release_policy',{}).get('require_review') is True,'review policy')
    if locks['intro_frames']:
        check(f['audio_sample_rate']==48000 and f['fps_num']==30*f['fps_den'] and (f['width'],f['height'])==(1920,1080),'frozen intro format')
        check(clock(f)*locks['intro_frames']==5*f['audio_sample_rate'] and cfg['voiceover_start_frame']>=locks['intro_frames'],'intro duration')
    check(cfg['profile'] in ('moc-vi-8m','moc-english-5m','vi-long','shorts'),'profile')
    if cfg['profile']!='shorts':check(locks['character_set']=='hair-v2','series identity')
    if locks.get('character_set')=='hair-v2':hair(root/'references/hair-v2')
    if strict or d['words']:
        script=next(x for x in base['files'] if x['role']=='script')
        raw=path(root,script['path']).read_text(encoding='utf-8-sig')
        check(re.sub(r'\[[^\]]+\]','',raw).split()==[w['token_original'] for w in d['words']],'script mismatch')
    if 'word_count_expected' in locks:check(len(d['words'])==locks['word_count_expected'],'word count')
    shots=index(d['shot'],'shot_id');assets=index(d['asset-manifest'],'asset_id')
    chapters=index(cfg['chapters'],'chapter_id');beats=index(cfg['beats'],'beat_id')
    for a in assets.values():
        file=path(root,a['relative_path']);rights=path(root,a['license_evidence'])
        check(set(a['dependencies'])<=assets.keys() and set(a['usage_shot_ids'])<=shots.keys(),'asset refs')
        if file.exists():check(file.is_file() and file.stat().st_size and sha(file)==a['sha256'],'asset checksum')
        if a['lifecycle_status']!='approved' or not file.exists() or a['license_status']!='cleared' or not rights.is_file() or not rights.stat().st_size or not a['approved_reference'] or a['origin'] in ['unknown','placeholder']:
            check(not strict,'asset not cleared '+a['asset_id']);warnings.append('TEMP '+a['asset_id'])
        if strict:
            check(not any(x.lower() in ['unknown','placeholder','unset','pending'] for x in [a['source_or_author'],a['origin'],a['version']]),'asset provenance')
            if a['kind']=='character_rig':check(a['sha256']==read(T/'hair-v2.json')['files']['draw.cjs'],'rig source')
        if strict and a['kind']=='hero_prop':
            check(all(a.get(k) for k in ('views','states','anchors','transitions','concept_sheet','layers')),'prop plan')
        if strict and file.suffix.lower() in ['.mp4','.png','.jpg','.wav','.mp3']:probe(file)
    def dependency(k,stack):
        check(k not in stack,'dependency cycle')
        for x in assets[k]['dependencies']:dependency(x,stack|{k})
    for k in assets:dependency(k,set())
    cursor=0;scenes=[];tags=Counter();lengths=Counter();prev=None;repeats=0;word_ids=[]
    for sh in sorted(shots.values(),key=lambda x:x['start_frame']):
        start,stop=sh['start_frame'],sh['end_frame'];sid=sh['scene_id'];camera=sh['camera']
        check(start==cursor and stop>start and stop<=frames,'coverage '+sh['shot_id']);cursor=stop
        check(re.fullmatch('[A-Za-z0-9_-]+',sh['shot_id']),'unsafe ID')
        ch=chapters[sh['chapter_id']]
        check(ch['start_frame']<=start<stop<=ch['end_frame'] and sid in ch['scene_ids'] and beats[sh['beat_id']]['scene_id']==sid,'hierarchy')
        if not scenes or scenes[-1]!=sid:scenes.append(sid)
        if (stop-start)*f['fps_den']>5*f['fps_num']:warnings.append('hold '+sh['shot_id'])
        if not sh['narration_word_ids'] and sid!='INTRO' and not sh.get('silence_reason'):warnings.append('missing silent beat reason '+sh['shot_id'])
        for wid in sh['narration_word_ids']:
            if not word_ids or wid!=word_ids[-1]:word_ids.append(wid)
        check(set(sh['asset_ids'])<=assets.keys(),'unknown asset')
        check(set(sh['event_ids'])=={x['event_id'] for x in d['events'] if x['shot_id']==sh['shot_id']},'event refs')
        check(sh['transition_out']['duration_frames']<=stop-start,'transition handles')
        if strict:
            check(all(sh['shot_id'] in assets[i]['usage_shot_ids'] for i in sh['asset_ids']),'asset usage')
            check(sh['asset_ids'] or sid=='INTRO','empty artwork')
            check(all(k in camera for k in ['start_transform','end_transform']),'camera transforms')
        if strict and sid=='INTRO':
            check(not any(sh[k] for k in ('text_overlays','cast','narration_word_ids','event_ids')),'intro overlay')
        if sh['visual_type']=='ENV':
            env=sh['environment'];layers={env[x+'_id'] for x in ('foreground','midground','background')}
            check(env['location_id'] and env['time_of_day'] and len(layers)==3 and layers<=set(sh['asset_ids']),'ENV layers')
        for actor in sh['cast']:
            if strict:check(all(k in actor for k in ['objective','stance','key_poses','contact_constraints','body_direction','screen_position','facial_controls','secondary_motion']),'performance plan')
            rig=assets[actor['rig_ref']]
            check(actor['rig_ref'] in sh['asset_ids'] and all(start<=p['frame']<stop for p in actor['phases']),'cast refs')
            if actor['character_id'].lower() in ('moc','lina','june','sam','theo'):
                check(rig['version']=='hair-v2' and rig['sha256']==read(T/'hair-v2.json')['files']['draw.cjs'],'rig mismatch')
        for o in sh['text_overlays']:
            check(start<=o['start_frame']<o['end_frame']<=stop,'overlay bounds')
            if o.get('width_px',0)>.86*f['width']:warnings.append('overflow '+sh['shot_id'])
        for ct in sh.get('contacts',[]):
            if not ct.get('samples'):
                warnings.append('NOT_RUN contact '+sh['shot_id']);check(not strict,'missing contact evidence')
            else:
                for u in ct['samples']:check(math.dist(u['actual'],u['anchor'])<=5*f['height']/1080,'contact drift')
        if prev:
            for key in prev['state_out'].keys() & sh['state_in'].keys():
                check(prev['state_out'][key]==sh['state_in'][key] or sh.get('continuity_break_reason'),'continuity')
            repeats=repeats+1 if all(sh.get(k)==prev.get(k) for k in ('camera','environment','cast','composition')) else 0
            if repeats==2:warnings.append('repeated layout '+sh['shot_id'])
        prev=sh;tags[camera['primary_camera_tag']]+=1;lengths[sh['visual_type']]+=stop-start
    boundary=0
    for ch in chapters.values():
        check(ch['start_frame']==boundary and ch['scene_ids'],'chapter coverage')
        boundary=ch['end_frame']
    check(boundary==frames,'chapter end')
    check(cursor==frames and scenes==cfg['scene_ids'] and len(set(scenes))==len(scenes),'scene coverage')
    check(word_ids==[x['word_id'] for x in d['words']],'narration mapping')
    check([i for ch in chapters.values() for i in ch['scene_ids']]==scenes,'chapter order')
    if 'scene_ids_expected' in locks:check(len([x for x in scenes if x!='INTRO'])==locks['scene_ids_expected'],'locked scenes')
    if locks['intro_frames']:check(scenes[0]=='INTRO' and min(shots.values(),key=lambda x:x['start_frame'])['end_frame']==locks['intro_frames'],'intro mapping')
    for name,ratio in zip(('wide','medium','close-up','insert','OTS','POV','high/low/dutch'),(.15,.25,.20,.15,.10,.05,.10)):
        if abs(tags[name]/len(shots)-ratio)>.10:warnings.append('camera '+name)
    if not targets['shots_min']<=len(shots)<=targets['shots_max']:warnings.append('shot count')
    ratios={k:round(lengths[k]/frames,5) for k in ('ENV','EXPLAIN','BRAND')}
    for k,target in zip(ratios,['environment','explain','brand']):
        if abs(ratios[k]-targets[target+'_duration_ratio'])>.1:warnings.append(k+' ratio')
    if strict:
        check({r['reveal_id'] for r in d['reveals']}>=set(locks.get('required_reveals',[])),'missing required reveal')
        check({e['event_id'] for e in d['events']}>=set(locks.get('required_events',[])),'missing required event')
    if strict:check(assets and cfg['backend']==dict(animation_adapter='canvas',audio_adapter='ffmpeg'),'missing backend/assets')
    sync(d,root,strict,warnings)
    return dict(status='WARN' if warnings else 'PASS',warnings=warnings,shots=len(shots),camera=tags,ratios=ratios,seconds={k:v*f['fps_den']/f['fps_num'] for k,v in lengths.items()})
def cli():
    import argparse
    a=argparse.ArgumentParser();a.add_argument('episode',type=Path);a.add_argument('--mode',choices=['draft','pilot','release'],default='draft');args=a.parse_args()
    try:result=validate(args.episode,load(args.episode),args.mode)
    except Exception as ex:result=dict(status='FAIL',reason=str(ex)[:300])
    result['mode']=args.mode;save(args.episode/'qa'/('validation-'+args.mode+'.json'),result)
    print(json.dumps(result));sys.exit(result['status']=='FAIL')
if __name__=='__main__':cli()
