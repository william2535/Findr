"""Build independently installable shortcut shells for the original emulators."""
import hashlib
import html
import json
import re

# Match the original chooser's exact routes, including both cabinet variants.
FIRE = (
    ('nano', 'GENT Nano', ('gent-nano', 'gent-nano-lessons'), 'gent-nano.webp'),
    ('gent', 'GENT Vigilon', ('gent-vigilon', 'gent-lessons'), 'gent-vigilon-4-6-loop.webp'),
    ('fire-panel/c-tec-cfp-standard', 'C-TEC CFP', ('conventional-fire',), 'c-tec-cfp-standard.webp'),
    ('fire-panel/kentec-sigma-cp', 'Kentec Sigma CP', ('conventional-fire',), 'kentec-sigma-cp.webp'),
    ('xfp/variant/16', 'C-TEC XFP 16', ('xfp',), 'c-tec-xfp-16-zone.webp'),
    ('xfp/variant/32', 'C-TEC XFP 32', ('xfp',), 'c-tec-xfp-32-zone.webp'),
    ('twinflex', 'Fike TWINFLEXpro²', ('twinflex',), 'fike-twinflexpro2.webp'),
    ('minerva/variant/mx', 'Tyco Minerva MX', ('minerva-mx',), 'tyco-minerva-mx2.webp'),
    ('minerva/variant/mx2', 'Tyco Minerva MX2', ('minerva-mx',), 'tyco-minerva-mx2.webp'),
)

KEYPAD_NAMES = {
    'menvier-mseries': 'Menvier M750 / M800',
    'ade-accenta-optima': 'Accenta / Optima G4',
    'hkc-quantum70': 'HKC Quantum 70',
}

# The same app shell initialises these indexes. PDFs, AI models, manual
# packs, test-builds and other models' source maps aren't downloaded here.
BOOT_DATA = ('catalogue', 'panels', 'packs', 'knowledge', 'coverage', 'practice',
             'devices', 'device-packs', 'device-documents', 'wiring-diagrams',
             'wiring-packs', 'fire-service-manuals')

INSTALL_BAR = '''<aside id="shortcut-install" aria-label="Home Screen shortcut">
<strong data-shortcut-status role="status">Downloading for offline use…</strong>
<p data-shortcut-help></p><div>
<button type="button" class="primary" data-shortcut-prompt hidden>Install shortcut</button>
<button type="button" class="secondary" data-shortcut-copy>Copy shortcut link</button>
<button type="button" class="secondary" data-shortcut-retry hidden>Retry download</button>
<button type="button" class="secondary" data-shortcut-done hidden>Continue to emulator</button>
</div><input type="url" readonly aria-label="Shortcut address" hidden></aside>
<script type="module" src="./shortcut-install.mjs"></script>
<style>
#shortcut-install{max-width:66rem;margin:10px auto;padding:12px 16px;border:1px solid #d6ad23;border-radius:12px;background:#10100b;color:#fff}
#shortcut-install strong{color:#ffe34a}
#shortcut-install p{margin:6px 0 10px}
#shortcut-install div{display:flex;flex-wrap:wrap;gap:6px}
#shortcut-install [hidden],#shortcut-install[hidden]{display:none}
#shortcut-install input{width:100%;margin-top:8px}
@media(max-width:68rem){#shortcut-install{margin:10px 12px}}
</style>'''

def build_shortcuts(app, app_path, version, shell, manifest):
    fire = ((route, title, [f'data/{stem}.json' for stem in files] +
             ['panels/' + photo], True) for route, title, files, photo in FIRE)
    profiles = json.loads((app / 'data/practice.json').read_text())['profiles']
    keypads = (('emulator/' + p['id'], KEYPAD_NAMES.get(p['id'], p['title']),
                ['data/menu-maps/' + p['id'] + '.json'], False) for p in profiles)
    worker = (app / 'sw.js').read_text()
    assert "importScripts('./precache.js');" in worker
    assert 'const SCOPE = self.registration.scope;' in worker
    assert "const HOME = new URL('./index.html', SCOPE).href;" in worker
    assert 'new URL(key === HOME ? SCOPE : key)' in worker
    assert 'return url.href === SCOPE ? HOME : url.href;' in worker
    root_assets = {p.name for p in app.iterdir() if p.is_file() and
                   p.suffix in {'.mjs', '.css'}}
    # Share the actual production emulator controllers/faces and model data.
    common = root_assets | {'data/' + s + '.json' for s in BOOT_DATA} | {
        item['src'].removeprefix('./') for item in manifest['icons']
    } | {'icons/icon-180.png', 'icons/icon-48.png'}
    fire_assets = {p.relative_to(app).as_posix() for p in (app / 'trainer-assets').iterdir() if p.is_file()}

    def hashes(paths):
        return {'./' + path: hashlib.sha256((app / path).read_bytes()).hexdigest()
                for path in sorted(paths)}

    shared_hashes = hashes(common)
    fire_hashes = hashes(fire_assets)
    ids = set()
    for route, title, assets, is_fire in (*fire, *keypads):
        slug = 'shortcut-' + route.replace('/', '-')
        if not re.fullmatch(r'[a-z0-9-]+', slug) or slug in ids:
            raise ValueError('Invalid or duplicate emulator shortcut: ' + slug)
        ids.add(slug)
        filename = slug + '.html'
        manifest_name = slug + '.webmanifest'
        url = './' + filename
        config = dict(manifest, id=app_path + filename, name=title + ' · FINDR Emulator',
                      short_name=title, start_url=url, scope=url,
                      description='Open this FINDR emulator directly, including offline after setup.')
        (app / manifest_name).write_text(json.dumps(config, ensure_ascii=False), encoding='utf-8')
        page = shell.replace('<html lang="en">', '<html lang="en" data-emulator-shortcut="' + slug + '">', 1)
        page = re.sub(r'<title>[^<]+</title>', lambda _: '<title>' + html.escape(title) + '</title>', page, count=1)
        page = re.sub(r'<link rel="canonical"[^>]*>', '', page, count=1)
        page = page.replace('href="./manifest.webmanifest"', 'href="./' + manifest_name + '"', 1)
        # No intro on a direct launch. Don't alter the original app shell or route.
        start = page.index('<div id="findr-startup"')
        end = page.index('</script>', start) + len('</script>')
        launch = '<script>if(!location.hash)history.replaceState(null,"",' + json.dumps('#' + route) + ');</script>'
        page = page[:start] + launch + page[end:]
        page = page.replace('<main id="app"', INSTALL_BAR + '<main id="app"', 1)
        (app / filename).write_text(page, encoding='utf-8')

        stamp = slug + '-precache.js'
        dedicated = worker.replace("importScripts('./precache.js');", "importScripts('./" + stamp + "');", 1)
        dedicated = dedicated.replace("const PREFIX = 'findr-shell-';", "const PREFIX = 'findr-" + slug + "-';", 1)
        dedicated = dedicated.replace('const SCOPE = self.registration.scope;',
                                      "const SCOPE = new URL('./', self.registration.scope).href;", 1)
        dedicated = dedicated.replace("new URL('./index.html', SCOPE)", "new URL('" + url + "', SCOPE)", 1)
        dedicated = dedicated.replace('new URL(key === HOME ? SCOPE : key)', 'new URL(key)', 1)
        # The app's directory is not the shortcut's aliased start URL.
        dedicated = dedicated.replace('return url.href === SCOPE ? HOME : url.href;', 'return url.href;', 1)
        (app / (slug + '-sw.js')).write_text(dedicated, encoding='utf-8')
        entries = {**shared_hashes, **(fire_hashes if is_fire else {}),
                   **hashes({filename, manifest_name, *assets})}
        digest = hashlib.sha256(json.dumps(entries).encode() + dedicated.encode()).hexdigest()[:12]
        (app / stamp).write_text('self.__APP_VERSION=' + json.dumps(version) +
            ';self.__BUILD=' + json.dumps(digest) + ';self.__PRECACHE=' + json.dumps(list(entries)) +
            ';self.__ASSET_SHA256=' + json.dumps(entries, separators=(',', ':')) + ';', encoding='utf-8')
