from core import *
def init(root,code,profile_name,files,fmt):
    cfg=profile(profile_name,**fmt);cfg.update(episode_id=code,scene_ids=[],chapters=[],beats=[])
    import brand
    if brand.current(code) and profile_name!='vi-long' and 'language' not in fmt:
        cfg['format']['language']=brand.config()['language']
    for name in ('production','art/characters','art/environments','art/props','art/effects','audio/stems','renders/proxy','renders/shots','output','qa','cache','state'):
        (root/name).mkdir(exist_ok=True,parents=True)
    lock(root,code,files)
    if brand.current(code):brand.write_pack(root,cfg)
    save(root/'production/episode.json',cfg)
    for name in ('shots','events','asset-manifest','words','captions-plan','reveals','cues','research','shot-checks'):
        save(root/'production'/(name+'.json'),dict(episode_id=code,schema_version=3,items=[]))
    review=read(T/'episode-review.template.json');review['episode_id']=code
    save(root/'qa/review.json',review)
