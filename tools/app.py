"""Make a staged copy of the game installable and safe to save on a phone (app/sw.js).
Run it LAST, on the folder about to be published, every time: python3 tools/app.py <folder>
It copies in the app's files, adds them to index.html, and writes build.json: every file's fingerprint. Anything changed after this no longer matches."""
import hashlib, json, re, shutil, sys
from pathlib import Path

out, app = Path(sys.argv[1]), Path(__file__).resolve().parents[1] / 'app'
page = out / 'index.html'
for f in app.iterdir():
    if f.is_file(): shutil.copy(f, out / f.name)

html = re.sub(r'<!--app-->.*?<!--/app-->\n?', '', page.read_text(), flags=re.S)      # run twice is the same as run once
assert html.count('</head>') == 1 and html.count('</body>') == 1, 'index.html: expected one </head> and one </body>'

own = {'index.html', 'build.json', 'sw.js', 'README.md'}
files = {p.relative_to(out).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()[:20] for p in sorted(out.rglob('*')) if p.is_file() and not any(q.startswith('.') for q in p.relative_to(out).parts)}
files = {k: v for k, v in files.items() if k not in own}
build = hashlib.sha256((html + json.dumps(files)).encode()).hexdigest()[:12]

head = f'<!--app--><meta name="build" content="{build}"><link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" type="image/png" href="icon-192.png"><link rel="stylesheet" href="app.css"><!--/app-->\n'
html = html.replace('</head>', head + '</head>').replace('</body>', '<!--app--><script type="module" src="install.js"></script><!--/app-->\n</body>')
page.write_text(html); files['index.html'] = build

# code: taken on all together or not at all. early: small things saved after the first visit. The rest, the big sheets of drawings and the music, waits until it is used
code = [k for k in files if k.endswith(('.html', '.js', '.css', '.json', '.webmanifest'))]
sheet = re.compile(r'art/(s/|.*-\d+\.webp$)')
early = [k for k in files if k not in code and not sheet.match(k) and (out / k).stat().st_size < 300_000]
(out / 'build.json').write_text(json.dumps({'id': build, 'code': code, 'early': early, 'files': files}, separators=(',', ':')))
size = lambda l: sum((out / k).stat().st_size for k in l) / 1e6
print(f'build {build}: {len(files)} files. Code {size(code):.1f} MB, saved early {size(early):.1f} MB, saved when used {size(files) - size(code) - size(early):.1f} MB')
