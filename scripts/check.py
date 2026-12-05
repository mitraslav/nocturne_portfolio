#!/usr/bin/env python3
"""Validate the static release without publishing it."""
from pathlib import Path
from html.parser import HTMLParser
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1] / 'site'
class ResourceParser(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        for key in ('src', 'href'):
            value = attributes.get(key, '')
            if not value or value.startswith(('#', 'https:', 'http:', 'mailto:', 'data:')):
                continue
            target = (self.path.parent / value.split('#')[0]).resolve()
            assert target.exists(), f'Missing resource: {self.path} -> {value}'
for path in ROOT.rglob('*.html'):
    ResourceParser(path).feed(path.read_text())
for path in ROOT.rglob('*.js'):
    subprocess.run(['node', '--check', str(path)], check=True)
    for ref in re.findall(r'[\"\'](assets/images/[^\"\']+)[\"\']', path.read_text()):
        assert (ROOT / ref).is_file(), ref
index=(ROOT/'index.html').read_text()
assert 'id="research-case"' in index
assert 'id="feather-cursor"' in index
assert 'base64,' not in index
assert 'srcdoc' not in (ROOT/'assets/js/pagecraft.js').read_text()
assert (ROOT/'demos/pagecraft/index.html').is_file()
print('PASS: script syntax, HTML resource paths, data image references and required features.')
