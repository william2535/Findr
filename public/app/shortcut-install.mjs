const shell = document.documentElement;
const bar = document.querySelector('#shortcut-install');
const ready = bar.querySelector('[data-shortcut-status]');
const tip = bar.querySelector('[data-shortcut-help]');
const install = bar.querySelector('button[data-shortcut-prompt]');
const reload = bar.querySelector('button[data-shortcut-retry]');
const copy = bar.querySelector('button[data-shortcut-copy]');
const done = bar.querySelector('button[data-shortcut-done]');
const link = bar.querySelector('input');
let prompt, added = false;
const standalone = matchMedia('(display-mode: standalone)');
const installed = () => added || standalone.matches || navigator.standalone === true;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const launch = new URL(location.pathname, location.origin).href;
link.value = launch;

function paint() {
  const state = shell.dataset.shortcutOffline;
  ready.textContent = state === 'ready' ? 'Offline ready' : state === 'error' ?
    'Offline download interrupted' : 'Downloading for offline use…';
  tip.textContent = state === 'error' ? 'Connect to the internet and try the download again.' :
    installed() ? 'The emulator can now open without signal once the download finishes.' :
      ios ? 'In Safari, tap Share → Add to Home Screen. Leave Open as Web App on if shown. Open the new icon once online and wait for Offline ready.' :
        prompt ? 'Install to add this emulator to your Home Screen.' :
          'Use your browser’s menu to install this emulator or add it to your Home Screen. Open the icon once online and wait for Offline ready.';
  if (installed() && state === 'ready') tip.textContent = 'This emulator is saved for use without signal.';
  install.hidden = !prompt || installed() || state !== 'ready';
  reload.hidden = state !== 'error';
  done.hidden = state !== 'ready';
  copy.hidden = installed();
}
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  prompt = event;
  paint();
});
window.addEventListener('appinstalled', () => { added = true; prompt = null; paint(); });
standalone.addEventListener?.('change', paint);
install.addEventListener('click', async () => {
  const pending = prompt;
  if (!pending) return;
  prompt = null;
  try { await pending.prompt(); } catch {}
  paint();
});
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(launch);
    copy.textContent = ios ? 'Copied. Paste into Safari.' : 'Link copied';
  } catch {
    link.hidden = false;
    link.focus();
    link.select();
  }
});
done.addEventListener('click', () => { bar.hidden = true; document.querySelector('#app')?.focus(); });
reload.addEventListener('click', () => location.reload());
new MutationObserver(paint).observe(shell, {attributes:true, attributeFilter:['data-shortcut-offline']});
paint();
