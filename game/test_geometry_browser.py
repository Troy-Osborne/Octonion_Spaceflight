from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':1050});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(12000);page.set_content((root/'PLAY.html').read_text(),wait_until='load')
    def hold(k,ms):
        page.keyboard.down(k);page.wait_for_timeout(ms);page.keyboard.up(k);page.wait_for_timeout(120)
    hold('a',1450);hold('w',410);page.get_by_role('button',name='Board · E').click();hold('d',2250);page.get_by_role('button',name='Use station · E').click();hold('q',5400)
    print('orbit',flush=True);assert 'ORBIT' in page.locator('#viewlabel').inner_text()
    page.get_by_text('Geometry atlas · six new wonders',exact=True).click()
    assert page.locator('#geometryForm option').count()==6
    page.locator('#geometryOpen').click();assert page.locator('#geometryLab').is_visible()
    page.locator('#geometryDetail').check()
    for id in ['geometry-e8','geometry-hopf','geometry-associator','geometry-cube','geometry-cell','geometry-torus']:
        page.locator('#geometryForm').select_option(id)
        page.locator('#geometryAngle').evaluate("e=>{e.value='52';e.dispatchEvent(new Event('input'))}")
        if id in ['geometry-e8','geometry-hopf','geometry-associator']:
            page.locator('#geometryCanvas').screenshot(path=str(root.parent/(id+'.png')))
    print('all models',flush=True);page.locator('#geometryAlgebra').select_option('octo');assert page.locator('#geometryPlane option').count()==7
    page.locator('#geometrySlice').check();page.locator('#geometryAuto').click();page.wait_for_timeout(300);page.locator('#geometryAuto').click();page.locator('#geometryClose').click()
    print('lab closed',flush=True);page.locator('#geometryForm').select_option('geometry-e8');page.locator('#geometryMark').click();assert 'Crystal of 240' in page.locator('#target').inner_text();assert 'Crystal of 240' in page.locator('#radarList').inner_text();page.locator('#geometryFocus').click();page.locator('#chart').click();page.locator('#fly').click();assert 'Autopilot engaged' in page.locator('#message').inner_text();assert not errors,errors
    print('PASS geometry browser: six models, full detail, octonion/plane, slice, auto-turn, shared radar, chart and guidance; no page errors')
    browser.close()
