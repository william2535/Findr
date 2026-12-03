"""Smoke test a built FINDR web app with Python Playwright and Node.js.
Example: python scripts/qa-manual-test-builds.py http://localhost:8000/Findr/app/ --offline
"""
import argparse
import json
import re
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
 'pyronix-sterling-10':['open-log','up'],
 'veritas-r8':['zone-8','demo-log','digit-1'],
 'notifier-pearl':['open-view','one','select'],
 'menvier-ts690':['open-log','c','b'],
 'menvier-ts510':['demo-history','digit-8'],
 'haes-esprit':['faults','down'],
 'morley-dx-connexion':['open-view','two','down'],
 'ziton-zp3':['demo-faults','view-points','down'],
 'protec-6100':['fire'],
 'risco-agility-4':['ac-fault'],
 'protec-6300':['demo-log','next','select'],
 'advanced-axis-en':['menu','enter','down','down','enter','enter','enter'],
 'gent-sentri-one':['menu-select','menu-select','cycle','menu-select','menu-select'],
 'fike-duonet':['event-log','down'],
 'kentec-sigma-cpa':['zone-fault'],
 'c-tec-cfp-alarmsense':['zone-fault'],
 'morley-dimension-dx':['demo-fault','right','right'],
 'orisec-wcp40k':['open-log','down','right'],
 'comelit-ipnvr125a':['device-log'],
 'paxton-net2-plus':['server-100'],
 'paxton-net2-nano':['wireless'],
 'advanced-exgo':['next-sample','next-sample','down'],
 'tynetec-advent-xt2-manager':['event-log','demo-flat-a','refresh'],
 'risco-lightsys-air':['comms-trouble'],
 'c-tec-cast-zfp':['demo-fault','faults','down','fault-detail'],
 'c-tec-cast-xfp':['demo-fault','down','info','info'],
};
console.log(JSON.stringify(trainers.map(t=>{
 const initial=t.initialState(), start=t.view(initial);
 const differs=state=>JSON.stringify(t.view(state)) !== JSON.stringify(start);
 const key=t.controls.find(k=>differs(t.press(initial,k.id)))?.id;
 const keys=sequence[t.id] || [key];
 if (keys.some(id=>!t.controls.some(k=>k.id===id))) throw Error('Bad exercise sequence '+t.id);
 const state=keys.reduce((s,k)=>t.press(s,k),initial);
 if (!differs(state)) throw Error('Exercise does not change the visible trainer: '+t.id);
 const end=t.view(state);
 const lamps=(end.indicators || []).filter(i=>i.color || i.pattern === 'flashing');
 return {id:t.id,title:t.title,category:t.category,keys,initial:t.fascia==="id2000"?start.lines[0]:start.title,result:t.fascia==="id2000"?end.lines[0]:t.fascia==="castle-euro-mini-lcd"?end.display[0]:end.title,lamps};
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
        search = page.get_by_role("searchbox", name="Find a trainer")
        search.fill("Sterling 10")
        expect(page.locator(".grid .card:visible")).to_have_count(1)
        expect(page.locator(".grid .card:visible")).to_contain_text("Sterling 10")
        search.fill("wcp40k")
        expect(page.locator(".grid .card:visible")).to_have_count(1)
        for category in ("CCTV", "Warden call"):
            count = sum(model["category"] == category for model in models)
            if count:
                search.fill(category)
                expect(page.locator(".grid .card:visible")).to_have_count(count)
        search.fill("no such panel 0000")
        expect(page.locator("[data-trainer-results]")).to_have_text("No matching trainers.")
        expect(page.locator(".grid .card:visible")).to_have_count(0)
        search.fill("")
        expect(page.locator(".grid .card:visible")).to_have_count(len(models))
        for model in models:
            page.locator('a[href="#build/' + model["id"] + '"]').click()
            expect(page.get_by_role("heading", name=model["title"], exact=True)).to_be_visible()
            if model["id"] == "protec-6500":
                source_page = page.locator(".source-list").get_by_role("link", name="Manual p. 27")
                expect(source_page).to_have_attribute("href", re.compile(r"^https://www\.manualslib\.com/"))
                expect(page.locator(".pr65-case")).to_be_visible()

            player = page.locator(".board")
            display = player.locator(".lcd")
            state_parts = player.locator(".lcd, .leds, [data-screen-note]")
            expect(display).to_contain_text(model["initial"])
            before = state_parts.all_text_contents()
            for key in model["keys"]:
                player.locator('[data-key="' + key + '"]').click()
            expect(display).to_contain_text(model["result"])
            assert state_parts.all_text_contents() != before, model["id"]
            for lamp in model["lamps"]:
                flashing = lamp.get("pattern") == "flashing" and lamp["active"]
                status = "flashing" if flashing else "on" if lamp["active"] else "off"
                marker = player.locator(".leds li").filter(has_text=re.compile("^" + re.escape(f'{lamp["label"]}: {status}') + "$"))
                expect(marker).to_be_visible()
                if lamp.get("color"):
                    expect(marker).to_have_attribute("data-color", lamp["color"])
                if flashing:
                    expect(marker).to_have_attribute("data-flashing", "true")
            if model["id"] == "pyronix-sterling-10":
                front = player.locator(".sl10-shell")
                def slkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front.locator(".sl10-keys button")).to_have_count(16)
                expect(slkey("inert-set")).to_have_attribute("aria-disabled", "true")
                expect(display.locator('[aria-current="true"]')).to_have_text("INTRUDER ALARM")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Entry 2 of 3")
                slkey("up").click()
                slkey("up").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("TAMPER ALARM")
                slkey("cover").click()
                expect(front.locator(".sl10-keys")).to_be_hidden()
                front.focus()
                page.keyboard.press("ArrowDown")
                expect(display.locator('[aria-current="true"]')).to_have_text("TAMPER ALARM")
                slkey("cover").click()
                front.focus()
                page.keyboard.press("ArrowDown")
                expect(display.locator('[aria-current="true"]')).to_have_text("INTRUDER ALARM")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/sl10-{width}.png")
                slkey("func").click()
                slkey("show-mains").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Power Fail")
                slkey("view-fault").click()
                expect(display).to_contain_text("MAINS (AC)")
            if model["id"] == "pyronix-euro-mini":
                def ek(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".emin-shell")
                expect(front.locator(".emin-keys button")).to_have_count(16)
                expect(ek("inert-a")).to_have_attribute("aria-disabled","true")
                ek("c").click()
                expect(display.locator('[aria-current="true"]')).to_contain_text("Area:")
                expect(player.locator("[data-cursor-label]")).to_contain_text("User:")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/emin-{width}.png")
                ek("cover").click()
                expect(ek("cover")).to_have_attribute("aria-expanded","false")
                expect(ek("yes")).to_be_hidden()
                ek("cover").click()
                expect(ek("yes")).to_be_visible()
                front.focus()
                for key in ["Escape","Escape"]:
                    page.keyboard.press(key)
                expect(display).to_contain_text("EURO mini")
                ek("alert").click()
                expect(front.locator('[data-emin-lamp="Alert"]')).to_have_attribute("data-flashing","true")
                ek("fault").click()
                expect(front.locator('[data-emin-lamp="Fault"]')).to_have_attribute("data-active","true")
                expect(front.locator('[data-emin-lamp="Fault"]')).to_have_attribute("data-flashing","false")
            if model["id"] == "advanced-exgo":
                front=player.locator(".exgo-case")
                def exkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front.locator("button")).to_have_count(2)
                expect(front.locator('[data-exgo-lamp="General Fault"]')).to_have_attribute("data-active","true")
                expect(display).to_contain_text("DETECTION ZONE 3")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Condition 2 of 2")
                exkey("history-open").click()
                expect(display).to_contain_text("EVENT: 3/3")
                front.focus()
                page.keyboard.press("ArrowUp")
                expect(display).to_contain_text("EVENT: 2/3")
                expect(display.locator('[aria-current="true"]')).to_have_text("OPEN CIRCUIT")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/exgo-{width}.png")
                exkey("history-back").click()
                expect(display).to_contain_text("DETECTION ZONE 3")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Condition 2 of 2")
            if model["id"] == "paxton-net2-nano":
                front=player.locator(".pax-nano")
                def nanokey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front.locator("[data-nano-lamp]")).to_have_count(3)
                expect(front.locator('[data-nano-lamp="2"]')).to_have_attribute("data-active","true")
                expect(front.locator('[data-nano-lamp="2"]')).to_have_attribute("data-color","blue")
                nanokey("events-open").click()
                display.get_by_label("Door",exact=True).select_option("workshop")
                expect(display.locator("tbody tr")).to_have_count(3)
                display.get_by_role("button",name="Select Workshop event at 10:14").click()
                expect(display.locator(".pax-selected")).to_contain_text("Workshop")
                expect(display.locator('tr[aria-current="true"]')).to_have_count(1)
                if not offline and width in (320,1440):
                    player.screenshot(path=f"/tmp/n2nano-{width}.png")
                nanokey("cover-view").click()
                expect(front.locator(".nano-cover")).to_be_visible()
                expect(front.locator(".nano-internal")).to_be_hidden()
                expect(display.locator('tr[aria-current="true"]')).to_have_count(1)
                nanokey("cover-view").click()
                expect(front.locator(".nano-internal")).to_be_visible()
                nanokey("events-back").click()
                expect(front.locator('[data-nano-lamp="2"]')).to_have_attribute("data-active","true")
                nanokey("no-power").click()
                expect(front.locator('[data-nano-lamp="0"]')).to_have_attribute("data-active","false")
            if model["id"] == "paxton-net2-plus":
                front=player.locator(".pax-plus")
                def paxkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front.locator("[data-pax-lamp]")).to_have_count(6)
                expect(front.locator("button")).to_have_count(0)
                paxkey("boot").click()
                expect(front.locator('[data-pax-lamp="1"]')).to_have_attribute("data-rate","rapid")
                paxkey("server-10").click()
                expect(front.locator('[data-pax-lamp="3"]')).to_have_attribute("data-color","amber")
                paxkey("events-open").click()
                expect(display.locator("tbody tr").first).to_contain_text("10:24")
                kw=display.get_by_label("Search events")
                kw.fill("Workshop")
                kw.press("Enter")
                expect(display.locator("tbody tr")).to_have_count(3)
                display.get_by_role("button",name="Select Workshop event at 10:18").click()
                expect(display.locator('tr[aria-current="true"]')).to_have_count(1)
                expect(display.locator(".pax-selected")).to_contain_text("Workshop")
                if not offline and width in (320,1440):
                    player.screenshot(path=f"/tmp/paxplus-{width}.png")
                paxkey("events-clear").click()
                expect(display.locator("tbody tr").first).to_contain_text("10:24")
                display.get_by_label("Door",exact=True).select_option("reception")
                expect(display.locator("tbody tr")).to_have_count(2)
                paxkey("events-back").click()
                expect(front.locator('[data-pax-lamp="3"]')).to_have_attribute("data-color","amber")
            if model["id"] == "comelit-ipnvr125a":
                rack=player.locator(".co125-rack")
                expect(rack).to_have_attribute("aria-label",re.compile("IPNVR125A"))
                expect(rack.locator("button")).to_have_count(0)
                expect(display.locator("nav [aria-current=page]")).to_have_text("Device Log")
                display.get_by_label("Main Type of Log").select_option("exception")
                display.get_by_label("Sub Type").select_option("video")
                display.get_by_label("From",exact=True).fill("2026-09-12T14:20")
                expect(display.locator("tbody tr")).to_have_count(4)
                display.get_by_role("button",name="Search",exact=True).click()
                expect(display.locator("tbody tr")).to_have_count(1)
                expect(display.locator("tbody tr")).to_contain_text("Video lost")
                display.get_by_role("button",name="Select Video lost at 14:32").click()
                expect(display.locator('tr[aria-current="true"]')).to_have_count(1)
                expect(display.locator(".co125-selection")).to_contain_text("Channel 2")
                if not offline and width in (320,1440):
                    player.screenshot(path=f"/tmp/co125-{width}.png")
                display.get_by_label("To",exact=True).fill("2026-09-12T13:00")
                display.get_by_role("button",name="Search",exact=True).click()
                expect(display.locator(".co125-count")).to_contain_text("From must be")
                display.get_by_role("button",name="Stream Info.",exact=True).click()
                expect(display).to_contain_text("1,920 kb/s")
                display.get_by_role("button",name="HDD Setting",exact=True).click()
                expect(display).to_contain_text("Free Space: 122,880 MB")
            if model["id"] == "risco-lightsys-air":
                front=player.locator(".air-cabinet")
                panda=player.locator(".ag4-panda")
                def airkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front.locator("[data-air-lamp]")).to_have_count(3)
                expect(front.locator(".lcd")).to_have_count(0)
                expect(front.locator('[data-air-lamp="2"]')).to_have_attribute("data-flashing","true")
                airkey("demo-menu").click()
                airkey("enter").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Trouble")
                airkey("enter").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Comms trouble")
                if not offline and width in (320,1440):
                    player.locator(".ag4-pair").screenshot(path=f"/tmp/air-{width}.png")
                airkey("back").click()
                airkey("newer").click()
                airkey("enter").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Demo Office")
                airkey("back").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Alarm Memory")
                airkey("back").click()
                panda.focus()
                page.keyboard.press("ArrowDown")
                page.keyboard.press("Enter")
                expect(display.locator('[aria-current="true"]')).to_have_text("AC restored")
                page.keyboard.press("ArrowUp")
                expect(display).to_contain_text("15/06 09:43")
                airkey("battery-trouble").click()
                expect(front.locator('[data-air-lamp="0"]')).to_have_attribute("data-color","amber")
            if model["id"] == "risco-agility-4":
                panda=player.locator(".ag4-panda")
                def agkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(player.locator(".ag4-panel .lcd")).to_have_count(0)
                expect(player.locator('[data-ag4-lamp="0"]')).to_have_attribute("data-rate","rapid")
                agkey("low-battery").click()
                expect(player.locator('[data-ag4-lamp="0"]')).to_have_attribute("data-rate","slow")
                expect(agkey("inert-lock")).to_have_attribute("aria-disabled","true")
                agkey("demo-menu").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Event Log")
                agkey("enter").click()
                agkey("older").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("AC fault")
                if not offline and width in (320,1440):
                    player.locator(".ag4-pair").screenshot(path=f"/tmp/ag4-{width}.png")
                agkey("back").click()
                panda.focus()
                page.keyboard.press("ArrowDown")
                page.keyboard.press("Enter")
                expect(display.locator('[aria-current="true"]')).to_have_text("Low battery")
                agkey("back").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Current Faults")
            if model["id"] == "orisec-wcp40k":
                front=player.locator(".o40-cabinet")
                def o40key(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(o40key("inert-arm")).to_have_attribute("aria-disabled","true")
                expect(display.locator('[aria-current="true"]')).to_contain_text("Alarms")
                o40key("open-menu").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("View event log")
                o40key("down").click()
                expect(player.locator("[data-cursor-label]")).to_contain_text("View mandatory log")
                o40key("enter").click()
                expect(display).to_contain_text("Tamper 03 Alarm")
                o40key("back").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("View mandatory log")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/ori40k-{width}.png")
                front.focus()
                page.keyboard.press("ArrowDown")
                page.keyboard.press("Enter")
                expect(display).to_contain_text("Demo workshop")
                page.keyboard.press("ArrowUp")
                expect(display).to_contain_text("Demo corridor")
                o40key("active").click()
                expect(front.locator("[data-o40-led]")).to_have_attribute("data-color","yellow")
                expect(display).to_contain_text("Zone Active")
                role=page.get_by_label("Practice access mode")
                role.select_option("user")
                expect(display).to_contain_text("User menu")
                expect(o40key("open-log")).to_be_hidden()
                expect(display).not_to_contain_text("System tests")
                role.select_option("manager")
                o40key("down").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("System tests")
                o40key("enter").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Walk test zones")
                o40key("enter").click()
                o40key("demo-zone-1").click()
                expect(display).to_contain_text("Tested 1 / 2")
                o40key("back").click()
                expect(o40key("demo-zone-1")).to_be_hidden()
                o40key("enter").click()
                expect(display).to_contain_text("Tested 0 / 2")
                role.select_option("master")
                expect(display).to_contain_text("Master menu")
                expect(o40key("demo-zone-1")).to_be_hidden()
                role.select_option("engineer")
                expect(display.locator('[aria-current="true"]')).to_have_text("Setup Wireless Zones")
                o40key("enter").click()
                expect(o40key("demo-learn-wireless")).to_be_hidden()
                o40key("down").click()
                expect(display.locator('[aria-current="true"]')).to_contain_text("ID:")
                o40key("demo-learn-wireless").click()
                expect(display).to_contain_text("Fictional PIR learned")
                if not offline and width == 320:
                    context.grant_permissions(["clipboard-read","clipboard-write"])
                    page.get_by_role("button",name="Copy test note").click()
                    expect(page.get_by_text("Test note copied.",exact=True)).to_be_visible()
                    assert "Practice role: Engineer" in page.evaluate("navigator.clipboard.readText()")
                role.select_option("user")
                expect(o40key("demo-learn-wireless")).to_be_hidden()
            if model["id"] == "menvier-ts510":
                front=player.locator(".t5-cabinet")
                def t5key(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front.locator(".lcd")).to_have_count(0)
                expect(front.locator("[data-t5-lamp]")).to_have_count(10)
                expect(front.locator('[data-t5-lamp="Zone 3"]')).to_have_attribute("data-active","true")
                expect(display.locator('[aria-current="true"]')).to_contain_text("Recent zone 3")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Record 8")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/t5-{width}.png")
                front.focus()
                page.keyboard.press("1")
                expect(display).to_contain_text("oldest")
                expect(front.locator('[data-t5-lamp="Zone 2"]')).to_have_attribute("data-active","true")
                t5key("digit-0").click()
                t5key("line-trouble").click()
                expect(front.locator('[data-t5-lamp="CALL ENGR"]')).to_have_attribute("data-flashing","true")
                t5key("zone-tamper").click()
                expect(front.locator('[data-t5-lamp="Zone 3"]')).to_have_attribute("data-flashing","true")
                expect(front.locator('[data-t5-lamp="TAMPER"]')).to_have_attribute("data-active","true")
            if model["id"] == "veritas-r8":
                front=player.locator(".r8p-shell")
                def vkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(front).to_have_attribute("aria-label","Interactive Texecom Veritas R8 LED remote")
                expect(front.locator(".lcd")).to_have_count(0)
                expect(front.locator('[data-r8p-zone="3"]')).to_have_attribute("data-flashing","true")
                expect(front.locator('[data-r8p-zone="5"]')).to_have_attribute("data-active","true")
                expect(front.locator('[data-r8p-zone="5"]')).to_have_attribute("data-flashing","false")
                expect(display.locator('[aria-current="true"]')).to_contain_text("First recorded zone: 3")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/vr8-{width}.png")
                vkey("reset-view").click()
                vkey("cover").click()
                expect(front.locator("#vr8-keys")).to_be_hidden()
                front.focus()
                page.keyboard.press("7")
                expect(display.locator('[aria-current="true"]')).to_contain_text("Select 1–7")
                vkey("cover").click()
                front.focus()
                page.keyboard.press("7")
                expect(display).to_contain_text("oldest")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Event 7")
                vkey("reset-view").click()
                vkey("reset-view").click()
                expect(front.locator('[data-r8p-zone="8"]')).to_have_attribute("data-active","true")
                expect(front.locator('[data-r8p-status="unset"]')).to_have_attribute("data-active","true")
            if model["id"] == "veritas-r8-plus":
                def rpkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".r8p-shell")
                expect(front.locator("[data-r8p-zone]")).to_have_count(8)
                expect(front.locator(".lcd")).to_have_count(0)
                expect(rpkey("inert-omit")).to_have_attribute("aria-disabled","true")
                rpkey("digit-4").click()
                expect(display.locator('[aria-current="true"]')).to_contain_text("Select 1–7")
                rpkey("digit-1").click()
                expect(front.locator('[data-r8p-zone="6"]')).to_have_attribute("data-flashing","true")
                expect(front.locator('[data-r8p-zone="2"]')).to_have_attribute("data-active","true")
                expect(front.locator('[data-r8p-zone="2"]')).to_have_attribute("data-flashing","false")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Event 1")
                rpkey("reset-view").click()
                front.focus()
                for key in ["4","7"]:
                    page.keyboard.press(key)
                expect(front.locator('[data-r8p-zone="7"]')).to_have_attribute("data-flashing","true")
                expect(display.locator('[aria-current="true"]')).to_contain_text("First recorded zone: 7")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/r8p-{width}.png")
                for _ in range(2):
                    rpkey("reset-view").click()
                expect(front.locator('[data-r8p-status="unset"]')).to_have_attribute("data-active","true")
            if model["id"] == "scantronic-9851":
                def s98key(value):
                    return player.locator(f'[data-key="{value}"]')
                shell=player.locator(".s98-shell")
                expect(shell.locator(".s98-pad button,.s98-levels button")).to_have_count(16)
                expect(s98key("inert-a")).to_have_attribute("aria-disabled","true")
                expect(shell.locator('[data-s98-lamp="mains"]')).to_have_attribute("data-flashing","true")
                expect(display.locator('[aria-current="true"]')).to_have_text("02/12/26 09:02")
                s98key("demo-mains-restored").click()
                expect(shell.locator('[data-s98-lamp="mains"]')).to_have_attribute("data-flashing","false")
                s98key("demo-menu").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("5: Read event log")
                shell.focus()
                for key in ["5","1","Enter"]:
                    page.keyboard.press(key)
                expect(display.locator('[aria-current="true"]')).to_have_text("02/12/26 09:02")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Event 2 of 3")
                if not offline and width in (320,1440):
                    shell.screenshot(path=f"/tmp/s9851-{width}.png")
                page.keyboard.press("Escape")
                expect(display).to_contain_text("02/12/26 09:04")
            if model["id"] == "menvier-ts690":
                def mkey(value):
                    return player.locator(f'[data-key="{value}"]')
                shell=player.locator(".m690-shell")
                expect(shell.locator(".m690-grid button")).to_have_count(16)
                expect(mkey("inert-ent")).to_have_attribute("aria-disabled","true")
                mkey("open-menu").click()
                expect(display.locator('[aria-current="true"]')).to_contain_text("9: View Log")
                mkey("nine").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("AC RESTORED")
                shell.focus()
                for key in ["a","a","b"]:
                    page.keyboard.press(key)
                expect(display.locator('[aria-current="true"]')).to_have_text("Demo corridor")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Demo corridor")
                mkey("cover").click()
                expect(mkey("cover")).to_have_attribute("aria-expanded","false")
                expect(mkey("a")).to_be_hidden()
                mkey("cover").click()
                expect(mkey("a")).to_be_visible()
                if not offline and width in (320,1440):
                    shell.screenshot(path=f"/tmp/ts690-{width}.png")
                shell.focus()
                for key in ["Escape","Escape","Escape"]:
                    page.keyboard.press(key)
                expect(display).to_contain_text("SYSTEM OPEN")
                mkey("power-loss").click()
                expect(shell.locator('[data-m690-lamp="Power"]')).to_have_attribute("data-flashing","true")
            if model["id"] == "tynetec-advent-xt2-manager":
                def xtkey(value):
                    return player.locator(f'[data-key="{value}"]')
                panel=player.locator(".xt2-shell")
                expect(display.locator("tbody tr")).to_have_count(2)
                expect(xtkey("settings")).to_have_attribute("aria-disabled","true")
                display.locator('[data-xt2-filter="flat"]').select_option("Demo Flat B")
                expect(display.locator('[aria-current="true"]')).to_have_text("Filters not yet applied")
                expect(display.locator("tbody tr")).to_have_count(2)
                xtkey("refresh").click()
                expect(display.locator("tbody tr")).to_have_count(1)
                expect(display.locator("tbody tr")).to_contain_text("Smoke alarm")
                if not offline and width==1440:
                    panel.screenshot(path=f"/tmp/xt2-event-{width}.png")
                xtkey("demo-calls").click()
                xtkey("alarm-status").click()
                expect(display.locator("tbody tr")).to_have_count(2)
                xtkey("call-1").click()
                expect(display.locator('[aria-current="true"]')).to_contain_text("Accepted")
                xtkey("home").click()
                xtkey("flat-status").click()
                xtkey("range-1").click()
                expect(xtkey("range-1")).to_have_attribute("aria-pressed","true")
                expect(display.locator(".xt2-flats button")).to_have_count(8)
                xtkey("flat-1").click()
                expect(display.locator(".xt2-flat-detail")).to_contain_text("Demo Flat 10")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Demo Flat 10")
                xtkey("demo-normal").click()
                if not offline and width in (320,1440):
                    panel.screenshot(path=f"/tmp/xt2-{width}.png")
                xtkey("demo-offline").click()
                expect(xtkey("event-log")).to_have_attribute("aria-disabled","true")
            if model["id"] == "protec-6100":
                def p61key(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".p61-case")
                expect(front.locator(".p61-zones i")).to_have_count(16)
                expect(p61key("inert-sound")).to_have_attribute("aria-disabled","true")
                expect(front.locator('[data-p61-lamp="Zone 2"]')).to_have_attribute("data-color","red")
                p61key("enter").click()
                expect(display.locator('[aria-current="true"]')).to_contain_text("Address 018")
                p61key("zone-fault").click()
                expect(front.locator('[data-p61-lamp="Zone 4"]')).to_have_attribute("data-color","yellow")
                p61key("demo-menu").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("View Faults")
                for key in ["left","left","left","left","enter"]:
                    p61key(key).click()
                expect(display.locator('[aria-current="true"]')).to_have_text("5 alarms")
                expect(player.locator("[data-cursor-label]")).to_contain_text("5 alarms")
                front.focus()
                for key in ["Enter","ArrowRight","Enter","ArrowLeft"]:
                    page.keyboard.press(key)
                expect(display.locator('[aria-current="true"]')).to_have_text("Event 002")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Address 004")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/p61-{width}.png")
            if model["id"] == "morley-dimension-dx":
                def dimkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".d20-case")
                expect(front.locator(".d20-zone i")).to_have_count(20)
                expect(dimkey("reset")).to_have_attribute("aria-disabled","true")
                expect(display.locator('[aria-current="true"]')).to_contain_text("DEMO EAST CORRIDOR")
                expect(front.locator('[data-d20-lamp="Fault"]')).to_have_attribute("data-active","true")
                dimkey("demo-menu").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("5:View Mode")
                dimkey("five").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("View Mode · 1/2")
                dimkey("down").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("View Mode · more · 2/2")
                dimkey("six").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Current Alarm Count is 03")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Alarm count 03")
                front.focus()
                for key in ["Escape","ArrowUp","1","ArrowDown"]:
                    page.keyboard.press(key)
                expect(display.locator('[aria-current="true"]')).to_contain_text("L1 Sensor 012")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/d20-{width}.png")
            if model["id"] == "protec-6300":
                def p63key(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".p63-case")
                expect(front.locator(".p63-zone div i")).to_have_count(32)
                expect(p63key("inert-sound")).to_have_attribute("aria-disabled","true")
                player.get_by_role("button", name="Reset demo").click()
                for key in ["menu","previous","previous","select","select"]:
                    p63key(key).click()
                expect(display.locator('[aria-current="true"]')).to_have_text("RESET EVENT COUNTS? NO")
                p63key("next").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("RESET EVENT COUNTS? NO")
                for key in ["select","select","select"]:
                    p63key(key).click()
                expect(display.locator('[aria-current="true"]')).to_have_text("Training room")
                front.focus()
                for key in ["Escape","ArrowRight","Enter","ArrowRight","Enter","ArrowRight"]:
                    page.keyboard.press(key)
                expect(display.locator('[aria-current="true"]')).to_have_text("ADD")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Addresses 09 to 16")
                reading=display.locator(".p63-reading").first
                box=reading.bounding_box()
                assert box["x"] + box["width"] <= width, box
                assert reading.evaluate("el=>el.scrollWidth <= el.clientWidth + 1"), width
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/p63-{width}.png")
            if model["id"] == "notifier-id2000":
                def id2key(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".id2-case")
                expect(front.locator(".id2-zone-numbers [data-id2-lamp]")).to_have_count(32)
                expect(id2key("recognition-2")).to_have_attribute("aria-disabled","true")
                case=front.bounding_box()
                assert case["x"]+case["width"]<=width, case
                id2key("open-menu").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("2=Log/Display")
                id2key("digit-2").click()
                id2key("digit-1").click()
                id2key("select").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("20-Nov")
                id2key("select").click()
                expect(display.locator('[aria-current="true"]')).to_have_text("12:00")
                id2key("demo-fault").click()
                expect(front.locator('[data-id2-lamp="Zone 4 fault / disable / test"]')).to_have_attribute("data-active","true")
                front.focus()
                for key in ["2","0","0","0","2","Enter","ArrowUp","Enter","Enter"]:
                    page.keyboard.press(key)
                expect(display.locator('[aria-current="true"]')).to_contain_text("31%")
                expect(player.locator("[data-cursor-label]")).to_contain_text("31%")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/id2-{width}.png")
            if model["id"] == "fike-twinflexpro":
                def tfkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".tf-case")
                expect(front.locator(".tf-zones [data-tf-lamp]")).to_have_count(8)
                tfkey("callpoint").click()
                expect(front.locator('[data-tf-lamp="Zone 3 — alarm"]')).to_have_attribute("data-flashing","true")
                for key in ("zone-fault","open-current","enter","digit-2","enter"):
                    tfkey(key).click()
                expect(display).to_contain_text("Device missing")
                tfkey("esc").click()
                selected=display.locator("[aria-current=true]")
                expect(selected).to_have_text("2. Current Faults")
                expect(selected).to_have_css("background-color","rgb(32, 57, 46)")
                for key in ("open-supervisor","digit-5","enter","digit-3","enter","esc"):
                    tfkey(key).click()
                expect(selected).to_have_text("3. Fault Logs")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Fault Logs")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/tf-{width}.png")
            if model["id"] == "advanced-axis-en":
                def akey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".axis-en-case")
                expect(front).to_be_visible()
                expect(display).to_contain_text("Panel Circuits")
                for key in ("esc","down","right","enter"):
                    akey(key).click()
                choice=display.locator("[aria-current=true]")
                expect(choice).to_have_text("ALL EVENTS")
                akey("down").click()
                expect(choice).to_have_text("FIRE EVENTS ONLY")
                expect(choice).to_have_css("background-color","rgb(37, 58, 48)")
                akey("enter").click()
                expect(display).to_contain_text("Entry 0076")
                for key in ("digit-0","digit-0","digit-7","digit-4","enter"):
                    akey(key).click()
                expect(display).to_contain_text("Entry 0074")
                akey("esc").click()
                expect(choice).to_have_text("LOG")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: LOG")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/axis-{width}.png")
            if model["id"] == "protec-6500":
                def prkey(value):
                    return player.locator(f'[data-key="{value}"]')
                prkey("demo-auxiliary").click()
                expect(player.locator('[data-pr65-lamp="Aux Supply Fault"]')).to_have_attribute("data-flashing","true")
                prkey("fault-summary").click()
                expect(display).to_contain_text("Fault detail")
                for key in ("history","types","type-2","today","accept"):
                    prkey(key).click()
                expect(display).to_contain_text("Auxiliary supply fault")
                expect(display).not_to_contain_text("Prior equipment fault")
                prkey("exit").click()
                selected=display.locator("[aria-current=true]")
                expect(selected).to_have_text("3 Faults")
                expect(selected).to_have_css("background-color","rgb(21, 60, 88)")
                display.locator("[data-pr65-date]").fill("2026-12-03T00:00")
                prkey("accept").click()
                expect(display).to_contain_text("Prior equipment fault")
                prkey("history").click()
                prkey("count").click()
                expect(display.locator(".pr65-pop")).to_contain_text("Historic alarm count = 3")
                prkey("ok").click()
                expect(selected).to_have_text("Historic Alarm Count")
                front=player.locator(".pr65-case")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/pr65-{width}.png")
            if model["id"] == "notifier-pearl":
                def pkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".pearl-case")
                expect(front).to_be_visible()
                pkey("open-view").click()
                pkey("down").click()
                chosen=display.locator('[aria-current=true]')
                expect(chosen).to_have_text("2: Device Status")
                expect(chosen).to_have_css("background-color","rgb(37, 59, 49)")
                for key in ("select","two","one","two","digit-0","select"):
                    pkey(key).click()
                expect(display).to_contain_text("Loop 2 Sensor 20")
                expect(display).to_contain_text("Processed: 49")
                pkey("refresh").click()
                expect(display).to_contain_text("Processed: 50")
                pkey("down").click()
                expect(display).to_contain_text("Demo serial")
                for _ in range(4):
                    pkey("back").click()
                expect(chosen).to_have_text("2: Device Status")
                pkey("three").click()
                expect(display).to_contain_text("Total alarm entries: 0003")
                pkey("back").click()
                expect(chosen).to_have_text("3: Alarm Count")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/pearl-{width}.png")
            if model["id"] == "c-tec-cast-xfp":
                def xkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".xfp-case")
                expect(front.locator(".xfp-zones [data-xfp-lamp]")).to_have_count(32)
                expect(display).to_contain_text("Loop 2 · Address 008")
                xkey("demo-normal").click()
                xkey("menu").click()
                for key in ("down","down","accept"):
                    xkey(key).click()
                expect(display).to_contain_text("Lamp Test")
                expect(front.locator('[data-xfp-lamp][data-active="true"]')).to_have_count(43)
                expect(display.locator('[aria-current=true]')).to_have_text("Lamp Test",timeout=5000)
                xkey("demo-al2").click()
                for key in ("down","down","down","down","accept","down","accept"):
                    xkey(key).click()
                expect(display).to_contain_text("Event 499")
                xkey("up").click()
                expect(display).to_contain_text("Event 498")
                xkey("back").click()
                expect(display.locator('[aria-current=true]')).to_have_text("Display Event History")
                role=page.get_by_label("Practice access mode")
                role.select_option("al3")
                for k in ("down","accept","accept","accept","accept","down","accept","accept","demo-fixture"):
                    xkey(k).click()
                expect(display).to_contain_text("Demo detector tested")
                expect(front.locator('[data-xfp-lamp="Test"]')).to_have_attribute("data-active","true")
                role.select_option("al1")
                for k in ("down","down","accept"):
                    xkey(k).click()
                expect(display).to_contain_text("Zone 1")
                role.select_option("al3")
                for k in ("down","accept","accept","accept","accept","up","accept"):
                    xkey(k).click()
                expect(front.locator('[data-xfp-lamp="Test"]')).to_have_attribute("data-active","false")
                role.select_option("al2")
                role.select_option("al3")
                for k in ("accept","down","accept","down","accept","accept","accept","demo-fit"):
                    xkey(k).click()
                expect(display).to_contain_text("Demo device added")
                expect(display).to_contain_text("024")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/xfp-{width}.png")
            if model["id"] == "c-tec-cast-zfp":
                def zkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".cast-zfp-case")
                expect(front).to_be_visible()
                expect(display).to_contain_text("Address 008")
                zkey("back").click()
                expect(display.locator(".cast-zfp-content [aria-current=true]")).to_contain_text("Zone 2")
                expect(zkey("faults")).to_have_css("background-color","rgb(255, 226, 60)")
                zkey("menu").click()
                expect(display).to_contain_text("Access Level 1")
                zkey("lamp-test").click()
                expect(display).to_contain_text("Firmware versions")
                expect(front.locator('[data-cast-lamp][data-active="true"]')).to_have_count(11)
                expect(front.locator('[data-cast-lamp][data-active="true"]')).to_have_count(2, timeout=5000)
                zkey("back").click()
                expect(zkey("lamp-test")).to_have_attribute("aria-current","true")
                zkey("counter").click()
                expect(display).to_contain_text("Total Alarms: 92")
                zkey("open-al2").click()
                zkey("display-log").click()
                zkey("alarm-log").click()
                expect(display).to_contain_text("Alarm Log · 1 / 2")
                zkey("down").click()
                expect(display).to_contain_text("Alarm Log · 2 / 2")
                zkey("back").click()
                expect(zkey("alarm-log")).to_have_attribute("aria-current","true")
                role=page.get_by_label("Practice access mode")
                role.select_option("al1")
                expect(display).to_contain_text("Lamps Test")
                expect(zkey("engineering")).to_have_count(0)
                role.select_option("al3")
                expect(display).to_contain_text("Engineering Functions")
                zkey("engineering").click()
                expect(zkey("clear-tests")).to_be_disabled()
                zkey("walk-test").click()
                zkey("zone-1").click()
                expect(zkey("zone-1")).to_contain_text("ON TEST")
                zkey("fixture-1").click()
                expect(zkey("fixture-1")).to_contain_text("Tested:")
                zkey("tests").click()
                expect(display).to_contain_text("Zone 1 · ON TEST")
                zkey("back").click()
                zkey("back").click()
                zkey("clear-tests").click()
                expect(zkey("clear-tests")).to_be_disabled()
                expect(front.locator('[data-cast-lamp="Test"]')).not_to_have_attribute("data-active","true")
                zkey("menu").click()
                zkey("commissioning").click()
                zkey("auto-address").click()
                expect(zkey("confirm-find")).to_be_disabled()
                zkey("find-new").click()
                zkey("pick-loop").click()
                expect(zkey("pick-loop")).to_have_attribute("aria-current","true")
                zkey("confirm-find").click()
                zkey("find-yes").click()
                zkey("find-yes").click()
                expect(display).to_contain_text("Device Manager")
                zkey("show-loop").click()
                expect(zkey("address-3")).to_contain_text("019")
                for example in ("demo-normal","demo-fault"):
                    zkey(example).click()
                    for k in ("menu","engineering","device-manager","show-loop"):
                        zkey(k).click()
                    expect(zkey("address-3")).to_contain_text("019")
                zkey("address-3").click()
                zkey("edit-delete").click()
                zkey("delete-spare").click()
                zkey("delete-yes").click()
                expect(zkey("address-3")).to_have_count(0)
                expect(zkey("address-1")).to_contain_text("017")
                expect(zkey("address-2")).to_contain_text("018")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/cast-zfp-{width}.png")
            if model["id"] == "haes-esprit":
                def hkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front=player.locator(".haes-case")
                expect(front.locator(".haes-zones .haes-lamp")).to_have_count(18)
                expect(front.locator('[data-haes-lamp="General Fault"]')).to_have_attribute("data-flashing","true")
                hkey("open-report").click()
                active=display.locator("[aria-current=true]")
                expect(active).to_have_text("User")
                if width <= 390:
                    player.locator('[data-haes-key="right"]').click()
                else:
                    hkey("left").press("ArrowRight")
                hkey("right").click()
                expect(active).to_have_text("Report")
                expect(active).to_have_css("background-color","rgb(19, 43, 88)")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Report")
                hkey("enter").press("Enter")
                for key in ("right","right","right","enter","down"):
                    hkey(key).click()
                expect(active).to_have_text("0041 : BATTERY MISSING")
                hkey("enter").click()
                expect(display).to_contain_text("03-DEC-26 09:12:48")
                hkey("return").click()
                expect(active).to_have_text("History")
                hkey("return").click()
                expect(active).to_have_text("Report")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/haes-{width}.png")
            if model["id"] == "c-tec-cfp-alarmsense":
                def cfpkey(value):
                    return player.locator(f'[data-key="{value}"]')
                front = player.locator(".cfp-case")
                expect(front).to_be_visible()
                expect(front.locator('[data-cfp-lamp="Zone 3 Fault/Disable/Test"]')).to_have_attribute("data-flashing","true")
                expect(front.locator(".cfp-inactive")).to_have_count(8)
                expect(cfpkey("zone-fault")).to_have_attribute("aria-pressed","true")
                expect(cfpkey("zone-fault")).to_contain_text("Selected")
                expect(cfpkey("lamp-test")).to_have_attribute("aria-disabled","true")
                cfpkey("mute-internal").click()
                expect(display).to_contain_text("Internal sounder: muted")
                cfpkey("open-lamp-demo").click()
                expect(cfpkey("open-lamp-demo")).to_have_attribute("aria-pressed","true")
                expect(cfpkey("lamp-test")).to_have_attribute("aria-disabled","false")
                cfpkey("lamp-test").press("Enter")
                expect(front.locator('[data-cfp-lamp][data-active="true"]')).to_have_count(23)
                cfpkey("lamp-test").click()
                expect(display).to_contain_text("Internal sounder: muted")
                cfpkey("close-lamp-demo").click()
                expect(cfpkey("zone-fault")).to_have_attribute("aria-pressed","true")
                expect(front.locator('[data-cfp-lamp="Zone 3 Fault/Disable/Test"]')).to_have_attribute("data-flashing","true")
                lab_release=page.locator("[data-lab-release]").inner_text().split()[-1]
                assert re.fullmatch(r"\d+\.\d+\.\d+", lab_release)
                if not offline and width == 320:
                    context.grant_permissions(["clipboard-read","clipboard-write"])
                    page.locator("[data-copy]").click()
                    expect(page.locator("[data-copy-status]")).to_have_text("Test note copied.")
                    assert f"Web build: {lab_release}" in page.evaluate("navigator.clipboard.readText()")
                role=page.get_by_label("Practice access mode")
                expect(cfpkey("practice-test-menu")).to_be_hidden()
                role.select_option("al3")
                for k in ("practice-test-menu","practice-next","practice-toggle-test","practice-exit","practice-detector"):
                    cfpkey(k).click()
                expect(display).to_contain_text("Demo detector tested.")
                expect(front.locator('[data-cfp-lamp="Test"]')).to_have_attribute("data-active","true")
                role.select_option("al2")
                expect(cfpkey("practice-toggle-test")).to_be_hidden()
                expect(cfpkey("lamp-test")).to_have_attribute("aria-disabled","false")
                role.select_option("al3")
                for k in ("practice-test-menu","practice-next","practice-toggle-test","practice-exit"):
                    cfpkey(k).click()
                expect(front.locator('[data-cfp-lamp="Test"]')).to_have_attribute("data-active","false")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/cfp-{width}.png")
            if model["id"] == "kentec-sigma-cpa":
                def ckey(value):
                    return player.locator(f'[data-key="{value}"]')
                front = player.locator(".cpa-case")
                expect(front).to_be_visible()
                expect(front.locator('[data-cpa-lamp="Zone 4 Fault"]')).to_have_attribute("data-active","true")
                ckey("lamp-test").click()
                expect(front.locator('[data-cpa-lamp][data-active="true"]')).to_have_count(26)
                ckey("lamp-test").click()
                expect(front.locator('[data-cpa-lamp][data-active="true"]')).to_have_count(3)
                ckey("preview").click()
                ckey("select-zone").click()
                expect(front.locator('[data-cpa-mode]')).to_have_attribute("aria-label","System mode t2")
                selection=display.locator("[aria-current=true]")
                expect(selection).to_have_text("Zone 2 is selected.")
                expect(selection).to_have_css("background-color","rgb(64, 55, 17)")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Zone 2")
                ckey("confirm-preview").press("Enter")
                expect(selection).to_contain_text("No zone was put into test.")
                ckey("exit-preview").click()
                expect(display).to_contain_text("Simulated fault")
                role=page.get_by_label("Practice access mode")
                ckey("mode").click()
                expect(front.locator('[data-cpa-mode]')).to_have_attribute("aria-label","System mode blank")
                role.select_option("al2")
                for k in ("mode","select-zone","confirm-preview","demo-zone-detector"):
                    ckey(k).click()
                expect(display).to_contain_text("Zone 2 is in test.")
                expect(front.locator('[data-cpa-lamp="Test Mode On"]')).to_have_attribute("data-active","true")
                ckey("confirm-preview").click()
                expect(display).to_contain_text("Zone 2 is not in test.")
                expect(front.locator('[data-cpa-lamp="Test Mode On"]')).to_have_attribute("data-active","false")
                assert front.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                if not offline and width in (320,1440):
                    front.screenshot(path=f"/tmp/cpa-{width}.png")
            if model["id"] == "fike-duonet":
                def dkey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(player.locator(".duo-case")).to_be_visible()
                expect(player.locator(".duo-zone")).to_have_count(128)
                dkey("zone-fire").click()
                expect(player.locator('[data-duo-lamp="Zone 7"]')).to_have_attribute("data-flashing","true")
                dkey("loop-fault").click()
                dkey("supervisor-demo").click()
                chosen=display.locator("[aria-current='true']")
                dkey("digit-3").click()
                expect(chosen).to_have_text("3. View Logs")
                expect(chosen).to_have_css("background-color","rgb(23, 46, 51)")
                dkey("enter").click()
                dkey("down").click()
                expect(chosen).to_have_text("2. Current Faults")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Current Faults")
                dkey("enter").click()
                expect(display).to_contain_text("Training device fault")
                dkey("esc").click()
                expect(chosen).to_have_text("2. Current Faults")
                for key in ("digit-5","enter","digit-2","enter","digit-3","enter"):
                    dkey(key).click()
                expect(display).to_contain_text("Fire event · Zone 7")
                assert display.evaluate("(el) => el.scrollWidth <= el.clientWidth")
            if model["id"] == "mxpro4":
                def mx4key(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(player.locator(".mx4-cabinet")).to_be_visible()
                expect(player.locator(".mx4-numberpad span")).to_have_count(10)
                expect(display.locator("[aria-current='true']")).to_have_text("0008 TRAINING ANNEX")
                mx4key("esc").click()
                selected=display.locator("[aria-current='true']")
                expect(selected).to_have_text("FAULTS")
                expect(selected).to_have_css("background-color","rgb(23, 36, 8)")
                for _ in range(3):
                    mx4key("right").click()
                expect(selected).to_have_text("LOG")
                assert display.evaluate("(el) => el.scrollWidth <= el.clientWidth")
                mx4key("enter").click()
                expect(selected).to_have_text("ALL EVENTS")
                mx4key("down").click()
                expect(selected).to_have_text("FIRE EVENTS ONLY")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: FIRE EVENTS ONLY")
                mx4key("enter").click()
                expect(display).to_contain_text("ENTRY 0042")
                mx4key("esc").click()
                expect(selected).to_have_text("LOG")
            if model["id"] == "gent-sentri-one":
                def skey(value):
                    return player.locator(f'[data-key="{value}"]')
                expect(player.locator(".sentri-case")).to_be_visible()
                expect(player.locator(".sentri-zone")).to_have_count(16)
                expect(player.locator(".sentri-keys button")).to_have_count(5)
                expect(display).to_contain_text("Event Log (2)")
                skey("plus").click()
                expect(display).to_contain_text("Device lost")
                skey("quit").click()
                active = display.locator("[aria-current='true']")
                expect(active).to_have_text("Logs")
                expect(active).to_have_css("background-color", "rgb(20, 38, 30)")
                skey("menu-select").click()
                expect(active).to_have_text("Historic >")
                skey("cycle").click()
                expect(active).to_have_text("Active >")
                skey("menu-select").click()
                expect(active).to_have_text("Fire >")
                skey("cycle").click()
                expect(active).to_have_text("Fault >")
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Fault >")
                skey("menu-select").click()
                skey("menu-select").click()
                expect(display).to_contain_text("Fault Log (0)")
            if model["id"] == "ziton-zp3":
                expect(player.locator(".zp3-case")).to_be_visible()
                expect(player.locator(".zp3-keys").locator("button, span")).to_have_count(20)
                expect(player.locator(".lcd [aria-current='true']")).to_contain_text("1026")
                def zkey(value):
                    return player.locator(f'[data-key="{value}"]')
                zkey("menu").click()
                selected = player.locator(".lcd [aria-current='true']")
                expect(selected).to_have_text("1. Operator")
                expect(selected).to_have_css("background-color", "rgb(23, 37, 11)")
                zkey("up").click()
                expect(selected).to_have_text("1. Operator")
                zkey("digit-1").click()
                expect(selected).to_have_text("2. Reports to display")
                zkey("digit-2").click()
                expect(selected).to_have_text("2. Software version")
                zkey("digit-2").click()
                expect(selected).to_have_text("Main panel: 3.12")
                zkey("f1").click()
                expect(display).to_contain_text("PERIPHERAL SOFTWARE")
                zkey("back").click()
                zkey("back").click()
                expect(selected).to_have_text("2. Software version")
                expect(player.locator("[data-cursor-label]")).to_contain_text("Last choice")
                zkey("home").click()
                expect(selected).to_contain_text("1026")
            if model["id"] == "morley-dx-connexion":
                expect(player.locator(".dx-enclosure")).to_be_visible()
                expect(player.locator(".dx-zone-bank i")).to_have_count(40)
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Entry 002/2")
                player.get_by_role("button", name="Reset demo").click()
                def dx_key(value):
                    return player.locator(f'[data-key="{value}"]')
                dx_key("select").click()
                selected = player.locator(".lcd [aria-current='true']")
                expect(selected).to_have_text("1: Fires (0)")
                expect(selected).to_have_css("background-color", "rgb(255, 241, 165)")
                dx_key("digit-5").click()
                dx_key("select").press("ArrowRight")
                dx_key("down").click()
                expect(selected).to_have_text("4: View")
                dx_key("select").click()
                expect(selected).to_have_text("1: Devices")
                dx_key("select").click()
                dx_key("down").click()
                expect(selected).to_contain_text("S012")
                dx_key("select").click()
                expect(display).to_contain_text("Demo store")
                dx_key("back").click()
                expect(selected).to_contain_text("S012")
                dx_key("back").click()
                expect(selected).to_have_text("1: Devices")
                expect(page.get_by_text("DXc1 menu map", exact=True)).to_be_visible()
            if model["id"] == "notifier-id3000":
                expect(player.locator(".id3-enclosure")).to_be_visible()
                expect(player.locator(".id3-digits button")).to_have_count(12)
                expect(player.locator(".lcd [aria-current='true']")).to_have_text("00090")
                player.get_by_role("button", name="Reset demo").click()
                def key(value):
                    return player.locator(f'[data-key="{value}"]')
                key("change-tabs").click()
                selected = player.locator(".lcd [aria-current='true']")
                expect(selected).to_have_text("1: Test")
                expect(selected).to_have_css("background-color", "rgb(22, 26, 4)")
                key("change-tabs").press("ArrowDown")
                expect(selected).to_have_text("2: Disable/enable")
                key("newer").click()
                expect(selected).to_have_text("3: Log/display/print menu")
                key("select").click()
                key("digit-3").click()
                expect(selected).to_have_text("00091")
                key("search-mode").click()
                expect(player.locator("[data-cursor-label]")).to_have_text("Highlighted: Date 18-Nov")
                key("back").click()
                expect(selected).to_have_text("3: Display/print event log")
                key("digit-1").click()
                key("select").click()
                key("digit-4").click()
                key("right").click()
                expect(display).to_contain_text("31%")
                expect(selected).to_have_text("L1 S04: Workshop smoke")
                expect(page.get_by_text("ID3000 menu map", exact=True)).to_be_visible()
            if model["id"] == "mxpro5":
                expect(player.locator(".mx-enclosure")).to_be_visible()
                expect(player.locator(".mx-digits button")).to_have_count(12)
                expect(page.get_by_text("Level 2 menu map", exact=True)).to_be_visible()
                cursor = player.locator("[data-cursor-label]")
                selected = player.locator(".lcd [aria-current='true']")
                expect(selected).to_have_count(1)
                expect(selected).to_have_css("background-color", "rgb(18, 31, 25)")
                expect(cursor).to_contain_text("0003")
                player.locator('[data-key="down"]').click()
                expect(selected).to_contain_text("0012")
                expect(cursor).to_contain_text("0012")
                player.locator('[data-key="right"]').click()
                expect(cursor).to_have_text("Screen: Faults in Zone 0012")
                player.get_by_role("button", name="Reset demo").click()
                player.locator('[data-key="menu"]').click()
                expect(player.locator(".mx-selected")).to_have_text("VIEW")
                player.locator('[data-key="menu"]').press("ArrowRight")
                expect(player.locator(".mx-selected")).to_have_text("DISABLE")
                expect(cursor).to_have_text("Highlighted: DISABLE")
                player.locator('[data-key="menu"]').press("ArrowLeft")
                expect(player.locator(".mx-selected")).to_have_text("VIEW")
                def mxkey(key):
                    return player.locator(f'[data-key="{key}"]')
                role=page.get_by_label("Practice access mode")
                role.select_option("al1")
                expect(display).to_contain_text("ENABLE CONTROLS")
                expect(display).not_to_contain_text("LOOPS")
                role.select_option("al2")
                for k in ["down","enter","enter","enter","enter","sample-detector"]:
                    mxkey(k).click()
                expect(display).to_contain_text("IN TEST !")
                mxkey("esc").click()
                expect(player.locator(".mx-selected")).to_have_text("FINISHED TEST")
                mxkey("enter").click()
                expect(display).to_contain_text("Test Menu")
                role.select_option("al3")
                for k in ["enter","enter","demo-loop-spare","right","enter","enter"]:
                    mxkey(k).click()
                expect(display).to_contain_text("015 · Demo spare present")
                for k in ["esc","demo-loop-spare","right","enter","down","enter"]:
                    mxkey(k).click()
                expect(display).to_contain_text("015 · No demo record")
                role.select_option("al2")
            player.get_by_role("button", name="Reset demo").click()
            assert state_parts.all_text_contents() == before, model["id"]
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), model["id"]
            page.get_by_role("link", name="All test builds").click()
        page.get_by_role("link", name="Manual pack coverage").click()
        expect(page.locator(".pack-list li")).to_have_count(86)
        page.get_by_role("searchbox").fill("Advanced")
        expect(page.locator(".pack-list li:visible")).to_have_count(1)
        page.get_by_role("link", name="Back to Emulators").click()
        expect(page).to_have_url(root + "#emulator")
        expect(page.locator(".emulator-profile-card")).to_have_count(16, timeout=17000)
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
