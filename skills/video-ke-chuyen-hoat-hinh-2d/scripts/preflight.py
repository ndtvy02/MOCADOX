from core import *
def preflight(root,project):
    root.mkdir(parents=True,exist_ok=True)
    info={'free_bytes':shutil.disk_usage(root).free,'python':sys.version.split()[0],'network':'NOT_RUN','api':'NOT_RUN','tools':{},'blocked':[]}
    for tool in ['ffmpeg','ffprobe','node']:
        try:info['tools'][tool]=run([tool,'--version' if tool=='node' else '-version'],10).decode().splitlines()[0]
        except Exception:info['blocked'].append(tool)
    try:
        import brand
        m=project/'01_NHAN_VAT/hair-v2'
        if not m.is_dir():m=brand.ROOT/'01_NHAN_VAT/hair-v2'
        info['model_files']=hair(m)
        run(['node','-e','if(typeof require(process.argv[1]).character!=="function")process.exit(1)',str((m/'draw.cjs').resolve())])
    except Exception:info['blocked'].append('Hair-v2 or Canvas')
    try:
        import intro,jsonschema
        import brand
        check(b'libx264' in run(['ffmpeg','-encoders']),'x264')
    except Exception:info['blocked'].append('brand, jsonschema or x264')
    try:
        cfg=read(root/'production/episode.json');verify_lock(root,cfg)
        brand.verify(root,cfg,True)
        manifest=read(root/'production/asset-manifest.json')
        check(manifest['episode_id']==cfg['episode_id'] and manifest['schema_version']==3,'asset envelope')
        assets=manifest['items'];schema('asset-manifest',assets)
        check(assets and all(a['license_status']=='cleared' and path(root,a['license_evidence']).is_file() and sha(path(root,a['relative_path']))==a['sha256'] for a in assets),'rights/files')
    except Exception as ex:info['blocked'].append('episode: '+str(ex)[:180])
    info['status']='BLOCKED' if info['blocked'] else 'PASS'
    save(root/'qa/preflight.json',info);return info
if __name__=='__main__':
    result=preflight(Path(sys.argv[1]).resolve(),Path.cwd());print(json.dumps(result));sys.exit(bool(result['blocked']))
