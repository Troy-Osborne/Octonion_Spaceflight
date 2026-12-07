"""Embed the generated mesh assets and renderer for dependency-free play."""
from pathlib import Path
p=Path(__file__).resolve().parent
s=(p/'index.html').read_text()
for name in ['fleet.js','fleet-renderer.js']:
    s=s.replace(f'<script src="{name}"></script>', '<script>'+(p/name).read_text()+'</script>')
(p/'PLAY.html').write_text(s)
