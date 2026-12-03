#!/usr/bin/env python3
"""Check quick touch input on a packaged FINDR build."""
import argparse
from urllib.parse import urljoin

from playwright.sync_api import expect, sync_playwright


def tap_twice(page, locator):
    locator.scroll_into_view_if_needed()
    rect = locator.bounding_box()
    assert rect and rect["width"] and rect["height"]
    x = rect["x"] + rect["width"] / 2
    y = rect["y"] + rect["height"] / 2
    scale = page.evaluate("visualViewport.scale")
    page.touchscreen.tap(x, y)
    page.touchscreen.tap(x, y)
    page.wait_for_timeout(450)
    assert page.evaluate("visualViewport.scale") == scale


def run(browser, app):
    for width in (320, 390):
        context = browser.new_context(viewport={"width": width, "height": 844},
                                      is_mobile=True, has_touch=True,
                                      reduced_motion="reduce", service_workers="block")
        try:
            page = context.new_page()
            page.goto(app, wait_until="domcontentloaded")
            size = page.locator("#larger-text")
            expect(size).to_have_attribute("aria-label", "Increase text size (currently 100%)")
            assert size.evaluate("(el) => getComputedStyle(el).touchAction") == "manipulation"
            tap_twice(page, size)
            expect(size).to_have_attribute("aria-label", "Reset text size (currently 160%)")
            page.goto(urljoin(app, "test-builds/index.html#build/c-tec-cast-zfp"), wait_until="domcontentloaded")
            arrow = page.locator(".cast-zfp-screen [data-key=up]")
            expect(arrow).to_be_visible()
            assert arrow.evaluate("(el) => getComputedStyle(el).touchAction") == "manipulation"
            assert page.locator(".cast-zfp-content").evaluate("(el) => getComputedStyle(el).touchAction") == "manipulation"
            page.evaluate("""() => {
                window.fastTapCount = 0;
                document.addEventListener('click', event => {
                    if (event.target.closest('.cast-zfp-screen [data-key=up]')) window.fastTapCount++;
                }, true);
            }""")
            tap_twice(page, arrow)
            assert page.evaluate("window.fastTapCount") == 2
            expect(page.locator(".cast-zfp-title")).to_have_text("Normal")
            page.goto(urljoin(app, "shortcut-emulator-texecom-premier-elite.html"), wait_until="domcontentloaded")
            expect(page.locator("html")).to_have_attribute("data-emulator-shortcut", "shortcut-emulator-texecom-premier-elite")
            assert page.locator("#larger-text").evaluate("(el) => getComputedStyle(el).touchAction") == "manipulation"
            print(f"{width}px: fast taps preserved, viewport scale unchanged, text size still works")
        finally:
            context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("app_url")
    parser.add_argument("--executable")
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.executable, args=["--no-sandbox"])
        run(browser, args.app_url)
