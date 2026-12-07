"""Optional real UI test using Playwright and Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    exe=os.environ.get('CHROMIUM','/usr/bin/chromium')
    browser=pw.chromium.launch(executable_path=exe if Path(exe).exists() else None,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1360,'height':900}); errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content((root/'PLAY.html').read_text(),wait_until='load'); page.wait_for_timeout(250)
    assert page.locator('#openObservatory').is_hidden()
    def hold(k,ms):
        page.keyboard.down(k);page.wait_for_timeout(ms);page.keyboard.up(k);page.wait_for_timeout(100)
    hold('a',1450);hold('w',410);page.get_by_role('button',name='Board · E').click(timeout=5000)
    hold('d',2250);page.get_by_role('button',name='Use station · E').click(timeout=5000)
    hold('q',5100);assert 'ORBIT' in page.locator('#viewlabel').inner_text()
    page.locator('#openObservatory').click();page.wait_for_timeout(250)
    panes=page.locator('.viewport-card');assert panes.count()==2
    assert panes.nth(0).get_by_role('button',name='◇ Ana relay',exact=True).count()==0
    assert panes.nth(1).get_by_role('button',name='◇ Ana relay',exact=True).count()==1
    panes.nth(1).get_by_role('button',name='◇ Ana relay',exact=True).click();page.wait_for_timeout(200)
    assert 'Ana relay' in page.locator('#radarList').inner_text();assert 'Viewport 2' in page.locator('#sourceInfo').inner_text()
    assert page.locator('#chart').is_enabled()
    page.locator('#tangent').click();assert 'preview only' in page.locator('#tangentRead').inner_text()
    page.screenshot(path=str(root.parent/'observatory_preview.png'),full_page=True)
    panes.nth(0).get_by_label('Mode').select_option('survey');page.wait_for_timeout(180)
    panes.nth(0).get_by_role('button',name='◆ Ana relay',exact=True).click();assert page.locator('#radarList .radar-item').count()==1
    assert 'Viewport 1' in page.locator('#sourceInfo').inner_text()
    page.locator('#addViewport').click();page.locator('#addViewport').click();assert panes.count()==4;assert page.locator('#addViewport').is_disabled()
    panes.nth(3).get_by_role('button',name='Remove').click();assert panes.count()==3
    page.locator('#closeObservatory').click();page.wait_for_timeout(180);assert 'PILOT / ORBIT' in page.locator('#viewlabel').inner_text()
    page.locator('#radarList').get_by_role('button',name='◆ Ana relay',exact=True).click();page.locator('#align').click();page.wait_for_timeout(2600);assert 'Aligned' in page.locator('#message').inner_text()
    page.locator('#fly').click();page.wait_for_timeout(5100);assert 'Arrived' in page.locator('#message').inner_text(),page.locator('#message').inner_text()
    page.locator('#chart').click();page.locator('#radarList').get_by_role('button',name='×',exact=True).click();assert 'No marked contacts' in page.locator('#radarList').inner_text();assert page.locator('#chart').is_disabled()
    assert not errors,errors
    print('PASS observatory browser: ground to orbit, two independent slices, shared radar, provenance, pane limit, chart separation, align, fly and unmark; no page errors')
    browser.close()
