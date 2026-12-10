import json, subprocess, pathlib
root = pathlib.Path(__file__).parent
subprocess.run(['npx','tailwindcss','-c','tailwind.config.js','-i','src/input.css','-o','dist/app.css','--minify'], cwd=root, check=True, capture_output=True)
css = (root/'dist/app.css').read_text()
# Material Symbols: só os ícones usados, embutidos (funciona offline e sem depender do Google)
import re, base64
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer
src = (root/'src/ui.js').read_text()
f = TTFont(str(root.parent/'msym/package/material-symbols-outlined.woff2'), lazy=False)
names = set(f.getGlyphOrder())
icons = sorted(c for c in set(re.findall(r"'([a-z0-9_]+)'", src)) if c in names)
glyphs = icons + [g + '.fill' for g in icons if g + '.fill' in names]
o = subset.Options(); o.layout_features = ['rlig', 'rclt', 'liga']; o.layout_closure = False; o.notdef_outline = True
sb = subset.Subsetter(o); sb.populate(glyphs=glyphs, text='abcdefghijklmnopqrstuvwxyz0123456789_ '); sb.subset(f)
f = instancer.instantiateVariableFont(f, {'GRAD': 0, 'opsz': 24, 'wght': 400}); f.flavor = 'woff2'
f.save(str(root/'dist/msym.woff2'))
b64 = base64.b64encode((root/'dist/msym.woff2').read_bytes()).decode()
css = "@font-face{font-family:'Material Symbols Outlined';font-style:normal;font-weight:400;font-display:block;src:url(data:font/woff2;base64," + b64 + ") format('woff2')}.material-symbols-outlined{font-family:'Material Symbols Outlined';font-weight:normal;font-style:normal;letter-spacing:normal;text-transform:none;word-wrap:normal;font-feature-settings:'liga';-webkit-font-smoothing:antialiased}" + css
print('icons', len(icons))
js = ''.join((root/'src'/f).read_text() for f in ['core.js','ui.js','events.js'])
imgs = json.load(open(root.parent/'imgs2.json'))
js = js.replace('__IMGS__', json.dumps(imgs))
html = (root/'src/index.html').read_text().replace('__CSS__', css).replace('__JS__', js)
(root/'dist/index.html').write_text(html)
print(len(css), len(html))
