#!/usr/bin/env python3
"""Check the original emulator chooser and all Home Screen launch URLs offline."""
import argparse
import json
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('app_url', help='URL of the packaged /app/ directory')
parser.add_argument('--executable')
args = parser.parse_args()
url = args.app_url.rstrip('/') + '/'
keys = ('[data-emulator-action="key"],[data-gent-action="key"],[data-nano-action="key"],'
        '[data-xfp-key],[data-twinflex-key],[data-minerva-key],[data-conventional-action="key"]')
with sync_playwright() as p:
    with p.chromium.launch(executable_path=args.executable, args=['--no-sandbox']) as browser:
        # Don't install the full-app worker just to inspect the chooser.
        with browser.new_context(viewport={'width': 320, 'height': 780}, service_workers='block',
                                 reduced_motion='reduce') as ctx:
            page = ctx.new_page()
            page.goto(url + '#emulator', wait_until='domcontentloaded')
            page.locator('.emulator-landing').wait_for()
            grid = page.get_by_role('button', name='Grid', exact=True)
            listing = page.get_by_role('button', name='List', exact=True)
            grid.click()
            assert page.locator('[data-emulator-shortcut]:visible').count() == 0
            assert page.locator('.emulator-shortcut-hint').is_hidden()
            assert page.locator('.emulator-profile-card:visible').count() == 16
            listing.click()
            assert page.locator('[data-emulator-shortcut]:visible').count() == 18
            assert page.locator('.emulator-shortcut-hint').is_visible()
            grid.click()
            assert page.locator('[data-emulator-shortcut]:visible').count() == 0
            listing.click()
            links = page.locator('[data-emulator-shortcut]').evaluate_all(
                '(links) => links.map(a => ({url:a.href,label:a.getAttribute("aria-label")}))')
            assert len(links) == 18, links
            assert len({link['url'] for link in links}) == len(links)
            assert page.locator('.emulator-landing').evaluate('(e) => e.scrollWidth <= e.clientWidth + 1')
            assert page.locator('[data-emulator-shortcut]').evaluate_all(
                '(a) => a.every(e => e.getBoundingClientRect().width >= 44 && e.getBoundingClientRect().height >= 44)')
            assert not page.locator('.emulator-profile-card').evaluate_all(
                '(cards) => cards.some(c => c.scrollWidth > c.clientWidth + 1)')
            page.locator('[data-emulator-shortcut]').first.click()
            page.wait_for_url(links[0]['url'] + '*')
            page.locator(keys).first.wait_for()
        for link in links:
            # Independent stores model how Safari handles Home Screen web apps.
            with browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce') as ctx:
                page = ctx.new_page()
                launch = link['url']
                slug = urlsplit(launch).path.rsplit('/', 1)[1].removesuffix('.html')
                page.goto(launch, wait_until='domcontentloaded')
                page.locator(keys).first.wait_for(timeout=25000)
                manifest_href = page.locator('[rel=manifest]').get_attribute('href')
                manifest = ctx.request.get(url + manifest_href.removeprefix('./')).json()
                assert manifest['start_url'] == manifest['scope'] == './' + slug + '.html'
                assert manifest['id'].endswith('/' + slug + '.html')
                page.wait_for_function("document.documentElement.dataset.shortcutOffline === 'ready'", timeout=60000)
                assert page.locator('[data-shortcut-status]').inner_text() == 'Offline ready'
                assert page.evaluate('navigator.serviceWorker.controller?.scriptURL').endswith(slug + '-sw.js')
                ctx.set_offline(True)
                page.close()
                page = ctx.new_page()
                missing = []
                page.on('requestfailed', lambda r: missing.append(r.url))
                page.goto(launch, wait_until='domcontentloaded')
                page.locator(keys).first.wait_for(timeout=20000)
                page.wait_for_function("document.documentElement.dataset.shortcutOffline === 'ready'", timeout=20000)
                page.locator('[data-shortcut-done]').click()
                enabled = page.locator(','.join(k + ':visible:not([disabled])' for k in keys.split(',')))
                enabled.first.click(timeout=12000)
                assert not page.locator('#shortcut-install').is_visible()
                assert not [item for item in missing if item.startswith(url) and
                            any(x in item for x in ('/trainer-assets/', '/panels/', '/data/menu-maps/'))], missing
                print(link['label'] + ': installed scope and offline cold launch OK', flush=True)
