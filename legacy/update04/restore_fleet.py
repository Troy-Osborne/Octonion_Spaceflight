"""Restore the exact Update 04 mesh asset and standalone build from Git-tracked parts."""
from pathlib import Path
from hashlib import sha256
p = Path(__file__).resolve().parent
parts = [p / 'fleet-parts' / f'{i:02d}.part' for i in range(17)]
asset = b''.join(f.read_bytes() for f in parts)
if len(asset) != 8685247 or sha256(asset).hexdigest() != '651d7f380185ebcc6511d0b75fb82b1ddaa9202ba96964b2da8ee57372fe9849':
    raise SystemExit('Mesh checksum mismatch; nothing written.')
html = (p/'index.html').read_bytes()
html = html.replace(b'<script src="fleet.js"></script>', b'<script>'+asset+b'</script>').replace(b'<script src="fleet-renderer.js"></script>', b'<script>'+(p/'fleet-renderer.js').read_bytes()+b'</script>')
if sha256(html).hexdigest() != '1433ad4bb099d42fff4cdb5f88971bc2a45b67178652cbcbe8a2702f39880d4b':
    raise SystemExit('Standalone checksum mismatch; nothing written.')
outputs = [(p/'fleet.js', asset), (p/'PLAY.html', html)]
for dest, data in outputs:
    if dest.exists() and dest.read_bytes() != data:
        raise SystemExit(f'Refusing to overwrite modified {dest.name}')
for dest, data in outputs:
    if not dest.exists():
        with dest.open('xb') as f:
            f.write(data)
print('Restored original fleet.js and PLAY.html (both verified).')
