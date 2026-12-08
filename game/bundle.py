from pathlib import Path
p=Path(__file__).resolve().parent
(p/'PLAY.html').write_text((p/'shell.html').read_text().replace('/* CORE_INJECT */','\n'.join((p/f).read_text() for f in ['flight-core.js','living.js','geometry.js','region.js','core.js','input.js','observatory.js','observatory-ui.js','fleet-lite.js','fleet-renderer.js','fleet-scene.js','geometry-ui.js','living-ui.js','story.js','story-ui.js','region-ui.js','ui.js'])),encoding='utf-8')
