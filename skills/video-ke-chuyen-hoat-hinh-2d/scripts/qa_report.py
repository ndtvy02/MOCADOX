from core import *
def media(file,f):
    streams=probe(file)['streams']
    v=next(x for x in streams if x['codec_type']=='video')
    a=next((x for x in streams if x['codec_type']=='audio'),None)
    check(a and a['codec_name']=='aac' and a['channels']==2 and int(a['sample_rate'])==f['audio_sample_rate'],'audio')
    check(v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and v['sample_aspect_ratio']=='1:1' and int(v['nb_frames'])==f['frames'] and all(v[k]==f[k] for k in ['width','height']),'picture')
    fps=Fraction(f['fps_num'],f['fps_den'])
    check(Fraction(v['r_frame_rate'])==Fraction(v['avg_frame_rate'])==fps,'CFR')
    pts=run(['ffprobe','-v','error','-select_streams','v','-show_entries','frame=best_effort_timestamp_time','-of','csv=p=0',file],600)
    stamps=[float(x.split(',')[0]) for x in pts.decode().splitlines() if x.strip()]
    check(len(stamps)==f['frames'] and all(abs(t-i/float(fps))<.0001 for i,t in enumerate(stamps)),'PTS')
    with open(file,'rb') as stream:
        start=stream.read(8388608);check(0<=start.find(b'moov')<start.find(b'mdat'),'faststart')
    size=0
    with subprocess.Popen(['ffmpeg','-v','error','-xerror','-i',file,'-vn','-f','s16le','-'],stdout=subprocess.PIPE) as proc:
        while b:=proc.stdout.read(65536):size+=len(b)
    check(not proc.returncode and abs(size//4-clock(f)*f['frames'])<=2048,'decoded audio')
    log=run(['ffmpeg','-hide_banner','-xerror','-i',file,'-vf','blackdetect=d=0.08','-af','loudnorm=I=-15:TP=-1:LRA=11:print_format=json','-f','null','-'],900).decode()
    m=json.loads(log[log.rfind('{'):log.rfind('}')+1])
    return dict(lufs=float(m['input_i']),peak=float(m['input_tp']),lra=float(m['input_lra']),black=[x for x in log.splitlines() if 'black_start' in x],decoded_samples=size//4)
def levels(m,t):
    check(t['integrated_lufs_min']<=m['lufs']<=t['integrated_lufs_max'] and m['peak']<=t['true_peak_dbtp_max'],'loudness/peak')
def evidence(root,row):
    file=path(root,row['evidence']);check(row['reviewer'].strip() and file.is_file() and file.stat().st_size and row['status']=='PASS','review required')
def pilots(root,d):
    review=read(root/'qa/review.json')
    check(review['production_hash']==digest(d),'stale approval')
    for k in ('animatic','pilotA','pilotB','pilotC'):evidence(root,review['approvals'][k])
    from studio_gate import production
    production(root,d,review)
def review_gate(root,r):
    check(not any(i['severity'] in ('critical','major','P0','P1') and i['status']!='resolved' for i in r['issues']),'open defects')
    for k in read(T/'episode-review.template.json')['passes']:evidence(root,r['passes'][k])
    values=[]
    for k in read(T/'episode-review.template.json')['scores']:
        row=r['scores'][k];evidence(root,row)
        check(row['notes'].strip() and row['timestamp'] and type(row['score']) in (int,float),'unsubstantiated score')
        values.append(row['score'])
    check(min(values)>=7 and max(values)<=10 and sum(values)>=8*len(values),'editorial threshold')
def qa(root,file):
    from validate_episode import load,validate
    import wave
    result={'release_status':'BLOCKED'}
    try:
        d=load(root);cfg=d['episode'];fmt=cfg['format']
        result['validation']=validate(root,d,'release')
        for stem in 'voiceover score ambience foley gadget comedy brand'.split():
            with wave.open(str(root/'audio/stems'/(stem+'.wav')),'rb') as w:
                check(w.getframerate()==fmt['audio_sample_rate'] and w.getnframes()==round(clock(fmt)*fmt['frames']),'stem '+stem)
        from audio_tools import srt
        check((root/'output/captions.srt').read_text(encoding='utf-8-sig').strip()==srt(d['captions'],fmt).strip(),'SRT differs from verified plan')
        import brand
        result['metrics']=media(file,brand.delivered(cfg));levels(result['metrics'],cfg['targets'])
        if cfg['locks']['intro_frames']:
            from master import check_intro_audio
            import intro
            check_intro_audio(root,root/'audio/stems/brand.wav',intro.filename(cfg['episode_id']))
        result['release_status']='REVIEW_REQUIRED';pilots(root,d)
        r=read(root/'qa/review.json')
        check(r['master_hash']==sha(file),'stale master')
        check(all(item['status']=='resolved' or item['severity'] in ['minor','P2','P3'] for item in r['issues']),'unresolved major issue')
        for k in ('research','rights','safety','intro','sync','captions','black_frames'):evidence(root,r['approvals'][k])
        for sh in d['shot']:
            for k in r['passes']:evidence(root,r['shots'][sh['shot_id']][k])
        review_gate(root,r);result['release_status']='CANDIDATE_READY'
        if 'producer' in r['approvals']:
            evidence(root,r['approvals']['producer']);result['release_status']='APPROVED'
    except Exception as ex:result['reason']=str(ex)[:300]
    save(root/'qa/release.json',result);return result
if __name__=='__main__':
    r=qa(Path(sys.argv[1]),Path(sys.argv[2]));print(json.dumps(r));sys.exit(r['release_status'] not in ('APPROVED','CANDIDATE_READY'))
