"""Add the verified episode opening once to an unbranded 30 fps content master."""
import hashlib
import re
import subprocess
from pathlib import Path

import brand
NAME=brand.config()['legacy']['intro']
SHA=brand.config()['legacy']['sha256']
def filename(code):
    return 'intro.mp4' if brand.current(code) else NAME
def check(path,code=None):
    if code and brand.current(code):
        item=brand.config()['assets']['intro']
        if item['status']!='approved' or path.name!=filename(code) or hashlib.sha256(path.read_bytes()).hexdigest()!=item['sha256']:
            raise ValueError('Missing or unapproved current intro')
        return
    if hashlib.sha256(path.read_bytes()).hexdigest() != SHA:
        raise ValueError('legacy intro v1 checksum mismatch')

def shift(text):
    def offset(m):
        h, minute, sec, ms = map(int,m.groups())
        h, rest = divmod(h*3600+minute*60+sec+5,3600)
        return f'{h:02}:{rest//60:02}:{rest%60:02},{ms:03}'
    stamp = r'(\d+):(\d{2}):(\d{2}),(\d{3})'
    lines = text.splitlines(keepends=True)
    for i,line in enumerate(lines):
        if re.match(stamp+r'\s+-->\s+'+stamp,line):
            lines[i] = re.sub(stamp,offset,line,count=2)
    return ''.join(lines)

if __name__ == '__main__':
    raise SystemExit('No intro from EP003')
    if not brand.current(code):raise SystemExit('Archived episode')
    NAME=filename(code)
    check(Path(NAME),code)
    srt = Path('captions_en.srt')
    if Path('final.mp4').exists() or srt.exists():
        raise SystemExit('Archive previous output before rebuilding from content.*')
    data = Path('content.srt').read_text(encoding='utf-8-sig')
    if ' --> ' not in data:
        raise ValueError('Expected timed English captions')
    srt.write_text(shift(data),encoding='utf-8')
    # Separate video and audio concatenation avoids extending the intro by AAC padding.
    graph = ('[0:v]trim=end_frame=150,setpts=PTS-STARTPTS,setsar=1[v0];'
             '[1:v]setpts=PTS-STARTPTS,setsar=1[v1];[v0][v1]concat=n=2:v=1:a=0[v];'
             '[0:a]aresample=48000,atrim=end_sample=240000,asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo[a0];'
             '[1:a]aresample=48000,asetpts=PTS-STARTPTS,aformat=channel_layouts=stereo[a1];'
             '[a0][a1]concat=n=2:v=0:a=1[a]')
    subprocess.run(['ffmpeg','-n','-v','error','-i',NAME,'-i','content.mp4','-i',str(srt),
        '-filter_complex',graph,'-map','[v]','-map','[a]','-map','2:s','-c:v','libx264',
        '-crf','16','-preset','fast','-pix_fmt','yuv420p','-r','30','-c:a','aac','-b:a','192k',
        '-c:s','mov_text','-metadata:s:s:0','language=eng','-metadata:s:a:0','language=eng',
        '-movflags','+faststart','final.mp4'],check=True)

    def frames(path):
        result = subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0',
            '-show_entries','stream=nb_frames','-of','csv=p=0',path],text=True)
        return int(result.strip())

    if frames('final.mp4') != frames('content.mp4') + 150:
        raise SystemExit('Intro duration check failed. Check 30 fps content and timeline.')
    embedded = subprocess.check_output(['ffmpeg','-v','error','-i','final.mp4',
        '-map','0:s:0','-f','srt','-'],text=True)
    def times(s):
        return re.findall(r'(?m)^\d+:\d+:\d+,\d+ --> \d+:\d+:\d+,\d+',s)
    expected = times(shift(data))
    if not expected or times(embedded) != expected:
        raise SystemExit('Embedded captions do not match the +5 second timeline.')
    print('Verified intro: +150 frames,',len(expected),'caption cues shifted by 5s')
