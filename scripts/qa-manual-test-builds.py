"""Smoke test a built FINDR web app with Python Playwright and Node.js.
Example: python scripts/qa-manual-test-builds.py http://localhost:8000/Findr/app/ --offline
"""
import argparse
import json
from pathlib import Path
import subprocess

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]

MODELS_JS = """
import {trainers} from './public/app/test-builds/registry.mjs';
const sequence={
 mxpro4:['menu','enter','right','enter'], mxpro5:['menu','enter','right','enter'],
 'notifier-id2000':['open-log','select','select','down','select'],
 'notifier-id3000':['open-log','older'],
 'scantronic-9851':['demo-mains-fail','demo-open-log','timestamp'],
 'pyronix-euro-mini':['start-log','yes','yes','b'],
 'notifier-pearl':['open-view','one','select'],
 'menvier-ts690':['open-log','c','b'],
 'haes-esprit':['faults','down'],
};
console.log(JSON.stringify(trainers.map(t=>{
 const initial=t.initialState(), start=t.view(initial);
 const differs=state=>JSON.stringify(t.view(state)) !== JSON.stringify(start);
 const key=t.controls.find(k=>differs(t.press(initial,k.id)))?.id;
 const keys=sequence[t.id] || [key];
 if (keys.some(id=>!t.controls.some(k=>k.id===id))) throw Error('Bad exercise sequence '+t.id);
 const state=keys.reduce((s,k)=>t.press(s,k),initial);
 if (!differs(state)) throw Error('Exercise does not change the visible trainer: '+t.id);
 return {id:t.id,title:t.title,keys,initial:start.title,result:t.view(state).title};
})));
"""


def smoke(browser, root, models, width, offline):
    context = browser.new_context(viewport={"width": width, "height": 880},
        reduced_motion="reduce", service_workers="allow" if offline else "block")
    try:
        page = context.new_page()
        failures = []
        page.on("pageerror", lambda error: failures.append(str(error)))
        page.goto(root + "#emulator", wait_until="domcontentloaded")
        expect(page.locator(".emulator-profile-card")).to_have_count(16, timeout=17000)
        if offline:
            # Wait for the actual packaged service worker to precache the new model modules.
            page.wait_for_function("navigator.serviceWorker.controller!==null", timeout=90000)
            context.set_offline(True)
        else:
            page.get_by_role("link", name="Open Galaxy Dimension emulator", exact=True).click()
            expect(page.locator('[data-emulator-profile="galaxy-dimension"]')).to_be_visible()
            page.goto(root + "#emulator", wait_until="domcontentloaded")
        page.get_by_role("link", name="Manual-based test builds").click()
        expect(page.locator(".grid .card")).to_have_count(len(models))
        for model in models:
            page.locator('a[href="#build/' + model["id"] + '"]').click()
            expect(page.get_by_role("heading", name=model["title"], exact=True)).to_be_visible()
            player = page.locator(".board")
            display = player.locator(".lcd")
            state_parts = player.locator(".lcd, .leds, [data-screen-note]")
            expect(display).to_contain_text(model["initial"])
            before = state_parts.all_text_contents()
            for key in model["keys"]:
                player.locator('[data-key="' + key + '"]').click()
            expect(display).to_contain_text(model["result"])
            assert state_parts.all_text_contents() != before, model["id"]
            player.get_by_role("button", name="Reset demo").click()
            assert state_parts.all_text_contents() == before, model["id"]
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), model["id"]
            page.get_by_role("link", name="All test builds").click()
        page.get_by_role("link", name="Manual pack coverage").click()
        expect(page.locator(".pack-list li")).to_have_count(86)
        page.get_by_role("searchbox").fill("Advanced")
        expect(page.locator(".pack-list li:visible")).to_have_count(1)
        page.get_by_role("link", name="Back to Emulators").click()
        expect(page.locator(".emulator-profile-card")).to_have_count(16)
        assert not failures, failures
        print(width, "offline" if offline else "online", len(models), "trainer interactions, 86 packs and original picker passed", flush=True)
    finally:
        context.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("app_url", help="Built FINDR app URL, including its deployment path")
    parser.add_argument("--offline", action="store_true")
    parser.add_argument("--executable")
    args = parser.parse_args()
    models = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", MODELS_JS], cwd=ROOT, text=True))
    with sync_playwright() as playwright:
        launch = {"executable_path":args.executable} if args.executable else {}
        browser = playwright.chromium.launch(**launch)
        for width in ((390,) if args.offline else (320, 390, 1440)):
            smoke(browser, args.app_url.rstrip("/") + "/", models, width, args.offline)
        browser.close()


if __name__ == "__main__":
    main()
