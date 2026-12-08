from pathlib import Path
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':1000}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((root/'PLAY.html').read_text(),wait_until='load')
    def hold(k,ms):
        page.keyboard.down(k);page.wait_for_timeout(ms);page.keyboard.up(k);page.wait_for_timeout(100)
    hold('a',1450);hold('w',410);page.get_by_role('button',name='Board · E').click();hold('d',2250);page.get_by_role('button',name='Use station · E').click();hold('q',5100)
    assert 'ORBIT' in page.locator('#viewlabel').inner_text();assert page.locator('#livingControls').is_visible()
    page.screenshot(path=str(root.parent/'living_dimensions.png'),full_page=True)
    page.locator('#sceneMode').select_option('slice');page.locator('#sceneMode').select_option('spectrum');page.locator('#sceneMode').select_option('map');page.locator('#sceneMode').select_option('survey');page.locator('#turnAlgebra').select_option('octonion');page.locator('#canvas').click(position={'x':10,'y':10});hold('e',600);page.locator('#wide').click();assert page.locator('body').evaluate("e=>e.classList.contains('wide')");page.locator('#wide').click();page.get_by_text('Advanced camera and frame',exact=True).click();page.locator('#rollRight').click();page.locator('#map').click();assert 'STAR CHART' in page.locator('#viewlabel').inner_text();page.locator('#map').click();assert 'ORBIT' in page.locator('#viewlabel').inner_text();assert not errors,errors
    print('PASS living universe browser: orbital scene, modes, octonion control, roll, wide layout and chart; no page errors')
    browser.close()
