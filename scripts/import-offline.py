#!/usr/bin/env python3
"""Split the approved standalone portfolio into a static deployment directory.

Usage: python3 scripts/import-offline.py /path/to/approved-portfolio.html
The standalone file remains the editing master and is not copied into the repo.
"""
import base64
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / 'site'
SOURCE = Path(sys.argv[1]).resolve()
if not SOURCE.is_file():
    raise SystemExit('Provide the approved offline HTML file.')
if SITE.exists():
    shutil.rmtree(SITE)
SITE.mkdir()
asset_cache = {}

def write(path, text):
    dest = SITE / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(text, encoding='utf-8')

def assets(text, context='image', prefix=''):
    """Extract embedded resources without altering their pixels or contents."""
    def replace(match):
        mime, encoded = match.groups()
        raw = base64.b64decode(encoded)
        digest = hashlib.sha256(raw).hexdigest()[:12]
        if digest not in asset_cache:
            suffix = {'image/png':'png','image/jpeg':'jpg','image/webp':'webp',
                      'image/svg+xml':'svg','application/pdf':'pdf'}.get(mime,'bin')
            name = f'assets/images/{context}-{digest}.{suffix}'
            dest = SITE / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(raw)
            asset_cache[digest] = name
        return prefix + asset_cache[digest]
    return re.sub(r'data:([^;\s]+);base64,([A-Za-z0-9+/=]+)', replace, text)

def expand_assignment(code):
    """Keep content and translation objects readable in version control."""
    match = re.match(r'(window\.\w+\s*=\s*)',code.strip())
    if not match:
        return code
    source = code.strip()
    try:
        value, length = json.JSONDecoder().raw_decode(source[match.end():])
    except ValueError:
        return code
    return match[1] + json.dumps(value, ensure_ascii=False, indent=2) + source[match.end()+length:] + '\n'

html = SOURCE.read_text(encoding='utf-8')
payload = re.search(r'<script id="pagecraft-source" type="application/octet-stream">(.*?)</script>',html,re.S)
if not payload:
    raise SystemExit('Pagecraft source is missing; aborting rather than dropping the demo.')
pagecraft = base64.b64decode(payload[1]).decode('utf-8')
html = html[:payload.start()] + html[payload.end():]
# Extract the Pagecraft document into its own folder, keeping its sandbox.
pagecraft = assets(pagecraft, 'pagecraft', '../../')
styles = iter(range(1,100))
def demo_style(m):
    name=f'demos/pagecraft/style-{next(styles)}.css'
    write(name,m[1]); return '<link rel="stylesheet" href="'+Path(name).name+'">'
pagecraft = re.sub(r'<style[^>]*>(.*?)</style>',demo_style,pagecraft,flags=re.S)
js_index = iter(range(1,100))
def demo_script(m):
    attrs, code = m.groups()
    if 'src=' in attrs or 'application/' in attrs:
        return m[0]
    name=f'demos/pagecraft/app-{next(js_index)}.js'
    write(name,code);return '<script src="'+Path(name).name+'"></script>'
pagecraft = re.sub(r'<script([^>]*)>(.*?)</script>',demo_script,pagecraft,flags=re.S)
write('demos/pagecraft/index.html',pagecraft)

# Extract images in the main HTML and all inline data objects.
html = assets(html,'portfolio')
css_names = iter(['portfolio.css','research.css'])
def style(m):
    name='assets/css/'+next(css_names)
    # Asset references in styles are relative to the stylesheet.
    code=m[1].replace('assets/images/','../images/')
    code=re.sub(r'\}\s*', '}\n', code)
    write(name,code)
    return '<link rel="stylesheet" href="'+name+'">'
html=re.sub(r'<style[^>]*>(.*?)</style>',style,html,flags=re.S)
script_names=iter(['research-content.js','portfolio-content.js','translations.js','app.js','pagecraft.js','research.js'])
def script(m):
    name=next(script_names)
    code=expand_assignment(m[2])
    if name=='pagecraft.js':
        old="if(!pagecraftFrame.srcdoc){const bytes=Uint8Array.from(atob(document.querySelector('#pagecraft-source').textContent.trim()),c=>c.charCodeAt(0));pagecraftFrame.srcdoc=new TextDecoder().decode(bytes);}"
        if old not in code:raise ValueError('Pagecraft loader changed; update the importer.')
        code=code.replace(old,"if (!pagecraftFrame.getAttribute('src')) { pagecraftFrame.src = 'demos/pagecraft/index.html'; }")
    if name=='app.js':
        marker='// A visible feather follows the mouse without depending on SVG cursor support.'
        main,cursor=code.split(marker,1)
        cursor,portrait=cursor.split('const illustrationPortrait =',1)
        write('assets/js/app.js',main)
        write('assets/js/cursor.js',marker+cursor)
        write('assets/js/portrait-book.js','const illustrationPortrait ='+portrait)
        return '\n'.join('<script src="assets/js/'+f+'"></script>' for f in ['app.js','cursor.js','portrait-book.js'])
    write('assets/js/'+name,code)
    return '<script src="assets/js/'+name+'"></script>'
html=re.sub(r'<script([^>]*)>(.*?)</script>',script,html,flags=re.S)
# Add line breaks between elements while preserving text and whitespace semantics.
html=html.replace('><','>\n<')
write('index.html',html)
print(f'Prepared {len(list(SITE.rglob("*.*")))} files in {SITE}; extracted {len(asset_cache)} assets.')
