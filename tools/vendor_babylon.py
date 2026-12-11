"""Manual only. Copy the explicitly installed pinned Babylon packages into vendor/.
Run npm install --ignore-scripts first. No network access or recurring jobs in this script.
"""
from pathlib import Path
import hashlib,json,shutil
root=Path(__file__).resolve().parents[1]
dest=root/'vendor'
version='9.38.1'
specs=[('babylonjs','babylon.js'),('babylonjs-loaders','babylonjs.loaders.min.js')]
for pkg,filename in specs:
    folder=root/'node_modules'/pkg
    info=json.loads((folder/'package.json').read_text(encoding='utf-8'))
    if info.get('version')!=version:
        raise SystemExit(f'Expected {pkg}@{version}, got {info.get("version")}')
    if not (folder/filename).is_file():
        raise SystemExit(f'Missing {folder/filename}')
dest.mkdir(exist_ok=True)
manifest={}
for pkg,filename in specs:
    folder=root/'node_modules'/pkg
    shutil.copyfile(folder/filename,dest/filename)
    manifest[filename]={'package':pkg,'version':version,'sha256':hashlib.sha256((dest/filename).read_bytes()).hexdigest()}
    for path in folder.iterdir():
        if path.is_file() and path.name.upper().startswith(('LICENSE','NOTICE')):
            shutil.copyfile(path,dest/(pkg+'-'+path.name))
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
print(json.dumps(manifest,indent=2))
