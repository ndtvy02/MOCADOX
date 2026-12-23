from pathlib import Path
from sound_library import mix
import json,sys
root=Path(sys.argv[1])
sets={
'A':([('Historical Mystery',0,9),('Suspense',8.5,23),('Grand Reveal',22.5,30)],[(0,'wind',.057),(5.8,'coat',.24),(6.6,'sleeve',.23),(7.32,'ting',.15),(12.9,'bell',.13),(19,'splash',.24),(26.65,'sleeve',.32),(27.88,'wood',.28),(28.14,'ting',.21)]+[(i,'stream',.073) for i in range(0,30,6)]+[(7+i*54*.88/60,'splash' if 2<=i<=21 else 'wood',.135) for i in range(24)],[[25.75,26.3]]),
'B':([('Investigation',0,12.5),('Light Comedy',12,19),('Absurd Situation',20,30)],[(1,'drawer',.19),(3,'page',.38),(6.7,'bell',.16),(9.3,'swish',.15),(12.85,'coat',.27),(15.33,'throw',.24),(17.42,'crumple',.29),(17.52,'metal',.11),(20.1,'wind',.09),(20.25,'wipe',.18),(22,'page',.31),(23.7,'crumple',.34),(26.3,'sleeve',.19),(27.3,'ting',.23)],[[18.9,20.05],[25,26.25]]),
'C':([('Curious Comedy',0,5),('Suspense',4.5,24.95),('Grand Reveal',25.5,30)],[(0,'wind',.11),(3,'throw',.47),(3.5,'boing',.2),(6,'wipe',.21),(11,'page',.32),(16,'swish',.29),(20,'bell',.22),(23,'wipe',.21),(25,'crumple',.29),(26,'ting',.15),(28.42,'wood',.24)]+[(4+i*54*1.05/238,'stone',.28 if i%2 else .19) for i in range(89)],[[25.45,25.86]])}
for id,(score,fx,silence) in sets.items():
 p=root/'qa'/id;p.mkdir(exist_ok=True,parents=True)
 plan=dict(duration=30,music=[[a,b,k,.28] for k,a,b in score],fx=fx,silence=silence)
 (p/'audio.json').write_text(json.dumps(plan,indent=2))
 mix(root/'Library',plan,p)
