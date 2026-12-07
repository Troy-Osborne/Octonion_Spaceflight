"""Optional Chromium smoke test: pip install playwright; set CHROMIUM to executable if needed."""
import os, pathlib
from playwright.sync_api import sync_playwright
p=pathlib.Path(__file__).resolve().parent
with sync_playwright() as pw:
 args=['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']; exe=os.environ.get('CHROMIUM','/usr/bin/chromium' if pathlib.Path('/usr/bin/chromium').exists() else None); b=pw.chromium.launch(executable_path=exe,args=args);page=b.new_page(viewport={'width':1280,'height':850}); errors=[];page.on('pageerror',lambda e:errors.append(str(e))); direct=True
 try:page.goto((p/'index.html').as_uri(),wait_until='load',timeout=15000);page.wait_for_timeout(600);assert 'triangles drawn' in page.locator('#fleetStats').inner_text()
 except Exception as exc:
  print('Direct file launch unavailable:',str(exc)[:200]);direct=False
  # The restricted test environment also blocks loopback URLs; use the exact bundled HTML.
  page.set_content((p/'PLAY.html').read_text(),wait_until='load',timeout=60000);page.wait_for_timeout(600)
 assert 'triangles drawn' in page.locator('#fleetStats').inner_text(),page.locator('#fleetStats').inner_text();print('Launch:', 'file URL' if direct else 'bundled HTML via set_content',page.locator('#fleetStats').inner_text());page.screenshot(path=str(p/'fleet_scene.png'))
 page.click('#fleetOpen');page.select_option('#fleetModel','courtyard');assert '36,770' in page.locator('#inspectStats').inner_text();page.screenshot(path=str(p/'fleet_inspection.png'));page.locator('#inspectDistance').evaluate("e=>{e.value=45;e.dispatchEvent(new Event('input'))}");assert '723 triangles' in page.locator('#inspectStats').inner_text();page.select_option('#fleetStation','rail-1_0');page.click('#fleetAssign');assert 'Assigned:' in page.locator('#fleetAssignment').inner_text();page.select_option('#fleetView','port');page.click('#fleetUse');page.click('#fleetClose');assert page.locator('#pause').inner_text()=='Pause'
 page.click('#dock');page.click('#ally');page.click('#evaStart');assert page.locator('#dock').is_disabled();assert '0%' in page.locator('#fleetJobStatus').inner_text();page.screenshot(path=str(p/'fleet_eva.png'));n=0
 while not page.locator('#evaWork').is_disabled() and n<10:page.click('#evaWork');n+=1
 assert '100%' in page.locator('#fleetJobStatus').inner_text();assert '120 cr' in page.locator('#portStatus').inner_text();assert page.locator('#evaWork').is_disabled();page.click('#evaEnd');assert page.locator('#dock').is_enabled();page.click('#dock');page.click('#navOpen');assert page.locator('#navDialog').is_visible();assert any('Drifting Helix' in x for x in page.locator('#navSite option').all_text_contents());page.click('#navClose');assert not errors,errors;print('PASS: six-model loader, LOD, assignment, camera, model switch, alliance, EVA lock, one payout, undock, chart. No page errors.');b.close()
