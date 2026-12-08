from pathlib import Path
from PIL import Image,ImageOps
import shutil
root=Path.cwd();out=root/'public/brand';out.mkdir(parents=True,exist_ok=True)
shutil.copy2('assets/brand/Logo App.webp',out/'app.webp');shutil.copy2('assets/brand/Logo Startup.webp',out/'startup.webp')
source=Image.open('assets/brand/Logo App.webp').convert('RGB');clock=source.crop((10,80,760,522))
def icon(size,factor=.78):
 c=Image.new('RGB',(size,size),'white');im=ImageOps.contain(clock,(int(size*factor),int(size*factor)),Image.Resampling.LANCZOS);c.paste(im,((size-im.width)//2,(size-im.height)//2));return c
for density,size in {'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}.items():
 p=root/f'android/app/src/main/res/mipmap-{density}'
 for name in ['ic_launcher.png','ic_launcher_round.png']:icon(size).save(p/name)
 icon(round(size*108/48),.62).save(p/'ic_launcher_foreground.png')
icon(1024).save('ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png');icon(64).save('public/favicon.png')
for base in [Path('android/app/src/main/res'),Path('ios/App/App/Assets.xcassets/Splash.imageset')]:
 for p in base.rglob('splash*.png'):
  old=Image.open(p);w,h=old.size;c=Image.new('RGB',(w,h),'white');im=icon(round(min(w,h)*.25));c.paste(im,((w-im.width)//2,(h-im.height)//2));c.save(p)
for name in ['android/app/src/main/res/values/ic_launcher_background.xml','android/app/src/main/res/values/styles.xml']:
 p=Path(name);p.write_text(p.read_text().replace('#132b3b','#FFFFFF'),encoding='utf-8')
p=Path('index.html');p.write_text(p.read_text().replace('type="image/svg+xml" href="/favicon.svg"','type="image/png" href="/favicon.png"'),encoding='utf-8')
p=Path('capacitor.config.ts');p.write_text(p.read_text().replace("backgroundColor: '#132b3b'","backgroundColor: '#ffffff'").replace("style: 'DARK'","style: 'LIGHT'"),encoding='utf-8')
p=Path('src/styles.css');p.write_text(p.read_text()+"\n#root::after { background: white; }\n",encoding='utf-8')
