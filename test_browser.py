"""Optional end-to-end checks; pip install playwright; install Chromium or set CHROMIUM."""
import os, subprocess, time, urllib.request, urllib.error, json, socket
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with socket.socket() as sock:
    sock.bind(('127.0.0.1',0)); port=sock.getsockname()[1]
base=f'http://127.0.0.1:{port}'
host=subprocess.Popen(['node','host.cjs','--no-open'],cwd=root,env={**os.environ,'OCTO_PORT':str(port)},stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
try:
    for _ in range(60):
        try:
            with urllib.request.urlopen(base+'/api/session',timeout=.2) as r: key=json.load(r)['key']; break
        except OSError: time.sleep(.1)
    else: raise RuntimeError('Host failed to start')
    def api(route,b=None):
        return json.load(urllib.request.urlopen(urllib.request.Request(base+'/api/'+route,data=json.dumps(b).encode() if b is not None else None,headers={'x-octo-key':key,'Content-Type':'application/json'}),timeout=3))
    with sync_playwright() as pw:
        executable=os.environ.get('CHROMIUM','/usr/bin/chromium')
        browser=pw.chromium.launch(executable_path=executable if Path(executable).exists() else None,args=['--no-sandbox','--disable-dev-shm-usage'])
        desktop=browser.new_context(viewport={'width':1250,'height':850}); page=desktop.new_page(); errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        def load(page, file, origin, prefs=None, force_hosted=False):
            # The sandbox blocks HTTP navigation. Bridge only test fetch calls via Python;
            # real host HTTP requests still run. Browser production source is unmodified on disk.
            def relay(url, opts):
                url=origin+url if url.startswith('/') else url
                req=urllib.request.Request(url, data=opts.get('body','').encode() if opts.get('body') is not None else None, headers=opts.get('headers',{}), method=opts.get('method','GET'))
                try:
                    with urllib.request.urlopen(req, timeout=3) as r: return {'status':r.status,'body':r.read().decode()}
                except urllib.error.HTTPError as e: return {'status':e.code,'body':e.read().decode()}
            page.expose_function('testRelay',relay)
            inject="""<script>const store=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)}});window.fetch=async(url,opts={})=>{let r=await testRelay(url,opts);return {ok:r.status>=200&&r.status<300,status:r.status,json:async()=>JSON.parse(r.body)}};</script>"""
            if prefs is not None: inject+='<script>localStorage.setItem("octo07.preferences",'+json.dumps(json.dumps(prefs))+')</script>'
            html=file.read_text().replace('<script src="/input.js"></script>','<script>'+ (root/'input.js').read_text()+'</script>')
            if force_hosted: html=html.replace("const served=location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname);","const served=true;")
            page.set_content(inject+html,wait_until='load')
        load(page,root/'launcher.html',base); page.screenshot(path=str(root/'launcher_preview.png'))
        page.locator('#host').click(); assert 'controller' in page.locator('#heading').inner_text()
        page.locator('#join').click(); assert 'Join a local crew' in page.locator('#heading').inner_text()
        page.locator('#options').click(); page.get_by_label('Rendering detail').select_option('low'); assert page.evaluate("JSON.parse(localStorage.getItem('octo07.preferences')).video")=='low'
        page.get_by_role('button',name='audio',exact=True).click(); page.get_by_label('Interface feedback').uncheck(); assert not page.evaluate("JSON.parse(localStorage.getItem('octo07.preferences')).audio")
        page.get_by_role('button',name='client_mods',exact=True).click(); page.wait_for_timeout(200); assert 'Metadata discovery only' in page.locator('#content').inner_text()
        page.get_by_role('button',name='server_mods',exact=True).click(); page.wait_for_timeout(200)
        page.locator('#check').click(); page.wait_for_timeout(200); assert 'No staged update' in page.locator('#content').inner_text()
        page.locator('#controllers').click(); page.get_by_role('button',name='Enable LAN controller').click(); page.wait_for_timeout(300)
        status=api('status'); assert status['enabled']; phoneport=status['addresses'][0].split(':')[-1].strip('/')
        mobile=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True); phone=mobile.new_page();phone.on('pageerror',lambda e:errors.append(str(e)))
        load(phone,root/'phone.html','http://127.0.0.1:'+phoneport);phone.locator('#code').fill(status['code']);phone.locator('#connect').click();phone.locator('#deck').wait_for(state='visible');page.get_by_role('button',name='Assign pilot').click(timeout=5000);phone.wait_for_timeout(250);assert 'Pilot assigned' in phone.locator('#state').inner_text();phone.screenshot(path=str(root/'phone_preview.png'))
        prefs=page.evaluate("JSON.parse(localStorage.getItem('octo07.preferences'))"); game=desktop.new_page();game.on('pageerror',lambda e:errors.append(str(e)));load(game,root/'game'/'PLAY.html',base,prefs,True);page=game;page.wait_for_timeout(300);assert 'SURFACE' in page.locator('#viewlabel').inner_text()
        # Two real browser contexts, remote input snapshots through actual HTTP host.
        # Use synthetic pointer events with real mouse down/up on phone, keep game visible.
        def hold(label,ms):
            b=phone.get_by_role('button',name=label,exact=True);box=b.bounding_box();phone.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2);phone.mouse.down();phone.wait_for_timeout(ms);phone.mouse.up();phone.wait_for_timeout(250)
        hold('Left',1450);hold('Forward',410)
        assert page.get_by_role('button',name='Board · E').is_enabled(),page.locator('#info').inner_text()
        hold('Interact',180);assert 'INTERIOR' in page.locator('#viewlabel').inner_text()
        hold('Chart',180);assert 'PAUSED' in page.locator('#viewlabel').inner_text();hold('Back / cancel',180);assert 'INTERIOR' in page.locator('#viewlabel').inner_text()
        # Browser-visible controller simulation tests the actual UI adapter.
        page.evaluate("window.mockPad={connected:true,index:0,axes:[1,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.mockPad]})")
        page.wait_for_timeout(2250);page.evaluate('mockPad.axes=[0,0]');page.wait_for_timeout(100)
        assert page.get_by_role('button',name='Use station · E').is_enabled();page.evaluate('mockPad.buttons[0].pressed=true');page.wait_for_timeout(150);page.evaluate('mockPad.buttons[0].pressed=false');assert 'PILOT' in page.locator('#viewlabel').inner_text()
        # A second phone uses a custom sensor while pilot retains input authority.
        science=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True).new_page();science.on('pageerror',lambda e:errors.append(str(e)))
        load(science,root/'phone.html','http://127.0.0.1:'+phoneport);science.locator('#name').fill('Science');science.locator('#code').fill(status['code']);science.locator('#connect').click();science.locator('#deck').wait_for(state='visible');science.locator('#sensorMode').click();science.locator('#sensorKind').select_option('survey');science.get_by_role('button',name='Mark Ana relay',exact=True).wait_for(timeout=5000);science.get_by_role('button',name='Mark Ana relay',exact=True).click();page.wait_for_timeout(850);assert 'Ana relay' in page.locator('#radarList').inner_text();assert 'Select an object' in page.locator('#target').inner_text();assert 'Pilot assigned' in phone.locator('#state').inner_text();science.screenshot(path=str(root/'science_preview.png'),full_page=True)
        # Load exact HTTP-served mesh script in the browser (test harness blocks URL navigation).
        page.add_script_tag(content=urllib.request.urlopen(base+'/fleet.js',timeout=5).read().decode());page.locator('#inspectFleet').click();page.locator('#inspectModel').select_option('courtyard');assert '36,770' in page.locator('#inspectStatus').inner_text();page.screenshot(path=str(root/'inspection_preview.png'),full_page=True);page.locator('#closeInspection').click()
        assert not errors,errors
        print('PASS browser UI with relayed actual HTTP host: preferences, mod menus, local update, phone pairing/assignment, phone walking/boarding/chart, mock gamepad movement and pilot seat; no page errors')
        browser.close()
finally:
    host.terminate();host.wait(timeout=5)
