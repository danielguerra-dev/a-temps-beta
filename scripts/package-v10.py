"""Private delivery packaging. No dependencies; never publishes or includes local secrets."""
from pathlib import Path
import hashlib, json, zipfile
root=Path(__file__).resolve().parents[1]
out=root/'delivery';out.mkdir(exist_ok=True)
def sha(path):
 h=hashlib.sha256()
 with path.open('rb') as stream:
  for b in iter(lambda:stream.read(1024*1024),b''): h.update(b)
 return h.hexdigest()
items=[('.qa/runtime/otp.jar','infra/hosting/runtime/otp.jar'),('infra/otp/data/graph.obj','infra/hosting/data/graph.obj'),('infra/hosting/data/router-config.json','infra/hosting/data/router-config.json')]
manifest={'otpVersion':'2.10.0','javaVersion':25,'files':[{'path':dst,'sha256':sha(root/src),'bytes':(root/src).stat().st_size} for src,dst in items]}
(root/'infra/hosting/runtime-manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
runtime=out/'A-temps-v10-runtime-PRIVADO.zip'
with zipfile.ZipFile(runtime,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as z:
 for src,dst in items:z.write(root/src,dst)
 z.write(root/'infra/hosting/runtime-manifest.json','infra/hosting/runtime-manifest.json')
allowed={'android','ios','assets','public','src','server','shared','tests','scripts','infra','docs'}
excluded={'.git','.gradle','.idea','.qa','node_modules','build','dist','Pods','DerivedData','xcuserdata','output','capacitor-cordova-android-plugins','capacitor-cordova-ios-plugins','__pycache__'}
def keep(p):
 rel=p.relative_to(root); parts=rel.parts
 if p.is_symlink() or any(x in excluded for x in parts):return False
 if len(parts)>1 and parts[0] not in allowed:return False
 n=p.name.lower()
 if n.startswith('.env') and n!='.env.example':return False
 if n in {'local.properties','google-services.json','googleservice-info.plist','runtime-manifest.json','capacitor.config.json','capacitor.plugins.json'}:return False
 if p.suffix.lower() in {'.apk','.aab','.zip','.obj','.pbf','.log','.pem','.key','.jks','.keystore','.tsbuildinfo','.pyc'}:return False
 if p.suffix.lower()=='.jar' and n!='gradle-wrapper.jar':return False
 if rel.as_posix().startswith(('infra/otp/data/','infra/hosting/data/','infra/hosting/runtime/','android/app/src/main/assets/public/','ios/App/App/public/')):return False
 return True
source=out/'A-temps-v10-fuentes.zip'; count=0
with zipfile.ZipFile(source,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for top in root.iterdir():
  if top.is_dir() and top.name not in allowed:continue
  for p in (top.rglob('*') if top.is_dir() else [top]):
   if p.is_file() and keep(p):
    if p.suffix.lower() in {'.json','.ts','.js','.mjs','.md','.ps1','.properties','.xml','.yaml','.yml'}:
     text=p.read_text(encoding='utf-8',errors='ignore')
     if any(marker in text for marker in ['-----BEGIN '+'PRIVATE KEY-----','-----BEGIN '+'RSA PRIVATE KEY-----']):raise ValueError(f'Private key in {p}')
    z.write(p,p.relative_to(root));count+=1
 for needed in ['HOSTING_RESULT.md','STATUS.md','infra/hosting/compose.yaml','infra/hosting/.env.example','android/gradle/wrapper/gradle-wrapper.jar']:
  assert needed in z.namelist(),needed
with zipfile.ZipFile(source) as z:assert z.testzip() is None
with zipfile.ZipFile(runtime) as z:assert z.testzip() is None
result={'sourceFiles':count,'artifacts':[{'name':p.name,'bytes':p.stat().st_size,'sha256':sha(p)} for p in [source,runtime,out/'A-temps-v7.apk']]}
(out/'v10-delivery.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result))
