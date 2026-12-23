"""Initialize an isolated V3 episode from one script and ordered audio files."""
import argparse
import brand
import json
import re
import shutil
import subprocess
from pathlib import Path

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('script', type=Path)
    parser.add_argument('audio', nargs='+', type=Path)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    parser.add_argument('--episode')
    parser.add_argument('--profile',choices=['moc-vi-8m','moc-english-5m','vi-long','shorts'],default='moc-vi-8m')
    parser.add_argument('--language')
    parser.add_argument('--frames',type=int)
    args = parser.parse_args()
    from init_v3 import init,hair
    moc=args.profile in ('moc-vi-8m','moc-english-5m')
    if args.frames is not None and args.frames<1:parser.error('invalid frame budget')
    root = args.root.resolve(strict=True)
    numbers = [int(p.name[2:]) for p in root.iterdir() if re.fullmatch('EP[0-9]{3,}', p.name)]
    code = args.episode or 'EP%03d' % (max([brand.config()["from_episode"]-1]+numbers)+1)
    if not re.fullmatch('EP[0-9]{3,}', code):
        parser.error('Use EP followed by at least three digits')
    if not brand.current(code):parser.error('Archived episode')
    identity=brand.config();slot=identity['assets']['intro']
    hits=brand.legacy_hits(args.script.read_text(errors='replace')) if args.script.is_file() else []
    if hits:print('REVIEW_REQUIRED legacy script lines',hits)
    out = root / code
    if out.exists():
        parser.error('Existing episode — inspect and resume without overwriting: '+str(out))
    for p in [args.script,*args.audio]:
        if not p.is_file() or not p.stat().st_size:
            parser.error('Missing or empty input: '+str(p))
    if args.script.name in {'','..'}:parser.error('invalid input')
    probe = shutil.which('ffprobe') or next((str(p) for p in (root/'EP001/node_modules/@ffprobe-installer').glob('*/ffprobe')),None)
    if not probe:
        parser.error('Install ffprobe or add it to PATH')
    files = []
    for i,path in enumerate(args.audio):
        result = json.loads(subprocess.check_output([probe,'-v','error','-select_streams','a:0','-show_entries','stream=codec_name,sample_rate,channels,duration:format=duration','-of','json',str(path.resolve())]))
        if not result.get('streams'):
            parser.error('No audio in '+str(path))
        files.append(dict(file='input/%02d_%s'%(i,path.name),probe=result))
    models=brand.ROOT/identity['characters']
    hair(models)
    from core import profile
    fmt=profile(args.profile)['format']
    args.frames=(args.frames or fmt['frames'])-brand.ending(fmt)[1]
    if args.frames<=0:parser.error('Duration must exceed approved outro')
    out.mkdir()
    shutil.copytree(models,out/'references/hair-v2',ignore=shutil.ignore_patterns('*.zip'))
    for name in ('input','full','thumbnails','qa'):
        (out/name).mkdir()
    script = 'input/script_'+args.script.name
    shutil.copyfile(args.script,out/script)
    for src,info in zip(args.audio,files):
        shutil.copyfile(src,out/info['file'])
    inputs=[('script',script)]+[('vo',i['file']) for i in files]

    init(out,code,args.profile,inputs,{k:v for k,v in dict(language=args.language,frames=args.frames).items() if v is not None})
    if moc and slot['status']=='approved':brand.bind(out)
    elif moc:print('Direct opening at frame 0')
    data=dict(legacy_script_lines=hits,episode=code,script=script,audio=files,profile=args.profile,alignment='pending')
    (out/'inputs.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
    if moc and args.frames>=900:
        from story_plan import draft
        import hashlib
        raw=(out/script).read_bytes()
        try:
            plan=draft(raw.decode('utf-8-sig'),args.frames/30)
            plan['source_hash']=hashlib.sha256(raw).hexdigest()
            (out/'production/story-plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2))
        except (UnicodeError,ValueError):
            print('REVIEW_REQUIRED story plan requires a readable UTF-8 script')
    print(out)

if __name__ == '__main__':
    main()
