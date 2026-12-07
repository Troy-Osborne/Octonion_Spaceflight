from pathlib import Path
from playwright.sync_api import sync_playwright
import os
p=Path(__file__).parent
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox']);page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content((p/'LOCAL_CREW.html').read_text());page.click('#local');page.wait_for_timeout(300);assert page.locator('.player').count()==2
 page.click('#add');page.wait_for_timeout(300);assert page.locator('.player').count()==3
 panel=page.locator('.player').nth(1);panel.locator('select').nth(1).select_option('7');page.wait_for_timeout(200);assert page.locator('.player').nth(0).locator('select').nth(1).input_value()=='2'
 panel.get_by_text('Move to station').click();page.wait_for_timeout(200);assert 'rail-1_0' not in panel.locator('.details').inner_text();page.locator('.player').nth(0).locator('canvas').click();page.keyboard.down('w');page.wait_for_timeout(550);page.keyboard.up('w');page.wait_for_timeout(200);assert '-8.' in page.locator('#telemetry').inner_text(),page.locator('#telemetry').inner_text()
 page.locator('.player').nth(0).get_by_text('Brake',exact=True).click();page.wait_for_timeout(300);page.screenshot(path=str(p/'crew_deck.png'));assert not errors,errors;print('PASS local Chromium panes, independent view, graph movement, keyboard flight, brake');b.close()
