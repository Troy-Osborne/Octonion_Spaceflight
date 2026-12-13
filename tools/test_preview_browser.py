"""Real Chromium smoke check. Run with Python Playwright and Chromium installed."""
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(args=["--no-sandbox"])
    page=browser.new_page()
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto((root/"game/split-showcase.html").as_uri())
    page.wait_for_function("document.getElementById('health-summary').dataset.state === 'ready'")
    start=page.evaluate("PreviewBoot.snapshot().frames")
    page.locator("#play").click()
    page.wait_for_function("PreviewBoot.snapshot().time > .5")
    assert page.evaluate("PreviewBoot.snapshot().frames")>start
    page.locator("#play").click()
    page.wait_for_function("PreviewBoot.snapshot().state === 'paused'")
    page.locator("#seek").evaluate("(el)=>{el.value=44.9;el.dispatchEvent(new Event('input'))}")
    page.locator("#play").click()
    page.wait_for_function("PreviewBoot.snapshot().state === 'complete'")
    assert page.evaluate("PreviewBoot.snapshot().time") == 45
    assert not errors,errors
    print("PASS: actual browser startup, frames, pause, seek and completion")
    with tempfile.TemporaryDirectory() as tmp:
        # A copied single file must work without the repository assets.
        path=Path(tmp)/"standalone.html"
        path.write_bytes((root/"game/split-showcase.html").read_bytes())
        page.goto(path.as_uri())
        page.wait_for_function("PreviewBoot.snapshot().state === 'ready'")
        print("PASS: standalone HTML in an empty directory")
    browser.close()
