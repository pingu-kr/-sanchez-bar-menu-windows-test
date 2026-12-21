from pathlib import Path
import os, shutil
from PIL import Image, ImageDraw

root=Path('.').resolve()
out=root/'_site'
if out.exists(): shutil.rmtree(out)
out.mkdir()
def copy_version(src, dest):
    src=Path(src); dest=Path(dest)
    if not src.exists(): raise SystemExit(f'missing {src}')
    dest.mkdir(parents=True, exist_ok=True)
    for p in src.rglob('*'):
        if p.is_dir(): continue
        if 'screenshots' in p.parts: continue
        if p.name in {'qr-menu.png','qr-menu-v2.png'}: continue
        target=dest/p.relative_to(src)
        target.parent.mkdir(parents=True, exist_ok=True)
        if p.suffix=='.html':
            text=p.read_text(encoding='utf-8', errors='ignore').replace('1004*','0000*')
            target.write_text(text, encoding='utf-8')
        else:
            shutil.copyfile(p, target)
    # Replace real Wi-Fi QR with a generated test placeholder
    img=Image.new('RGB',(480,480),'white'); d=ImageDraw.Draw(img)
    for x in range(40,441,40):
        for y in range(40,441,40):
            if (x*7+y*13)%3==0: d.rectangle([x,y,x+18,y+18],fill='black')
    d.text((170,225),'TEST QR',fill='black')
    img.save(dest/'assets'/'IMG_1542.jpg', quality=85)
# v1 = root index.html + root assets
copy_version('index.html','_tmp_v1') if False else None
# Build v1 manually
(out/'v1').mkdir(parents=True, exist_ok=True)
shutil.copytree('assets', out/'v1'/'assets', dirs_exist_ok=True)
(out/'v1'/'index.html').write_text((root/'index.html').read_text(encoding='utf-8').replace('1004*','0000*'), encoding='utf-8')
# placeholder for v1
from PIL import Image as _I, ImageDraw as _D
img=_I.new('RGB',(480,480),'white'); d=_D.Draw(img)
for x in range(40,441,40):
    for y in range(40,441,40):
        if (x*7+y*13)%3==0: d.rectangle([x,y,x+18,y+18],fill='black')
img.save(out/'v1'/'assets'/'IMG_1542.jpg', quality=85)
copy_version('v2','_site/v2')
copy_version('v3','_site/v3')
(out/'v4'/'assets').mkdir(parents=True,exist_ok=True)
for name in ('index.html','app.js','menu.js','style.css','sanchez.svg','tiger.webp'):
    shutil.copyfile(root/'v4'/name,out/'v4'/name)
shutil.copyfile(out/'v3'/'assets'/'IMG_1542.jpg',out/'v4'/'assets'/'IMG_1542.jpg')
(out/'compare').mkdir()
# Give each embedded preview a versioned URL so an older iframe can't linger.
revision = os.environ.get('GITHUB_SHA','local')[:12]
comparison = (root/'compare'/'index.html').read_text(encoding='utf-8')
for name in ('v3','v4','v5','v6','v7'):
    comparison = comparison.replace(f'src="../{name}/"',f'src="../{name}/?rev={revision}"')
(out/'compare'/'index.html').write_text(comparison,encoding='utf-8')
# The new design uses the same vetted artwork, translations, prices and test QR.
shutil.copytree(out/'v4', out/'v5')
for name in ('index.html','app.js','style.css'):
    shutil.copyfile(root/'v5'/name,out/'v5'/name)
# Only reuse known public menu data, wordmark and generated demo QR.
v6=out/'v6'
(v6/'assets').mkdir(parents=True)
for name in ('sanchez.svg','menu.js','assets/IMG_1542.jpg'):
    shutil.copyfile(out/'v4'/name,v6/name)
for name in ('app.js','style.css','fiesta.webp'):
    shutil.copyfile(root/'v6'/name,v6/name)
landing=(root/'v6'/'index.html').read_text(encoding='utf-8')
(v6/'index.html').write_text(landing.replace('?v=6"',f'?v={revision}"'),encoding='utf-8')
# Only V7 and its latest alias use the bar's public guest QR and restroom code.
v7=out/'v7'
(v7/'assets').mkdir(parents=True)
for name in ('sanchez.svg','menu.js'):
    shutil.copyfile(out/'v4'/name,v7/name)
for name in ('style.css','app.js','sombrero.webp'):
    shutil.copyfile(root/'v7'/name,v7/name)
shutil.copyfile(root/'assets'/'IMG_1542.jpg',v7/'assets'/'wifi.jpg')
page=(root/'v7'/'index.html').read_text(encoding='utf-8')
(v7/'index.html').write_text(page.replace('?v=7"',f'?v={revision}"'),encoding='utf-8')
shutil.copytree(v7, out/'latest')
(out/'index.html').write_text('''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sanchez Menu Test</title><style>body{font-family:sans-serif;max-width:520px;margin:40px auto;padding:0 20px}h1{font-size:24px}a{display:block;padding:14px;margin:10px 0;border:1px solid #ccc;color:#111;text-decoration:none}</style></head><body><h1>Sanchez Menu — Test Versions</h1><p>V7과 최신 버전에는 매장 와이파이 QR과 화장실 비밀번호가 표시됩니다.</p><a href="v1/">v1 — 기존 버전</a><a href="v2/">v2 — 미색 메뉴판</a><a href="v3/">v3 — 첫 화면 개선</a><a href="v4/">v4 — 산체스 호랑이</a><a href="v5/">v5 — 산체스 호랑이 · 이용 안내</a><a href="v6/">v6 — 산체스 이용 안내</a><a href="v7/">v7 — 산체스 솜브레로</a><a href="compare/">V3 – V7 비교하기</a><a href="latest/">latest — 가장 최신 버전 (v7)</a></body></html>''', encoding='utf-8')
# Only the designated restroom field on the two guest pages may show this code.
bad=[]
for p in out.rglob('*'):
    if p.is_file() and p.suffix in {'.html','.js','.md','.txt'}:
        t=p.read_text(encoding='utf-8', errors='ignore')
        if p in (v7/'index.html', out/'latest'/'index.html'):
            t=t.replace('<b id="door-code">1004*</b>', '', 1)
        if '1004*' in t or 'ghp_' in t or 'sk-' in t or 'BEGIN PRIVATE' in t: bad.append(str(p))
if bad: raise SystemExit(f'SENSITIVE CONTENT FOUND: {bad}')
print('site built and sanitized')
