import {trainers} from './registry.mjs';

const content = document.querySelector('#content');
document.querySelector('.skip').addEventListener('click',event=>{
  event.preventDefault();
  content.focus();
});
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const categories = {fire:'Fire',security:'Intruder','access-control':'Access control',cctv:'CCTV','warden-call':'Warden call'};
const packPath = id => '../#pack/' + encodeURIComponent(id);
const indicatorColors = new Set(['red','amber','yellow','green','blue','white']);
function indicatorMarker(item) {
  const active = Boolean(item.active);
  const color = indicatorColors.has(item.color) ? item.color : '';
  const flashing = active && item.pattern === 'flashing';
  return `<li data-active="${active}"${color ? ` data-color="${color}"` : ''}${flashing ? ' data-flashing="true"' : ''}><b aria-hidden="true"></b>${esc(item.label)}: ${flashing ? 'flashing' : active ? 'on' : 'off'}</li>`;
}

let packPromise, routeVersion = 0;
try {
  const size = localStorage.getItem('findr-large-text');
  if (size === 'extra-large') document.documentElement.style.fontSize = '160%';
  else if (size === 'large' || size === 'true') document.documentElement.style.fontSize = '130%';
} catch { /* Keep the normal size if preferences cannot be read. */ }

const nav = tab => `<nav class="nav" aria-label="Test lab">
  <a class="button" href="#builds"${tab==='builds'?' aria-current="page"':''}>Playable builds</a>
  <a class="button" href="#packs"${tab==='packs'?' aria-current="page"':''}>Manual pack coverage</a></nav>`;
const intro = tab => `<p class="eyebrow">FINDR / EARLY PREVIEW</p><h1>Manual-based test builds</h1>
  <p class="intro">Try manual-backed training demos and report anything that differs from the source. These are separate from the main emulators. All events and readings are fictional.</p>${nav(tab)}`;
const modelPhoto = t => `<img src="../panels/${encodeURIComponent(t.image)}" alt="${esc(t.title)} catalogue photo" loading="lazy" decoding="async">`;

function renderBuilds() {
  content.innerHTML = intro('builds') + `<p>${trainers.length} playable test builds, sorted by how many documented exercises they cover.</p>
    <label class="pack-search">Find a trainer<input type="search" placeholder="Search by model, brand or type"></label>
    <p class="note" role="status" data-trainer-results></p>
    <div class="grid">${trainers.map(t=>`<article class="card" data-lookup="${esc(t.title + ' ' + t.category)}">${modelPhoto(t)}
      <span class="status">${esc(t.category)} · ${t.workflows.length} exercises</span><h2>${esc(t.title)}</h2>
      <p>${esc(t.scope)}</p><a class="button primary" href="#build/${encodeURIComponent(t.id)}">Try ${esc(t.title)}</a></article>`).join('')}</div>`;
  const cards = [...content.querySelectorAll('.grid .card')];
  const status = content.querySelector('[data-trainer-results]');
  const normalize = value => value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  content.querySelector('input[type="search"]').addEventListener('input',event=>{
    const term = normalize(event.target.value);
    const terms = term.split(' ').filter(Boolean);
    for (const card of cards) {
      const model = normalize(card.dataset.lookup);
      card.hidden = !terms.every(token=>model.includes(token)) && !model.replaceAll(' ','').includes(terms.join(''));
    }
    const count = cards.filter(card=>!card.hidden).length;
    status.textContent = term ? count === 0 ? 'No matching trainers.' : `${count} matching trainer${count===1?'':'s'}.` : '';
  });
}
function loadPacks() {
  return packPromise ??= fetch('./packs.json').then(r=>{
    if (!r.ok) throw Error('Pack index unavailable');
    return r.json();
  }).catch(error=>{packPromise=undefined;throw error});
}
async function renderPacks(version) {
  content.innerHTML = intro('packs') + '<p role="status">Loading the manual packs…</p>';
  try {
    const packs = await loadPacks();
    if (version!==routeVersion) return;
    content.innerHTML = intro('packs') + `<h2>All ${packs.length} panel packs</h2>
      <p>Source candidates have a linked operator, programming or troubleshooting guide. Each model still needs a manual check and a working build before it appears under Playable builds.</p>
      <label class="pack-search">Find a pack<input type="search" placeholder="Try Advanced or Intruder"></label>
      <p data-no-packs hidden>No matching packs.</p>
      <ul class="pack-list" role="list">${packs.map(pack=>{
        const playable = trainers.filter(t=>t.packId===pack.pack_id).map(t=>
          `<a href="#build/${encodeURIComponent(t.id)}">${esc(t.title)}</a>`).join(' · ');
        const status = playable || (pack.operator_pdf_candidates ? `${pack.operator_pdf_candidates} model candidates to review` :
          pack.catalogue_records ? 'Reference material · No new test build yet' : 'No manual linked yet');
        return `<li><div><strong>${esc(pack.pack)}</strong><small>${esc(categories[pack.category] || pack.category)} · ${pack.models} model entries</small><small>${status}</small></div>
          <a class="button" href="${packPath(pack.pack_id)}" aria-label="Open ${esc(pack.pack)}">Open pack</a></li>`;
      }).join('')}</ul>`;
    const rows = [...content.querySelectorAll('.pack-list li')];
    content.querySelector('input').addEventListener('input',event=>{
      const terms = event.target.value.trim().toLowerCase().split(/\s+/);
      for (const row of rows) row.hidden = !terms.every(term=>row.textContent.toLowerCase().includes(term));
      content.querySelector('[data-no-packs]').hidden = rows.some(row=>!row.hidden);
    });
  } catch {
    if (version!==routeVersion) return;
    content.innerHTML = intro('packs') + '<p role="status">The pack list could not load.</p><button type="button">Retry</button>';
    content.querySelector('button').onclick = ()=>renderPacks(version);
  }
}
function renderTrainer(t) {
  let state = t.initialState();
  const workflowLink = w => {
    // Digital copies with numbered HTML pages can link directly to the manual page.
    const source = new URL(t.source.url);
    if (w.sourceUrl) {
      try {
        const direct = new URL(w.sourceUrl);
        if (direct.protocol === 'https:' && direct.origin === source.origin)
          return `<a href="${esc(direct.href)}" target="_blank" rel="noopener noreferrer">Manual p. ${w.pdfPage}</a>`;
      } catch { /* Leave the base source available for invalid optional page links. */ }
    }
    source.hash = 'page=' + w.pdfPage;
    return `<a href="${esc(source.href)}" target="_blank" rel="noopener noreferrer">Manual PDF p. ${w.pdfPage}</a>`;
  };
  const keyLabels = {'↑':'Up','↓':'Down','←':'Left','→':'Right','✓':'Select'};
  const buttons = demo => t.controls.filter(k=>Boolean(k.demo)===demo).map(k=>
    `<button type="button" data-key="${esc(k.id)}" aria-label="${esc(keyLabels[k.label] || k.label)}">${esc(k.label)}</button>`).join('');
  content.innerHTML = `<div class="nav"><a class="button" href="#builds">← All test builds</a><a class="button" href="${packPath(t.packId)}">Open manual pack</a></div>
    <p class="eyebrow">OFFLINE TRAINING · ${esc(t.category.toUpperCase())}</p><h1>${esc(t.title)}</h1>
    <p class="intro">${esc(t.scope)}</p>
    <div class="player"><section class="board" aria-label="Practice panel">
      ${modelPhoto(t).replace('<img','<img class="fascia"')}
      <div class="lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <ul class="leds" role="list" aria-label="Simulated indicators"></ul>
      ${buttons(false)?`<p class="eyebrow">SUPPORTED PANEL KEYS</p><div class="keys">${buttons(false)}</div>`:''}
      ${buttons(true)?`<p class="eyebrow">FINDR SCENARIO CONTROLS</p><div class="demo">${buttons(true)}</div>`:''}
      <p class="note" data-screen-note></p><button type="button" data-reset>Reset demo</button>
    </section><div><section class="scope"><h2>What you can try</h2>
      <p><a href="${esc(t.source.url)}" target="_blank" rel="noopener noreferrer">${esc(t.source.title)}</a></p>
      <ol class="source-list">${t.workflows.map(w=>`<li><strong>${esc(w.label)}</strong><p>${esc(w.description)}</p>${workflowLink(w)}</li>`).join('')}</ol>
    </section><section class="feedback"><h2>Found a difference?</h2><p>Copy a note to share with your test group. Nothing is sent automatically.</p>
      <label>What did you expect and what happened?<textarea data-feedback rows="3" maxlength="2000"></textarea></label>
      <div class="actions"><button type="button" data-copy>Copy test note</button></div><p class="note" role="status" data-copy-status></p>
    </section></div></div>`;
  const lcd = content.querySelector('.lcd'), leds = content.querySelector('.leds');
  const paint = ()=>{
    const screen = t.view(state);
    lcd.innerHTML = `<strong>${esc(screen.title)}</strong>${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}`;
    leds.innerHTML = (screen.indicators || []).map(indicatorMarker).join('');
    leds.hidden = !screen.indicators?.length;
    const flashNote = screen.indicators?.some(item=>item.active && item.pattern === 'flashing')
      ? 'Flashing is marked by a ring and label instead of animated.' : '';
    content.querySelector('[data-screen-note]').textContent = [screen.note, flashNote].filter(Boolean).join(' ');
  };
  content.querySelector('.board').addEventListener('click',event=>{
    const key = event.target.closest('button');
    if (key?.dataset.key) { state=t.press(state,key.dataset.key);paint(); }
    else if (key?.hasAttribute('data-reset')) { state=t.initialState();paint(); }
  });
  const input = content.querySelector('[data-feedback]'), copied=content.querySelector('[data-copy-status]');
  content.querySelector('[data-copy]').addEventListener('click',async ()=>{
    const screen=t.view(state);
    const text=[`FINDR test build: ${t.title}`,`Manual: ${t.source.title}`,`Screen: ${screen.title} · ${screen.lines.join(' / ')}`,
      `Page: ${location.href}`, `Tester notes: ${input.value.trim() || '[Describe the steps and what differed]'}`].join('\n');
    try {await navigator.clipboard.writeText(text);copied.textContent='Test note copied.';}
    catch {input.value=text;input.focus();input.select();copied.textContent='Select and copy the test note from the box.';}
  });
  paint();
}
function route() {
  const version=++routeVersion, hash=location.hash;
  if (hash==='#packs') { void renderPacks(version);return; }
  const t=hash.startsWith('#build/') && trainers.find(t=>hash==='#build/'+t.id);
  if (t) renderTrainer(t);
  else renderBuilds();
}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0);});
route();
