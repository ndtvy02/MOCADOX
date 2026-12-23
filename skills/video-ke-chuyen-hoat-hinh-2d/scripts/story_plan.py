"""Build an editable editorial plan. Never edit a source script."""
from pathlib import Path
import argparse,json,re,hashlib
HOOK=[(0,3,'Cho thấy ngay điều thumbnail hứa hẹn'),(3,8,'Nghịch lý'),(8,15,'Hé một phần đáp án'),(15,25,'Câu hỏi mới'),(25,30,'Hành động đầu tiên của chuyện chính')]
PASSES=['Đối chiếu từng dữ kiện và nguồn','Kiểm tra nguyên nhân, kết quả, mạch kể','Đọc thành tiếng và đánh dấu chỗ vấp','Bỏ cụm quen miệng, cấu trúc lặp','Đặt điểm rơi hài, bất ngờ và khoảng lặng','Thử tắt tiếng, bỏ lời thừa ở bản nháp']
ARC=[('Tò mò','nhanh',4),('Bất ngờ','ngắt',5),('Hiểu vấn đề','chậm',2),('Bật cười','giữ nhịp',4),('Phát hiện điều mới','tăng dần',3),('Cao trào','dồn',5),('Liên kết','lắng',2),('Kết thúc đáng nhớ','dứt',4)]
CAM=dict(zip('scale body dialogue emotion surprise involvement subjective power vulnerable instability pursuit information'.split(),['Extreme Wide','Wide','Medium','Close-up','Extreme Close-up','Over-the-shoulder','POV','Low Angle','High Angle','Dutch Angle','Tracking','Insert']))
GAGS=['Deadpan','Visual gag','Callback','Misdirection','Escalation','Contrast','Reaction comedy','Running gag','Awkward silence','Background gag']
def split(text):
    return [s.strip() for s in re.split(r'(?<=[.!?…])\s+|\n+',text) if s.strip()]
def choose(shot):
    intent=shot['intent']
    shot.setdefault('camera',CAM[intent])
    shot.setdefault('move','tracking' if intent=='pursuit' else 'static')
    if intent=='pursuit' and shot['move']=='tracking':shot.setdefault('reason','Theo nhân vật để thấy khoảng cách với mục tiêu')
    return shot
def draft(text,duration=480):
    if duration<30:raise ValueError('long format needs >=30 seconds')
    out=dict(source_text=text,duration=duration,source_hash=hashlib.sha256(text.encode()).hexdigest(),thumbnail='',hook=[dict(start=a,end=b,purpose=p,action='') for a,b,p in HOOK],
        passes=[dict(task=p,evidence='',approved=False) for p in PASSES],
        arc=[dict(start=round(duration*x,3),end=round(duration*y,3),emotion=m,pace=p,energy=e,beat='') for x,y,(m,p,e) in zip([0,.03,.1,.25,.38,.62,.8,.94],[.03,.1,.25,.38,.62,.8,.94,1],ARC)],
        lines=[dict(id='L%04d'%(i+1),text=s) for i,s in enumerate(split(text))],shots=[],cameras=CAM,comedy=GAGS)
    if not out['lines']:raise ValueError('empty script')
    return out
def check_plan(d):
    issues=[]
    if not d.get('thumbnail','').strip():issues.append('thumbnail')
    if [(x['start'],x['end'],x['purpose']) for x in d['hook']]!=HOOK or not all(x['action'].strip() for x in d['hook']):issues.append('hook')
    if [x['task'] for x in d['passes']]!=PASSES or not all(x['approved'] is True and x['evidence'].strip() for x in d['passes']):issues.append('six reviews')
    a=d['arc']
    if ([x['emotion'] for x in a]!=[x[0] for x in ARC] or a[0]['start']!=0 or a[-1]['end']!=d['duration'] or any(x['start']>=x['end'] or not x['beat'].strip() for x in a) or any(x['end']!=y['start'] for x,y in zip(a,a[1:])) or len({x['energy'] for x in a})<2 or len({x['pace'] for x in a})<2):issues.append('arc')
    return issues
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('output',type=Path);p.add_argument('--duration',type=float,default=480);p.add_argument('--camera',action='store_true');args=p.parse_args()
    text=args.source.read_text(encoding='utf-8-sig')
    if args.camera:
        d=json.loads(text)
        for shot in d['shots']:choose(shot)
    else:
        d=draft(text,args.duration);d["source_hash"]=hashlib.sha256(args.source.read_bytes()).hexdigest()
    with args.output.open('x') as f:json.dump(d,f,ensure_ascii=False,indent=2)
