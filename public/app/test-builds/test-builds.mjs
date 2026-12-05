import {trainers} from './registry.mjs?findr_release=0.43.173-menu-depth-4';
import {trainerSearchIndex, matchesTrainer} from './lib/trainer-search.mjs?findr_release=0.43.131';

const content = document.querySelector('#content');
const labRelease = new URL(import.meta.url).searchParams.get('findr_release') || 'unversioned';
document.querySelector('[data-lab-release]').textContent = ' · Web build ' + labRelease;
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
const modelPhoto = t => `<img src="../panels/${encodeURIComponent(t.illustration||t.image)}" alt="${esc(t.title)} ${t.illustration?'enclosure illustration':'catalogue photo'}" loading="lazy" decoding="async">`;

function renderBuilds() {
  content.innerHTML = intro('builds') + `<p>${trainers.length} playable test builds, sorted by how many documented exercises they cover.</p>
    <label class="pack-search">Find a trainer<input type="search" placeholder="Search by model, brand or type"></label>
    <p class="note" role="status" data-trainer-results></p>
    <div class="grid">${trainers.map(t=>`<article class="card" data-trainer-id="${esc(t.id)}">${modelPhoto(t)}
      <span class="status">${esc(t.category)} · ${t.workflows.length} exercises</span><h2>${esc(t.title)}</h2>
      <p>${esc(t.scope)}</p><a class="button primary" href="#build/${encodeURIComponent(t.id)}">Try ${esc(t.title)}</a></article>`).join('')}</div>`;
  const cards = [...content.querySelectorAll('.grid .card')];
  const status = content.querySelector('[data-trainer-results]');
  const indexes = new Map(trainers.map(t => [t.id, trainerSearchIndex(t)]));
  content.querySelector('input[type="search"]').addEventListener('input',event=>{
    const term = event.target.value.trim();
    for (const card of cards) card.hidden = !matchesTrainer(indexes.get(card.dataset.trainerId), term);
    const count = cards.filter(card=>!card.hidden).length;
    status.textContent = /[a-z0-9]/i.test(term) ? count === 0 ? 'No matching trainers.' : `${count} matching trainer${count===1?'':'s'}.` : '';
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
function mxproFascia() {
  const key = (id,label,name=label) => `<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
  return `<div class="mx-enclosure" aria-label="Interactive UK MxPro 5 front panel">
    <div class="mx-face">
      <div class="mx-left">
        <div class="lcd mx-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="mx-status">
          <ul class="leds mx-leds" role="list" aria-label="Simulated indicators"></ul>
          <div class="mx-printed" aria-label="Panel labels, not interactive"><span>MORE ALARMS</span><span>MUTE</span><span>SILENCE</span><span>RESET</span><span>LED TEST</span></div>
        </div>
      </div>
      <div class="mx-keydeck">
        <div class="mx-arrows" role="group" aria-label="Panel navigation">
          ${key('up','↑','Up')}${key('left','←','Left')}${key('enter','✓','Select')}${key('right','→','Right')}${key('down','↓','Down')}
        </div>
        <div class="mx-digits" role="group" aria-label="Panel number keys">
          ${[1,2,3,4,5,6,7,8,9].map(n=>key('digit-'+n,n,String(n))).join('')}${key('esc','ESC')}${key('digit-0','0')}${key('menu','MENU')}
        </div>
      </div>
      <div class="mx-aux" aria-label="Panel labels, not interactive"><span>FIRE ROUTING</span><span>SOUNDER STATUS</span><span>PRE-ALARM</span><span>SYSTEM FAULT</span><span>RESOUND</span><span>EVACUATE</span></div>
    </div>
    <span class="mx-badge" aria-hidden="true">MxPro⁵</span>
    <span class="mx-lock" aria-hidden="true"></span>
  </div>`;
}
function mxproMap() {
  return `<details class="mx-map" open><summary>Level 2 menu map</summary><p>In the Test Lab selector, Level 2 can practise <b>TEST → ZONES → WITHOUT SOUNDERS</b>. Toggle a demo zone, trigger its fixture, then press <b>ESC → FINISHED TEST</b>. Level 3 can learn or forget one fictional spare in <b>LOOPS → AUTO LEARN</b>; no physical device actions or settings are simulated.</p>
    <ul class="mx-tree">
      <li><b>VIEW</b><ul>
        <li><b>View Menu 1</b>: Fires, Faults, Alarms, Disabled, Inputs, Outputs, Next Menu.</li>
        <li><b>View Menu 2</b>: Panel, Network, Warnings, Supervisory, Log, Next Menu.</li>
        <li><b>Panel</b>: Local Hardware · Software (Panel, Display, Loop Cards, Network, PSU, Peripheral, Printer) · Network Hardware.</li>
        <li><b>Log</b>: All Events · Fire Events Only · Alarm Counter.</li>
      </ul></li>
      <li><b>DISABLE · ENABLE · TEST · DELAY · TOOLS · STATUS</b>: visible on the panel menu; not interactive in this build.</li>
    </ul><p class="note">The source manual is linked above. This is a training panel. All data are fictional, and button presses never go to hardware.</p>
  </details>`;
}
function id3000Fascia() {
  const key=(id,label,name=label)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
  const printed=['MUTE BUZZER','EXTEND DELAY','END DELAY / EVACUATE','SILENCE / RESOUND','RESET',
    'DAY MODE','FIRE O/P DISABLE','','CHANGE TABS','ZONES IN ALARM'];
  return `<div class="id3-enclosure" aria-label="Interactive Notifier ID3000 front panel">
    <div class="id3-lcd-wrap"><div class="lcd id3-lcd" role="status" aria-live="polite" aria-atomic="true"></div></div>
    <div class="id3-nav" role="group" aria-label="Direction and star keys">
      ${key('older','▲','Up: previous row or event')}${key('left','◀︎','Left')}${key('search-mode','*','Star')}${key('right','▶︎','Right')}${key('newer','▼','Down: next row or event')}
    </div>
    <div class="id3-printed" aria-label="Fascia controls; only Change Tabs is interactive">${printed.map((label,i)=>`
      <div>${i===8 ? `<button class="id3-tab-key" type="button" data-key="change-tabs"><span>CHANGE TABS</span><b aria-hidden="true"></b></button>`
        : `<span aria-hidden="true">${label||'&nbsp;'}</span><b aria-hidden="true"></b>`}</div>`).join('')}
    </div>
    <div class="id3-digits" role="group" aria-label="Numeric keypad">
      ${[7,8,9,4,5,6,1,2,3].map(n=>key('digit-'+n,n,String(n))).join('')}
      ${key('select','✓','Select')}${key('digit-0','0')}${key('back','×','Cancel or back')}
    </div>
    <ul class="leds id3-leds" role="list" aria-label="Simulated indicators"></ul>
    <span class="id3-lock" aria-hidden="true">▏</span>
  </div>`;
}
function id3000Screen(screen) {
  const selected=' class="id3-selected" aria-current="true"';
  const rows=screen.rows ? `<div class="id3-rows">${screen.rows.map((row,i)=>
    `<p${i===screen.selectedRow?selected:''}>${esc(row)}</p>`).join('') || '<p>No demo devices in this zone</p>'}
    ${screen.extra?'<p class="id3-extra">'+esc(screen.extra)+'</p>':''}
    ${screen.moreAbove||screen.moreBelow?`<small aria-label="More menu options">${screen.moreAbove?'▲':''}${screen.moreBelow?' ▼':''}</small>`:''}</div>`
    : screen.fields ? `<div class="id3-fields">${screen.fields.map((field,i)=>`<span${i===screen.selectedField?selected:''}>${esc(field)}</span>`).join('')}</div>
      ${screen.lines.slice(1).map(line=>`<p>${esc(line)}</p>`).join('')}`
    : screen.lines.map(line=>`<p>${esc(line)}</p>`).join('');
  return `<strong>${esc(screen.title)}</strong>${rows}<div class="id3-tab"><b>${esc(screen.footer)}</b><span>18-Nov · 16:12</span></div>`;
}
function morleyFascia(){
  const key=(id,label,aria=label)=>`<button type="button" data-key="${id}" aria-label="${aria}">${label}</button>`;
  const direction=(id,aria,rotation)=>key(id,`<svg viewBox="0 0 12 12" width="9" height="9" aria-hidden="true" style="transform:rotate(${rotation}deg)"><path fill="currentColor" d="M6 2 11 10H1Z"/></svg>`,aria);
  const digit=n=>key(n===2?'two':n===3?'three':'digit-'+n,
    n>1?`${n}<small>${['','','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'][n]}</small>`:n,String(n));
  const printed=['Mute buzzer','Silence / resound','System reset','Extend delay','Show alarm zones','Evacuate','F1','F2'];
  return `<div class="dx-enclosure" aria-label="Interactive Morley-IAS DXc1 front panel">
    <div class="dx-fascia">
      <div class="dx-main">
        <div class="dx-upper">
          <div class="lcd dx-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
          <div class="dx-nav" role="group" aria-label="Navigation keys">
            ${direction('up','Up',0)}${direction('left','Left',270)}${key('select','OK')}${direction('right','Right',90)}${direction('down','Down',180)}
          </div>
          <div class="dx-digits" role="group" aria-label="Numeric keypad">${[1,2,3,4,5,6,7,8,9].map(digit).join('')}
            ${key('back','↵','Exit or back')}${digit(0)}<span aria-label="C, not simulated">C</span>
          </div>
        </div>
        <ul class="leds dx-leds" role="list" aria-label="Simulated system indicators"></ul>
      </div>
      <div class="dx-printed" aria-label="Printed labels; control keys are not simulated">${printed.map(
        (label,i)=>`<div><i aria-hidden="true">${['◉','◌','↺','◷','▰','→','F1','F2'][i]}</i><span>${label}</span></div>`).join('')}</div>
    </div>
    <div class="dx-door" aria-hidden="true"><span class="dx-lock">▏</span><div class="dx-zone-bank">${'<i></i>'.repeat(40)}</div></div>
  </div>`;
}
function morleyMenuMap(t){
  return `<p><a href="${esc(t.video.url)}" target="_blank" rel="noopener noreferrer">${esc(t.video.title)}</a><br>
    <small>Footage used for fascia and key placement. The manual defines the read-only menus.</small></p>
    <details class="mx-map" open><summary>DXc1 menu map</summary><ul class="mx-tree">
      <li><b>Status → 5: Actions → 4: View</b><ul>
        <li><b>1: Devices</b> opens Loop 1 directly on the DXc1. Select a demo address to read its details.</li>
        <li><b>2: Log</b> starts with the latest entry. <b>3: Faults</b> starts with the first active fault.</li>
        <li><b>4: Disabled</b> shows the status only. <b>6: Alarm Count</b> displays the fictional count.</li></ul></li>
      <li><b>Level 2 → 1: Run Test → 4: Zones.</b> Edit the fictional zone range and state, then OK. Choose NOT IN TEST and confirm to clear.</li>
      <li><b>Level 3 → 2: Loop → 2: Learn.</b> Confirm the single fictional loop and check Added/Removed counts. <a href="https://www.acornfiresecurity.com/index.php?filename=Morley+DX+Product+Manual.pdf&amp;route=extension%2Fmodule%2Fdocument%2Fdownload#page=44">DX ConneXion product manual</a>.</li>
      <li>Remaining labels are for recognition only. No access codes or connection to equipment.</li></ul></details>`;
}
function morleyRows(screen){
  const selected=' class="dx-selected" aria-current="true"';
  if(screen.matrix) return `<div class="dx-menu">${screen.matrix.flatMap((row,r)=>row.map((value,c)=>
    `<span${r===screen.selected[0]&&c===screen.selected[1]?selected:''}>${esc(value)}</span>`)).join('')}</div>`;
  return screen.lines.map((value,i)=>`<p${i===screen.selectedRow||(i===0&&screen.current)?selected:''}>${esc(value)}</p>`).join('');
}
function zp3Fascia(){
  const key=(id,label,name=label)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
  const digit=n=>key('digit-'+n,`${n}<small>${['[ ]','ABC','DEF','GHI','JKL','MNO','PQR','STU','VWX','YZ'][n]}</small>`,String(n));
  const inactive=(text,name=text)=>`<span class="zp3-faux" title="${name} (not simulated)">${text}</span>`;
  return `<div class="zp3-case" aria-label="Interactive Ziton ZP3 main-panel front">
    <div class="zp3-name">FIRE ALARM SYSTEM <b>ZITON</b></div>
    <div class="zp3-top">
      <div class="zp3-zones" aria-label="Zone indicator bank, for recognition only">${'<i></i>'.repeat(50)}</div>
      <div class="zp3-main">
        <div class="zp3-display">
          <div>${inactive('Help')}${key('view-points','View points')}</div>
          <div class="lcd zp3-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
          <div>${key('up','▲','Previous event')}${key('down','▼','Next event')}</div>
        </div>
        <div class="zp3-functions">${['Accept','Reset','Fire'].map(n=>inactive(n)).join('')}
          ${key('fault','FAULT','Fault display')}${['Disabled','Other','Sounders','Outputs'].map(n=>inactive(n)).join('')}</div>
        <ul class="leds zp3-leds" role="list" aria-label="Simulated indicators"></ul>
      </div>
    </div>
    <div class="zp3-door"><span class="zp3-printer" aria-hidden="true"></span>
      <div class="zp3-keys" role="group" aria-label="Operator keypad">
        ${digit(1)}${digit(2)}${digit(3)}${key('f1','F1')}${key('keypad-up','▲','Keypad up')}
        ${digit(4)}${digit(5)}${digit(6)}${inactive('F2')}${key('keypad-down','▼','Keypad down')}
        ${digit(7)}${digit(8)}${digit(9)}${inactive('◂','Left')}${inactive('▸','Right')}
        ${key('menu','▤','Menu')}${digit(0)}${inactive('↵','Enter')}${key('back','ESC','Escape')}${key('home','⌂','Home')}
      </div><span class="zp3-lock" aria-hidden="true">▏</span>
    </div>
  </div>`;
}
function zp3Screen(screen){
  return `<strong>${esc(screen.title)}</strong><div class="${screen.twoColumns?'zp3-cols':'zp3-rows'}">
    ${screen.lines.map((line,i)=>`<p${i===screen.selectedRow?' class="zp3-selected" aria-current="true"':''}>${esc(line)}</p>`).join('')}</div>`;
}
function zp3Map(t){
  return `<p><a href="${esc(t.video.url)}" target="_blank" rel="noopener noreferrer">${esc(t.video.title)}</a><br>
    <small>Fascia reference; menu behaviour is scoped to the software 3.12 guide.</small></p>
    <details class="mx-map" open><summary>ZP3 menu map</summary><ul class="mx-tree">
      <li><b>Menu → 1. Operator → 2. Reports to display</b>: Point status, Software version (F1: peripheral view), Archives and System status.</li>
      <li><b>System status</b>: browse sample Outputs, Points, Points disabled or ECUs. Escape backs up one menu.</li>
      <li><b>Operator → 5. Keypad test</b>: active practice keys display their name; press the same key twice to finish.</li>
      <li><b>Fault</b> shows zones; <b>View points</b> shows device records. Arrows browse events, not numbered menus.</li>
      <li>Printer, lamp test and other controls remain reference only. The records are fictional.</li>
    </ul></details>`;
}
function sentriFascia(){
  const key=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
  const inactive=label=>`<span class="sentri-faux" title="${label} (not simulated)">${label}<i aria-hidden="true"></i></span>`;
  const lamps=['Disablement','Test','Delay','Verify','System Fault','Power Fault','Sounder Fault','Sounder Disablement',
    ...Array.from({length:16},(_,i)=>'Zone '+(i+1))];
  return `<div class="sentri-case" aria-label="Interactive SMS SenTRI ONE control panel">
    <div class="sentri-face">
      <div class="lcd sentri-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="sentri-keys" role="group" aria-label="Front panel controls">
        ${key('menu-select','❘','Menu')}${key('minus','−','Previous record')}${key('cycle','⟳','Next menu option')}
        ${key('plus','+','Next record')}${key('quit','❘','Back')}
      </div>
      <div class="sentri-emergency">${['Cancel Buzzer','Reset','Sound Alarms','Silence Alarms'].map(inactive).join('')}</div>
      <div class="sentri-lamps" aria-label="Status and zone indicators">${lamps.map((label,i)=>
        `<span class="${i>=8?'sentri-zone':''}" data-sentri-lamp="${label}"><i aria-hidden="true"></i>${label}</span>`).join('')}</div>
      <ul class="leds sentri-leds" role="list" aria-label="Simulated common indicators"></ul>
    </div>
    <div class="sentri-badge" aria-hidden="true"><b>SenTRI</b> one</div>
  </div>`;
}
function sentriScreen(screen){
  return `<small class="sentri-clock" aria-hidden="true">11:30 Wed 02/12/26</small>
    <strong>${esc(screen.title)}</strong><div class="sentri-rows">${screen.lines.map((line,i)=>
    `<p${i===screen.selectedRow?' class="sentri-selected" aria-current="true"':''}>${esc(line)}</p>`).join('')}</div>
    <div class="sentri-legend"><span>${esc(screen.legend[0])}</span><span>${esc(screen.legend[1])}</span></div>`;
}
function sentriMap(t){
  return `<p><a href="${esc(t.video.url)}" target="_blank" rel="noopener noreferrer">${esc(t.video.title)}</a><br>
  <small>Fascia checked against the panel in the video preview and SMS manual. Button actions follow the manual.</small></p>
  <details class="mx-map" open><summary>SenTRI ONE menu map</summary><ul class="mx-tree">
    <li><b>Customer → User → Zones:</b> select a fictional zone. Use the cycle key to move to Test, + or − to change Yes/No, and Save to apply. Set Test to No and Save to end the demo. This is not Weekly Test.</li>
    <li><b>Engineer and Maintenance:</b> the operating manual does not cover their configuration menus. They are recognition only in this build.</li>
    <li><b>Menu → Logs → Historic → View</b> opens sample event history.</li>
    <li><b>Menu → Logs → Active → Fault → View</b> opens active faults. Load the fault scenario to see records.</li>
    <li><b>⟳</b> highlights the next option. <b>− / +</b> browse records. The two outer keys use the labels shown on the display.</li>
    <li>Training only. No site codes, printer connection, alarm operations or changes to a system.</li>
  </ul></details>`;
}
function mx4Fascia(){
  const key=(id,symbol,label)=>`<button type="button" data-key="${id}" aria-label="${label}">${symbol}</button>`;
  const inert=caption=>`<span title="${caption} (not simulated)">${caption}</span>`;
  return `<div class="mx4-cabinet" aria-label="Interactive Advanced Mx-4200 front">
    <div class="mx4-bezel">
      <div class="mx4-plate" aria-hidden="true"><b>Advanced</b><span>FIRE ALARM CONTROL PANEL</span><small>MxPro 4 · Mx-4200</small></div>
      <div class="lcd mx4-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="mx4-indicators">
        <ul class="leds mx4-leds" role="list" aria-label="Simulated panel lamps"></ul>
        <div class="mx4-operations" aria-label="Recognition only">${['Reset','Mute','Silence / Resound','Evacuate'].map(inert).join('')}</div>
      </div>
      <div class="mx4-keys">
        <div class="mx4-arrows" role="group" aria-label="Navigation keys">
          ${key('up','↑','Up')}${key('left','←','Left')}${key('enter','✓','Select')}${key('right','→','Right')}${key('down','↓','Down')}
        </div>
        <div class="mx4-numberpad" role="group" aria-label="Keypad; numbers for recognition only">
          ${Array.from({length:9},(_,i)=>inert(String(i+1))).join('')}${key('esc','Esc','Escape')}${inert('0')}${key('menu','▤','Menu')}
        </div>
      </div>
    </div>
    <span class="mx4-lock" aria-hidden="true"></span>
  </div>`;
}
function mx4Display(screen){
  const selection=' class="mx4-highlight" aria-current="true"';
  const rows=screen.matrix
    ? `<div class="mx4-matrix" style="--mx4-cols:${screen.matrix[0].length}">${screen.matrix.flatMap((row,r)=>row.map((cell,c)=>
        `<span${r===screen.selected[0]&&c===screen.selected[1]?selection:''}>${esc(cell||'')}</span>`)).join('')}</div>`
    : screen.lines.map(line=>{
      const selected=line.startsWith('[')&&line.endsWith(']');
      return `<p${selected?selection:''}>${esc(selected?line.slice(1,-1):line)}</p>`;
    }).join('');
  return `<div class="mx4-lcd-heading"><strong>${esc(screen.title)}</strong>${screen.meta?`<span>${esc(screen.meta)}</span>`:''}</div>${rows}`;
}
function mx4Map(t){
  return `<p><a href="${esc(t.video.url)}" target="_blank" rel="noopener noreferrer">${esc(t.video.title)}</a><br>
    <small>The panel shown in the video preview is the fascia reference. The manual defines the menu routes.</small></p>
    <details class="mx-map" open><summary>Mx-4200 menu map</summary><ul class="mx-tree">
      <li><b>Level 2 TEST → ZONES → WITHOUT SOUNDERS</b> starts a demo zone test. ESC → FINISHED TEST clears it.</li>
      <li><b>Level 3 → LOOPS → AUTO LEARN</b> accepts or deletes the single fictional spare. The separate <a href="https://resources.prairieskyconsulting.com/dorm-03/doc/subFIRE/680-014-13%20MxPro4%20Installation.pdf#page=36">MxPro 4 commissioning manual</a> documents the menu. No bulk or live control actions.</li>
      <li><b>Menu → VIEW → FAULTS</b> opens the zone list; press → for inputs and again for point details.</li>
      <li><b>Menu → VIEW → LOG</b> opens the all-events, fire-only and alarm-counter choices. Press Esc to return to LOG in View Menu.</li>
      <li>Other choices and the inactive keys are shown for recognition only. All sample events and equipment labels are fictional.</li>
    </ul></details>`;
}
function duonetFascia(){
  const key=(id,mark,name,letter='')=>`<button type="button" data-key="${id}" aria-label="${name}">${mark}${letter?`<small>${letter}</small>`:''}</button>`;
  const lamp=(name,label=name)=>`<span class="duo-lamp" data-duo-lamp="${name}"><i></i>${label}</span>`;
  const systems=['SYSTEM FAULT','POWER FAULT','EARTH FAULT','LOOP','SOUNDER','FIRE OUTPUT','ZONE',
    'FAULT OUTPUT','DAY','ROUTINE SERVICE','TECH ALARM','CONFIRMATION','DELAY','ALARMS','BUZZER SILENCED'];
  return `<div class="duo-case" aria-label="Interactive Fike Duonet V3 front">
    <div class="duo-face">
      <div class="duo-general" aria-hidden="true">${['FIRE','FAULT','DISABLED','TEST','POWER'].map(name=>lamp(name)).join('')}</div>
      <div class="lcd duo-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="duo-zonebox" aria-hidden="true"><b>zones</b><div class="duo-zones">
        ${Array.from({length:128},(_,i)=>`<span class="duo-zone" data-duo-lamp="Zone ${i+1}">${i+1}</span>`).join('')}
      </div></div>
      <div class="duo-fire-controls" aria-label="Alarm controls for recognition only">
        <b>fire alarm controls</b><div><span>silence alarms</span><span>reset system</span><span>sound alarms</span><span>silence buzzer</span>
        ${lamp('CONTROLS ENABLED','enable controls')}<span class="duo-lock" aria-hidden="true">Ⅰ</span></div>
      </div>
      <div class="duo-system">
        <div class="duo-system-lamps" aria-hidden="true"><b>system indication</b>${systems.map(name=>lamp(name)).join('')}</div>
        <div class="duo-nav"><b>system controls</b><div class="duo-arrows" role="group" aria-label="Directional controls">
          ${key('up','▲','Up')}<span aria-hidden="true">‹</span>${key('enter','Enter','Enter')}<span aria-hidden="true">›</span>${key('down','▼','Down')}
        </div><div class="duo-numberpad" role="group" aria-label="Menu option numbers">
          ${['','ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'].map((letters,i)=>key('digit-'+(i+1),i+1,'Option '+(i+1),letters)).join('')}
          ${key('esc','*','Escape','ESC')}<span>0</span><span>#</span>
        </div></div>
      </div>
    </div>
    <div class="duo-door" aria-hidden="true"><span></span></div><strong class="duo-badge" aria-hidden="true">Fike</strong>
  </div><ul class="leds duo-readout" role="list" aria-label="Simulated indicator states"></ul>`;
}
function duonetScreen(screen){
  const menu=Number.isInteger(screen.selectedRow);
  return `<div class="duo-lcd-top"><span>V3.00 · PANEL 01</span><span>${esc(screen.accessLabel||'NORM')}</span></div>
    <strong>${esc(screen.title)}</strong><div class="duo-lcd-rows">
    ${screen.lines.map((line,i)=>`<p${menu&&i===screen.selectedRow?' class="duo-selected" aria-current="true"':''}>${esc(line)}</p>`).join('')}</div>`;
}
function duonetMap(){
  return `<details class="mx-map" open><summary>Duonet V3 menu map</summary><ul class="mx-tree">
    <li>Load the fictional status reports and open the <b>Supervisor demo → 3. View Logs</b>. Browse Warnings, Faults, Disablements and Tests. Load a fault example to populate Current Faults.</li>
    <li><b>3. View Logs → 5. Event Logs</b> shows the log filters. Browse All Events or any of the four event-type groups.</li>
    <li>Arrows move the highlight. Number keys highlight the numbered choice; Enter opens it. Esc returns.</li>
    <li>The role selector changes the read-only menus. Silent Test is a reference only; its zone picker and finish are not simulated.</li>
  </ul></details>`;
}
function cpaFascia(){
  const lamp=(name,label=name)=>`<span class="cpa-lamp" data-cpa-lamp="${esc(name)}"><i></i>${esc(label)}</span>`;
  const common=['Fire (common)','Power On','Delay On','Test Mode On','General Disablement','Power Fault','Sounder Fault','Fault','System Fault','Alarm/Fault Warning Silenced'];
  const zoneGroup=start=>`<div class="cpa-zone-group"><b>Fire in zone</b><div class="cpa-zones">${Array.from({length:4},(_,i)=>{
    const n=start+i;
    return `<span>${lamp('Zone '+n+' Fire','')}${n}${lamp('Zone '+n+' Fault','')}</span>`;
  }).join('')}</div><b>Zone fault / test / disablement</b></div>`;
  const keys=[['','Silence / Sound Alarm'],['buzzer-silence','Alarm/Fault Warning Silence'],['','Reset'],
    ['lamp-test','Lamp Test'],['mode','Mode (+10)'],['select-zone','Select (+1)'],['confirm-preview','Enter']];
  return `<div class="cpa-case" aria-label="Kentec Sigma CP-A eight-zone simulated front">
    <div class="cpa-vent" aria-hidden="true"></div>
    <div class="cpa-face">
      <div class="cpa-chart" aria-hidden="true"><b>Zone chart</b>${Array.from({length:8},(_,i)=>`<span>${i+1}.</span>`).join('')}</div>
      <div class="cpa-main">
        <div class="cpa-banks">
          <div class="cpa-common" aria-hidden="true"><b>General system status</b><div>${common.map((name,i)=>lamp(name,i===0?'Fire':i===6?'Sounder Fault / Disablement':i===7?'General Fault':name)).join('')}</div></div>
          <div class="cpa-zone-bank" aria-hidden="true">${zoneGroup(1)}${zoneGroup(5)}</div>
          <div class="cpa-mode"><div data-cpa-mode aria-label="System mode blank"></div><b>System mode</b><i aria-hidden="true"></i><b>Enable control</b></div>
        </div>
        <div class="cpa-keys" role="group" aria-label="Kentec Sigma CP-A controls">
          ${keys.map(([id,label])=>id?`<button type="button" data-key="${id}">${label}</button>`:`<span title="For recognition only">${label}</span>`).join('')}
        </div>
      </div>
    </div>
    <div class="cpa-lock" aria-hidden="true"></div>
    <div class="cpa-badges"><span><b>Fire Alarm Control</b><br>Model: KA11080M2</span><b>AlarmSense</b></div>
  </div><div class="lcd cpa-readout" role="status" aria-live="polite" aria-atomic="true"></div>
  <ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function cpaMode(mode){
  const glyphs={t:[3,4,5,6],1:[1,2],2:[0,1,3,4,6],3:[0,1,2,3,6],4:[1,2,5,6],5:[0,2,3,5,6],
    6:[0,2,3,4,5,6],7:[0,1,2],8:[0,1,2,3,4,5,6]};
  const paths=['M4 1H16L18 3 16 5H4L2 3Z','M17 6 19 4 21 6V16L19 18 17 16Z','M17 23 19 21 21 23V33L19 35 17 33Z',
    'M4 34H16L18 36 16 38H4L2 36Z','M-1 23 1 21 3 23V33L1 35 -1 33Z','M-1 6 1 4 3 6V16L1 18 -1 16Z','M4 17H16L18 19 16 21H4L2 19Z'];
  return Array.from({length:2},(_,i)=>`<svg viewBox="-2 0 24 39" aria-hidden="true">${paths.map((p,n)=>
    `<path d="${p}" class="${glyphs[mode[i]]?.includes(n)?'lit':''}"/>`).join('')}</svg>`).join('');
}
function cfpFascia(){
  const lamp=(name,label=name,short="")=>`<span class="cfp-lamp" data-cfp-lamp="${esc(name)}"><i></i>${short?`<span class="cfp-full">${esc(label)}</span><span class="cfp-short">${esc(short)}</span>`:esc(label)}</span>`;
  const bank=(title,suffix)=>`<div class="cfp-zone-bank"><b>${title}</b><div class="cfp-zone-items">${Array.from({length:8},(_,i)=>
    `<span>${i+1}${i<4?lamp('Zone '+(i+1)+' '+suffix,''):'<i class="cfp-inactive" title="Not simulated on this four-zone model"></i>'}</span>`).join('')}</div></div>`;
  const lamps=[['Supply Present','General Fault'],['Remote Output','Power Supply Fault'],['Test','System Fault'],
    ['Accessed','Repeater Fault'],['General Disablement',''],['','Sounder Status'],['Fault Output Status','Auxiliary Output Status'],['Remote Output Status','Output Delays']];
  const short=[['PWR','FLT'],['REM','PSU'],['TST','SYS'],['ACC','RPT'],['DIS',''],['','SND'],['FLT','AUX'],['REM','DLY']];
  const key=(id,label,tone='')=>`<button type="button" class="cfp-key ${tone}" data-key="${id}">${label}</button>`;
  const plate=(label,tone='')=>`<span class="cfp-key ${tone}" title="For recognition only">${label}</span>`;
  return `<div class="cfp-case" aria-label="C-TEC CFP704-2 simulated fascia">
    <div class="cfp-mark" aria-hidden="true">LPCB&nbsp;&nbsp; CE</div>
    <div class="cfp-face">
      <div class="cfp-info"><b>Fire Alarm Control Panel</b><div><span>FIRE</span><span>FAULT</span><span>SUPPLY</span></div><strong>C-TEC</strong><small>CFP SERIES · CFP704-2<br>AlarmSense · 4 zones</small></div>
      <div class="cfp-controls-and-lamps">
        <div class="cfp-strips" aria-hidden="true">${Array.from({length:8},(_,i)=>`<span>${i+1}<i></i></span>`).join('')}</div>
        <div class="cfp-controls" role="group" aria-label="CFP704-2 panel controls">
          ${plate('1')}${key('mute-internal','Silence Internal Sounder','white')}
          ${plate('2 · Exit access mode','yellow')}${plate('Silence / Resound Sounders','red')}
          ${plate('3 · Next option')}${plate('Control panel reset','green')}
          ${key('lamp-test','Lamp Test') }<span class="cfp-lock" aria-hidden="true"></span>
        </div>
        <div class="cfp-indicators" aria-hidden="true">
          <div class="cfp-fire">${lamp('General Fire','Fire')}${bank('Fire zones','Fire')}</div>
          ${bank('Zone fault / disable / test','Fault/Disable/Test')}
          <div class="cfp-common">${lamps.map((pair,i)=>`<div>${pair.map((label,j)=>label?lamp(label,label,short[i][j]):'<span></span>').join('')}</div>`).join('')}</div>
        </div>
      </div>
    </div>
    <i class="cfp-screw left" aria-hidden="true"></i><i class="cfp-screw right" aria-hidden="true"></i>
  </div><div class="lcd cfp-readout" role="status" aria-live="polite" aria-atomic="true"></div>
  <ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function haesFascia(){
  const lamp=name=>`<span class="haes-lamp" data-haes-lamp="${esc(name)}"><i></i>${esc(name)}</span>`;
  const key=(id,mark,label)=>`<button type="button" data-key="${id}" aria-label="${label}">${mark}</button>`;
  return `<div class="haes-case" aria-label="Interactive Haes Esprit Apollo 1–2 loop fascia">
    <div class="haes-face">
      <div class="haes-main">
        <div class="lcd haes-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="haes-controls">
          ${['Resound Alarms','Silence Alarms','Reset System','Mute Buzzer'].map((label,i)=>`<span title="For recognition only"><i>${['+','−','↻','×'][i]}</i>${label}</span>`).join('')}
          <div>${key('return','↶','Return')}<span>Return</span></div>
        </div>
        <div class="haes-common" aria-hidden="true">${['General Fire','General Fault','Supply Healthy','Delay Status','Disablement','Power Supply Fault','Sounder Status','Test Mode','System Fault'].map(lamp).join('')}</div>
        <div class="haes-lock" title="For recognition only"><i></i><span>Activate Controls</span></div>
      </div>
      <div class="haes-nav" role="group" aria-label="Apollo cursor keys">
        ${key('up','↑','Up')}${key('left','‹','Left')}${key('enter','✓','Enter')}${key('right','›','Right')}${key('down','↓','Down')}
      </div>
      <div class="haes-zones" aria-hidden="true"><b>Detection zones</b><div>
        ${Array.from({length:18},(_,i)=>lamp('Zone '+(i+1))).join('')}
      </div></div>
      <span class="haes-brand">HAES</span>
    </div>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function haesScreen(screen){
  const icon={
    User:'M8 4a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM6 17v-6H4l1-4h10l1 4h-2v6h-3v-6H9v6Z',
    Config:'M8 2h4l1 3 3 1 2 3-2 2v3l-3 3-3-1-3 1-3-3v-3L2 9l2-3 3-1Zm2 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
    Report:'M5 2h10v4h3v9h-3v3H5v-3H2V6h3Zm2 2v3h6V4Zm0 8v4h6v-4Z',
    Eng:'M3 2l4 4 2-2V2l2 1 1 4-2 2 7 6-2 3-7-7-4 1-3-3V5l3 3 2-2Z',
    Events:'M4 2h12v16H4Zm2 3v2h8V5Zm0 4v2h8V9Zm0 4v2h8v-2Z',
    Status:'M2 14h4V8h3v6h2V3h3v11h4v3H2Z',
    Versions:'M3 4h14v12H3Zm3 3v2h8V7Zm0 4v2h6v-2Z',
    History:'M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm-1 3h2v4l3 2-1 2-4-3Z',
    Counter:'M3 4h14v12H3Zm3 3v6h2V7Zm4 0v6h4V7Z',
  };
  return `<strong>${esc(screen.title)}</strong><div class="${screen.layout==='icons'?'haes-icon-row':'haes-lines'}">
    ${screen.lines.map((line,i)=>`<div${i===screen.selectedRow?' aria-current="true" class="haes-selected"':''}>
      ${screen.layout==='icons'&&icon[line]?`<svg viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="${icon[line]}"/></svg>`:''}${esc(line)}</div>`).join('')}
  </div>`;
}
function castZfpFascia(){
  const lamp=(label,display=label)=>`<span class="cast-zfp-lamp" data-cast-lamp="${label}"><i></i>${display}</span>`;
  return `<div class="cast-zfp-case" aria-label="CAST ZFP standard cabinet with Z41/CA touchscreen">
    <div class="cast-zfp-door">
      <div class="cast-zfp-blank" aria-hidden="true"></div>
      <div class="cast-zfp-module">
        <div class="cast-zfp-bank" aria-hidden="true">
          ${['Power','Supply Fault','Access','System Fault','Sounder Fault','Network Fault','Delays Running'].map(label=>lamp(label)).join('')}
          ${Array.from({length:5},()=>'<span class="cast-zfp-lamp cast-spare"><i></i></span>').join('')}
        </div>
        <div class="lcd cast-zfp-screen" aria-label="CAST ZFP touchscreen"></div>
        <div class="cast-zfp-bottom" aria-hidden="true"><i class="cast-zfp-keyhole"></i>${['Fire','Fault','Disablement','Test'].map(label=>lamp(label)).join('')}</div>
      </div>
    </div><i class="cast-zfp-lock" aria-hidden="true"></i>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function castZfpScreen(screen){
  const key=(id,label,classes='',attrs='')=>`<button type="button" data-key="${id}" class="${classes}" ${attrs}>${esc(label)}</button>`;
  const tabs=[['alarm','Alarms'],['faults','Faults'],['disables','Disablements'],['tests','Tests']];
  const currentTab=id=>[id,id==='faults'?'fault-detail':id==='alarm'?'fire-detail':'__'].includes(screen.screen);
  const tabBtns=tabs.map(([id,label])=>{
    const total=(screen.scenario===id?screen.count:0)+(id==='tests'?(screen.activeTestCount||0):0);
    const style=id==='alarm'?'cast-fire':'cast-warn';
    return key(id,id==='alarm'?label:total+' '+label,'cast-tab'+(total?' '+style:'')+(currentTab(id)?' cast-chosen':''),
      (currentTab(id)?'aria-current="true" ':'')+(total?'':'aria-disabled="true"'));
  }).join('');
  const lines=screen.menu?`<div class="cast-zfp-menu cast-zfp-${screen.screen}">${screen.menu.map(o=>key(o.id,o.label,
    o.id===screen.selected?'cast-chosen':'',(o.id===screen.selected?'aria-current="true" ':'')+(o.disabled?'disabled ':'')+(typeof o.pressed==='boolean'?'aria-pressed="'+o.pressed+'"':''))).join('')}</div>`
    :screen.records?`<div class="cast-zfp-records">${screen.records.map((r,i)=>`<div${i===0?' class="cast-chosen" aria-current="true"':''}>
      <strong>${esc(r.kind)} · ${esc(r.time)}</strong><span>${screen.position+i+1} / ${screen.total}</span><p>${esc(r.message)}</p></div>`).join('')}</div>`
    :screen.entryAction?key(screen.entryAction,screen.lines.join(' · '),'cast-zfp-card cast-chosen','aria-current="true"')
    :`<div class="cast-zfp-lines">${screen.lines.map((line,i)=>`<p${i===0&&screen.current?' class="cast-chosen" aria-current="true"':''}>${esc(line)}</p>`).join('')}</div>`;
  return `<div class="cast-zfp-topline" role="group" aria-label="System event tabs">${tabBtns}${key('up','▲','cast-arrow','aria-label="Scroll up"')}</div>
    <div class="cast-zfp-content"><div class="cast-zfp-title" tabindex="-1" role="status" aria-live="polite">${esc(screen.title)}</div>${lines}</div>
    <div class="cast-zfp-nav" role="group" aria-label="Touchscreen navigation">
      ${key('menu','Menu')}<span>Reset</span><span>Mute</span><span>Silence</span>${key('back','↶','','aria-label="Back"')}${key('down','▼','cast-arrow','aria-label="Scroll down"')}
    </div>`;
}
function castZfpAudit(t){
  const refs=(ids,base)=>ids.map(([label,section,availability])=>`<li><b>${esc(label)}</b> · ${esc(availability)} <a href="${base}">${esc(section)}</a></li>`).join('');
  const blocks=[
    ['General user (AL1)',t.source.url+'#page=14',[
      ['Lamps Test and firmware display','§6.4','Playable'],['View Alarm Counter','§6.5','Playable'],
      ['Access levels and Clean the Display','§§6.2–6.3, 6.6','Use the practice-mode dropdown; cleaning is reference only']]],
    ['Authorised user (AL2)',t.source.url+'#page=16',[
      ['Display Event Log → Show Event Log / Show Alarm Log','§7.7','Playable read-only'],['Alarm Counter','§7.9','Read-only'],
      ['Disablement Functions: Zones, Devices, Input/Output Groups; printer and supervisory options depend on installation','§§7.8.1–7.8.7','Reference only'],
      ['Sounder controls, reset, time/date, access code, printer and supervisory controls','§§7.2–7.6, 7.10–7.13','Not simulated']]],
    ['Engineering (AL3)', 'https://c-tec.com/download/cast-zfp-engineer-manual/',[
      ['Engineering Functions → Walk Test / Clear All Tests','§§8.5.6–8.5.7','Playable with fictional detectors only'],
      ['Device Manager → Edit/Del Device','§8.5.1.4','Playable for a fictional spare detector only'],
      ['Commissioning Functions → Auto Address → Find New Devices','§8.6.2','Playable as an offline fixture exercise; no other commissioning commands'],
      ['Device Manager → Loop devices','§8.5.1','Playable read-only; fitted and empty sample addresses'],
      ['Event Log Functions → Show Event Log / Show Alarm Log','§8.7','Playable read-only; no clearing or printing'],
      ['Disablement Functions','§8.8','Not simulated']]],
  ];
  return `<details class="mx-map" open><summary>CAST ZFP menu and settings audit</summary>
    <p>The § numbers below are manual section references, not numbers to enter on the touchscreen. Counts, zone numbers, panel/loop/address and log positions are fictional readings. The CAST guide does not show a numbered operator command menu.</p>
    ${blocks.map(([title,base,ids])=>`<h3>${title}</h3><ul class="mx-tree">${refs(ids,base)}</ul>`).join('')}
    <p>Printer, supervisory and other fitted options may change what a real installation shows. This build does not simulate live configuration, access prompts or alarm outputs.</p>
    <ul class="mx-tree">${t.sources.map(s=>`<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}</ul>
  </details>`;
}
function castXfpFascia(){
  const lamp=(label,caption=label)=>`<span data-xfp-lamp="${label}"><i></i>${caption}</span>`;
  const key=(id,mark,label)=>`<button type="button" data-key="${id}" aria-label="${label}">${mark}</button>`;
  return `<div class="xfp-case" aria-label="Interactive C-TEC XFP502/CA 32-zone front">
    <div class="xfp-face">
      <div class="xfp-keys">
        ${key('menu','Menu','Menu')}${key('info','Info','More Information')}
        <span class="xfp-idle">Mute</span>
        <div class="xfp-compass" role="group" aria-label="Navigation keys">
          ${key('up','↑','Up')}${key('back','‹','Escape')}${key('accept','›','Accept')}${key('down','↓','Down')}
        </div>
        <div class="xfp-action-labels" aria-label="Recognition only"><span>Reset</span><span>Investigate</span><span>Silence</span></div>
      </div>
      <div class="xfp-main">
        <div class="lcd xfp-lcd" role="status" aria-live="polite"></div>
        <div class="xfp-fire-row" aria-hidden="true">${lamp('Fire')}
          <div class="xfp-zone-panel"><b>Fire Zones</b><div class="xfp-zones">
            ${Array.from({length:32},(_,i)=>lamp('Zone '+(i+1),i+1)).join('')}
          </div></div>
        </div>
        <div class="xfp-common" aria-hidden="true">${['Supply Present','Test','Accessed','General Disablement','Phased Evacuation',
          'General Fault','Power Supply Fault','System Fault','Sounder Status','Delays Running'].map(l=>lamp(l)).join('')}</div>
      </div>
    </div>
    <div class="xfp-door"><b>C-TEC · CAST XFP</b><i aria-hidden="true"></i><span>XFP502/CA · 32 zones</span></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function castXfpScreen(screen){
  return `<div class="xfp-screen-head"><span>${esc(screen.title)}</span><span>AL${screen.level}</span></div>
  ${screen.lines.map((line,i)=>`<p${screen.selectedRow===i?' aria-current="true" class="xfp-chosen"':''}>${esc(line)}</p>`).join('')}`;
}
function pearlFascia(){
  const key=(id,mark,label)=>`<button type="button" data-key="${id}" aria-label="${label}">${mark}</button>`;
  return `<div class="pearl-case" aria-label="Interactive NOTIFIER Pearl two-loop fascia">
    <div class="pearl-face">
      <div class="pearl-display">
        <div class="pearl-tab-keys"><span aria-hidden="true">⇲</span>${key('change-tab','⇄','Change Tabs')}</div>
        <div class="lcd pearl-lcd" role="status" aria-live="polite"></div>
        <div class="pearl-soft" aria-hidden="true"><span>○</span><span>○</span><span>○</span><span>○</span></div>
      </div>
      <div class="pearl-controls">
        <div class="pearl-arrows" role="group" aria-label="Navigation keys">
          ${key('up','↑','Up')}${key('left','‹','Left')}${key('refresh','*','Refresh')}${key('right','›','Right')}${key('down','↓','Down')}
        </div>
        <div class="pearl-accept">${key('select','✓','Accept')}<span title="For recognition only">i</span>${key('back','×','Back')}</div>
        <div class="pearl-digits" role="group" aria-label="Numeric keypad">
          ${Array.from({length:9},(_,i)=>key(['one','two','three'][i]||'digit-'+(i+1),i+1,String(i+1))).join('')}
          <span title="For recognition only">⇧</span>${key('digit-0','0','0')}${key('clear','C','Clear')}
        </div>
      </div>
      <div class="pearl-actions" aria-hidden="true">${['Mute buzzer','Extend delay','End delay','Silence alarms','Sound alarms','Reset','Fire output','Fire protection','Disable alarms'].map(x=>`<span>${x}</span>`).join('')}</div>
      <div class="pearl-zone-band" aria-label="Optional fire-zone strip, not active in this fault training example">
        ${Array.from({length:64},(_,i)=>`<span aria-hidden="true"><i></i>${i+1}</span>`).join('')}
      </div>
      <div class="pearl-lamps" aria-hidden="true">${['Fire','Fault','Disable','Test','Pre-alarm','System Fault','Delay Active','Alarm Fault/Disabled',
        'Fire Protection Active','Fire Protection Fault/Disabled','Fire Output Active','Fire Output Fault/Disabled','Power','Technical Alarm','Day Mode'].map(label=>
          `<span data-pearl-lamp="${label}"><i></i>${label}</span>`).join('')}
      </div>
      <div class="pearl-keymark" aria-hidden="true"><i></i><b>PEARL</b></div>
    </div><div class="pearl-badge">NOTIFIER <small>by Honeywell</small></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function pearlScreen(screen){
  return `<strong>${esc(screen.title)}</strong><div class="pearl-screen-rows">${screen.lines.map((row,i)=>
    `<p${screen.selectedRow===i?' aria-current="true" class="pearl-chosen"':''}>${esc(row.replace(/^▶ /,''))}</p>`).join('')}</div>
    <div class="pearl-screen-foot"><div class="pearl-screen-tabs"><span${screen.tab==='TEST'?'':' class="pearl-tab-current"'}>MENU</span>${screen.activeTest?`<span${screen.tab==='TEST'?' class="pearl-tab-current"':''}>TEST</span>`:''}</div><span>DEMO</span></div>`;
}
function protec6500Fascia(){
  const lamps=['Power','Alarms Disabled','Power Fault','Outputs Delayed','Alarm Routing Operated','Alarm Routing Disabled','Alarm Routing Fault',
    'System Fault','Alarm Fault','Aux Supply Fault','Network Fault','Fire Protection Operated','Fire Protection Disabled','Fire Protection Fault'];
  return `<div class="pr65-case" aria-label="Interactive Protec Algo-Tec 6500 cabinet">
    <div class="pr65-face">
      <div class="pr65-lamps" aria-hidden="true">${lamps.map(x=>`<span data-pr65-lamp="${x}"><i></i>${x}</span>`).join('')}</div>
      <div class="lcd pr65-lcd" aria-label="Protec 6500 touchscreen"></div>
    </div><div class="pr65-door"><span>Algo-tec™ 6500</span></div><i class="pr65-lock" aria-hidden="true"></i>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function protec6500Screen(screen){
  const key=(id,label,chosen=false,blocked=false)=>`<button type="button" data-key="${id}"${blocked?' disabled':''}${chosen?' class="pr65-chosen" aria-current="true"':''}>${esc(label)}</button>`;
  const fault=screen.indicators.some(item=>item.active);
  const logMenu=screen.menu?`<div class="pr65-menu"${screen.modal?' inert':''}>${screen.menu.map(([id,label,blocked])=>key(id,label,id===screen.selected,blocked)).join('')}</div>`:'';
  const lines=`<div class="pr65-lines">${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>`;
  const main=screen.showLines?`${screen.lines.length?lines:''}${screen.menu.length?logMenu:''}`:screen.modal?`${logMenu}<div class="pr65-pop" role="group" aria-label="Historic alarm count"><b>Historic Alarm Count</b><p>${esc(screen.lines[0])}</p>${key('ok','OK')}</div>`
    :logMenu||(screen.title==='Select log type'?`<div class="pr65-types"><div>${screen.lines.map((label,i)=>key('type-'+i,label,i===screen.selectedRow)).join('')}</div>
      <div class="pr65-filters">${key('up','↑')}${key('today','Today')}${key('down','↓')}</div>
      <label>Date <input type="datetime-local" data-pr65-date value="${esc(screen.from||'')}" aria-label="Filter from date and time"></label></div>`
      :lines);
  return `<div class="pr65-status"><span>Status: ${fault?'Fault':'Normal'}</span><span>06/12/26 · Demo</span></div>
    <div class="pr65-tabs" aria-label="System event indicators"><span>0 Fires</span>${fault?key('fault-summary','1 Fault'): '<span>0 Faults</span>'}
      <span>0 Disabled</span><span>0 Tests</span><span>0 Other</span></div>
    <div class="pr65-body"><strong tabindex="-1" role="status" aria-live="polite">${esc(screen.title)}</strong>${main}</div>
    <div class="pr65-nav"><span>Sound Alarms</span><span>Silence</span><span>Reset</span>${key('exit','Exit')}
      ${screen.title==='Select log type'?key('accept','Accept'):'<span>Accept</span>'}</div>`;
}
function axisEnFascia(){
  const lamp=name=>`<span data-axis-lamp="${name}"><i></i>${name.toUpperCase()}</span>`;
  const key=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name||label}">${label}</button>`;
  return `<div class="axis-en-case" aria-label="Interactive Advanced Axis EN UK-layout training fascia">
    <div class="axis-en-face">
      <div class="axis-en-main">
        <div class="lcd axis-en-lcd" role="status" aria-live="polite"></div>
        <div class="axis-en-status" aria-hidden="true"><div>${['Fire','Fault','Disable','Test','Power'].map(lamp).join('')}</div>
          <span>MORE ALARMS<br>↔</span><div>${['MUTE','SILENCE','RESET','LED TEST'].map(x=>`<span>${x}</span>`).join('')}</div>
        </div>
        <div class="axis-en-aux" aria-hidden="true">${['Fire Routing Activated','Fire Routing Fault','Fire Routing Disabled','Pre-alarm','Delayed',
          'Fire Protection Activated','Sounder Silenced','Sounder Fault','Sounder Disabled','System Fault'].map(lamp).join('')}</div>
      </div>
      <div class="axis-en-keys">
        <div class="axis-en-nav" role="group" aria-label="Direction and select keys">
          ${key('up','↑','Up')}${key('left','‹','Left')}${key('enter','✓','Enter')}${key('right','›','Right')}${key('down','↓','Down')}
        </div>
        <div class="axis-en-digits" role="group" aria-label="Record number keypad">${Array.from({length:9},(_,i)=>key('digit-'+(i+1),i+1,String(i+1))).join('')}
          ${key('esc','ESC','Escape')}${key('digit-0','0')}${key('menu','MENU','Menu')}
        </div>
      </div>
      <div class="axis-en-optional" aria-label="Optional zone indicators for appearance only">${Array.from({length:10},()=>'<i></i>').join('')}</div>
    </div><b class="axis-en-badge">Advanced · Axis EN</b>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function axisEnScreen(screen){
  const columns=screen.grid?Math.max(3,...screen.grid.map(row=>row.length)):3;
  const rows=screen.grid?`<div class="axis-en-grid" data-columns="${columns}">${screen.grid.flatMap((row,r)=>Array.from({length:columns},(_,c)=>
    `<span${r===screen.row&&c===screen.col?' class="axis-en-pick" aria-current="true"':''}>${esc(row[c]||'')}</span>`)).join('')}</div>`
    :screen.lines.map((line,i)=>`<p${screen.selectedRow===i?' class="axis-en-pick" aria-current="true"':''}>${esc(line.replace(/^\[(VIEW)\]$/,'$1'))}</p>`).join('');
  return `<strong>${esc(screen.title)}</strong><div class="axis-en-rows">${rows}</div>`;
}
function twinflexFascia(){
  const key=(id,mark,name)=>`<button type="button" data-key="${id}" aria-label="${name||mark}">${mark}</button>`;
  const lamp=(id,label=id)=>`<span data-tf-lamp="${id}"><i></i>${label}</span>`;
  return `<div class="tf-case" aria-label="Original Fike TWINFLEXpro eight-zone fascia">
    <div class="tf-face"><strong class="tf-logo">TWINFLEX<small>pro</small></strong>
      <div class="tf-indicators" aria-hidden="true">${['FIRE','FAULT','DISABLED','TEST','POWER'].map(x=>lamp(x)).join('')}</div>
      <div class="lcd tf-lcd" role="status" aria-live="polite"></div>
      <div class="tf-zones" aria-hidden="true">${Array.from({length:8},(_,i)=>lamp(i===2?'Zone 3 — alarm':'Zone '+(i+1),i+1)).join('')}</div>
      <div class="tf-fire-controls" aria-hidden="true"><span>Silence alarms</span><span>Reset system</span><span>Sound alarms</span><span>Silence buzzer</span>${lamp('Controls Enabled','Enable controls')}<i></i></div>
      <div class="tf-lower">
        <div class="tf-system" aria-hidden="true"><b>System indication</b>${[
          ['SYSTEM FAULT','System fault'],['POWER FAULT','Power fault'],['EARTH FAULT','Earth fault'],['ZONE — fault','Zone'],
          ['SOUNDER','Sounder'],['FIRE OUTPUT','Fire output'],['DAY','Day'],['ROUTINE SERVICE','Routine service'],['DELAY','Delay'],
          ['ALARMS','Alarms'],['BUZZER SILENCED','Buzzer silenced']].map(([id,name])=>lamp(id,name)).join('')}</div>
        <div class="tf-keys"><div class="tf-nav" role="group" aria-label="Menu navigation">
          ${key('up','↑','Up')}<span aria-hidden="true">‹</span>${key('enter','✓','Enter')}<span aria-hidden="true">›</span>${key('down','↓','Down')}
        </div><div class="tf-digits" role="group" aria-label="Numbered menu options">
          ${Array.from({length:9},(_,i)=>key('digit-'+(i+1),i+1,String(i+1))).join('')}${key('esc','* Esc','Escape')}${key('digit-0','0')}<span>#</span>
        </div></div>
      </div><b class="tf-brand">Fike</b>
    </div><div class="tf-door"></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicator states"></ul>`;
}
function twinflexScreen(screen){
  return `<div class="tf-heading"><b>${esc(screen.title)}</b><span>${esc(screen.mode)}</span></div>
    <div class="tf-rows">${screen.lines.map((row,i)=>`<p${screen.selectedRow===i?' aria-current="true" class="tf-selected"':''}>${esc(row)}</p>`).join('')}</div>`;
}
function id2000Fascia() {
  const k=(id,label,name=label,inert=false)=>`<button type="button" data-key="${id}" aria-label="${name}"${inert?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const led=(label,color='amber')=>`<i data-id2-lamp="${label}" data-color="${color}"></i>`;
  const status=[
    ['Disablement','Test','Earth Fault','Power Supply Fault','System Fault','Power'],
    ['Pre-Alarm','Sounders Disabled','Sounder Fault','Delay Active','Day Mode'],
    ['Remote Output Disabled','Remote Output Fault','Remote Output Operated'],
  ];
  return `<div class="id2-case" tabindex="0" aria-label="Interactive UK NOTIFIER ID2000 training fascia">
    <div class="id2-face">
      <div class="id2-upper">
        <div class="id2-main"><div class="lcd id2-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
          <div class="id2-operate" aria-label="Recognition-only controls">
            ${['Mute Buzzer','Accept','Evacuate','Silence Sounders','Resound Sounders','Reset'].map((label,i)=>`<div>${led('Control '+i)}<b>${label}</b>${k('recognition-'+i,'',label,true)}</div>`).join('')}
          </div>
        </div>
        <div class="id2-keys"><div class="id2-arrows" aria-label="Navigation keys">
          ${k('up','▲','Up')}${k('left','◂','Left',true)}${k('lock','⛨','Configuration lock, recognition only',true)}${k('right','▸','Right',true)}${k('down','▼','Down')}
        </div><div class="id2-digits" aria-label="Numeric keypad">
          ${[7,8,9,4,5,6,1,2,3].map(n=>k('digit-'+n,n,String(n))).join('')}${k('select','✓','Confirm')}${k('digit-0','0')}${k('back','✗','Cancel')}
        </div></div>
      </div>
      <div class="id2-zones" aria-hidden="true">
        <div class="id2-zone-labels"><b>${led('Fire','red')} FIRE <small>ZONE FIRE</small></b><b>${led('Fault')} FAULT <small>ZONE FAULT DISABLE/TEST</small></b></div>
        <div class="id2-zone-numbers">${Array.from({length:16},(_,i)=>`<div>${led('Zone '+(i+1)+' fire','red')}<span>${i+1}</span>${led('Zone '+(i+1)+' fault / disable / test')}</div>`).join('')}</div>
      </div>
      <div class="id2-status" aria-hidden="true">${status.map(column=>`<div>${column.map(label=>`<span>${led(label,label==='Power'?'green':'amber')}<b>${label}</b></span>`).join('')}</div>`).join('')}</div>
    </div><b class="id2-brand">NOTIFIER · ID2000</b>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}

function id2000Screen(screen) {
  if(screen.choices) return `<div class="id2-options">${screen.choices.map(([n,label],i)=>`<span${i===screen.pick?' aria-current="true"':''}>${n}=${esc(label)}</span>`).join('')}</div>`;
  if(screen.field) return `<p>${esc(screen.lines[0])}</p><p><span${screen.field==='date'?' aria-current="true"':''}>${esc(screen.day)}</span> <span${screen.field==='time'?' aria-current="true"':''}>${esc(screen.time)}</span></p>`;
  return screen.lines.map((line,i)=>`<p${screen.selectedRow===i?' aria-current="true"':''}>${esc(line)}${i===1&&screen.lines.length===3?' · '+esc(screen.lines[2]):''}</p>`).slice(0,2).join('');
}

function protec6300Fascia(){
  const key=(id,label,off=false)=>`<button type="button" data-key="${id}" aria-label="${id==='select'?'Silence Alarms, menu select only':label}"${off?' aria-disabled="true" tabindex="-1"':''}><span>${label}</span></button>`;
  const lamp=(label,color='amber')=>`<i data-p63-lamp="${label}" data-color="${color}"></i>`;
  const labels=['Power On','Fault','System Fault','Alarm Fault','Fire Link Fault','Test','Network Fault','Disablement','Output Delay','Alarms Disabled','Fire Link Disabled','Fire Link Active'];
  return `<div class="p63-case" tabindex="0" aria-label="Interactive Protec Algo-Tec 6300 open-door fascia">
    <div class="p63-face">
      <div class="p63-main">
        <div class="lcd p63-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="p63-lamps" aria-hidden="true">${labels.map(label=>`<div><span>${label}</span>${lamp(label,label==='Power On'?'green':'amber')}</div>`).join('')}</div>
      </div>
      <div class="p63-zone" aria-hidden="true">
        <b>${lamp('Fire','red')}<span>FIRE</span>${lamp('Fire','red')}</b>
        <small>ZONE</small>
        <div>${Array.from({length:32},(_,i)=>{const n=(i%8)*4+Math.floor(i/8)+1;return `<span>${n}${lamp('Zone '+n)}</span>`;}).join('')}</div>
      </div>
      <div class="p63-maker" aria-hidden="true">Fire alarm control panel <span>Protec · Algo-Tec 6300</span></div>
      <div class="p63-keys" role="group" aria-label="Protec 6300 keypad">
        ${key('previous','Previous')}${key('select','Silence Alarms')}${key('next','Next')}<i></i>
        ${key('menu','Menu')}${key('inert-mute','Mute',true)}${key('inert-reset','Reset',true)}${key('inert-sound','Sound Alarms',true)}
      </div>
    </div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function protec6300Screen(screen){
  const title=`<span class="p63-screen-title">${esc(screen.title)}</span>`;
  if(screen.displayRows) return title+screen.displayRows.map(row=>`<div class="p63-lcd-row${row.length===10?' p63-reading':''}">${row.map(cell=>`<span${cell.id===screen.field?' aria-current="true"':''}>${esc(cell.text)}</span>`).join('')}</div>`).join('');
  return title+screen.lines.map((line,i)=>`<p${screen.selectedRow===i?' aria-current="true"':''}>${esc(line)}</p>`).join('');
}

function dimension20Fascia(){
  const key=(id,label,name=label,off=false,cls='')=>`<button type="button" class="${cls}" data-key="${id}" aria-label="${name}"${off?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const lamp=(label,color='amber')=>`<i data-d20-lamp="${label}" data-color="${color}"></i>`;
  const left=['Fire','Fault','Disablement','Delayed Mode','Alarms Silenced','Buzzer Muted','Sounders Disabled','Relays Disabled','Power'];
  const right=['Supply Fault','CPU Fault','Sounder Fault','Earth Fault','Test'];
  const status=labels=>labels.map(label=>`<span>${lamp(label,label==='Power'?'green':label==='Fire'?'red':'amber')}<b>${label}</b></span>`).join('');
  return `<div class="d20-case" tabindex="0" aria-label="Interactive Morley-IAS Dimension DX1e-20S fascia">
    <div class="d20-face">
      <div class="d20-top"><i class="d20-lock" aria-label="Keyswitch representation"></i><div class="lcd d20-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="d20-nav" role="group" aria-label="Navigation">
          ${key('up','↑','Up')}${key('left','←','Left')}${key('right','→','Right')}${key('down','↓','Down')}
        </div>
      </div>
      <div class="d20-lower">
        <div class="d20-status"><div aria-hidden="true">${status(left)}</div>
          <div>${key('f1','F1','F1 recognition only',true)}<div aria-hidden="true">${status(right)}</div>${key('f2','F2','F2 recognition only',true)}</div>
        </div>
        <div class="d20-digits" role="group" aria-label="Number keys">
          ${['one','two','three','four','five','six','seven','eight','nine'].map((id,i)=>key(id,String(i+1),String(i+1),i===8)).join('')}
          ${key('back','×','Cancel')}${key('zero','0','0 recognition only',true)}${key('enter','✓','Confirm')}
        </div>
        <div class="d20-alarms">
          <div class="d20-controls" aria-label="Recognition-only controls">
            ${key('sound','◀','Sound alarms',true,'d20-red')}${key('silence','⊗','Silence / resound',true,'d20-red')}${key('mute','⊘','Mute buzzer',true)}
            ${key('accept','!✓','Accept',true)}${key('reset','↩','System reset',true)}
          </div>
          <div class="d20-zone" aria-hidden="true">${Array.from({length:20},(_,i)=>`<span>${i+1}${lamp('Zone '+(i+1),'red')}</span>`).join('')}</div>
        </div>
      </div>
    </div><b class="d20-badge">MORLEY-IAS · dimension <small>DX1e-20S</small></b>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function dimension20Screen(screen){
  const name=`<span class="d20-title${screen.page?' d20-page':''}"${screen.page?' aria-current="true"':''}>${esc(screen.title)}${screen.page?' · '+screen.page+'/2':''}</span>`;
  if(screen.options) return name+`<div class="d20-options">${screen.options.map(([n,label],i)=>`<span${!screen.page&&(screen.selectedOption?n===screen.selectedOption:i===0)?' aria-current="true"':''}>${n}:${esc(label)}</span>`).join('')}</div>`;
  return name+screen.lines.map((line,i)=>`<p${screen.selectedRow===i?' aria-current="true"':''}>${esc(line)}</p>`).join('');
}

function protec6100Fascia(){
  const k=(id,label,name,cls='',off=false)=>`<button class="${cls}" type="button" data-key="${id}" aria-label="${name}"${off?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const lamp=(label,color)=>`<i data-p61-lamp="${label}" data-color="${color}"></i>`;
  const left=['Power','Alarms Disabled','Pre-alarm','Fire Link Disabled','Fire Link Operated','Outputs Delayed'];
  const right=['System Fault','Alarm Fault','PSU Fault','Aux Supply Fault','Repeat Fault','Fire Link Fault'];
  const column=(list,cls)=>`<div class="${cls}">${list.map(label=>`<span>${lamp(label,label==='Power'?'green':'yellow')}<b>${label}</b></span>`).join('')}</div>`;
  return `<div class="p61-case" tabindex="0" aria-label="Interactive UK Protec Algo-Tec 6100 fascia">
    <div class="p61-face">
      <div class="p61-top"><div class="lcd p61-lcd" role="status" aria-live="polite" aria-atomic="true"></div></div>
      <div class="p61-inset">
        <div class="p61-general" aria-hidden="true">${['Fire','Fault','Disablement','Test'].map(label=>`<span>${lamp('General '+label,label==='Fire'?'red':'yellow')}<b>${label}</b></span>`).join('')}</div>
        <div class="p61-zones" aria-hidden="true">${Array.from({length:16},(_,i)=>`<span>${lamp('Zone '+(i+1),'red')}<small>${i+1}</small></span>`).join('')}</div>
        <div class="p61-keyboard">
          <div class="p61-side">${k('inert-reset','', 'Reset Panel','p61-reset',true)}<b>Reset Panel</b>
            ${k('inert-silence','', 'Silence Alarms','',true)}<b>Silence Alarms</b></div>
          <div class="p61-ring" role="group" aria-label="Directional keys and Enter">
            ${k('up','1','Up','p61-up')}
            ${k('left','2','Left','p61-left')}${k('enter','↵','Enter','p61-enter')}${k('right','3','Right','p61-right')}
            ${k('down','4','Down','p61-down')}
          </div>
          <div class="p61-side">${k('inert-sound','', 'Sound Alarms','p61-sound',true)}<b>Sound Alarms</b>
            ${k('inert-mute','', 'Mute Buzzer','',true)}<b>Mute Buzzer</b></div>
        </div>
        <div class="p61-columns" aria-hidden="true">${column(left,'p61-col-left')}${column(right,'p61-col-right')}</div>
        <b class="p61-model">6100</b>
      </div>
    </div><b class="p61-badge">Protec</b><i class="p61-lock" aria-hidden="true"></i>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function protec6100Screen(screen){
  return `<span class="p61-screen-title">${esc(screen.title)}</span>`+screen.lines.map((line,i)=>`<p${screen.selectedRow===i?' aria-current="true"':''}>${esc(line)}</p>`).join('');
}

function xt2ManagerFascia(){
  return `<div class="xt2-shell" aria-label="Interactive Legrand Manager’s Display Panel">
    <div class="lcd xt2-screen" aria-label="Manager’s Display"></div>
    <span class="xt2-stand" aria-hidden="true"></span>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function xt2ManagerScreen(state,screen){
  const icons={
    calls:'<path d="M6 17h12l-2-3v-4a4 4 0 0 0-8 0v4Zm5 3h2M4 8l1-2m14 0 1 2"/>',
    events:'<rect x="4" y="6" width="16" height="14" rx="2"/><path d="M8 4v4m8-4v4M4 11h16m-11 4h1m3 0h1m3 0h1m-9 2h1m3 0h1"/>',
    flats:'<path d="m3 12 9-8 9 8-2 2-2-2v8H7v-8l-2 2Zm8 8v-6h3v6"/>',
    notice:'<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M8 9h3v5H8zm6 0h3m-3 3h3m-3 3h3"/>',
  };
  const icon=id=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[id]}</svg>`;
  const key=(id,label,cls='',off=false)=>`<button type="button" class="${cls}" data-key="${id}"${off?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const external=state.screen==='home';
  const header=`<header class="xt2-bar">${external?'<span class="xt2-brand">legrand</span>':key('home',state.screen==='flat-detail'?'‹ Back to Flat Status':'‹ Back to Homepage')}
    <time>05 December 2026 · 09:35</time>${key('settings','⚙ Settings','xt2-settings',state.role==='user'||state.example==='offline'||!external)}</header>`;
  const heading=`<h2 class="xt2-view-title" tabindex="-1"${state.screen==='events'||state.screen==='calls'&&screen.selectedCall!==null?'':' aria-current="true"'}>${esc(screen.title)}</h2>`;
  if(external){
    const offline=state.example==='offline';
    return header+`<div class="xt2-home">${heading}<div class="xt2-tiles">
      ${key('alarm-status',icon('calls')+'<span>Alarm Status</span>','',offline)}
      ${key('event-log',icon('events')+'<span>Event Log</span>','',offline)}
      ${key('flat-status',icon('flats')+'<span>Flat Status</span>','',offline)}
      ${key('notice',icon('notice')+'<span>Notice Board</span>','',true)}
    </div><div class="xt2-pills"><strong class="xt2-pill ${offline?'xt2-grey':state.example==='calls'?'xt2-red':''}">${esc(screen.lines[0])}</strong>
      ${offline?'':'<strong class="xt2-pill">System OK</strong>'}
      <span class="xt2-mode" aria-label="Onsite mode, recognition only"><i></i>Onsite&nbsp; Offsite&nbsp; Mobile</span></div></div>`;
  }
  if(state.screen==='settings'){
    return header+heading+`<div class="xt2-home"><div class="xt2-tiles">${key('configure-flats','Configure Flats')}
      ${key('version','Version')}${key('notes','Notes')}${key('flat-activity','Flat Activity')}
      ${key('network-reference','Network','',state.role!=='engineer')}</div><p>Read sample information or practise editing the fictional display label. Network is Engineer reference only.</p></div>`;
  }
  if(state.screen==='version')return header+heading+`<div class="xt2-call-table"><table aria-label="Sample software versions">
    <thead><tr><th>Component</th><th>Fictional version</th></tr></thead><tbody><tr><td>Manager’s Panel</td><td>${esc(screen.versions.display)}</td></tr>
    <tr><td>XT2 System</td><td>${esc(screen.versions.controller)}</td></tr></tbody></table></div><div class="xt2-home"><p>Commands are not available in this trainer.</p>${key('close-settings','Close')}</div>`;
  if(state.screen==='notes')return header+heading+`<div class="xt2-home"><p>${esc(screen.lines[0])}</p>${key('close-settings','Close')}</div>`;
  if(state.screen==='flat-activity')return header+heading+`<div class="xt2-call-table"><table aria-label="Sample flat activity">
    <thead><tr><th>Flat</th><th>Tally</th></tr></thead><tbody>${screen.rows.map(row=>`<tr><td>${esc(row.flat)}</td><td>${row.tally}</td></tr>`).join('')}</tbody></table></div>
    <div class="xt2-home"><p>Read-only sample totals.</p>${key('close-settings','Close')}</div>`;
  if(state.screen==='network-reference')return header+heading+`<div class="xt2-home"><p>Network is an Engineer tab. Address fields are not reproduced.</p>${key('close-settings','Close')}</div>`;
  if(state.screen==='configure'){
    return header+heading+`<div class="xt2-call-table"><table aria-label="Fictional Configure Flats">
      <thead><tr><th>XT2 Node</th><th>Flat Label</th><th>XT2 Flat ID</th></tr></thead>
      <tbody><tr${state.editing?' aria-current="true"':''}><td>1</td><td>${key('edit-flat-label',esc(state.demoLabel))}</td><td>Demo 001</td></tr></tbody></table></div>
      ${state.editing?`<div class="xt2-home"><p>Flat Label: <strong>${esc(state.draftLabel)}</strong></p><div class="xt2-actions">
        ${key('label-demo-lobby','Use Demo Lobby')}${key('label-demo-flat','Use Demo Flat A')}${key('save-flat-label','Save')}</div></div>`:''}
      <div class="xt2-actions">${key('close-settings','Close')}</div>`;
  }
  if(state.screen==='events'){
    const f=screen.filters;
    const select=(value,options)=>options.map(([id,n])=>`<option value="${esc(id)}"${value===id?' selected':''}>${esc(n)}</option>`).join('');
    return header+heading+`<div class="xt2-event"><div class="xt2-filter" role="group" aria-label="Event log filters">
      <label>From:<input type="date" min="2026-12-01" max="2026-12-31" data-xt2-filter="from" value="${esc(f.from)}"></label>
      <label>To:<input type="date" min="2026-12-01" max="2026-12-31" data-xt2-filter="to" value="${esc(f.to)}"></label>
      <label>Flat ID<select data-xt2-filter="flat">${select(screen.draftFlat||'',[['','All demo flats'],['Demo Flat A','Demo Flat A'],['Demo Flat B','Demo Flat B']])}</select></label>
      <label>Filter Sensor<select data-xt2-filter="sensor">${select(f.sensor,[['','None'],['Smoke alarm','Smoke alarm']])}</select></label>
      <label>Filter Extra<select data-xt2-filter="extra">${select(f.extra,[['','None'],['Activity','Activity']])}</select></label>
      <div class="xt2-actions">${key('clear-filter','Clear Filter')}${key('refresh','Refresh',screen.pending?'xt2-pending':'')}</div>
    </div><div class="xt2-records">
      <p class="xt2-summary" role="status" aria-current="true">${esc(screen.current)}</p>
      <table aria-label="Fictional event records"><thead><tr><th>Date</th><th>Time</th><th>ID</th><th>Description</th></tr></thead><tbody>
      ${screen.rows.map(r=>`<tr><td>${esc(r.date)}</td><td>${esc(r.time)}</td><td>${esc(r.flat)}</td><td>${esc(r.text)}</td></tr>`).join('')||'<tr><td colspan="4">No sample events match</td></tr>'}
      </tbody></table></div></div>`;
  }
  if(state.screen==='calls'){
    return header+heading+`<div class="xt2-call-table"><table aria-label="Fictional alarm calls"><thead><tr><th>Flat / ID</th><th>Alarm Event Description</th><th>Time</th></tr></thead><tbody>
      ${screen.rows.map((r,i)=>`<tr class="${i===0?'xt2-new':'xt2-accepted'}"${screen.selectedCall===i?' aria-current="true"':''}>
        <td>${key('call-'+i,esc(r.flat))}</td><td>${esc(r.text)}<small>${esc(r.status)}</small></td><td>${esc(r.time)}</td></tr>`).join('')||'<tr><td colspan="3">No calls in progress</td></tr>'}
      </tbody></table></div><div class="xt2-legend"><span class="xt2-new">New event</span><span class="xt2-accepted">Accepted</span></div>`;
  }
  if(state.screen==='flat-detail'){
    return header+heading+`<div class="xt2-flat-detail" data-tone="${screen.selected.tone}">${icon('flats')}<strong>${esc(screen.selected.name)}</strong><span>${esc(screen.selected.status)}</span></div>`;
  }
  return header+heading+`<div class="xt2-range" role="group" aria-label="Flat range">
    ${[0,1].map(i=>`<button type="button" data-key="range-${i}" aria-pressed="${screen.range===i}" class="xt2-range-warning">${i*8+1}–${i*8+8}</button>`).join('')}
  </div><div class="xt2-flats">${screen.flats.map((f,i)=>`<button type="button" data-key="flat-${i}" data-tone="${f.tone}" aria-label="More information: ${esc(f.name)}">
    <b>${esc(f.name)}</b>${icon('flats')}<span>${esc(f.status)}</span><small>More information ⓘ</small></button>`).join('')}</div>`;
}

function ts690Fascia(){
  const key=(id,label,inert=false)=>`<button type="button" data-key="${id}" aria-label="${esc(label)}"${inert?' aria-disabled="true" tabindex="-1"':''}>${esc(label)}</button>`;
  return `<div class="m690-shell" tabindex="0" aria-label="Interactive Menvier TS690 legacy Networker LCD keypad">
    <div class="m690-top"><div class="m690-window">
      <div class="lcd m690-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="m690-indicators" aria-hidden="true"><span>∿ <i data-m690-lamp="Power"></i></span><span>△ <i data-m690-lamp="Function"></i></span></div>
    </div></div>
    <div class="m690-base"><i class="m690-screw" aria-hidden="true"></i><span class="m690-mark">MENVIER<br><b>Networker</b></span><i class="m690-screw" aria-hidden="true"></i>
      <div class="m690-grid" id="m690-keys" role="group" aria-label="Legacy A B C D keypad">
        ${key('a','A')}${key('inert-1','1',true)}${key('two','2')}${key('inert-3','3',true)}
        ${key('b','B')}${key('inert-4','4',true)}${key('inert-5','5',true)}${key('inert-6','6',true)}
        ${key('c','C')}${key('inert-7','7',true)}${key('inert-8','8',true)}${key('nine','9')}
        ${key('inert-d','D',true)}${key('ent','ENT')}${key('inert-0','0',true)}${key('esc','ESC')}
      </div>
      <div class="m690-closed" hidden aria-hidden="true"><b>MENVIER SECURITY</b></div>
    </div>
    <div class="m690-lid"><button type="button" data-key="cover" aria-controls="m690-keys" aria-expanded="true">Close keypad cover</button></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function ts690Screen(state,screen){
  return `<p${screen.current&&!['menu','menu-one'].includes(state.screen)?' aria-current="true"':''}>${esc(screen.title)}</p>
    <p${['menu','menu-one'].includes(state.screen)?' aria-current="true"':''}>${esc(screen.lines[0]||'')}${['menu','menu-one'].includes(state.screen)?' '+esc(screen.current):''}</p>`;
}

function scantronic9930Fascia(){
  const key=(id,label,off=false)=>`<button type="button" data-key="${id}" aria-label="${esc(({older:'1 Older event',newer:'3 Newer event',five:'5 Open sample log',timestamp:'Tick Timestamp', 'exit-log':'Cross Exit log',nine:'9 Walk Test'})[id]||label)}"${off?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const lamp=(id,label)=>`<span>${label}<i data-s98-lamp="${id}"></i></span>`;
  return `<div class="s98-shell" tabindex="0" aria-label="Interactive Scantronic 9930 LCD keypad">
    <div class="s98-top"><div class="s98-grille" aria-hidden="true"></div>
      <div class="s98-dark"><b class="s98-brand">Scantronic <small>9930</small></b>
        <div class="s98-led" aria-hidden="true">${lamp('line','Line')}${lamp('service','Service')}${lamp('mains','Mains')}</div>
        <div class="lcd s98-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      </div>
    </div>
    <div class="s98-base"><div class="s98-levels" aria-label="Recognition-only level keys">${['A','B','C','D'].map(n=>`<span><i></i>${key('inert-'+n.toLowerCase(),n,true)}</span>`).join('')}</div>
      <div class="s98-pad" role="group" aria-label="Remote keypad">
      ${key('older','1')}${key('inert-2','2',true)}${key('newer','3')}
      ${key('inert-4','4',true)}${key('five','5')}${key('inert-6','6',true)}
      ${key('inert-7','7',true)}${key('inert-8','8',true)}${key('nine','9')}
      ${key('exit-log','✕')}${key('inert-0','0',true)}${key('timestamp','✓')}
      </div>
    </div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function scantronic9930Screen(screen){
  return `<span class="s98-sr">${esc(screen.title)}</span><p${screen.current?' aria-current="true"':''}>${esc(screen.lcd)}</p>`;
}

function veritasR8PlusFascia(standard=false){
  const key=(id,label,off=false,name=label)=>`<button type="button" data-key="${id}" aria-label="${name}"${off?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const digit=n=>key(n<=7?'digit-'+n:'inert-'+n,String(n),n>7);
  return `<div class="r8p-shell" tabindex="0" aria-label="Interactive Texecom Veritas R8${standard?'':' Plus'} LED remote">
    <div class="r8p-face">
      <div class="r8p-top"><b class="r8p-brand">Veritas</b>
        <div class="r8p-zones" aria-label="Eight zone lamps">
          <span>Zones</span><div>${Array.from({length:8},(_,i)=>`<span>${i+1}<i data-r8p-zone="${i+1}" aria-hidden="true"></i></span>`).join('')}</div>
        </div>
        <div class="r8p-status" aria-hidden="true"><span><i data-r8p-status="unset"></i>Unset</span><span><i data-r8p-status="tamper"></i>Tamper</span></div>
      </div>
      <div class="r8p-body"${standard?' id="vr8-keys"':''}>
        <div class="r8p-digits" role="group" aria-label="LED remote number keys">
          ${digit(1)}${digit(2)}${digit(3)}${key('inert-omit','OMIT',true)}
          ${digit(4)}${digit(5)}${digit(6)}${key('inert-chime','♫',true,'Chime, recognition only')}
          ${digit(7)}${digit(8)}${digit(9)}${digit(0)}
        </div>
        <div class="r8p-actions" role="group" aria-label="LED remote function keys">
          ${key('inert-full','FULL',true)}${key('inert-part','PART',true)}${key('prog-test','PROG',false,'Program, open fictional walk-test mode')}${key('reset-view','RESET',false,'Reset, leave the demo view')}
        </div>
      </div>
    </div>
    <div class="r8p-cover"${standard?'':' aria-hidden="true"'}>${standard?'<button type="button" data-key="cover" aria-expanded="true" aria-controls="vr8-keys">Close keypad cover</button>':'<b>Texecom</b><span>Veritas LED remote</span>'}</div>
  </div>
  <div class="lcd r8p-reader" role="status" aria-live="polite" aria-label="FINDR explanation, not a panel display"></div>
  <ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function veritasR8PlusScreen(screen){
  return `<small>FINDR TRAINING NOTE · NOT A PANEL LCD</small><strong>${esc(screen.title)}</strong>${screen.lines.map((line,i)=>`<p${screen.current&&i===0?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

// Insert alongside the other model-specific fascia/LCD renderers.
// Keep the existing fascia dispatch unchanged for other trainers.
function insp169Fascia(){
 return '<div class="insp169-box"><div class="insp169-row"><div class="insp169-side" aria-hidden="true"><span>FIRE</span><span>FAULT</span><span>SYSTEM FAULT</span><span>DISABLE</span><span>TEST</span><span>DELAY ACTIVE</span><span class="lit">POWER</span></div><div class="lcd" aria-label="Notifier INSPIRE touchscreen"></div><i class="insp169-lock" aria-hidden="true"></i></div><div class="insp169-lower" aria-hidden="true"></div><ul class="leds" hidden></ul></div>';
}
function insp169Screen(s){
 const k=(id,label,p=null,d=false)=>`<button type="button" data-key="${esc(id)}" aria-disabled="${d}"${p===null?'':` aria-pressed="${p}"`}>${esc(label)}</button>`;
 const chips=Object.entries(s.categories).map(([id,label])=>k('filter-'+id,label,s.filter===id)).join('');
 const header=`<div class="insp169-status"><b>NOTIFIER · INSPIRE E10</b><label>Practice access <select data-insp169-role><option value="l1"${s.role==='l1'?' selected':''}>Level 1</option><option value="l2"${s.role==='l2'?' selected':''}>Level 2</option></select></label></div>`;
 return `${header}${s.screen==='home'?`<div class="insp169-safe">${k('menu','Menu')}<h3>SAFE</h3></div><p>Findr offline practice</p>`
 :s.screen==='menu'?`<h3>Menu</h3><div class="insp169-menu">${k('event-history','Event History',null,s.role!=='l2')}${k('system-information','System Information',null,s.role!=='l2')}${k('back','Back')}</div>${s.role==='l1'?'<p>History and System Information need Level 2 practice.</p>':''}`
 :s.screen==='system'?`<div class="insp169-title"><h3>System Information</h3>${k('back','Back')}</div>
 <div class="insp169-info"><b>About Panel</b><dl><dt>Panel name</dt><dd>FINDR training panel</dd><dt>Serial number</dt><dd>DEMO-E10</dd><dt>SW version</dt><dd>Demo 1.0</dd></dl>
 <b>Module Details</b><button type="button" data-key="loop-module" aria-expanded="${s.moduleOpen}">Notifier EMEA Fieldbus Loop Module ${s.moduleOpen?'⌃':'⌄'}</button>
 ${s.moduleOpen?`<p>Slot 3 · Example module</p><div class="insp169-menu">${k('loop-1','Loop 1')}${k('loop-2','Loop 2')}</div>`:''}</div>`
 :s.screen==='loop'?`<div class="insp169-title"><h3>Loop ${s.loop}</h3>${k('back','Back')}</div>
 <div class="insp169-info" aria-label="Sample loop devices">${s.loopDevices.map(d=>k('device-'+d.address,d.address+' · '+d.name+' ›')).join('')}</div>`
 :s.screen==='device'?`<div class="insp169-title"><h3>Device details</h3>${k('back','Back')}</div>
 <div class="insp169-info"><b>${esc(s.device.name)}</b><dl><dt>Loop</dt><dd>${s.device.loop}</dd><dt>Address</dt><dd>${esc(s.device.address)}</dd><dt>Type</dt><dd>${esc(s.device.kind)}</dd><dt>Detection zone</dt><dd>${s.device.zone}</dd></dl></div>`
 :`<div class="insp169-title"><h3>Event History</h3>${k('back','Back')}${k('search','Search',s.search)}</div>
 <div class="insp169-filters"><b>Quick Filters</b>${chips}</div>
 ${s.search?`<label class="insp169-search">Search events<input data-insp169-term value="${esc(s.term)}" maxlength="40"></label>`:''}
 <p class="insp169-count" role="status">${s.rows.length} sample event${s.rows.length===1?'':'s'}</p>
 <div class="insp169-events">${insp169Items(s)}</div>`}`;
}

function insp169Items(s){
 const row=(r)=>{
  const open=s.expanded===r[0];
  return `<article><div class="insp169-event"><time>${esc(r[1])}</time><span class="insp169-cat ${esc(r[2])}">${esc(s.categories[r[2]])}</span><strong>${esc(r[4])}</strong>
   <button type="button" data-key="event-${r[0]}" aria-label="${open?'Collapse':'Expand'} ${esc(r[4])}" aria-expanded="${open}">${open?'⌃':'⌄'}</button></div>
   ${open?`<div class="insp169-detail" role="status"><b>${esc(r[3])}</b><span>Event ${esc(r[0])} · ${esc(r[5])}</span></div>`:''}</article>`;
 };
 return s.rows.length?s.rows.map(row).join(''):'<p>No matching sample events.</p>';
}

function tak168Fascia(){
 return '<div class="tak168-case"><div class="tak168-bezel"><div class="tak168-side left" aria-hidden="true"></div><div class="lcd" aria-label="Kentec Taktis touchscreen"></div><div class="tak168-side right" aria-hidden="true"></div></div><i class="tak168-lock" aria-hidden="true"></i><div class="tak168-bank" aria-hidden="true"></div><b class="tak168-logo">Kentec Taktis</b><ul class="leds" hidden></ul></div>';
}
function tak168Screen(s){
 const k=(id,label,p=null,d=false)=>`<button type="button" data-key="${esc(id)}" aria-disabled="${d}"${p===null?'':` aria-pressed="${p}"`}>${esc(label)}</button>`;
 const select=(i)=>`<button type="button" data-key="sel-${s.rows[i][0]}" aria-pressed="${s.selected===s.rows[i][0]}">${esc(s.rows[i][4])}</button>`;
 const d=s.detail;
 const e=s.eventDetail;
 const menu=(id,label)=>k(id,label,null,s.role==='l1');
 const fields=pairs=>`<dl>${pairs.map(([name,value])=>`<div><dt>${esc(name)}</dt><dd>${esc(String(value))}</dd></div>`).join('')}</dl>`;
 return `<div class="tak168-ui"><div class="tak168-tabs"><span>Fire</span><span>Faults</span><span>Other Events</span><b aria-current="page">User Controls</b></div>
 <div class="tak168-work"><h3${s.screen!=='controls'?' aria-current="page"':''}>${esc(s.title)}</h3>
 ${s.screen==='controls'?`<div class="tak168-toolbar">${menu('system-info','System Information')}${menu('event-log','View Event Log')}${menu('view-devices','View Devices')}</div>
 ${s.role==='l1'?'<p>These training menus require Level 2 practice.</p>':''}`
 :s.screen==='info'?`<section class="tak168-detail" aria-label="Sample system information"><strong>Page ${s.infoPage+1} of ${s.infoPageCount} · Sample values</strong>${fields(s.information)}</section><div class="tak168-toolbar">${k('back','Back')}${s.infoPage+1<s.infoPageCount?k('more-info','More'):''}</div>`
 :s.screen==='events'?`<div class="tak168-toolbar" aria-label="Event filters">${s.eventKinds.map(kind=>k('event-kind:'+kind,kind+' Events',s.eventKind===kind)).join('')}</div>
 <p class="tak168-count" role="status">${s.eventRows.length} sample events</p>
 <div class="tak168-results">${s.eventRows.map(r=>`<div class="tak168-row tak168-event" data-kind="${esc(r[2])}"><span>${esc(r[1])} · ${esc(r[2])}<br>${esc(r[3])}</span><button type="button" data-key="event-detail:${esc(r[0])}" aria-label="More Details: ${esc(r[3])}" aria-pressed="${s.selectedEvent===r[0]}">More Details</button></div>`).join('')}</div>
 <div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='event-detail'?`<div class="tak168-detail" role="status"><strong>${esc(e[3])}</strong>${fields([['Time',e[1]],['Event',e[2]],['Message',e[4]],['Loop',e[5]],['Zone',e[6]],['Address',e[7]]])}</div><div class="tak168-toolbar">${k('back','Back')}</div>`
 :s.screen==='devices'?`<div class="tak168-filters"><div>${k('by-loop','Loop',s.by==='loop')}${k('by-zone','Zone',s.by==='zone')}
 <label>${s.by==='loop'?'Loop number':'Zone number'} <select data-tak168-value>${s.values.map(v=>`<option${v===s.value?' selected':''}>${v}</option>`).join('')}</select></label></div>
 <div>${k('all-types','All types',!s.types.length)}${s.typeOptions.map(type=>k('type:'+type,type,s.types.includes(type))).join('')}</div></div>
 <p class="tak168-count" role="status">${s.rows.length} sample device${s.rows.length===1?'':'s'}</p>
 <div class="tak168-results">${s.rows.map((r,i)=>`<div class="tak168-row">${select(i)}<span>${esc(r[0])} · ${esc(r[3])}</span></div>`).join('')}</div>
 <div class="tak168-toolbar">${k('back','Back')}${k('more','More Details',null,!s.selected)}</div>`
 :`<div class="tak168-detail" role="status"><strong aria-current="true">${esc(d[4])}</strong><dl><div><dt>Address</dt><dd>${esc(d[0])}</dd></div><div><dt>Loop</dt><dd>${d[1]}</dd></div><div><dt>Zone</dt><dd>${d[2]}</dd></div><div><dt>Type</dt><dd>${esc(d[3])}</dd></div><div><dt>Status</dt><dd>${esc(d[5])}</dd></div></dl></div>
 <div class="tak168-toolbar">${k('back','Back')}</div>`}
 </div><div class="tak168-bottom"><span>${s.role==='l2'?'Access Level 2':'No User Group'}</span><label>Practice access <select data-tak168-role><option value="l1"${s.role==='l1'?' selected':''}>Level 1</option><option value="l2"${s.role==='l2'?' selected':''}>Level 2</option></select></label></div></div>`;
}

function eat167Fascia(){
 return '<div class="eat167-cab"><div class="eat167-bezel"><div class="lcd" aria-label="Eaton xDetect touchscreen"></div></div><div class="eat167-grille" aria-hidden="true"></div><i class="eat167-lock" aria-hidden="true"></i><b class="eat167-logo">EATON</b><ul class="leds" hidden></ul></div>';
}
function eat167Screen(s){
 const btn=(id,l,g,disabled=false)=>`<button type="button" data-key="${id}" aria-label="${esc(l)}" aria-disabled="${disabled}"><i aria-hidden="true">${g}</i><span>${esc(l)}</span></button>`;
 const slot=(l,g)=>`<span class="eat167-inert" aria-hidden="true"><i>${g}</i>${esc(l)}</span>`;
 const row=(r)=>`<tr><td><time datetime="${r[0]}">${r[0].slice(8)}/${r[0].slice(5,7)}/26</time></td><td>${r[1]}</td><td>1</td><td>${esc(r[4])}</td><td>${esc(r[3])}</td></tr>`;
 const content=s.screen==='main'? `<div class="eat167-menu">${['Reset','Evacuate','Silence/Resound','Enable/Disable','View Data'].map((l,i)=>slot(l,['↻','!','◖','⊘','≡'][i])).join('')}
 ${btn('event-log','Event Log','☷',s.role!=='l2')}${['Settings','Tests','Computer','Commissioning'].map((l,i)=>slot(l,['⚙','✓','▤','◇'][i])).join('')}</div>${s.role==='l1'?'<p class="eat167-lockmsg">Event Log needs Level 2 practice.</p>':''}`
 :s.screen==='event-menu'?`<div class="eat167-menu">${btn('view-log','View Event Log','☷')}${slot('Other options unavailable','–')}</div>`
 :s.screen==='filters'?`<div class="eat167-menu">${Object.entries(s.filters).map(([key,label],i)=>btn('filter-'+key,key==='all'?label:'Filter By '+label,['♨','!','✓','⊘','▦','☷'][i])).join('')}</div>`
 :s.screen==='date'?`<div class="eat167-date"><label>Sample date <select data-eat167-date>${s.dates.map(d=>`<option${d===s.date?' selected':''}>${d}</option>`).join('')}</select></label>${btn('apply-date','Show results','›')}</div>`
 :`<div class="eat167-result"><div><b aria-current="true">View Event Log · Page ${s.index+1} / ${s.pages}</b><table aria-label="Sample records">
 <thead><tr>${['Date','Time','Panel','Module','Details'].map(l=>`<th scope="col">${l}</th>`).join('')}</tr></thead><tbody>${s.records.map(row).join('')}</tbody></table></div>
 <div class="eat167-arrows">${btn('up','Previous page','⇈',s.index===0)}${btn('down','Next page','⇊',s.index+1===s.pages)}</div></div>`;
 return `<div class="eat167-ui"><div class="eat167-top"><b>xDetect · Panel 1</b><label>Practice access <select data-eat167-role><option value="l1"${s.role==='l1'?' selected':''}>Level 1</option><option value="l2"${s.role==='l2'?' selected':''}>Level 2</option></select></label></div>
 <h3>${esc(s.title)}</h3>${content}<div class="eat167-toolbar">${btn('back','Back','←',s.screen==='main')}<span>Offline practice • sample panel</span></div></div>`;
}

function ven166Fascia(){
 return '<div class="ven166-case"><div class="lcd" aria-label="FireTrax practice status"></div><ul class="leds" hidden></ul></div>';
}
function ven166Screen(s){
 const group=(name)=>s.groups[name].map(([id,label,color])=>{
  const on=s.lit.includes(id), zone=/^(fire|fault)-[1-8]$/.test(id);
  return `<span class="ven166-light ${color}" role="img" data-indicator="${esc(id)}" aria-label="${esc(label)} ${on?'on':'off'}" ${on?'data-lit="true"':''}><i></i><span>${zone?label.split(' ')[1]:esc(label)}</span></span>`;
 }).join('');
 const ctl=(name)=>`<span aria-hidden="true"><i></i>${name}</span>`;
 return `<div class="ven166-face"><div class="ven166-fascia">
 <div class="ven166-panel"><div class="ven166-stat">${group('status')}</div>
 <div><div class="ven166-zones"><b>ZONES 1–8</b><div>${group('fire')}</div><div>${group('fault')}</div></div><div class="ven166-sub">${group('sub')}</div></div>
 <div class="ven166-output"><b>OUTPUTS</b>${group('output')}</div>
 <div class="ven166-name"><b>FireTrax</b><small>Professional · VFT-P8</small></div></div>
 <div class="ven166-controls"><div class="ven166-keyhole" aria-hidden="true"></div>
 ${ctl('Sounders')}${ctl('Panel Buzzer')}${ctl('Reset System')}${ctl('Disable / Next / 1')}
 <button type="button" data-key="test-lamps" aria-disabled="${s.testing}" aria-label="Test / Toggle / 2"><i></i>Test / Toggle / 2</button>
 ${ctl('Accept / 3')}${ctl('Code / Exit / 4')}</div></div></div>
 <div class="ven166-practice"><h3>${esc(s.title)}</h3><p role="status">${esc(s.description)}</p><div class="ven166-options">
 ${Object.entries(s.examples).map(([id,e])=>`<button type="button" data-key="example-${id}" aria-pressed="${s.example===id}" aria-disabled="${s.testing}">${esc(e.title)}</button>`).join('')}</div></div>`;
}

function pac165Fascia(){
 return `<div class="pac165-board"><div class="pac165-top">RS-485
 <span data-pac165-lamp="tx" role="img" aria-label="Red indicator off"></span>
 <span data-pac165-lamp="rx" role="img" aria-label="Green indicator off"></span></div>
 <div class="pac165-rail left" aria-hidden="true"></div><div class="pac165-rail right" aria-hidden="true"></div>
 <div class="pac165-label"><b>PAC</b><strong>511 DCi</strong><small>ACCESS CONTROLLER</small></div>
 <ul class="leds" hidden></ul></div>
 <div class="lcd" aria-label="FINDR indicator practice"></div>`;
}
function pac165Screen(s){
 const btn=(id,label,selected,disabled=false)=>`<button type="button" data-key="${id}" aria-pressed="${selected}" aria-disabled="${disabled}">${label}</button>`;
 const states=['a','b','c'];
 const answers={local:'This controller',peer:'Another controller',idle:'No traffic shown'};
 return `<div class="pac165-panel"><h3>${esc(s.title)}</h3><div class="pac165-tabs">${states.map(x=>btn('sample-'+x,'Sample '+x.toUpperCase(),s.sample===x)).join('')}</div>
 <b class="pac165-status">${s.tx?'Red light on':s.rx?'Green light on':'Both lights off'}</b>
 <p>Who is sending data in the sample?</p><div class="pac165-answers">${Object.entries(answers).map(([k,label])=>btn('answer-'+k,label,s.answer===k,!s.sample)).join('')}</div>
 <p role="status" class="pac165-result"${s.complete?' data-correct="true"':''}>${esc(s.feedback||(s.sample?'Choose one answer.':'Select a sample to start.'))}</p></div>`;
}

function nex164Fascia(){
 const activations={'YES':'yes','0 / Escape':'escape'};
 return `<div class="nex164-unit"><div class="nex164-upper" aria-hidden="true"><i></i><b>NEXUS 8</b><i></i></div>
 <div class="nex164-window"><div class="lcd" aria-label="Nexus 8 two-character display"></div></div>
 <div class="nex164-keyboard">${['1','2','3','YES','4','5','6','0 / Escape'].map(x=>Object.hasOwn(activations,x)?`<button type="button" aria-label="${x}" data-key="${activations[x]}">${x==='YES'?x:'0<small>Escape</small>'}</button>`:`<span aria-hidden="true">${x}</span>`).join('')}</div>
 <div class="nex164-flap" aria-hidden="true"><i></i></div><ul class="leds" hidden></ul></div>
 <p class="nex164-caption" role="status"></p>`;
}
function nex164Screen(s){
 return `<b>${esc(s.lines[0])}</b>`;
}

function cas163Fascia(){
 const keys=['1','2','3','A','4','5','6','B','7','8','9','C','*','0','#','D'];
 const ids={'3':'3','0':'0','*':'star','#':'hash'};
 return `<div class="cas163-front"><div class="cas163-left"><span>• POWER</span><div class="cas163-vents" aria-hidden="true"></div><b>CASTLE</b></div>
 <div class="cas163-centre"><div class="cas163-window"><div class="lcd" role="status" aria-label="Castle 1600 LED display"></div></div>
 <div class="cas163-pad">${keys.map(k=>Object.hasOwn(ids,k)?`<button type="button" aria-label="${k}" data-key="${ids[k]}">${k}</button>`:`<span aria-hidden="true">${k}</span>`).join('')}</div></div>
 <div class="cas163-flap" aria-hidden="true"><span>SAMPLE ZONES</span><i></i><i></i><i></i><i></i></div>
 <ul class="leds" hidden></ul></div><p class="cas163-help" aria-live="polite"></p>`;
}
function cas163Screen(s){
 const mark=s.lines[0];
 return mark.startsWith('F-')?`<span class="cas163-alt" aria-label="${esc(mark)}"><b aria-hidden="true">F</b><b aria-hidden="true">${esc(mark.slice(-1))}</b></span>`:`<b${s.screen==='manager'&&!s.command?' class="cas163-ready"':''}>${esc(mark)}</b>`;
}

function sal162Fascia(){
 return '<div class="sal162-shell"><div class="lcd" aria-label="Salto Space practice console"></div><ul class="leds" hidden></ul></div>';
}
function sal162Screen(s){
 const labels={date:'Date/Time',operation:'Operation',source:'Source',person:'Cardholder/Operator'};
 const wrapLabel=label=>esc(label).replace('/','/<wbr>');
 const icon='<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M2 3h16l-6 7v5l-4 2v-7z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
 const button=(key,txt,label,extra='')=>`<button type="button" data-key="${key}" aria-label="${esc(label)}" ${extra}>${txt}</button>`;
 const fields=Object.keys(labels);
 const f=s.applied,d=s.draft;
 const control=(name,t,label)=>`<label><span>${label}</span><input data-sal162-field="${name}" type="${t}" value="${esc(d[name])}" maxlength="45"></label>`;
 const section=s.editing&&(s.editing==='date'?control('from','date','From')+control('to','date','To'):s.editing==='operation'?`<label><span>Operation</span><select data-sal162-field="operation" aria-label="Operation"><option value="">All operations</option>${s.ops.map(op=>`<option${d.operation===op?' selected':''}>${esc(op)}</option>`).join('')}</select></label>`:control(s.editing,'text',labels[s.editing]));
 const displayRow=(row)=>`<tr><td><time datetime="${row[0]}T${row[1]}">${row[0]} · ${row[1]}</time></td>${row.slice(2).map(cell=>`<td>${esc(cell||'—')}</td>`).join('')}</tr>`;
 return `<div class="sal162-ui"><div class="sal162-head"><b>salto <span>space</span></b><small>FINDR offline practice</small></div>
 <div class="sal162-nav"><span>Access points</span><span>Cardholders</span><span>Keys</span><b aria-current="true">Monitoring</b><span>Tools</span><span>System</span></div>
 <div class="sal162-work">${s.screen==='monitoring'?`<h3>Monitoring</h3><p>Choose the sample Audit trail to review fictional events.</p>${button('audit-trail','Audit trail','Audit trail')}`:
 `<h3 aria-current="page">Audit trail</h3>
 <div class="sal162-chips"><span>Date/Time · ${esc(f.from)} to ${esc(f.to)}</span>${fields.slice(1).filter(name=>f[name]).map(name=>button('remove-'+name,esc(labels[name]+': '+f[name])+' ×','Remove '+labels[name]+' filter')).join('')}</div>
 <div class="sal162-funnels">${fields.map(name=>button('filter-'+name,icon+'<span>'+wrapLabel(labels[name])+'</span>','Filter '+labels[name],`aria-expanded="${String(s.editing===name)}"`)).join('')}</div>
 ${section?`<div class="sal162-dialog" aria-label="${esc(labels[s.editing])} filter">${section}${button('search','Search','Search')}${button('cancel','Cancel','Cancel')}<p class="sal162-error" role="alert" hidden>From must come before or match To.</p></div>`:''}
 <p class="sal162-count" role="status">${s.rows.length} sample event${s.rows.length===1?'':'s'}</p>
 <div class="sal162-scroll" tabindex="0" aria-label="Sample audit events"><table><thead><tr>${Object.values(labels).map(label=>`<th scope="col">${wrapLabel(label)}</th>`).join('')}</tr></thead><tbody>${s.rows.length?s.rows.map(displayRow).join(''):'<tr><td colspan="4">No matching sample events</td></tr>'}</tbody></table></div>`}
 </div></div>`;
}

function acc161Fascia(){
 const labels=['Full set','Part set','Night set','Test','','Isolate','','Code','Chime','Escape','Log','Easy set'];
 const keys=['1','2','3','4','5','6','7','8','9','✓','0','#'];
 return `<div class="acc161-unit"><b class="acc161-brand">ACCORD</b><div class="acc161-inset">
 <div class="acc161-zone" aria-label="Zone indicators">${keys.slice(0,8).map(z=>`<span data-zone="${z}"><i></i>${z}</span>`).join('')}</div>
 <div class="acc161-system" aria-hidden="true"><span><i></i>TAMPER</span><span class="lit"><i></i>DAY</span><span class="lit"><i></i>POWER</span></div>
 <div class="acc161-pad">${keys.map((k,i)=>k==='0'?'<button type="button" data-key="0" aria-label="0 · Log">0<small>Log</small></button>':`<span aria-hidden="true">${k}<small>${labels[i]}</small></span>`).join('')}</div>
 </div></div><div class="lcd" role="status" aria-label="FINDR practice playback status"></div><ul class="leds" hidden></ul>`;
}
function acc161Screen(s){
 const mark=s.screen==='history'?`Zone ${s.zone} · ${s.index+1}/${s.total}`:s.screen==='done'?'Two end beeps':'0 Log starts playback';
 return `<small>FINDR playback status</small><strong>${esc(s.title)}</strong><div aria-current="true">${esc(mark)}</div><div class="acc161-pulse" aria-hidden="true">${'● '.repeat(s.pulse)}</div>`;
}

function fen160Fascia(){
 const k=(t,id=null,label=t)=>id?`<button type="button" data-key="${id}" aria-label="${label}">${t}</button>`:`<span aria-hidden="true">${t}</span>`;
 return `<div class="fen160-box">
 <div class="fen160-bezel"><div class="fen160-top"><span>FENWAL PROTECTION SYSTEMS</span><b>FenwalNET 8000-ML</b></div>
 <div class="fen160-face"><div class="lcd" role="status" aria-label="FenwalNET character display"></div>
 <div class="fen160-input">
 <div class="fen160-operator" aria-hidden="true">${['ACKNOWLEDGE','SIGNAL SILENCE','SYSTEM RESET','DRILL / LAMP TEST'].map(t=>`<span>${t}</span>`).join('')}</div>
 <div class="fen160-pad">${['1','2','3','4','5','6','7','8','9','SHIFT','0','SPACE'].map(t=>k(t,['1','4','7'].includes(t)?t:null)).join('')}</div>
 <div class="fen160-aux">${k('▲')}${k('▼')}${k('⌫','back','Backspace')}${k('↵')}</div>
 </div><div class="fen160-leds" aria-hidden="true">${['POWER ON','ALARM','TROUBLE','SUPERVISORY'].map((t,i)=>`<span><i${i===0?' class="lit"':''}></i>${t}</span>`).join('')}</div></div></div>
 <i class="fen160-lock" aria-hidden="true"></i><ul class="leds" hidden></ul></div>`;
}
function fen160Screen(s){
 return s.lines.map((line,i)=>`<div${i===s.mark?' aria-current="true"':''}>${esc(line)}</div>`).join('');
}

function tds159Fascia(){
 return '<div class="tds159-shell"><div class="lcd" aria-label="GARDiS practice dashboard"></div><ul class="leds" hidden></ul></div>';
}
function tds159Screen(s){
 const k=(id,text,aria=text,attrs='')=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" ${attrs}>${text}</button>`;
 const input=(field,type,label,value)=>`<label><span>${label}</span><input data-tds159-field="${field}" type="${type}" aria-label="${label}" value="${esc(value)}"${field==='term'?' placeholder="Name / word etc" maxlength="36"':''}></label>`;
 return `<div class="tds159-ui"><div class="tds159-top"><b>G<span>Λ</span>RDiS</b><small>FINDR practice</small></div>
 <div class="tds159-layout"><nav aria-label="Reference navigation">${k('dashboard','Dashboard')}${['People','Credentials','Organisations','Sites','Equipment','Access Levels','Events Management','Reports','Settings'].map(x=>`<span>${x}</span>`).join('')}</nav>
 <div class="tds159-work"><div class="tds159-crumb">⌂ Dashboard</div><article class="tds159-card">
 <div class="tds159-tabs"><span>Live events</span>${k('archive','Archived events','Archived events',`aria-pressed="${s.screen==='archive'}" aria-disabled="${s.screen==='archive'}"`)}</div>
 ${s.screen==='dashboard'?'<p aria-current="true">Dashboard · choose Archived events to practise.</p>':`<div class="tds159-controls"><strong aria-current="true">Archived events</strong>${k('get','Get events')}</div>
 <div class="tds159-filters"><fieldset><legend>Event types</legend>${s.categories.map((x,i)=>k('type-'+i,x,x,`aria-pressed="${s.types.includes(x)}"`)).join('')}${k('clear-filters','Clear filters')}</fieldset>
 <fieldset><legend>From</legend>${input('fromTime','time','From time',s.fromTime)}${input('from','date','From date',s.from)}</fieldset>
 <fieldset><legend>To</legend>${input('toTime','time','To time',s.toTime)}${input('to','date','To date',s.to)}</fieldset>
 <fieldset><legend>Keywords</legend>${input('term','text','Keyword',s.term)}${k('add-term','Add','Add keyword')}<div class="tds159-chips">${s.keywords.map((x,i)=>k('remove-'+i,esc(x)+' ×','Remove keyword '+x)).join('')}</div></fieldset></div>
 <div class="tds159-results">${s.ids===null?'<p>Set your criteria, then Get events.</p>':s.rows.length?`<b>${s.rows.length} sample event${s.rows.length===1?'':'s'}</b>${s.rows.map(r=>`<div><time>${esc(r[0].slice(8))} Dec · ${esc(r[1])}</time><b>${esc(r[3])}</b><span>${esc(r[4])}</span></div>`).join('')}`:'<p>No matching sample events.</p>'}</div>`}</article></div></div></div>`;
}

function nap158Fascia(){
 return '<div class="nap158-tablet"><i class="nap158-camera" aria-hidden="true"></i><div class="lcd" aria-label="FireLink training portal"></div><i class="nap158-home-key" aria-hidden="true"></i><ul class="leds" hidden></ul></div>';
}
function nap158Screen(s){
 const k=(id,label,aria=label,attrs='')=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" ${attrs}>${label}</button>`;
 return `<div class="nap158-ui"><header>${s.screen==='history'?k('back','←','Return'):''}<strong aria-current="true">${esc(s.title)}</strong><small>Offline sample</small></header>
 ${s.screen==='home'?`<div class="nap158-main">${['Panel Selection','Zone Assignments','Remote Annunciator','System Options','User & System Codes','Central Station','EZM Assignments','Panel Event History','RF Receivers','Save / Restore','NAC / Output Options','Log Out'].map(x=>x==='Panel Event History'?k('history',x):`<span aria-hidden="true">${esc(x)}</span>`).join('')}</div>`:
 `<div class="nap158-list"><div class="nap158-grid nap158-cols" aria-hidden="true"><span>Date / time</span><span>Event</span><span>Device</span><span>Zone</span></div>
 <div class="nap158-rows">${s.rows.map(r=>`<div class="nap158-grid" data-kind="${r[5]}"><time>${esc(r[1])} · ${esc(r[0])}</time><b>${esc(r[2])}</b><span>${esc(r[3])}</span><span>${esc(r[4])}</span></div>`).join('')}</div></div>
 <footer>${k('full','Get Full','Get Full sample history',`aria-pressed="${s.mode==='full'}"`)}<small>${s.rows.length} sample records</small>${k('latest','Get Latest','Get Latest sample events',`aria-pressed="${s.mode==='latest'}"`)}</footer>`}</div>`;
}

function rad157Fascia(){
 const k=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
 return `<div class="rad157-face"><b class="rad157-mark">radionics <span>D7024</span></b>
 <div class="rad157-lamps" aria-hidden="true"><span><i class="on"></i>Power</span><span><i></i>Trouble</span><span><i></i>Alarm</span><span><i></i>Silenced</span></div>
 <div class="rad157-bezel"><div class="lcd" role="status" aria-label="D7024 sample character display"></div></div>
 <div class="rad157-controls"><div class="rad157-keypad">${['1','2','3','Drill','4','5','6','Disable','7','8','9','Test','*','0','#','History'].map(x=>x==='7'?k('seven','7','7 · Back'):x==='9'?k('nine','9','9 · Forward'):x==='*'?k('clear','*<small>Clear</small>','* / Clear (exit view)'):x==='History'?k('history','History','History'):`<span aria-hidden="true">${x}${x==='0'?'<small>Prog</small>':x==='#'?'<small>Cmnd</small>':''}</span>`).join('')}</div>
 <div class="rad157-side" aria-hidden="true"><span>Silence</span><span>Reset</span></div></div><ul class="leds" hidden></ul></div>`;
}
function rad157Screen(s){
 return s.lines.map((v,i)=>`<div${i===0?' aria-current="true"':''}>${esc(v)}</div>`).join('');
}

function aba156Fascia(){
 const k=(id,label,aria=label)=>`<button type="button" data-key="${id}" aria-label="${aria}">${label}</button>`;
 return `<div class="aba156-case"><div class="aba156-left"><div class="aba156-stripe" aria-hidden="true"></div><div class="aba156-bezel"><div class="lcd" role="status" aria-label="Abacus LCD practice display"></div></div><div class="aba156-markers" aria-hidden="true"><span>!</span><span>!</span></div></div>
 <div class="aba156-keys">${Array.from({length:9},(_,i)=>[1,3].includes(i+1)?k(String(i+1),i+1,String(i+1)):`<span aria-hidden="true">${i+1}</span>`).join('')}${k('no','NO')}${k('esc','0<small>ESC</small>','0 / ESC')}${k('yes','YES<small>PART</small>','YES / PART')}</div><ul class="leds" hidden></ul></div>`;
}
function aba156Screen(s){
 return s.lines.map((x,i)=>`<div${i===(s.screen==='menu'?1:s.description?1:0)?' aria-current="true"':''}>${esc(x)}</div>`).join('');
}

function far155Fascia(){
 const k=(n)=>`<button type="button" data-key="m${n}" aria-label="M${n}">M${n}</button>`;
 return `<div class="far155-cabinet"><b class="far155-brand">FARADAY</b><div class="far155-vents" aria-hidden="true"></div>
 <div class="far155-inset"><div class="far155-upper"><div class="far155-soft left">${k(1)}${k(2)}</div>
 <div class="lcd" role="status" aria-label="MPC-6000 character display"></div><div class="far155-soft right">${k(3)}${k(4)}</div></div>
 <div class="far155-indicators" aria-hidden="true">${['Alarm Silence','Alarm','Prealarm','Supervisory','Trouble','AC Power'].map((label,i)=>`<span>${label}<i${i===5?' class="on"':''}></i></span>`).join('')}</div>
 <div class="far155-panel-controls" aria-hidden="true"><span>Alarm Silence</span><span>Acknowledge</span><span>System Reset</span></div>
 <div class="far155-lower" aria-hidden="true"><span class="far155-lamp">Lamp<br>Test</span><div class="far155-keypad">${['1','2','3','A','4','5','6','B','7','8','9','C','▲','0','▼','D'].map(s=>`<span>${s}</span>`).join('')}</div></div>
 </div><i class="far155-lock" aria-hidden="true"></i><div class="far155-vents bottom" aria-hidden="true"></div>
 <small class="far155-model">MPC-6000</small><ul class="leds" hidden></ul></div>`;
}
function far155Screen(s){
 if(s.screen==='history')return s.record.map((x,i)=>`<div${i===1?' aria-current="true"':''}>${esc(x)}</div>`).join('');
 const key=(i)=>`<span${(s.screen==='standby'&&i===3)||(s.screen==='menu'&&(s.page<2&&i===3||s.page===2&&i===1))?' aria-current="true"':''}>${esc(s.map[i])}</span>`;
 return `<div class="far155-line">${key(0)}${key(2)}</div><b>${esc(s.title)}</b><div class="far155-line">${key(1)}${key(3)}</div>`;
}

function cd154Fascia(){
 return '<div class="cd154-shell"><div class="lcd" aria-label="ATRIUM software training window"></div><ul class="leds" hidden></ul></div>';
}
function cd154Screen(s){
 const k=(id,cap,name=cap,attrs='')=>`<button type="button" data-key="${id}" aria-label="${esc(name)}" ${attrs}>${cap}</button>`;
 const pair=(label,value)=>`<dt>${label}</dt><dd>${esc(value)}</dd>`;
 return `<div class="cd154-ui"><div class="cd154-title"><b>ATRIUM</b><small>CDVI · A22 demo</small></div>
 <div class="cd154-tabs">${k('dashboard','Dashboard','Dashboard',`aria-pressed="${s.screen==='dashboard'}" aria-disabled="${s.screen==='details'}"`)}<span>Hardware</span><span>Advanced Configuration</span></div>
 ${s.screen==='dashboard'?`<section class="cd154-dashboard"><strong aria-current="true">Dashboard</strong><p>Mark a row and view its details in this sample account.</p>${k('events','Events')}</section>`:
 s.screen==='details'?`<section class="cd154-details" aria-label="Event Details"><h3 aria-current="true">Event Details</h3>
 <div class="cd154-fields"><fieldset><legend>Object</legend><dl>${pair('Display name',s.record.object)}${pair('Module','Sample A22')}${pair('Type',s.record.category)}</dl></fieldset>
 <fieldset><legend>Event</legend><dl>${pair('Description',s.record.message)}${pair('Sequence number',String(s.record.id))}</dl></fieldset>
 <fieldset><legend>Instigator</legend><dl>${pair('Display name',s.record.actor)}${pair('Module','Sample A22')}</dl></fieldset></div>
 <div class="cd154-foot">${k('close-details','OK')}</div></section>`:
 `<section class="cd154-events"><strong aria-current="true">Events</strong><div class="cd154-ribbon">${k('detailed-view','Detailed View','Detailed View',`aria-pressed="${s.detailView}"`)}
 ${s.detailView?s.groups.map(g=>k('filter-'+g.toLowerCase(),`<i class="cd154-dot ${g.toLowerCase()}" aria-hidden="true"></i>${esc(g)}`,'Filter '+g,`aria-pressed="${s.filters.includes(g)}"`)).join(''):''}
 ${k('inspect','View event details','View event details',`aria-disabled="${!s.selected}"`)}</div>
 <div class="cd154-columns" aria-hidden="true"><span>Date &amp; time</span><span>Description</span><span>Object</span><span>Instigator</span></div>
 <div class="cd154-table">${s.rows.length?s.rows.map(x=>k('event-'+x.id,`<time>${esc(x.time)}</time><b>${esc(x.message)}</b><span>${esc(x.object)}</span><small>${esc(x.actor)}</small>`,x.message,`aria-pressed="${s.selected===x.id}" data-cd154-cat="${x.category.toLowerCase()}"`)).join(''):'<p>No sample events match.</p>'}</div>
 <div class="cd154-count">${s.rows.length} sample events</div></section>`}</div>`;
}

function pa153Fascia(){
 const k=(id,cap,label=cap)=>`<button type="button" data-key="${id}" aria-label="${esc(label)}">${cap}</button>`;
 return `<div class="pa153-shell"><div class="pa153-top"><b>Paxton<span>10</span></b><span class="pa153-search" aria-hidden="true">⌕ &nbsp; Search</span><small>FINDR practice</small></div>
 <div class="pa153-layout"><nav aria-label="Reference navigation"><span>Home</span><span>Dashboards</span><b aria-current="page">Reports</b><span>Site plans</span><span>People</span><span>Rules</span><span>Devices</span></nav>
 <section class="pa153-report"><header><span>Reports</span><b>Demo camera views</b></header><div class="lcd" aria-label="Fictional camera report"></div>
 <div class="pa153-rail"><div class="pa153-calendar">${k('choose-date','▣','Choose recording date')}<div class="pa153-date-menu" hidden>${k('date-0','3 December')}${k('date-1','2 December')}${k('close-date','Close','Close date picker')}</div></div>
 <div class="pa153-time"><div class="pa153-bands"><input type="range" min="0" max="90" step="1" value="8" data-pa153-scrub aria-label="Scrub sample timeline"></div><div class="pa153-time-labels" aria-hidden="true"><span>15:00</span><span>15:01:30</span></div></div>
 <div class="pa153-buttons">${k('seek-motion','<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l8 5-8 5zM11 2h1v10h-1z" fill="currentColor"/></svg>','Jump to first sample recording')}${k('rewind-15','↶ 15','Back 15 seconds')}${k('toggle-play','▶','Play or pause')}${k('speed','1×','Change playback speed')}</div>
 </div></section></div><ul class="leds" hidden></ul></div>`;
}
function pa153Screen(s){
 const room=(i)=>{
  const x=32+((s.second*3+i*18)%94), y=68+(i*8);
  const palettes=[['#849597','#d6ddda','#4d6766','#637b75'],['#728785','#c7cbba','#546460','#8d9471'],['#74836f','#bdc9b7','#454f46','#676e58']][i];
  return `<svg viewBox="0 0 170 110" preserveAspectRatio="none" aria-hidden="true"><rect width="170" height="110" fill="${palettes[0]}"/><path d="M0 0h170v14l-43 29H43L0 14" fill="${palettes[1]}"/><path d="M0 110v-22l43-45h84l43 45v22" fill="${palettes[3]}"/><path d="M43 43h84v34H43z" fill="${palettes[2]}"/><path d="M51 49h19v25H51zm41 0h28v21H92z" fill="#adc1b8"/><path d="M64 56v17m41-24v20m-12-11h26" stroke="#566b64" stroke-width="2"/><path d="M4 19 43 43v34L4 99zm162 0-39 24v34l39 22z" fill="${palettes[0]}" stroke="#50615d" stroke-width="1"/><path d="M24 93h122M53 78 28 110m58-34v34m28-32 31 32" stroke="#4b5d52" opacity=".65"/><path d="M${x} ${y}h9v6h-9z" fill="#e3be6c" stroke="#7b6544" opacity=".9"/></svg>`;
 };
 return `<div class="pa153-status"><strong aria-current="true">${esc(s.title)}</strong><time>${esc(s.time)}</time></div><div class="pa153-cameras">${['Demo lobby','Demo hall','Demo store','Demo yard'].map((name,i)=>`<div class="pa153-camera"><span>${name}</span>${i===3?'<p>Sample camera unavailable</p>':s.watching?room(i):'<p>No sample footage</p>'}</div>`).join('')}</div>`;
}

function lyn152Fascia(){
 return `<div class="lyn152-case"><i class="lyn152-speaker left" aria-hidden="true"></i><div class="lyn152-center">
 <div class="lyn152-screen"><div class="lcd" aria-label="L5000 training touchscreen"></div></div>
 <div class="lyn152-lamps" aria-hidden="true"><span><i></i>ARMED</span><span>READY<i class="on"></i></span></div>
 <div class="lyn152-hard" aria-hidden="true"><span>△<small>PANIC</small></span><span>⌂<small>Away</small></span><span>◉<small>Off</small></span><span>▦<small>Home</small></span></div>
 <div class="lyn152-brand">Honeywell</div></div><i class="lyn152-speaker right" aria-hidden="true"></i>
 <audio class="lyn152-audio" preload="none" hidden></audio><ul class="leds" hidden></ul></div>`;
}
function lyn152Screen(s){
 const k=(id,text,aria=text,attrs='')=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" ${attrs}>${text}</button>`;
 const svg='<svg viewBox="0 0 24 18" aria-hidden="true"><path d="M2 2h20v14H2z" fill="#c0ecff" stroke="#254f77"/><path d="m2 2 10 8L22 2" fill="none" stroke="#396f97" stroke-width="2"/></svg>';
 return `<div class="lyn152-ui"><div class="lyn152-top">Ready To Arm</div>
 ${s.screen==='home'?`<div class="lyn152-home"><div class="lyn152-home-row"><i aria-hidden="true">⌂</i><span>▦<small>Zones</small></span><span>ⓘ<small>System</small></span></div>
 <div class="lyn152-home-grid"><span>⌂<small>Arm Away</small></span><span>⌂<small>Arm Stay</small></span>${k('messages',svg+'<small>Message</small>','Message')}<span><svg viewBox="0 0 24 18" aria-hidden="true"><path d="M4 2 7 1l3 5-2 2c1 2 3 3 5 4l2-2 5 3-1 3C10 17 3 10 4 2Z" fill="none" stroke="#c7ebff" stroke-width="1.5"/><path d="M16 3c3 1 4 2 5 5" fill="none" stroke="#72c1f1" stroke-width="1.5"/></svg><small>Phone</small></span></div><footer>10:18 AM · DEC 03</footer></div>`:
 `<div class="lyn152-list"><div class="lyn152-samples"><b aria-current="true">${esc(s.title)}</b>
 ${s.notes.map((n,i)=>k('sample-'+i,`<span>${esc(n.label)}</span><time>${esc(n.time)}</time>`,'Select '+n.label,`aria-pressed="${s.selected===i}" aria-disabled="${s.playing}"`)).join('')}
 <div class="lyn152-caption" role="status">${s.caption?esc(s.caption):'Select a sample note.'}</div>
 <div class="lyn152-actions"><span>Add New</span>${s.playing?k('stop','Stop'):k('play','Play','Play',`aria-disabled="${s.selected<0}"`)}<span>Delete All</span></div></div>
 <div class="lyn152-side">${k('back','↶','Return')}${k('up','▲','Previous message',`aria-disabled="${s.playing||s.selected<=0}"`)}${k('down','▼','Next message',`aria-disabled="${s.playing||s.selected<0||s.selected===s.notes.length-1}"`)}</div></div>`}
 </div>`;
}

function vs151Fascia(){
 const k=(id,mark,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${mark}</button>`;
 const lamps=(xs)=>xs.map(x=>`<span>${x}<i class="${x==='AC POWER'?'on':''}"></i></span>`).join('');
 return `<div class="vs151-cabinet"><div class="vs151-glass"><div class="vs151-cpu">
 <div class="vs151-top"><div class="vs151-bezel"><small>VS SERIES</small><div class="lcd" role="status" aria-label="VS2 character display"></div></div>
 <div class="vs151-dpad">${k('up','↑','Up')}<span>←</span>${k('enter','↵','Enter')}<span>→</span>${k('down','↓','Down')}</div>
 <div class="vs151-ledbank" aria-hidden="true">${lamps(['FIRE','SUP','TROUBLE','DISABLE'])}</div></div>
 <div class="vs151-functions" aria-hidden="true"><span>Reset</span><span>ACK / Panel Silence</span><span>Signal Silence</span><span>Drill</span></div>
 <div class="vs151-bottom"><div class="vs151-ledbank" aria-hidden="true">${lamps(['TEST','GND FAULT','MONITOR','SERVICE','AC POWER'])}</div><div class="vs151-keypad">${[1,2,3,4,5,6,7,8,9].map(n=>`<span aria-hidden="true">${n}</span>`).join('')}${k('cancel','↶','Cancel')}<span aria-hidden="true">0</span>${k('menu','▣','Menu')}</div></div>
 </div></div><div class="vs151-glass secondary" aria-hidden="true">${[0,1].map(()=>`<div>${Array.from({length:8},()=>'<i></i>').join('')}</div>`).join('')}</div>
 <div class="vs151-brand">GE SECURITY <b>VIGILANT</b> VS2</div><span class="vs151-lock" aria-hidden="true"></span><ul class="leds" hidden></ul></div>`;
}
function vs151Screen(s){
 const isMenu=s.rows.length>0;
 return s.lines.map((line,i)=>`<div${(isMenu&&i===s.highlight+1)||(!isMenu&&i===0)?' aria-current="true"':''}>${esc(line)}</div>`).join('');
}

function esp150Fascia(){
 const k=(id,label,aria)=>`<button type="button" data-key="${id}" aria-label="${aria}">${label}</button>`;
 return `<div class="esp150-shell"><div class="esp150-case">
 <div class="esp150-lamps" role="list" aria-label="Physical keypad lamps"><span role="listitem" aria-label="AC power on"><b>∿</b><i></i></span><span role="listitem" aria-label="Ready on"><b>✓</b><i></i></span><span role="listitem" aria-label="Armed off"><b>○</b><i></i></span><span class="esp150-pinhole" aria-hidden="true"></span></div>
 <div class="esp150-well"><div class="esp150-keys">${['2ND','1','2','3','TBL','4','5','6','MEM','7','8','9','BYP','10','11','12'].map(x=>x==='TBL'?k('tbl',x,'TBL · trouble display'):x==='2ND'?k('2nd',x,'2ND · current troubles'):`<span data-keycap="${x}" aria-hidden="true">${x}${x==='11'?'<small>STAY</small>':x==='12'?'<small>AWAY</small>':''}</span>`).join('')}</div>
 <div class="esp150-lower" aria-hidden="true"><span>CLEAR</span><span>ENTER</span></div>
 <div class="esp150-markers" aria-hidden="true"><i>▪</i><i>△</i><i>♨</i></div></div>
 <div class="esp150-brand">PARADOX <span>646</span></div></div>
 <div class="esp150-aid"><div class="lcd" role="status" aria-label="Findr practice caption"></div>${k('return-practice','Exit practice view','Exit practice view')}</div>
 <ul class="leds" hidden></ul></div>`;
}
function esp150Screen(s){
 return `<strong aria-current="true">${esc(s.title)}</strong>${s.visible.length?`<ul>${s.visible.map(f=>`<li><b>${f.key}</b> ${esc(f.label)}</li>`).join('')}</ul>`:'<p>Tap the illuminated TBL key to inspect the sample trouble.</p>'}`;
}

function ac149Fascia(){
 const lamps=['Fire alarm','Priority','Supervisory','Trouble','Signals silenced','AC power'];
 return `<div class="ac149-cabinet"><div class="ac149-vents" aria-hidden="true"></div><div class="ac149-hardware">
 <div class="ac149-interface"><i class="ac149-grille" aria-hidden="true"></i><div class="ac149-console">
 <div class="lcd" aria-label="4007ES practice touchscreen"></div>
 <ul class="ac149-lamps" aria-label="Panel status indicators">${lamps.map((name,i)=>`<li aria-label="${esc(name)}: ${i===5?'on':'off'}"><span aria-hidden="true">${['♨','△','◇','⚠','×','⏻'][i]}</span><i></i></li>`).join('')}</ul>
 </div><div class="ac149-options" aria-hidden="true"><i></i><i></i><i></i></div></div>
 <footer><span>AUTOCALL</span><strong>Fire Control</strong><span>4007ES</span></footer>
 </div><span class="ac149-keyhole" aria-hidden="true"></span><div class="ac149-vents lower" aria-hidden="true"></div><ul class="leds" hidden></ul></div>`;
}
function ac149Screen(s){
 const k=(id,label,aria=label,disabled=false)=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" aria-disabled="${disabled}">${label}</button>`;
 if(s.screen==='standby')return `<div class="ac149-standby"><b>AUTOCALL</b><span>System normal</span>${k('menu','Menu','Open Main Menu')}</div>`;
 return `<div class="ac149-ui"><header><b>${esc(s.title)}</b><small>DEC 03 · 11:30 AM</small></header>
 ${s.screen==='menu'?`<div class="ac149-menu">${['System Info','Panel Setup','Alarm Log','Trouble Log','Search','System Reset','Hardware Reset','Diagnostics','User Access Level','Lamp Test','Report Menu'].map(x=>x==='Trouble Log'?k('trouble-log',x):`<span aria-hidden="true">${x}</span>`).join('')}</div>`:
 `<div class="ac149-history"><ol>${s.records.map((r,i)=>`<li aria-current="${s.selected===i}"><small>${esc(r[0])} · ${esc(r[1])}</small><span>${esc(r[2])}</span><b>${esc(r[3])}</b></li>`).join('')}</ol>
 <div class="ac149-arrows">${k('up','↑','Scroll up',s.selected===0)}${k('down','↓','Scroll down',s.selected+1===s.records.length)}</div></div>`}
 <div class="ac149-footer">${k('return','↶','Return')}</div></div>`;
}

function ultra148Fascia(){
 return '<div class="ultra148-case"><div class="ultra148-glass"><div class="lcd" aria-label="UT9270 name search touchscreen"></div></div><span class="ultra148-reader" aria-hidden="true"><svg viewBox="0 0 30 22" width="22" height="17" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"><path d="M3 10c5-6 11-7 16-4M6 13c3-4 8-6 12-4m-9 7c3-3 5-3 8-3"/><circle cx="19" cy="15" r="2.5"/><path d="m21 16 6 3m-3-2 1-2"/></svg></span><ul class="leds" hidden></ul></div>';
}
function ultra148Screen(s){
 const bell='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 17c0-2 2-3 2-5V9a5 5 0 1 1 10 0v3c0 2 2 3 2 5H5Zm5 3h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
 const key=(id,label,aria)=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}">${label}</button>`;
 if(s.screen==='call')return `<div class="ultra148-calling"><div class="ultra148-ring" role="status">${bell}<strong aria-current="true">Calling…</strong><span>${esc(s.calling)}</span></div><small>Sample call only</small>${key('cancel','<svg viewBox="0 0 30 20" width="24" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3 6 2l3 5-2 2c1 2 3 4 6 5l2-2 5 3-1 3C9 19 2 11 3 3Zm18 1 6 6m0-6-6 6"/></svg>','Cancel sample call')}</div>`;
 return `<div class="ultra148-search"><div class="ultra148-banner">Practice address book</div><div class="ultra148-query" aria-current="true"><span aria-hidden="true">⌕</span> ${esc(s.query||'Search name')}</div>
 <div class="ultra148-results" aria-label="Search results">${s.rows.length?s.rows.map(row=>key(row.id,`<span>${esc(row.name)}</span><i>${bell}</i>`,'Call '+row.name)).join(''):`<p>${s.query?'No matches':'Type a name'}</p>`}</div>
 <div class="ultra148-keyboard" aria-label="Touchscreen keyboard">${['QWERTYUIOP','ASDFGHJKL','ZXCVBNM'].map(row=>`<div>${Array.from(row,c=>key('letter-'+c,c,c)).join('')}${row[0]==='Z'?key('backspace','⌫','Backspace'):''}</div>`).join('')}</div></div>`;
}

function dmp147Fascia(){
 return `<div class="dmp147-case"><span class="dmp147-power" aria-hidden="true"></span><div class="dmp147-frame"><div class="lcd" aria-label="7872-BINT practice touchscreen"></div></div><ul class="leds" hidden></ul></div>`;
}
function dmp147Screen(s){
 const k=(id,label,name=label,disabled=false)=>`<button type="button" aria-disabled="${disabled}" data-key="${id}" aria-label="${esc(name)}">${label}</button>`;
 const shield='<svg viewBox="0 0 54 62" aria-hidden="true"><path d="M5 6Q27-2 49 6V27c0 12-9 24-22 30C14 51 5 39 5 27Z" fill="currentColor" stroke="#9ac7ed" stroke-width="2.5"/><path d="M15 29l12-10 12 10M19 27v13h16V27" fill="none" stroke="#fff" stroke-width="2.5"/></svg>';
 return `<div class="dmp147-ui">
 <header>${s.screen==='home'?'<b>DMP</b>':k('home',shield,'Mini shield · return home')}<span>THU 11:30 AM</span></header>
 ${s.screen==='home'?`<div class="dmp147-main"><div class="dmp147-shield">${shield}<strong>System ready</strong><span>Training only</span></div>
   <div class="dmp147-carousel">${k('carousel-up','▲','Scroll carousel up',s.page===0)}${s.page===0?'<span>Options</span><span>Keypad</span>':`<span>Schedules</span>${k('events','Events','Events shortcut')}`}${k('carousel-down','▼','Scroll carousel down',s.page===1)}</div></div>`:
   `<div class="dmp147-display"><strong aria-current="true">${esc(s.title)}</strong>${s.screen==='display'?'<p>Fictional event history</p>':s.screen==='order'?'<p>Choose a direction</p>':`<time>${esc(s.record[1])}</time><span>${esc(s.record[2])}</span>`}</div>
    <div class="dmp147-keys">${s.screen==='display'?k('select','Select','Select Display Events'):s.screen==='order'?
      `${k('frst','FRST','FRST · oldest first')}${k('lst','LST','LST · newest first')}<span>SRT</span>`:` ${k('back','‹','Back arrow · older',s.index===2)}${k('cmd','CMD','CMD · newer',s.index===0)}`}</div>`}
 </div>`;
}

function apex146Fascia(){
 const k=(id,label,name=label,cls='')=>`<button type="button" class="${cls}" data-key="${id}" aria-label="${esc(name)}">${label}</button>`;
 const dial='<svg width="17" height="17" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l3 3-2 2c1 3 3 5 6 6l2-2 3 3-1 2C9 17 1 9 2 4Z" fill="currentColor"/></svg>';
 return `<div class="apex146-case"><div class="apex146-inset">
  <div class="apex146-top" aria-hidden="true"><div class="apex146-reader"><b>◈</b><small>CAME ENTROTEC</small></div><div class="apex146-speaker"></div></div>
  <div class="apex146-bezel"><span aria-hidden="true"></span><div class="lcd" role="status" aria-label="Apex Type 23 OLED call progress"></div></div>
  <div class="apex146-controls">${[1,2,3,'A',4,5,6,'B',7,8,9,'C'].map(n=>typeof n==='number'?k(String(n),String(n)):`<span aria-hidden="true">${n}</span>`).join('')}
   ${k('cancel','×','Cancel','cancel')}${k('0','0')}${k('call',dial,'Call','call')}<span aria-hidden="true">◇</span>
   <small>Cancel</small><small></small><small>Call</small><small></small>
  </div><div class="apex146-mic" aria-hidden="true"></div><i class="apex146-screw lower-left" aria-hidden="true"></i><i class="apex146-screw lower-right" aria-hidden="true"></i>
 </div><ul class="leds" hidden></ul></div>`;
}
function apex146Screen(s){
 return `<div class="apex146-lcd">${s.lines.map((x,i)=>`<div${i===0&&s.screen!=='idle'?' aria-current="true"':''}>${esc(x)}</div>`).join('')}</div>`;
}

function iq145Fascia(){
 return `<div class="iq145-case">
  <div class="iq145-camera" aria-hidden="true"></div>
  <div class="iq145-glass"><div class="lcd" aria-label="IQ Panel 2 Plus training touchscreen"></div></div>
  <div class="iq145-brand">IQ <span>PANEL 2</span></div><span class="iq145-indicator" aria-hidden="true"></span>
  <ul class="leds" hidden></ul>
 </div><div class="iq145-foot"><button type="button" data-key="practice-home" hidden>Return to practice home</button></div>`;
}
function iq145Screen(s){
 const home=s.screen==='home';
 const notices=s.screen==='messages'||s.screen==='alerts';
 const labels=[['contact','Contact Us'],['video','Video Tutorials'],['alerts','Alerts/Alarms'],['messages','Messages']];
 const envelope='<svg width="25" height="20" viewBox="0 0 26 20" aria-hidden="true"><rect x="1.6" y="2" width="22.8" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M2.7 4l10.3 8L23.3 4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>';
 return `<div class="iq145-ui">
  <div class="iq145-header"><span class="iq145-weather" aria-hidden="true">☀ <small>H 12°<br>L 7°</small></span><div class="iq145-time"><strong>11:30 AM</strong><span>12/03/26</span></div>
   ${home?`<button type="button" class="iq145-envelope" data-key="open-center" aria-label="Open Message Center">${envelope}<b aria-hidden="true">2</b></button>`:`<span class="iq145-envelope" aria-hidden="true">${envelope}<b>2</b></span>`}
  </div>
  <div class="iq145-home" ${home?'':'aria-hidden="true"'}><div class="iq145-status"><i aria-hidden="true">✓</i><strong>System disarmed</strong></div><div class="iq145-sensors"><b>Sample sensors</b><p>Training lobby</p><p>Sample hall</p></div></div>
  ${home?'':`<section class="iq145-modal" aria-label="Message Center"><div class="iq145-tabrow" aria-label="Message Center sections">${labels.map(([id,label])=>id==='video'?`<span class="iq145-tab" title="Reference only">${label}</span>`:
  `<button type="button" class="iq145-tab" data-key="${id}" aria-label="${label}" aria-pressed="${s.screen===id}">${id==='alerts'?'Alerts/<wbr>Alarms':label}${id==='alerts'?'<b aria-hidden="true">2</b>':''}</button>`).join('')}</div>
   ${notices?`<div class="iq145-list"><div class="iq145-recognition"><i aria-hidden="true"></i>Acknowledge All <small>View only</small></div><ul>${s.rows.map(x=>`<li><i aria-hidden="true"></i><div><time>${esc(x.time)}</time><strong>${esc(x.label)}</strong>${x.body?`<p>${esc(x.body)}</p>`:''}</div></li>`).join('')}</ul></div>`:
    '<div class="iq145-contact"><h3>Message Center</h3><p>Open Alerts/Alarms or Messages to view practice notices.</p><small>Offline trainer · no provider contact</small></div>'}
  </section>`}
 </div>`;
}

function ats144Fascia(){
 const k=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
 return `<div class="ats144-case">
   <div class="ats144-status" aria-hidden="true"><span class="power">Power</span><span>Access</span><span>Fault</span><span>Alarm</span></div>
   <div class="ats144-bezel"><div class="lcd" role="status" aria-label="ATS1110A two-line training display"></div></div>
   <div class="ats144-topkeys"><div aria-hidden="true"><span>Partset</span><span>On</span><span>Off</span></div>
    <div class="ats144-dpad">${k('up','▲','Up')}${k('left','‹','Left · back')}<i aria-hidden="true"></i>${k('right','›','Right · select')}${k('down','▼','Down')}</div>
    <div><span aria-hidden="true">?</span><span aria-hidden="true">F</span>${k('clear','X','X · Clear')}</div>
   </div>
   <div class="ats144-numeric">${[1,2,3,4,5,6,7,8,9].map(n=>n===1?k('1','1','1 · All logs'):n===3?k('3','3','3 · Display logs'):`<span aria-hidden="true">${n}</span>`).join('')}
    ${k('menu','✱ Menu','Star / Menu')}<span aria-hidden="true">0</span>${k('enter','Enter','Enter · details or select')}
   </div>
   <div class="ats144-areas" aria-hidden="true">${Array.from({length:16},(_,i)=>`<span>${i+1}</span>`).join('')}</div>
   <div class="ats144-hinge" aria-hidden="true"></div><div class="ats144-cover" aria-hidden="true"></div>
   <ul class="leds" hidden></ul>
 </div>`;
}
function ats144Screen(s){
 return `<div class="ats144-lcd">${s.lines.map((x,i)=>`<div${i===s.selected?' aria-current="true"':''}>${esc(x)}</div>`).join('')}</div>`;
}

function gw143Fascia(){
 const digits=[['1','QZ'],['2','ABC'],['3','DEF'],['4','GHI'],['5','JKL'],['6','MNO'],['7','PRS'],['8','TUV'],['9','WXY'],['‹',''],['0',''],['›','']];
 const names={'1':'1 · Display Log','6':'6 · Log','7':'7 · Info'};
 return `<div class="gw143-case">
  <div class="gw143-front">
   <div class="gw143-bezel"><div class="lcd" role="status" aria-label="7100 eighty-character training display"></div></div>
   <div class="gw143-panel">
    <div class="gw143-left"><div class="gw143-lamps" aria-hidden="true"><span class="on">AC Power</span><span>Alarm</span><span>System Trouble</span><span>Supervisory</span></div>
     <div class="gw143-fn" aria-hidden="true"><span>Alarm<br>Acknowledge</span><span>Trouble<br>Acknowledge</span></div>
     <div class="gw143-lamps" aria-hidden="true"><span>Quiescent</span><span>Ground</span><span>Silenced</span></div>
     <div class="gw143-fn" aria-hidden="true"><i></i><span>Signal<br>Silence</span><span>Reset /<br>Lamp Test</span></div>
    </div>
    <div class="gw143-nav"><button type="button" data-key="menu" aria-label="Menu / Back">Menu/Back</button><span aria-hidden="true">Bksp/Edit</span><span aria-hidden="true">OK</span></div>
    <div class="gw143-digits">${digits.map(([n,l])=>names[n]?`<button type="button" data-key="${n}" aria-label="${names[n]}"><small>${l}</small>${n}</button>`:`<span aria-hidden="true"><small>${l}</small>${n}</span>`).join('')}</div>
   </div>
  </div><div class="gw143-brand">GAMEWELL-FCI <small>7100</small></div><span class="gw143-lock" aria-hidden="true"></span><ul class="leds" hidden></ul>
 </div><div class="gw143-sample" hidden><strong>Training controls</strong><button type="button" data-key="sample-older">Older</button><button type="button" data-key="sample-newer">Newer</button></div>`;
}
function gw143Screen(s){
 const active=s.screen==='main'?['6:Log','7:Info']:s.screen==='log'?['1:Display Log']:[];
 const decorate=line=>{let out=esc(line);for(const name of active){out=out.replace(name,'<span class="path" aria-current="true">'+name+'</span>');}return out;};
 return `<div class="gw143-lcd">${s.lines.map(x=>`<div>${decorate(x)}</div>`).join('')}</div>`;
}

function ade142Fascia(){
 const nodes=[
 ['1','1','1'],['2','2','2'],['3','3','3'],['chime','Chime','Chime'],
 ['4','4','4'],['5','5','5'],['6','6','6'],['omit','Omit','Omit · newer event'],
 ['7','7','7'],['8','8','8'],['9','9','9'],['prog','Prog','Prog'],
 ['up','▲','Up · older event'],['0','0','0'],['reset','Reset','Reset · back'],['set','Set','Set · look up or show details']
 ];
 return `<div class="ade142-case">
  <div class="ade142-head"><div class="ade142-bezel"><div class="lcd" role="status" aria-label="Accenta 8EP417A two-line training display"></div></div>
   <div class="ade142-lamps" aria-hidden="true"><span class="power">Power</span><span class="day">Day</span></div></div>
  <div class="ade142-lower">
   <div class="ade142-keys">${nodes.map(([id,label,name])=>`<button type="button" data-key="${id}" aria-label="${name}" class="${/^[0-9]$/.test(id)?'digit':'command'}">${label}</button>`).join('')}</div>
   <div class="ade142-pa" aria-hidden="true"><b>PA</b><div><i></i><i></i></div></div>
  </div><div class="ade142-hinge" aria-hidden="true"></div><div class="ade142-cover" aria-hidden="true"></div>
  <ul class="leds" hidden></ul>
 </div>`;
}
function ade142Screen(s){
 return `<div class="ade142-lcd">${s.lines.map((line,i)=>`<div${s.screen==='log'&&i===0?' aria-current="true"':''}>${s.screen==='format'&&i===1?'<span class="selected" aria-current="true">1 LCD</span>, 2 LED?':esc(line)}</div>`).join('')}</div>`;
}

function mir141Fascia(){
 const labels=[['ALM','QUEUE','alarm'],['SUP','QUEUE','sup'],['TBL','QUEUE','trouble'],['BLDG','QUEUE','building'],['GENERAL','ALARM','neutral'],['','','neutral'],['SIGNAL','SILENCE','neutral'],['VISUAL','TEST','neutral'],['SYSTEM','RESET','neutral'],['FIRE','DRILL','neutral'],['ACKNOW-','LEDGE','neutral'],['','','neutral']];
 return `<div class="mir141-case">
  <div class="mir141-slot" aria-hidden="true"></div>
  <div class="mir141-face">
   <div class="mir141-status" aria-hidden="true"><span class="on">AC</span><span>CPU</span><span>GND</span></div>
   <div class="mir141-screen"><div class="lcd" role="status" aria-label="FX-2000 New DS four-line display"></div></div>
   <div class="mir141-navigation"><button type="button" data-key="up" aria-label="Previous trouble">△</button><span>M</span><span>◁</span><span>↵</span><span>▷</span><span>X</span><button type="button" data-key="down" aria-label="Next trouble">▽</button><span>?</span></div>
   <div class="mir141-queues">${labels.map(([one,two,type])=>type==='trouble'?
    '<button type="button" data-key="trouble-queue" aria-label="Trouble Queue"><i></i><b>TBL<br>QUEUE</b></button>':
    `<span class="${type}" aria-hidden="true"><i></i><b>${one}<br>${two}</b></span>`).join('')}</div>
  </div><div class="mir141-brand">MIRCOM <small>FX-2000 · NEW DS</small></div><i class="mir141-latch" aria-hidden="true"></i><ul class="leds" hidden></ul>
 </div>`;
}
function mir141Screen(s){
 return `<div class="mir141-lcd">${s.lines.map((line,i)=>`<div${s.screen==='queue'&&i===3?' aria-current="true"':''}>${esc(line)}</div>`).join('')}</div>`;
}

function sk140Fascia(){
 const key=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
 return `<div class="sk140-case">
  <div class="sk140-face">
   <div class="sk140-indicators"><span>Alarm</span><span>Trouble</span><span>Supervisory</span><span>Silenced</span><span></span><span class="power">Power</span></div>
   <div class="sk140-bezel"><div class="lcd" role="status" aria-label="6808 four-line training display"></div></div>
   <div class="sk140-system" aria-hidden="true"><span>Silence</span><span>ACK</span><span>Reset</span><span>Drill</span></div>
   <div class="sk140-review" aria-hidden="true">${['Alarm','Supervisory','Trouble'].map(x=>`<span><i>▲</i>${x}<i>▼</i></span>`).join('')}</div>
   <div class="sk140-digits">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(n=>n==='3'?key(n,n,'3 · Event History'):`<span aria-hidden="true">${n}</span>`).join('')}</div>
   <div class="sk140-arrows">${key('up','▲','Up arrow')}${key('left','&#x25C0;&#xFE0E;','Left arrow')}${key('enter','ENTER','Enter')}${key('right','&#x25B6;&#xFE0E;','Right arrow')}${key('down','▼','Down arrow')}</div>
  </div><div class="sk140-badge">SILENT KNIGHT <small>MODEL 6808</small></div><span class="sk140-lock" aria-hidden="true"></span><ul class="leds" hidden></ul>
 </div>`;
}
function sk140Screen(s){
 return `<div class="sk140-lcd">${s.lines.map((x,i)=>`<div${i===s.focus?' aria-current="true"':''}>${esc(x)}</div>`).join('')}</div>`;
}

function ess139Fascia(){
 const key=(id,label,name=label)=>`<button type="button" data-key="${id}" aria-label="${esc(name)}">${label}</button>`;
 return `<div class="ess139-case">
  <div class="ess139-framing"><div class="ess139-matrix" aria-hidden="true">${Array.from({length:22},()=>'<i></i>').join('')}</div>
   <div class="ess139-console">
    <div class="ess139-lamps"><span class="fire">Fire</span><span>Pre-Alarm</span><span class="trouble">Trouble</span><span>Disconnection</span></div>
    <div class="ess139-bezel"><div class="lcd" role="status" aria-label="IQ8Control sample overview display"></div></div>
    <div class="ess139-soft">${key('f1','F1','F1')}${'<span aria-hidden="true">F2</span><span aria-hidden="true">F3</span>'}${key('f4','F4','F4')}</div>
    <div class="ess139-nav">${key('up','▴','Cursor up')}<span aria-hidden="true">‹</span><span aria-hidden="true">›</span>${key('down','▾','Cursor down')}</div>
    <div class="ess139-numbers" aria-hidden="true">${Array.from({length:10},(_,i)=>`<i>${(i+1)%10}</i>`).join('')}</div>
   </div>
  </div><div class="ess139-lower"><span>ESSER <small>IQ8Control M</small></span></div>
  <ul class="leds" hidden></ul>
 </div>`;
}
function ess139Screen(s){
 const over=s.screen==='overview';
 const bar=[over?'Status':'Overview','Service','Time func.',over?'Alarm counter':'Info'];
 return `<div class="ess139-lcd">
  <header><strong>${esc(s.title)}</strong><span>${over?'10:45':s.item.time}</span></header>
  ${over?`<ul aria-label="Sample current messages">${s.data.map((d,i)=>`<li${i===s.row?' aria-current="true"':''}><b>${esc(d.type)}</b><span>1 message</span></li>`).join('')}</ul>`:
  `<div class="ess139-detail"><strong>${esc(s.item.ref)}</strong><span>${esc(s.screen==='info'?s.item.info:s.item.label)}</span></div>`}
  <div class="ess139-tabs">${bar.map((label,i)=>`<span${i===0||(i===3&&!over)?' class="active"':''}>${label}</span>`).join('')}</div>
 </div>`;
}

function hkc138Fascia(){
 const key=(id,text,aria=text)=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}">${text}</button>`;
 return `<div class="hkc138-case">
 <div class="hkc138-panel">
  <div class="hkc138-top"><div class="lcd" aria-label="SW-10270 sample display" role="status"></div><div class="hkc138-icons" aria-hidden="true">⌁<br>△<br>▱</div></div>
  <div class="hkc138-body">
   <div class="hkc138-grid">${[1,2,3,4,5,6,7,8,9].map(n=>`<span aria-hidden="true">${n}</span>`).join('')}${key('prev','*<small>PREV</small>','Star Previous')}<span aria-hidden="true">0</span>${key('next','#<small>NEXT</small>','Hash Next')}</div>
   <div class="hkc138-functions">${key('quit','PLAY<br>QUIT','Play Quit')}${key('yes','REC<br>YES','Rec Yes')}<span aria-label="Light No, reference only">LIGHT<br>NO</span></div>
   <div class="hkc138-name" aria-hidden="true">HKC<small>TOUCH</small></div>
  </div>
 </div>
 <div class="hkc138-browse" role="group" aria-label="FINDR sample history controls" hidden>
  ${key('newer','Newer sample','Newer sample')}${key('older','Older sample','Older sample')}
 </div><ul class="leds" hidden></ul></div>`;
}
function hkc138Screen(s){
 return `<strong aria-current="true">${esc(s.title)}</strong>${s.inLog?`<small>${esc(s.lines[1])} · ${s.row+1}/${s.max}</small>`:''}`;
}

function xts137Fascia(){
 return `<div class="xts137-case"><div class="xts137-led" aria-hidden="true"></div><div class="lcd" aria-label="XTS 7IP training touchscreen"></div><div class="xts137-name">CAME · BPT</div><ul class="leds" hidden></ul></div>`;
}
function xts137Screen(s){
 const key=(id,label,aria=label,style='')=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" ${style}>${label}</button>`;
 const badge=n=>n?`<b class="xts137-badge">${n}</b>`:'';
 const icon=(k)=>({favourites:'★',entry:'◉',contacts:'▤',aux:'☷',calls:'☎︎',recordings:'◌◌'}[k]);
 const tile=(id,name)=>`<span class="xts137-tile" aria-label="${name}, reference only"><span>${name}</span><b aria-hidden="true">${icon(id)}</b></span>`;
 const data= s.screen==='calls'?s.calls:[s.clip];
 const rows=data.map(c=>`<div class="xts137-row${c.type==='Missed'?' missed':''}">
   <div><strong>${esc(c.name)}</strong><small>${esc(c.when)} · ${c.type}</small></div>
   ${c.clip?key('play-sample','<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M4 2v12l10-6z" fill="currentColor"/></svg>','Play sample video','class="xts137-play"'):'<span></span>'}
 </div>`).join('');
 const clip=`<div class="xts137-scene"><svg viewBox="0 0 320 139" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <rect width="320" height="139" fill="#92b9ca"/><path d="M0 47L92 12H258L320 60V139H0Z" fill="#b8baac"/><path d="M0 113L320 87V139H0Z" fill="#748687"/>
 <rect x="150" y="51" width="53" height="64" fill="#3d515c"/><rect x="155" y="56" width="43" height="31" fill="#aec1c6"/>
 <path d="M28 36v67m64-91v81m143-75v77" stroke="#8c9390" stroke-width="4"/>
 <g transform="translate(${s.frame*12} 0)"><path d="M46 104h20l5-16H51z" fill="#f1bd6a"/><circle cx="50" cy="107" r="3" fill="#42464a"/><circle cx="64" cy="107" r="3" fill="#42464a"/></g>
 </svg></div><div class="xts137-transport">${key('toggle',s.playing?'Pause':'Play',s.playing?'Pause sample':'Play sample')}<span>${(s.frame/2).toFixed(1)} / 4.0 s</span></div>`;
 const tiles=`<div class="xts137-tiles">${tile('favourites','Favourites')}${tile('entry','Entry panels')}${tile('contacts','Contacts')}
  ${key('recordings',`<span>Video Recording</span><b aria-hidden="true">${icon('recordings')}</b>${badge(s.watched?0:1)}`,'Video Recording','class="xts137-tile"')}
  ${tile('aux','Aux List')}${key('calls',`<span>Call register</span><b aria-hidden="true">${icon('calls')}</b>${badge(s.missed)}`,'Call register','class="xts137-tile"')}</div>`;
 return `<div class="xts137-ui"><header><strong>${esc(s.title)}</strong><small>LOCAL DEMO</small></header>
 ${s.screen==='home'?tiles:s.screen==='playback'?clip:`<div class="xts137-rows">${rows}</div>`}
 <footer><span>CAME · BPT</span>${key('back','Back')}${key('home','Home','Home',s.screen==='home'?'aria-current="page"':'')}</footer></div>`;
}

function pot136Fascia(){
 const key=(id,text,aria=text)=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}">${text}</button>`;
 const lamps=['Power on','Alarm','Earth fault','Supervisory','Silenced','Trouble'];
 return `<div class="pot136-case"><div class="pot136-cabinet">
  <div class="pot136-core">
   <div class="pot136-top">
    <div class="pot136-bezel"><div class="lcd" role="status" aria-label="PFC-6006 two-line training display"></div></div>
    <div class="pot136-arrows">${key('up','▴','Up')}${key('left','‹','Left')}${key('right','›','Right')}${key('down','▾','Down')}</div>
   </div>
   <div class="pot136-bottom">
    <div class="pot136-side">
     <ul aria-label="Sample panel indicators">${lamps.map(l=>`<li><i class="${l==='Power on'?'on':''}" aria-hidden="true"></i>${l}<span class="pot136-sr">: ${l==='Power on'?'on':'off'}</span></li>`).join('')}</ul>
     <div class="pot136-hardware" aria-label="Inactive controls shown for recognition"><span>Signal silence</span><span>Reset</span><span>Acknowledge</span><span>Fire drill</span></div>
    </div>
    <div class="pot136-pad">${key('one','1')}${[2,3,4,5,6,7,8,9].map(n=>`<span aria-hidden="true">${n}</span>`).join('')}${key('enter','ENTER','Enter')}<span aria-hidden="true">0</span>${key('esc','ESC','Escape')}</div>
   </div>
  </div>
  <div class="pot136-lock" aria-hidden="true"></div><footer>POTTER <span>PFC-6006</span></footer>
 </div><ul class="leds" hidden></ul></div>`;
}
function pot136Screen(s){
 return `<strong${s.screen==='event'?' aria-current="true"':''}>${esc(s.lines[0])}</strong><small${s.screen==='menu'||s.screen==='list'?' aria-current="true"':''}>${esc(s.lines[1])}</small>`;
}

function vis135Fascia(){
 const lamps=['Power','Armed','Chime','Trouble'];
 return `<div class="vis135-case">
  <div class="vis135-bevel"><div class="vis135-core">
   <div class="vis135-indicators" aria-hidden="true">${lamps.map(l=>`<span><i data-vis135-lamp="${l}"></i>${l}</span>`).join('')}</div>
   <div class="vis135-bezel"><div class="lcd" role="status" aria-label="PowerMax Pro sample display"></div></div>
   <div class="vis135-keys"><span aria-label="Next, reference only">»</span><button type="button" data-key="info" aria-label="i OK">i OK</button></div>
   <div class="vis135-cover" aria-hidden="true"><i></i><span>PowerMax Pro</span></div>
  </div></div>
  <div class="vis135-scenarios" role="group" aria-label="FINDR sample scenarios">
   <button type="button" data-key="demo-normal" aria-pressed="true">Normal sample</button>
   <button type="button" data-key="demo-trouble" aria-pressed="false">Trouble sample</button>
  </div>
  <ul class="leds vis135-sr" aria-label="Simulated panel indicators"></ul>
 </div>`;
}
function vis135Screen(s){
 return `<strong${s.issue?' aria-current="true"':''}>${esc(s.title)}</strong>${s.issue?`<small>${esc(s.issue.name)}</small>`:''}`;
}

function bell134Fascia(){
 const key=(id,text,aria=text)=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}">${text}</button>`;
 const digit=n=>key('digit-'+n,String(n));
 return `<div class="bell134-case"><div class="bell134-screws" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
 <div class="bell134-grille" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
 <div class="bell134-window"><div class="bell134-lens" aria-hidden="true"></div><div class="lcd" role="status" aria-label="Bellagio sample display"></div></div>
 <div class="bell134-pad">
   ${digit(1)}${digit(2)}${digit(3)}${key('bell','<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 13V8a5 5 0 0 1 10 0v5l2 1H2zM7 16h4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>','Call')}
   ${digit(4)}${digit(5)}${digit(6)}${key('cancel','×','Cancel')}
   ${digit(7)}${digit(8)}${digit(9)}${key('reception','<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="5" r="2.5" fill="currentColor"/><path d="M3 14v-2a6 6 0 0 1 12 0v2z" fill="currentColor"/></svg>','Reception')}
   <span aria-label="Reference-only letter key">A</span>${digit(0)}<span aria-label="Reference-only letter key">Z</span><span aria-label="Door key, not simulated"><svg viewBox="0 0 18 18" width="16" height="16" aria-hidden="true"><circle cx="6" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.5 9l5.5 5.5 1.5-1.5m-3 0 1.5-1.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>
 </div><footer>bell system</footer><ul class="leds" hidden></ul></div>`;
}
function bell134Screen(s){
 const lines=s.screen==='idle'?['Enter number, then Call','Or choose Reception']:s.screen==='entry'?[s.number,'Press Call']:s.screen==='calling'?[s.destination,'Press Cancel to end']:['Use sample flat 27','Or choose Reception'];
 return `<strong>${esc(s.title)}</strong>${lines.map(l=>`<span>${esc(l)}</span>`).join('')}`;
}

function ajax133Fascia(t){
 return `<div class="ajax133-case">
 <div class="ajax133-scenarios" role="group" aria-label="FINDR sample scenarios">
  <button type="button" data-key="sample-normal" aria-pressed="true">Normal sample</button>
  <button type="button" data-key="sample-power" aria-pressed="false">External power sample</button>
 </div><div class="ajax133-phone"><div class="lcd" aria-label="Simulated Ajax app"></div></div>
 <div class="ajax133-product"><img src="../panels/${encodeURIComponent(t.image)}" alt="Ajax Hub 2 enclosure"><span>Hub 2 Jeweller<br><small>Hardware reference</small></span></div>
 <ul class="leds" hidden></ul></div>`;
}
function ajax133Screen(s){
 const key=(id,text,aria=text,attrs='')=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" ${attrs}>${text}</button>`;
 const main=s.tab==='space'?`<div class="ajax133-space"><div aria-hidden="true" class="ajax133-symbol">⌂</div><strong>Training space</strong><small>Open Devices to see the sample hub.</small></div>`:
 s.tab==='devices'?`<div class="ajax133-cards">${key('hub',`<span class="ajax133-square" aria-hidden="true">AJAX</span><span><strong>Hub 2</strong><small>Training space</small></span>${s.active?'<b class="ajax133-badge">1 fault</b>':''}`,'Open Hub 2','class="ajax133-hub-card"')}</div>`:
 s.tab==='states'?`<div class="ajax133-hub-head"><span class="ajax133-square" aria-hidden="true">AJAX</span><strong>Hub 2 Jeweller</strong><small>Sample device</small></div>
 ${s.active?key('faults','Malfunction <b class="ajax133-badge">1</b>','Open malfunctions','class="ajax133-alarm"'):''}
 <dl class="ajax133-rows">${s.fields.map(f=>`<div${f.fault?' class="ajax133-fault"':''}><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>`:
 `<div class="ajax133-detail"><strong>External power</strong><span class="ajax133-badge">Disconnected</span><p>Battery charge is still shown separately in the sample device states.</p></div>`;
 return `<div class="ajax133-app">
 <header>${s.tab!=='space'?key('back','‹','Back','class="ajax133-back"'):'<span class="ajax133-back-placeholder"></span>'}<strong>${esc(s.title)}</strong><small>DEMO</small></header>
 <div class="ajax133-content">${main}</div>
 <nav aria-label="Simulated app tabs">${key('devices','Devices','Devices',`aria-current="${s.tab==='space'?'false':'page'}"`)}</nav></div>`;
}

function svr132Fascia(t){
  const key=(id,text,name=text)=>`<button type="button" data-key="${id}" aria-label="${esc(name)}">${text}</button>`;
  return `<div class="svr132-case"><div class="svr132-monitor"><div class="lcd" aria-label="SVR-960C training monitor"></div></div>
  <div class="svr132-recorder">
   <div class="svr132-strip"><strong>SAMSUNG</strong><span aria-hidden="true">• • • • • • • • •</span><small>SVR-960C</small></div>
   <div class="svr132-body">
    <div class="svr132-bay"><span>DVD</span><small>DIGITAL VIDEO RECORDER</small></div>
    <div class="svr132-number-pad" aria-hidden="true">${Array.from({length:9},(_,i)=>`<span>${i+1}</span>`).join('')}</div>
    <div class="svr132-function">${key('search','SEARCH','Search')}${key('func','FUNC','Func')}${key('esc','ESC','Escape')}</div>
    <div class="svr132-pad">${key('up','▲','Up')}${key('left','‹','Left')}${key('enter','PLAY','Play / Enter')}${key('right','›','Right')}${key('down','▼','Down')}</div>
   </div>
  </div><ul class="leds" hidden></ul></div>`;
}
function svr132Screen(s){
  const box=(label,html)=>`<div class="svr132-window"><header><strong>${label}</strong><span>FICTIONAL</span></header>${html}</div>`;
  const picture=(index,channel)=>{
    const x=(index*7 + channel*3)%82;
    return `<svg viewBox="0 0 100 50" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="50" fill="${channel===1?'#9cabb6':'#b9b797'}"/><path d="M0 10l23-7h55v45H0z" fill="#878e8b"/><path d="M0 38l63-13 37 11v14H0z" fill="#6c787e"/><rect x="37" y="9" width="20" height="25" fill="#46565e"/><path d="M9 13v21m12-28v26" stroke="#717d82" stroke-width="2"/><rect x="${x}" y="35" width="10" height="6" rx="1" fill="#dcc78b"/><path d="M0 47H100" stroke="#9eacac" stroke-width="1"/></svg>`;
  };
  if(s.screen==='monitor')return box('Sample monitor',`<div class="svr132-picture">${picture(0,1)}<strong>Sample Channel 1</strong></div><small>Press SEARCH on the recorder.</small>`);
  if(s.screen==='search')return box('Search',`<div class="svr132-menu">${s.searchTiles.map((tile,i)=>i===3?
   `<button type="button" data-key="open-thumbnail"${i===s.row?' aria-current="true"':''}>${tile}</button>`:
   `<div${i===s.row?' aria-current="true"':''}>${tile}<span>Reference</span></div>`).join('')}</div>`);
  if(s.screen==='thumbnail')return box('Thumbnail',`<div class="svr132-fields">
   ${['Channel','Start Time','Interval','Search'].map((label,i)=>{
     const fields=i===1?s.fieldValues[1].map((f,j)=>`<b${s.row===i&&s.part===j?' data-active="true"':''}>${f}</b>`).join('<span>:</span>'):i===3?'':`<b>${s.fieldValues[i]}</b>`;
     return `<div${s.row===i?' aria-current="true"':''}><strong>${label}</strong><span class="svr132-value">${fields}${s.row===i&&s.edited?'<i>Edit</i>':''}</span></div>`;
   }).join('')}</div><small>Sample channels 1–2 only</small>`);
  if(s.screen==='results')return box('Thumbnail results',`<div class="svr132-frames" aria-label="16 generated thumbnails">${s.frames.map(f=>`<button type="button" data-key="thumbnail-${f.id}" aria-label="Play thumbnail ${f.id+1} at ${f.time}"${s.result===f.id?' aria-current="true"':''}>${picture(f.id,s.channel)}<span>${f.time}</span></button>`).join('')}</div><small>FUNC returns to the search criteria.</small>`);
  return box('Sample playback',`<div class="svr132-picture">${picture(s.result,s.channel)}<strong>Channel ${s.channel} · ${s.time}</strong></div><small>Generated preview frame only.</small>`);
}

function axis130Fascia(){
  return `<div class="axis130-case"><div class="lcd" aria-label="Camera Station Edge practice display"></div>
    <div class="axis130-hardware" aria-label="Recorder reference only"><svg viewBox="0 0 120 35" aria-hidden="true"><rect x="1" y="3" width="118" height="29" rx="5" fill="#242a31" stroke="#5c6670"/><rect x="9" y="15" width="7" height="4" fill="#171c21" stroke="#626d75"/><circle cx="45" cy="17" r="6" fill="#20272b" stroke="#8ed78b" stroke-width="2"/></svg><span>S3008 Mk II<br><small>Recorder reference</small></span></div>
    <ul class="leds" hidden></ul></div>`;
}
function axis130Screen(s){
  const key=(id,label,aria=label,attrs='')=>`<button type="button" data-key="${id}" aria-label="${esc(aria)}" ${attrs}>${label}</button>`;
  const playback=s.screen==='playback';
  const empty=s.day==='15'?'aria-disabled="true"':'';
  const selected=(v)=>`aria-pressed="${v}"`;
  const scene=!playback||s.clip?`<svg class="axis130-scene" viewBox="0 0 400 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="400" height="180" fill="#9cbbc9"/><path d="M0 62l95-40H250v158H0z" fill="#aab2b4"/><path d="M0 149l205-36 195 32v35H0z" fill="#68787c"/>
    <path d="M22 57v78M92 27v97M114 24v95" stroke="#808e94" stroke-width="4"/><rect x="150" y="45" width="83" height="98" fill="#48545b"/>
    <path d="M157 56h68m-68 11h68m-68 11h68m-68 11h68m-68 11h68" stroke="#72838d" stroke-width="3"/>
    <path d="M265 143l21-23m14 30l24-24m15 32l23-22" stroke="#e5e5d9" stroke-width="3"/>
    <path d="M245 118h139v9H245z" fill="#8e9a93"/><path d="M263 111v28m41-28v31m42-31v34m34-34v38" stroke="#616960" stroke-width="3"/>
    ${s.clip?.type==='Motion'?`<g transform="translate(${Math.round((s.time-6)*57)} 0)"><path d="M68 142h26l7-19H82z" fill="#e6a94c"/><path d="M67 142h31l5-24h6" fill="none" stroke="#29323b" stroke-width="2"/><circle cx="73" cy="146" r="3.5" fill="#222c34"/><circle cx="94" cy="146" r="3.5" fill="#222c34"/></g>`:''}
    </svg>`:'';
  const timeline=[0,2,4,6,8,10,12,14].map(x=>{
    const clip=s.segments.find(c=>x>=c.from&&x<c.to);
    const type=clip?.type||'No recording';
    const active=Math.floor(s.time/2)*2===x;
    return key('seek-'+x,String(x).padStart(2,'0'),`Second ${x}: ${type}`,`class="axis130-seek ${clip?clip.type.toLowerCase():'gap'}" ${active?'aria-current="true"':''} ${s.day==='15'?'aria-disabled="true"':''}`);
  }).join('');
  return `<div class="axis130-top"><strong>AXIS Camera Station Edge</strong><span>FINDR DEMO</span></div>
   <div class="axis130-nav"><span>Video operation</span>${playback?key('overview','Back to overview'):key('playback','Go to playback')}</div>
   ${playback?`<div class="axis130-date" role="group" aria-label="Recording date"><small>September</small>${key('date-14','14','14 September',selected(s.day==='14'))}${key('date-15','15','15 September',selected(s.day==='15'))}</div>`:''}
   <div class="axis130-video">${scene}<div class="axis130-scene-name">${s.clip&&playback?esc(s.clip.title):!playback?'Sample loading bay':s.day==='15'?'No sample recordings':'No recording at this time'}</div></div>
   ${playback?`<div class="axis130-playstatus"><span><i aria-hidden="true"></i>${esc(s.title)}</span><time>${s.timeLabel}</time></div>
     <div class="axis130-transport" role="group" aria-label="Playback controls">
       ${key('previous','‹‹','Jump to previous recording',empty)}${key('step-back','−0.5','Skip 0.5 seconds backward',empty)}
       ${key('toggle',s.playing?'Pause':'Play',s.playing?'Pause recording':'Play recording',s.day==='15'?'aria-disabled="true"':'')}${key('step-forward','+0.5','Skip 0.5 seconds forward',empty)}${key('next','››','Jump to next recording',empty)}
     </div>
     <div class="axis130-track" role="group" aria-label="Sample recording timeline">${timeline}</div>
     <div class="axis130-legend"><span><i class="continuous"></i>Continuous</span><span><i class="motion"></i>Motion</span><span><i class="gap"></i>No recording</span></div>
     <div class="axis130-speed" role="group" aria-label="Playback speed"><small>Speed</small>${key('speed-half','0.5×','0.5× speed',selected(s.speed===.5))}${key('speed-one','1×','1× speed',selected(s.speed===1))}${key('speed-two','2×','2× speed',selected(s.speed===2))}</div>`:''}`;
}

function videx129Fascia(){
  const key=(id,text,label,attrs='')=>`<button type="button" data-key="${id}" aria-label="${label}" ${attrs}>${text}</button>`;
  return `<div class="videx129-case">
    <div class="videx129-front">
      <div class="videx129-bezel"><div class="lcd" role="status" aria-live="polite"></div></div>
      <div class="videx129-brand">VIDEX <small>6256</small></div>
      <div class="videx129-keys" aria-label="Reference-only front keys">
        <span title="Service, not simulated" aria-label="Service, not simulated">S</span>
        <span title="Privacy, not simulated" aria-label="Privacy, not simulated">◔</span>
        <span title="Door release, not simulated" aria-label="Door release, not simulated">⚿</span>
        <span title="Camera recall, not simulated" aria-label="Camera recall, not simulated">▣</span>
      </div>
      <ul class="leds" hidden></ul>
    </div>
    <button type="button" data-key="handset" class="videx129-handset" aria-label="Lift handset" aria-pressed="false"><span>Lift handset</span></button>
    <div class="videx129-adjust">
      <div role="group" aria-label="Call tone switch"><small>Call tone</small><div class="videx129-controls">
        ${key('volume-low','L','Low call tone','aria-pressed="false"')}${key('volume-medium','M','Medium call tone','aria-pressed="true"')}${key('volume-high','H','High call tone','aria-pressed="false"')}
      </div></div>
      <div role="group" aria-label="Brightness roller"><small>Brightness</small><div class="videx129-controls">${key('brightness-left','−','Lower picture brightness')}${key('brightness-right','+','Raise picture brightness')}</div></div>
    </div></div>`;
}
function videx129Screen(screen){
  const measure=screen.picture?`<small>Brightness ${screen.brightness}/10</small>`:'';
  return `<div class="videx129-preview${screen.picture?' showing':''}">${screen.picture?`<svg viewBox="0 0 192 116" aria-hidden="true" style="filter:brightness(${.35+.13*screen.brightness})"><rect width="192" height="116" fill="#80a5b7"/><path d="M0 42L60 26H155V116H0Z" fill="#ccc3ab"/><path d="M0 86L78 70 192 90V116H0Z" fill="#717f7c"/><rect x="104" y="37" width="35" height="54" rx="1" fill="#333b47"/><rect x="111" y="44" width="20" height="24" fill="#bfdaea"/><path d="M22 35V86M60 30V77" stroke="#8b8275" stroke-width="3"/><circle cx="162" cy="72" r="19" fill="#557a61"/><rect x="162" y="86" width="5" height="15" fill="#6d5c44"/></svg>`:''}<strong>${esc(screen.title)}</strong>${measure}</div>`;
}

function tyco128Fascia(t){
 return `<div class="tyco128-case"><div class="tyco128-brand"><strong>TYCO · MINERVA</strong><span>MZX125</span></div>
 <div class="tyco128-inset"><div class="tyco128-console"><div class="lcd tyco128-lcd" aria-label="MZX125 sample event display"></div>
 <div class="tyco128-soft" aria-label="Soft keys"><span>F1</span><span>F2</span><span>F3</span><span>F4</span><button type="button" data-key="f5" aria-label="F5 · Next event category">F5</button></div></div>
 <div class="tyco128-scroll"><button type="button" data-key="up">▲ Older</button><button type="button" data-key="down">▼ Newer</button></div>
 <div class="tyco128-zones" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i>${i+1}</i>`).join('')}</div></div>
 <div class="tyco128-photo">${modelPhoto(t)}</div></div><ul class="leds" hidden aria-hidden="true"></ul>`;
}
function tyco128Screen(v){
 return `<header><strong>${esc(v.group)}</strong><span>${v.record}/${v.total}</span></header>
 <div class="tyco128-counts">Fault ${v.counts[0]} · Warning ${v.counts[1]} · Info ${v.counts[2]}</div>
 ${v.lines.map((line,i)=>`<p${i===0?' aria-current="true"':''}>${esc(line)}</p>`).join('')}
 <small>F5 · Next category</small>`;
}

function hrde127Fascia(t){
 const k=(id,g,n)=>`<button type="button" data-key="${id}" aria-label="${n}">${g}</button>`;
 return `<div class="hrde127-case"><div class="hrde127-monitor"><div class="lcd hrde127-lcd" aria-label="Honeywell practice monitor"></div></div>
 <div class="hrde127-rack"><div class="hrde127-brand"><strong>Honeywell</strong><span>HRDE4X4</span></div>
 <div class="hrde127-front"><div class="hrde127-search">${k('search','SEARCH','Search')}${k('esc','ESC','ESC')}</div><div class="hrde127-dial">
 ${k('up','▲','Up')}${k('left','◀','Left')}${k('sel','SEL','SEL')}${k('right','▶','Right')}${k('down','▼','Down')}</div></div>
 <div class="hrde127-photo">${modelPhoto(t)}</div></div></div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function hrde127Screen(s,v){
 const head=`<header><strong>${esc(v.title)}</strong><span>OFFLINE DEMO</span></header>`;
 const image=`<svg viewBox="0 0 170 94" role="img" aria-label="Generated test image"><path fill="#253d4f" d="M0 0h170v94H0z"/><path fill="#465d63" d="M0 65h170v29H0z"/><path d="M15 15h42v32H15zm49 4h44v30H64zm52 2h37v29h-37z" fill="#829ba7"/><path d="M81 34h21v47H81z" fill="#bba971"/></svg>`;
 if(s.page==='home')return head+`<p>Press SEARCH for the fictional timeline.</p>${image}`;
 if(s.page==='playback')return head+`<p>${esc(v.day)} · ${esc(v.time)} · Channel ${esc(v.channel)}</p>${v.hasClip?image:'<p>No generated frame at this time.</p>'}`;
 const list=`<div class="hrde127-list${v.markers.length?' hrde127-timeline':''}">${v.lines.map((l,i)=>`<span${i===v.index?' aria-current="true"':''}${v.markers[i]?' data-recorded="true"':''}>${esc(l)}</span>`).join('')}</div>`;
 return head+`${s.page==='hour'||s.page==='minute'?`<p>${esc(v.day)} · ${esc(v.time)} · Channel ${esc(v.channel)}</p>`:''}${list}${v.markers.length?'<small>Red underline means sample recording</small>':''}`;
}

function nittan126Fascia(t){
 return `<div class="nittan126-case"><div class="nittan126-inset">
 <div class="nittan126-brand"><strong>NITTAN</strong><span>evolution 1</span></div>
 <div class="nittan126-zones" aria-hidden="true">${Array.from({length:12},(_,i)=>`<span><i></i>${i+1}</span>`).join('')}</div>
 <div class="lcd nittan126-lcd" aria-label="Nittan Evolution 1 practice touchscreen"></div>
 <div class="nittan126-note"><i aria-hidden="true"></i>Offline sample records</div></div>
 <div class="nittan126-photo">${modelPhoto(t)}</div></div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function nittan126Screen(s,v){
 const k=(id,l,attrs='')=>`<button type="button" data-key="${id}" ${attrs}>${esc(l)}</button>`;
 const head=`<header><strong tabindex="-1" data-nittan126-heading>${esc(v.title)}</strong><span>${s.role==='user'?'Level 2b practice':'Observer'}</span></header>`;
 if(s.page==='idle')return head+`<p>${esc(v.lines[0])}</p>`;
 if(s.page==='user')return head+`<div class="nittan126-menu">${k('log','Log','aria-current="true"')}</div>`;
 return head+`<div class="nittan126-events" role="list" aria-label="Sample history">${v.list.map((r,i)=>`<article data-kind="${esc(r.category)}" role="listitem"${i===s.selected?' aria-current="true"':''}><b>${esc(r.id)}</b><div><strong>${esc(r.time)} · ${esc(r.category==='test'?'test history':r.category)}</strong><p>${esc(r.label)}</p><small>${esc(r.site)}</small></div></article>`).join('')}</div><div class="nittan126-nav">${k('back','Back')}${k('up','↑ Previous',s.selected===0?'disabled':'')}${k('down','↓ Next',s.selected===v.list.length-1?'disabled':'')}</div>`;
}

function siemens124Fascia(t){
 const k=(id,g,n)=>`<button type="button" data-key="${id}" aria-label="${n}">${g}</button>`;
 return `<div class="siemens124-case"><div class="siemens124-brand"><strong>SIEMENS</strong><span>FC360 · FC361-ZA</span></div>
 <div class="siemens124-inset"><div class="siemens124-yellow"><div class="lcd siemens124-lcd" aria-label="FC360 practice LCD"></div>
 <div class="siemens124-dial">${k('up','▲','Previous entry')}${k('back','◀','Back')}${k('right','▶','Right · select')}${k('down','▼','Next entry')}</div></div>
 <div class="siemens124-controls">${k('menu','☰ Menu','Menu')}<div class="siemens124-pins" aria-hidden="true">${[1,2,3,4,5,6,7,8,9,'*',0,'#'].map(x=>`<i>${x}</i>`).join('')}</div></div>
 </div><div class="siemens124-note">FINDR · Historical records practice only</div><div class="siemens124-photo">${modelPhoto(t)}</div></div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function siemens124Screen(s,v){
 return `<header><strong>${esc(v.title)}</strong><small>${s.role==='l2'?'L2 practice':'Observer'}</small></header>${v.lines.map((l,i)=>`<p${i===0&&v.current?' aria-current="true"':''}>${esc(l)}</p>`).join('')}`;
}

function fermax123Fascia(t){
 return `<div class="fermax123-case"><div class="fermax123-brand"><strong>FERMAX</strong><span>VEO-XS · 9448</span></div>
 <div class="fermax123-frame"><div class="lcd fermax123-lcd" aria-label="VEO-XS sample monitor"></div></div>
 <div class="fermax123-pad" aria-label="Monitor controls"><span aria-hidden="true">F1</span><span aria-hidden="true">◖</span><span aria-hidden="true">▣</span><button type="button" data-key="menu" aria-label="Menu">▦</button><span aria-hidden="true"></span><span aria-hidden="true">●</span></div>
 <div class="fermax123-demo"><button type="button" data-key="demo">Show sample picture</button></div>
 <div class="fermax123-photo">${modelPhoto(t)}</div></div><ul class="leds" hidden aria-hidden="true"></ul>`;
}
function fermax123Screen(s,v){
 const k=(id,glyph,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${glyph}</button>`;
 if(s.stage==='idle')return '<strong>VEO-XS</strong><p>FINDR picture practice</p>';
 const values=v.shown;
 const filter=`brightness(${.55+values.brightness*.09}) contrast(${.5+values.contrast*.1}) saturate(${values.colour*.2})`;
 const scene=`<svg viewBox="0 0 160 100" role="img" aria-label="Generated foyer test image" style="filter:${filter}">
 <path fill="#98acac" d="M0 0h160v100H0z"/><path fill="#60666d" d="M0 72h160v28H0z"/><path fill="#294a59" d="M67 19h32v58H67z"/><path fill="#e4ca8f" d="M72 24h22v48H72z"/><path fill="#60785a" d="M18 38h29v33H18z"/><path fill="#b3615d" d="M115 40h28v31h-28z"/>
 </svg>`;
 let left='',right='',footer='';
 if(s.stage==='menu'){
  left=k('colour','●','Colour')+k('cancel','×','Cancel');right=k('contrast','◐','Contrast')+k('brightness','☀','Brightness');
 }else if(s.stage==='adjust'){
  left=k('minus','−','Decrease')+k('cancel','×','Cancel');right=k('plus','+','Increase')+k('apply','✓','Apply');
  footer=`<p class="fermax123-reading" aria-current="true">${esc(v.lines[0])}</p>`;
 }
 return `<header><strong tabindex="-1" data-fermax123-heading>${esc(v.title)}</strong><small>Synthetic picture</small></header>
 <div class="fermax123-view"><div class="fermax123-soft">${left}</div>${scene}<div class="fermax123-soft">${right}</div></div>${footer}`;
}

function kfp122Fascia(t){
 const k=(id,caption,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${caption}</button>`;
 return `<div class="kfp122-case"><div class="kfp122-bezel">
 <div class="kfp122-brand"><strong>KILSEN</strong><span>KFP-AF2</span></div>
 <div class="lcd kfp122-lcd" aria-label="Kilsen public practice LCD"></div>
 <div class="kfp122-controls"><div>${k('f1','F1','F1 · Show events')}<span aria-hidden="true">F3</span></div>
 <div class="kfp122-jog">${k('up','▲','Jog dial up')}${k('press','Select','Press jog dial')}${k('down','▼','Jog dial down')}</div>
 <div><span aria-hidden="true">F2</span><span aria-hidden="true">F4</span></div></div>
 <div class="kfp122-footer">${k('back','Back','Practice back')}<span>FINDR · Public status practice</span></div>
 </div><div class="kfp122-image">${modelPhoto(t)}</div></div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function kfp122Screen(s,v){
 return `<header><strong>${esc(v.title)}</strong><span>Public view · DEMO</span></header>
 ${v.lines.map((line,i)=>`<p${line===v.current?' aria-current="true"':''}>${esc(v.rows[i]?.at? v.rows[i].at+' · '+line:line)}</p>`).join('')}`;
}

function est121Fascia(t){
 const k=(id,label)=>`<button type="button" data-key="${id}">${label}</button>`;
 return `<div class="est121-case"><div class="est121-brand"><strong>EDWARDS EST3</strong><span>STANDARD 3-LCD</span></div>
 <div class="est121-status" aria-hidden="true"><span><i></i>Power</span><span>Test</span><span>CPU Fail</span><span>Ground Fault</span></div>
 <div class="est121-frame"><div class="lcd est121-lcd" aria-label="EST3 3-LCD practice screen"></div></div>
 <div class="est121-queues" role="group" aria-label="Queue indicators"><span>Alarm</span><span>Supervisory</span><span class="est121-queue-active">Trouble</span><span>Monitor</span></div>
 <div class="est121-panel"><div class="est121-keypad" aria-hidden="true">${[1,2,3,4,5,6,7,8,9,'×',0,'↵'].map(x=>`<span>${x}</span>`).join('')}</div>
 <div class="est121-nav">${k('previous','Previous Message')}${k('next','Next Message')}${k('details','Details')}${k('back','Back')}</div></div>
 <small>FINDR · Local mode, trouble queue already selected</small><div class="est121-photo">${modelPhoto(t)}</div></div><ul class="leds" hidden aria-hidden="true"></ul>`;
}
function est121Screen(v){
 return `<strong>${esc(v.title)}</strong>${v.lines.map((l,i)=>`<p${i===1?' aria-current="true"':''}>${esc(l)}</p>`).join('')}`;
}

function firelite120Fascia(t){
 const k=(id,label,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${label}</button>`;
 return `<div class="firelite120-case"><div class="firelite120-bezel">
 <div class="firelite120-brand"><strong>FIRE-LITE ALARMS</strong><span>ES-200X</span></div>
 <div class="firelite120-lcdframe"><div class="lcd firelite120-lcd" aria-label="Fire-Lite practice LCD"></div></div>
 <div class="firelite120-front"><div class="firelite120-indicators" aria-hidden="true"><span><i></i>AC POWER</span><span><i data-firelite120-trouble></i>TROUBLE</span></div>
 <div class="firelite120-keypad">${[1,2,3,4,5,6,7,8,9,'esc',0,'enter'].map(x=>typeof x==='number'?k('digit-'+x,x,'Key '+x):x==='esc'?k('esc','ESC','Escape'):k('enter','ENTER','Enter')).join('')}</div></div>
 <div class="firelite120-footer">${k('mode','MODE','Mode')}<small>FINDR · Read-only practice</small></div>
 </div><span class="firelite120-lock" aria-hidden="true"></span><div class="firelite120-photo">${modelPhoto(t)}</div></div><ul class="leds" hidden aria-hidden="true"></ul>`;
}
function firelite120Screen(s,v){
 return `<strong>${esc(v.title)}</strong>${v.lines.map((line,i)=>`<p${s.page==='result'&&i===0?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

function cygnus119Fascia(t){
 return `<div class="cygnus119-case"><div class="cygnus119-bezel"><div class="cygnus119-brand"><strong>Cygnus SmartNet</strong><span>SN-PRO 64</span></div><div class="lcd cygnus119-lcd" aria-label="Cygnus level 1 touchscreen"></div><div class="cygnus119-label"><i aria-hidden="true"></i><span>FINDR · Read-only practice</span></div></div><span class="cygnus119-lock" aria-hidden="true"></span><div class="cygnus119-photo">${modelPhoto(t)}</div><p class="cygnus119-notice"><a href="https://www.cygnus-systems.com/en-gb/resources/blog/product-recall-2607-0120-update-and-customer-information/" target="_blank" rel="noopener noreferrer">Recall notice for affected real panels</a></p></div><ul class="leds" hidden aria-hidden="true"></ul>`;
}
function cygnus119Screen(s,v){
 return `<div class="cygnus119-tabs" role="group" aria-label="Status tabs">${v.tabs.map(t=>`<button type="button" data-key="tab-${esc(t.id)}" aria-pressed="${t.id===s.tab}"${t.id===s.tab?' aria-current="true"':''}>${esc(t.label)} <span>(${t.count})</span></button>`).join('')}</div>
 <div class="cygnus119-header"><strong>${esc(v.title)}</strong><small>User Level 1</small></div>
 ${v.rows.length?`<div class="cygnus119-rows" role="list" aria-label="Current sample events">${v.rows.map(r=>`<article role="listitem"><strong>${esc(r.label)}</strong><p>${esc(r.where)} · ${esc(r.time)}</p></article>`).join('')}</div>`:`<p class="cygnus119-empty">${esc(v.lines[0])}</p>`}`;
}

function sprite118Fascia(t){
 const k=(id,g,n)=>`<button type="button" data-key="${id}" aria-label="${n}">${g}</button>`;
 return `<div class="sprite118-case"><div class="sprite118-monitor"><div class="lcd sprite118-lcd" aria-label="Dedicated Micros practice monitor"></div></div>
 <div class="sprite118-rack"><div class="sprite118-brand"><strong>Dedicated Micros</strong><span>Digital Sprite 2 · 16 way</span></div>
 <div class="sprite118-transport"><span aria-hidden="true">EVENT</span><span aria-hidden="true">COPY</span>${k('pause','Ⅱ','Pause')}${k('rewind','◀◀','Rewind / previous frame')}${k('play','▶','Play / Review')}${k('forward','▶▶','Fast forward / next frame')}${k('mode','MODE','Mode · leave playback')}</div>
 <div class="sprite118-channels" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i>${i+1}</i>`).join('')}</div>
 <div class="sprite118-photo">${modelPhoto(t)}</div></div></div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function sprite118Screen(v){
 const x=18+v.frame*4;
 const preview=v.preview?`<svg viewBox="0 0 160 70" role="img" aria-label="Generated test frame">
 <path fill="#234052" d="M0 0h160v70H0z"/><path fill="#365767" d="M0 45h160v25H0z"/><path fill="#81aab6" d="M22 14h28v19H22zm41 2h29v18H63zm43-2h31v18h-31z"/>
 <path stroke="#608593" d="M0 60h160"/><rect x="${x}" y="47" width="11" height="9" rx="2" fill="#ffda6e"/>
 </svg>`:'';
 return `<header><strong>${esc(v.title)}</strong><span id="sprite118-label">Offline demo</span></header>${preview}${v.lines.map((l,i)=>`<p${i===0&&v.preview?' class="sprite118-counter"':''}>${esc(l)}</p>`).join('')}`;
}

function bosch117Fascia(t){
 return `<div class="bosch117-case"><div class="bosch117-brand"><strong>BOSCH</strong><span>AVENAR PANEL 8000</span></div>
 <div class="bosch117-bezel"><div class="bosch117-lamps" aria-hidden="true">${Array.from({length:18},(_,i)=>`<i${i===0?' data-demo-power':''}></i>`).join('')}</div>
 <div class="lcd bosch117-lcd" aria-label="Bosch practice touchscreen"></div></div>
 <footer class="bosch117-nav"><button type="button" data-key="home">Home</button><button type="button" data-key="back">Back</button><small>FINDR · Offline practice</small></footer>
 <div class="bosch117-figure">${modelPhoto(t)}</div></div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function bosch117Screen(s,v){
 const k=(id,text,attrs='')=>`<button type="button" data-key="${id}" ${attrs}>${esc(text)}</button>`;
 const title=`<header><strong tabindex="-1" data-bosch117-heading>${esc(v.title)}</strong><span>Practice screen</span></header>`;
 if(s.page==='home')return title+`<div class="bosch117-options">${k('diagnostics','Diagnostics')}${k('maintenance','Maintenance')}</div>`;
 if(s.page==='diagnostics')return title+`<div class="bosch117-options">${k('modules','Modules')}${k('passport','Panel passport')}${k('history','History log')}</div><small>Element details and hardware tests: reference only.</small>`;
 if(s.page==='modules')return title+`<div class="bosch117-options">${k('by-number','By number')}</div>`;
 if(s.page==='module-list')return title+`<div class="bosch117-options">${v.modules.map(m=>k('slot-'+m.slot,m.slot+' · '+m.type)).join('')}</div>`;
 if(s.page==='module-menu')return title+`<div class="bosch117-options"><p>Slot ${esc(v.selected.slot)} · ${esc(v.selected.type)}</p>${k('module-status','Module status')}</div>`;
 if(s.page==='passport'||s.page==='module-status')return title+`<div class="bosch117-results" role="list" aria-label="Fictional diagnostic details">${v.report.map(([label,value])=>`<article role="listitem"><strong>${esc(label)}</strong><p>${esc(value)}</p></article>`).join('')}</div>`;
 if(s.page==='maintenance')return title+`<div class="bosch117-options">${k('history','History log')}</div>`;
 if(s.page==='filter')return title+`<div class="bosch117-options">${k('types','Event types')}${k('all','Show all · remove filter')}</div>`;
 if(s.page==='types')return title+`<div class="bosch117-options">${v.kinds.map(t=>k('kind-'+t.toLowerCase(),t,s.draft===t?'aria-current="true" aria-pressed="true"':'aria-pressed="false"')).join('')}</div><div class="bosch117-bar">${k('show','Show in history log',s.draft?'':'disabled')}</div>`;
 return title+`<div class="bosch117-results" role="list" aria-label="Fictional historical messages">${v.rows.map(r=>`<article role="listitem"><strong>${esc(r.id)} · ${esc(r.at)} · ${esc(r.type)}</strong><p>${esc(r.label)}</p><small>${esc(r.element)}</small></article>`).join('')}</div>
 <div class="bosch117-bar">${k('change','Change filter',s.active?'class="filter-active" aria-label="Change filter, active filter '+esc(s.active)+'"':'')}${s.active?`<span>Filter: ${esc(s.active)}</span>`:''}</div>`;
}

function aip116Fascia(t){
  const k=(id,txt,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${txt}</button>`;
  const pad=[1,2,3,'up',4,5,6,'down',7,8,9,'cancel','*',0,'#','bell'].map(x=>{
    if(typeof x==='number')return k('digit-'+x,x,'Key '+x);
    if(x==='up')return k('up','△','Back search');
    if(x==='down')return k('down','▽','Forward search');
    if(x==='cancel')return k('cancel','×','Cancel');
    return `<span aria-hidden="true">${x==='bell'?'•':x}</span>`;
  }).join('');
  return `<div class="aip116-case"><div class="aip116-brand"><strong>AIPHONE</strong><span>GT-DMB-N</span></div>
    <div class="aip116-lens" aria-hidden="true"><i></i></div>
    <div class="aip116-panel"><div class="lcd aip116-lcd" aria-label="Aiphone directory LCD"></div><span class="aip116-speaker" aria-hidden="true"></span></div>
    <div class="aip116-pad">${pad}</div>
    <small>FINDR · Sample directory</small><div class="aip116-photo">${modelPhoto(t)}</div>
  </div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function aip116Screen(s,v){
  return `<strong>${esc(v.title)}</strong>${v.lines.map(l=>`<p${l===v.current?' aria-current="true"':''}>${esc(l)}</p>`).join('')}`;
}

function ampac115Fascia(t){
  const k=(id,text,name)=>`<button type="button" data-key="${id}" aria-label="${name}">${text}</button>`;
  return `<div class="ampac115-case"><div class="ampac115-top"><strong>FIREFINDER PLUS</strong><span>EN54 · AMPAC</span></div>
    <div class="ampac115-bezel">
      <div class="ampac115-signals" aria-hidden="true"><span>FIRE</span><span>FAULT</span><span>DISABLED</span></div>
      <div class="lcd ampac115-lcd" aria-label="FireFinder PLUS 8-line LCD"></div>
      <div class="ampac115-signals" aria-hidden="true"><span>POWER</span><span>SYSTEM FAULT</span><span>TEST</span></div>
    </div>
    <div class="ampac115-controls"><div class="ampac115-step">${k('previous','◀ Previous','Previous entry')}${k('next','Next ▶','Next entry')}</div>
    <div class="ampac115-pad">${[1,2,3,4,5,6,7,8,9,null,0,null].map((n,i)=>{
      const id='digit-'+n, name={'digit-0':'0 · Alarm history','digit-1':'1 · Fault history','digit-3':'3 · System history'}[id];
      return name?k(id,n,name):n===null?'<span aria-hidden="true"></span>':`<span aria-hidden="true">${n}</span>`;
    }).join('')}</div>${k('back','Menu','Back to sample log menu')}</div>
    <small>FINDR · Read-only practice</small><div class="ampac115-photo">${modelPhoto(t)}</div>
  </div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function ampac115Screen(s,v){
  return `<strong>${esc(v.title)}</strong>${v.lines.map((label,i)=>`<p${s.name&&i===1?' aria-current="true"':''}>${esc(label)}</p>`).join('')}`;
}

function zeta114Fascia(t){
  return `<div class="zeta114-cabinet">
    <div class="zeta114-rim"><div class="zeta114-brand">SMART CONNECT MULTILOOP <small>SMART10/64</small></div>
      <div class="lcd zeta114-lcd" aria-label="Zeta practice touchscreen"></div>
      <div class="zeta114-ledbank" aria-hidden="true">${Array.from({length:64},(_,i)=>`<i>${i+1}</i>`).join('')}</div>
    </div><span class="zeta114-lock" aria-hidden="true"></span>${modelPhoto(t)}
  </div><ul class="leds" aria-hidden="true" hidden></ul>`;
}
function zeta114Screen(s,v){
  const title=`<header><strong tabindex="-1" data-zeta114-heading>${esc(v.title)}</strong><span>Practice screen</span></header>`;
  const k=(id,label,off=false)=>`<button type="button" data-key="${id}"${off?' disabled':''}>${esc(label)}</button>`;
  if(s.page==='standby')return title+`<p>FINDR sample history</p>${s.role==='user'?k('practice-user','User menu'):'<small>Select User mode above to open the sample menu.</small>'}`;
  if(s.page==='user')return title+`<div class="zeta114-icons">${['Zone','Devices','Log','Local I/O','Indicators','Delays','Alarm Group'].map((x,i)=>i===2?`<button type="button" data-key="log" aria-current="true"><span aria-hidden="true">▤</span>Log</button>`:`<div aria-hidden="true"><span>◇</span>${x}</div>`).join('')}</div><div class="zeta114-nav">${k('back','Back')}</div>`;
  if(s.details)return title+`<article class="zeta114-detail"><b>${esc(v.entry.label)}</b><p>${esc(v.entry.detail)}</p></article><div class="zeta114-nav">${k('back','Back')}</div>`;
  return title+`<div class="zeta114-events">${v.visible.map(r=>`<article data-type="${esc(r.type)}"${r.number===v.entry.number?' aria-current="true"':''}><b>${esc(r.number)}</b><div><strong>${esc(r.at)} · ${esc(r.type)}</strong><p>${esc(r.label)}</p></div></article>`).join('')}</div>${v.entry.expand?k('event-details','More information'):''}<div class="zeta114-nav">${k('back','Back')}${k('up','↑ Previous',s.selected===0)}${k('down','↓ Next',s.selected===3)}</div>`;
}

function dahua113Fascia(t){
  return `<div class="dahua113-case"><div class="dahua113-console"><div class="dahua113-lcd lcd" data-lcd aria-live="polite"></div></div><div class="dahua113-device">${modelPhoto(t)}<span>Compact HS front · family reference</span></div><ul class="leds" hidden aria-hidden="true"></ul></div>`;
}
function dahua113Screen(s,v){
  const b=(k,l,attrs='')=>`<button type="button" data-key="${k}" ${attrs}>${esc(l)}</button>`;
  const head=`<header><strong tabindex="-1" data-dahua113-heading>${esc(v.title)}</strong><small>Offline training</small></header>`;
  if(s.page==='home')return head+`<div class="dahua113-nav">${b('maintenance','Maintenance')}</div>`;
  if(s.page==='maintenance')return head+`<div class="dahua113-nav">${b('home','Main Menu')}${b('log','Log')}</div>`;
  const select=(f,pairs)=>`<label>${f==='type'?'Type':'Period'}<select aria-label="${f==='type'?'Type':'Period'}" data-dahua113-field="${f}">${pairs.map(([id,label])=>`<option value="${id}" ${s.draft[f]===id?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`;
  const results=v.rows.length?`<div class="dahua113-rows" role="group" aria-label="Log results"><div class="dahua113-columns" aria-hidden="true"><span>#</span><span>Time</span><span>Type</span></div>${v.rows.map((r,i)=>`<button type="button" data-key="row-${r.id}" aria-pressed="${s.selected===r.id}" ${s.selected===r.id?'aria-current="true"':''}><span>${i+1}</span><span>${esc(r.at)}</span><span>${esc(r.typeName)}</span></button>`).join('')}</div>`:`<p role="status">${esc(v.lines[0])}</p>`;
  const index=v.rows.findIndex(r=>r.id===s.selected);
  const details=s.detail&&v.focus?`<section class="dahua113-details" aria-label="Log details"><strong>Log details</strong><p>${esc(v.focus.at)} · ${esc(v.focus.typeName)}</p><p>${esc(v.focus.what)}</p><div class="dahua113-nav">${b('previous','Previous',index<=0?'disabled':'')}${b('next','Next',index===v.rows.length-1?'disabled':'')}${b('close-details','Close details')}</div></section>`:'';
  return head+`<div class="dahua113-nav">${b('home','Main Menu')}</div><div class="dahua113-filters">${select('type',v.types)}${select('period',v.periods)}${b('search','Search')}</div>${results}<div class="dahua113-nav">${b('details','Details',v.focus?'':'disabled')}</div>${details}`;
}

function fc112Fascia(){
  const k=(id,glyph,name)=>`<button type="button" data-key="${id}" aria-label="${esc(name)}">${glyph}</button>`;
  const digits=Array.from({length:9},(_,i)=>i<7?k('key-'+(i+1),i+1,'Key '+(i+1)):`<span aria-hidden="true">${i+1}</span>`).join('');
  return `<div class="fc112-case" tabindex="0" aria-label="FireClass FC501 panel cabinet">
    <div class="fc112-face">
      <div class="lcd fc112-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="fc112-inert" aria-label="Other panel controls are inactive">${'<i aria-hidden="true"></i>'.repeat(8)}</div>
      <div class="fc112-panel"><div class="fc112-legend" aria-label="Status indicators"><span><i class="fc112-power"></i>Power</span><span><i data-fc112-fault data-active="false"></i>Fault</span><span><i></i>Warning</span><span><i></i>Alarm</span></div>
      <div class="fc112-num" role="group" aria-label="Number keys for historical filters">${digits}<span class="fc112-zero" aria-hidden="true">0</span></div>
      <div class="fc112-nav" role="group" aria-label="Event Log navigation">${k('up','↑','Up')}${k('left','←','Left')}${k('right','→','Right')}${k('down','↓','Down')}${k('escape','Esc','Escape')}</div></div>
    </div><div class="fc112-mark"><b>FireClass</b><span>FC501</span></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function fc112Screen(s){
  return `<strong>${esc(s.title)}</strong>${s.lines.map((l,i)=>`<p${i===s.selectedRow?' aria-current="true"':''}>${esc(l)}</p>`).join('')}`;
}

function ems111Fascia(){
  const k=(id,glyph,name)=>`<button type="button" data-key="${id}" aria-label="${esc(name)}">${glyph}</button>`;
  const bank=label=>`<div class="ems111-bank" aria-label="${esc(label)}"><b>${esc(label)}</b><div>${Array.from({length:16},(_,i)=>`<span><i aria-hidden="true"></i>${i+1}</span>`).join('')}</div></div>`;
  return `<div class="ems111-case" tabindex="0" aria-label="EMS SmartCell wireless fire control panel"><div class="ems111-face">
    <div class="ems111-wordmark">SmartCell</div>
    ${bank('Fire zones')}${bank('Information zones')}
    <div class="ems111-readout"><div class="ems111-indicators" aria-label="Current status indications"><span><i class="ems111-power"></i>Power</span><span><i data-ems111-fault data-active="false"></i>General fault</span><span><i></i>In test</span></div>
      <div class="lcd ems111-lcd" role="status" aria-live="polite" aria-atomic="true"></div></div>
    <div class="ems111-bottom"><div class="ems111-inert" aria-label="Live panel controls are inactive"><i></i><i></i><i></i><small>Reference only</small></div>
    <div class="ems111-nav" role="group" aria-label="SmartCell numbered navigation">
      ${k('one','1 ↑','1 · Up')}${k('four','4 ←','4 · Back')}${k('select','✓','Select')}${k('two','2 →','2 · View current events')}${k('three','3 ↓','3 · Down')}
    </div></div><b class="ems111-brand">EMS</b></div></div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function ems111Screen(s){
  return `<strong>${esc(s.title)}</strong>${s.lines.map((line,i)=>`<p${i===s.selectedRow?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

function gfe110Fascia(){
  const zones=Array.from({length:16},(_,i)=>`<i><span></span>${i+1}</i>`).join('');
  return `<div class="gfe110-case" tabindex="0" aria-label="Global Fire Equipment JUNIOR V4 cabinet">
    <div class="gfe110-face">
      <div class="gfe110-status" aria-label="Reference indicators"><b>Status</b>${['Fire','Fault','Pre-alarm','Test','Disabled','System On'].map(x=>`<span><i class="${x==='System On'?'gfe110-power':''}"></i>${esc(x)}</span>`).join('')}</div>
      <div class="gfe110-center"><div class="gfe110-zones" aria-label="Numbered zone indicators">${zones}</div><div class="gfe110-title">JUNIOR <small>FIRE ALARM CONTROL PANEL</small></div>
        <div class="lcd gfe110-lcd" role="status" aria-live="polite" aria-atomic="true"></div></div>
      <div class="gfe110-queue" aria-label="Queue review buttons are reference only"><b>Queue review</b><span>Fire</span><span>Fault</span><span>Test</span><span>Disabled</span></div>
      <div class="gfe110-keys" role="group" aria-label="Historic Log navigation"><span aria-hidden="true">▲</span><button type="button" data-key="back" aria-label="Escape">Esc</button><button type="button" data-key="enter" aria-label="Enter">Enter</button><span aria-hidden="true">▼</span></div>
      <div class="gfe110-static" aria-label="Other controls are inactive"><i></i><i></i><i></i><span>Reference controls</span></div>
    </div>
    <b class="gfe110-brand">GLOBAL FIRE EQUIPMENT</b>
  </div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function gfe110Screen(s){
  return `<strong>${esc(s.title)}</strong>${s.lines.map((l,i)=>`<p${i===s.selectedRow?' aria-current="true"':''}>${esc(l)}</p>`).join('')}`;
}

function spc109Fascia(){
  const inert=(x,cl='')=>`<span class="${cl}" aria-hidden="true">${x}</span>`;
  return `<div class="spc109-case" tabindex="0" aria-label="Vanderbilt SPC Comfort keypad">
    <div class="spc109-display"><div class="spc109-indicators" aria-hidden="true"><i>i</i><i>◇</i><i>●</i><i>△</i><i>◉</i></div>
      <div class="lcd spc109-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
    </div>
    <div class="spc109-soft" role="group" aria-label="Training soft keys"><button type="button" data-key="exit">Back</button><span></span><span></span><button type="button" data-key="select">Select</button></div>
    <div class="spc109-nav" aria-hidden="true">${inert('?','hint')}<div class="spc109-dpad">${['▲','◀','▶','▼'].map(x=>inert(x)).join('')}</div>${inert('↵','return')}${inert('×','cross')}</div>
    <div class="spc109-digits" aria-label="Numeric keys shown for recognition only">${['1','2','3','4','5','6','7','8','9','*','0','#'].map(x=>inert(x)).join('')}</div>
    <div class="spc109-brand">VANDERBILT</div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function spc109Screen(s,state){
  const keys=state.page==='menu'?['','Select']:state.page==='history'?['Back','']:['',''];
  return `<strong>${esc(s.title)}</strong>${s.lines.filter((l,i)=>i!==0||l!==s.title).map((line,i)=>`<p${i===s.selectedRow?' aria-current="true"':''}>${esc(line)}</p>`).join('')}<div class="spc109-labels" aria-hidden="true"><span>${keys[0]}</span><span>${keys[1]}</span></div>`;
}

function hoch108Fascia(){
  const k=(id,glyph,label)=>`<button type="button" data-key="${id}" aria-label="${esc(label)}">${glyph}</button>`;
  const leds=['Alarm','AC Power On','Pre-Alarm','On Test','More Events','General Trouble','Supervisory','NAC Trouble'];
  return `<div class="hoch108-case" tabindex="0" aria-label="Hochiki FireNET Plus 1127 cabinet">
    <div class="hoch108-face"><div class="hoch108-leds" role="list" aria-label="Face indicators">${leds.map(label=>`<span role="listitem"><i class="${label==='AC Power On'?'hoch108-power':''}"></i>${esc(label)}</span>`).join('')}</div>
    <div class="lcd hoch108-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
    <div class="hoch108-keys" role="group" aria-label="Read-only menu navigation">${k('up','▲','Up')}${k('left','&larr;','Left / back')}${k('right','&rarr;','Right / select')}${k('down','▼','Down')}${k('exit','Exit','Exit')}</div>
    <div class="hoch108-inert" aria-label="Further panel controls are reference only"><span>Additional controls are inactive</span>${'<i aria-hidden="true"></i>'.repeat(8)}</div></div>
    <div class="hoch108-brand"><b>FireNET Plus</b><span>HOCHIKI</span></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function hoch108Screen(s){
  return `<strong>${esc(s.title)}</strong>${s.lines.map((line,i)=>`<p${i===s.selectedRow?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

function hik107Fascia(){
  return `<div class="hik107-case" aria-label="Hikvision DVR with local Playback console">
    <div class="hik107-console"><div class="hik107-top"><strong>HIKVISION</strong><small>OFFLINE TRAINING</small></div><div class="lcd hik107-lcd" aria-label="DVR practice screen"></div></div>
    <div class="hik107-rack" aria-hidden="true"><b>HIKVISION</b><i></i><i></i><i></i><span></span></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function hik107Screen(state,s){
  const btn=(key,label,selected=false)=>`<button type="button" data-key="${key}"${selected?' aria-current="true"':''}>${esc(label)}</button>`;
  const nav=`<nav aria-label="DVR views">${btn('home','Local DVR demo',state.page==='home')}${btn('playback','Playback',state.page==='playback')}</nav>`;
  if(state.page==='home')return nav+`<section class="hik107-standby"><h2>Local DVR demo</h2><p>Open Playback to browse synthetic examples.</p></section>`;
  const select=(key,values,label)=>`<label>${esc(label)}<select data-hik107-field="${key}">${values.map(([id,name])=>`<option value="${esc(id)}"${state[key]===id?' selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
  const pose=15+((state.minute*13)%68);
  const shade={1:'#263951',2:'#264752',3:'#34405f'}[state.channel]||'#263951';
  const ranges=s.segments.map(r=>`<i style="inset-inline-start:${(r.start-600)*100/60}%;width:${(r.stop-r.start)*100/60}%"></i>`).join('');
  const frame=s.hasFrame?`<svg viewBox="0 0 160 82" aria-hidden="true"><path fill="${shade}" d="M0 0h160v82H0z"/><path fill="#41556d" d="M72 26h34v32H72z"/><path fill="#34455c" d="m0 76 72-22h34l54 22v6H0z"/><path fill="#182b46" d="m0 0 72 26v28L0 76zm160 0-54 26v28l54 22z"/><path fill="#617080" d="M${pose} 60h15v9h-15z"/></svg><span>Synthetic preview frame</span>`:'<span>No sample recording at this time</span>';
  return nav+`<section class="hik107-playback"><h2>Playback</h2><div class="hik107-pickers">${select('channel',s.channels,'Camera')}${select('day',s.days,'Date')}</div><div class="hik107-preview" role="status">${frame}<time>${esc(s.at)}</time></div><div class="hik107-timeline"><label>Practice timeline <input type="range" min="600" max="660" step="1" value="${state.minute}" aria-valuetext="${esc(s.at)}" data-hik107-field="minute"></label><div class="hik107-timebar" aria-hidden="true">${ranges}</div><div aria-label="Fictional recording ranges">${s.segments.map((r,i)=>btn('clip-'+i,r.label,state.minute>=r.start&&state.minute<=r.stop)).join('')||'<small>No sample recordings for this date and camera.</small>'}</div></div></section>`;
}

function axis106Fascia(){
  return `<div class="axis106-case" aria-label="AXIS A1001 controller and local demo browser">
    <div class="axis106-enclosure" aria-hidden="true"><i></i><b>AXIS</b><small>A1001</small></div>
    <section class="axis106-app" aria-label="Fictional AXIS Entry Manager">
      <div class="axis106-top"><strong>AXIS Entry Manager</strong><span>OFFLINE DEMO</span></div>
      <div class="lcd axis106-lcd" aria-label="Entry Manager practice screen"></div>
    </section>
  </div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function axis106Screen(state,s){
  const k=(id,name,on)=>`<button type="button" data-key="${id}"${on?' aria-current="page"':''}>${esc(name)}</button>`;
  const nav=`<nav class="axis106-tabs" aria-label="Entry Manager views">${k('overview','Overview',state.page==='overview')}${k('event-log','Event Log',state.page==='event-log')}</nav>`;
  if(state.page==='overview')return nav+`<section class="axis106-overview"><h2>${esc(s.title)}</h2><dl><dt>Controller</dt><dd>Demo A1001</dd><dt>Mode</dt><dd>Offline training fixture</dd></dl></section>`;
  const option=(field,values,title)=>`<label>${esc(title)}<select data-axis106-field="${field}">${values.map(([id,name])=>`<option value="${esc(id)}"${state.draft[field]===id?' selected':''}>${esc(name)}</option>`).join('')}</select></label>`;
  const rows=s.rows.map(r=>`<li><button type="button" class="axis106-row" data-key="event-${esc(r.id)}" aria-expanded="${s.selected===r.id}"${s.selected===r.id?' aria-current="true"':''}><time>${esc(r.time)}</time><span>${esc(r.doorName)}</span><strong>${esc(r.topicName)}</strong><i aria-hidden="true">${s.selected===r.id?'−':'+'}</i></button>${s.selected===r.id?`<p class="axis106-detail">${esc(r.detail)}</p>`:''}</li>`).join('');
  return nav+`<section class="axis106-log"><h2>${esc(s.title)}</h2><div class="axis106-filters">${option('door',s.doors,'Door & floor')}${option('topic',s.topics,'Topic')}${k('apply','Apply filters')}</div><p class="axis106-tally" role="status">${s.rows.length} sample events</p>${rows?`<ul class="axis106-events">${rows}</ul>`:'<p>No matching sample events</p>'}</section>`;
}

function simplex105Fascia(){
  const side='<span class="se105-soft" aria-hidden="true"><i></i><b></b></span>'.repeat(7);
  return `<div class="se105-case" tabindex="0" aria-label="Simplex 4100ES with Color ES Touch Screen Display"><div class="se105-upper">
    <div class="se105-face"><div class="lcd se105-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
    <div class="se105-indicators" aria-label="Panel indicator positions"><span>FIRE</span><span>PRI2</span><span>SUPV</span><span>TRBL</span><span class="se105-power">● Power</span></div></div>
    <div class="se105-side" aria-label="Site-specific programmable keys, reference only">${side}</div>
  </div><div class="se105-brand"><b>Simplex</b><strong>4100ES</strong></div>
  <div class="se105-lower" aria-hidden="true">Fire Control</div></div><ul class="leds" role="list" aria-label="Simulated indicators" hidden></ul>`;
}
function simplex105Screen(s){
  const k=(id,name,selected=false)=>`<button type="button" data-key="${id}"${selected?' aria-current="true"':''}>${esc(name)}</button>`;
  const main=s.menu?`<div class="se105-menu">${s.lines.map((label,i)=>k('reference-'+i,label,i===s.selectedRow)).join('')}</div>`:
    s.sample?`<ul class="se105-activity">${s.rows.map(r=>`<li><strong>${esc(r.kind)}</strong><span>${esc(r.name)}</span><time>${esc(r.time)}</time></li>`).join('')}</ul>`:
    '<p class="se105-normal">Simplex</p>';
  return `<span class="s98-sr">${esc(s.title)}</span><div class="se105-status">${s.sample?'FICTIONAL ACTIVITY':'SYSTEM IS NORMAL'}</div>
  <div class="se105-main">${s.menu?'<strong>Main Menu</strong>':''}${main}</div>
  <div class="se105-actions"><div class="se105-counts">${s.counters.map(([label,n])=>`<span>${esc(label)} <b>${n}</b></span>`).join('')}</div><nav aria-label="Read-only display navigation">${k('menu','Menu')}${k('home','Home')}</nav></div>`;
}

function careAssistFascia() {
  const key=(id,text,name)=>`<button type="button" class="care104-key care104-${id}" data-key="${id}" aria-label="${esc(name)}">${text}</button>`;
  return `<div class="care104-case" tabindex="0" aria-label="Tunstall CareAssist portable receiver">
    <div class="care104-bezel"><strong class="care104-brand">Tunstall</strong>
      <div class="lcd care104-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
    </div><div class="care104-pad" role="group" aria-label="CareAssist receiver keys">
      ${key('up','▲','Up')}${key('right','▶','Next history event')}${key('down','▼','Down')}
      <span class="care104-key care104-left" aria-label="Left, reference only">◀</span>
      ${key('select','<u>SELECT</u><small aria-hidden="true">⏻</small>','Select')}
    </div></div><ul class="leds" role="list" aria-label="Simulated indications" hidden></ul>`;
}
function careAssistScreen(s) {
  return `<span class="s98-sr">${esc(s.title)}</span>`+s.lines.map((line,i)=>`<p${i===s.selectedRow?' aria-current="true"':''}>${esc(line)}</p>`).join('');
}

function cf3000Fascia(){
  const zones=Array.from({length:96},(_,i)=>`<i data-cf3-zone="${i+1}">${i+1}</i>`).join('');
  return `<div class="cf3-case" tabindex="0" aria-label="Eaton Cooper CF3000 panel">
    <div class="cf3-inner">
      <div class="cf3-brand">EATON <span>COOPER</span></div>
      <div class="cf3-fascia">
        <div class="cf3-ledbank" aria-hidden="true">
          <div class="cf3-general">${['Power On','Fire','General Fault'].map(label=>`<span><i data-cf3-lamp="${label}"></i>${label}</span>`).join('')}</div>
          <b>Zones</b><div class="cf3-zones">${zones}</div>
        </div>
        <div class="lcd cf3-lcd" aria-label="CF3000 read-only touchscreen"></div>
      </div>
      <footer>CF3000 <span>INTELLIGENT ADDRESSABLE</span></footer>
    </div>
    <div class="cf3-side" aria-hidden="true"><i></i><span></span></div>
  </div><ul class="leds" role="list" aria-label="Simulated panel indicators"></ul>`;
}

function cf3000Screen(state,screen){
  const key=(id,label,selected=false)=>`<button type="button" data-key="${id}"${selected?' aria-current="true"':''}>${esc(label)}</button>`;
  const status=state.screen==='status';
  const log=state.screen==='log';
  const rows=screen.rows.map(row=>`<li>${key('row-'+row.id,`${row.time} · ${row.point}`,screen.selected?.id===row.id)}</li>`).join('');
  return `<div class="cf3-header">
    ${key('status-tab','Status',status)}<span>Fire 0</span><span>Pre Alarm 0</span>
    ${key('faults-tab','Faults '+screen.total,state.screen==='faults')}
  </div>
  <div class="cf3-window"><div class="cf3-main">
    <strong>${esc(screen.title)}</strong>
    ${log?`<div class="cf3-filters">${key('newest','Newest',state.newest)}${key('oldest','Oldest',!state.newest)}${key('all','All',state.filter==='all')}${key('fault','Fault',state.filter==='fault')}${key('restore','Restore',state.filter==='restore')}</div>`:''}
    ${status?`<div class="cf3-status-lines">${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>`:`<ul class="cf3-rows" aria-label="Read-only event list">${rows}</ul>${rows?'':'<p>No sample faults</p>'}${screen.selected?`<p class="cf3-detail" role="status">${screen.selected.zone!==null?'Zone '+screen.selected.zone+' · ':''}${esc(screen.selected.detail)}</p>`:''}`}
  </div><div class="cf3-arrows" role="group" aria-label="Scroll through list">${key('up','▲')}${key('down','▼')}</div></div>`;
}

function exgoFascia(){
  return `<div class="exgo-case" tabindex="0" aria-label="Advanced ExGo EX-3001 read-only status illustrator">
    <div class="exgo-face">
      <div class="lcd exgo-lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <div class="exgo-nav" role="group" aria-label="Read-only scroll keys">
        <button type="button" data-key="up" aria-label="Scroll up">▲</button><span aria-hidden="true">○</span>
        <button type="button" data-key="down" aria-label="Scroll down">▼</button>
      </div>
      <div class="exgo-guard" aria-hidden="true"></div>
      <div class="exgo-lamps" aria-hidden="true">${['Fire','General Fault','Power'].map(label=>`<span><i data-exgo-lamp="${label}"></i>${label}</span>`).join('')}</div>
      <div class="exgo-keypad" aria-hidden="true">${Array.from({length:12},()=>'<span></span>').join('')}</div>
      <div class="exgo-legend" aria-hidden="true"><b>ExGo</b><span>EX-3001</span></div>
    </div>
    <div class="exgo-frame" aria-hidden="true">Advanced <b>EX-3001</b></div>
  </div><ul class="leds" role="list" aria-label="Simulated ExGo status indicators"></ul>`;
}

function exgoScreen(screen){
  const lines=screen.display||screen.lines;
  const active=screen.row??(screen.current?lines.length-1:-1);
  return `<span class="s98-sr">${esc(screen.title)}</span>${lines.map((line,i)=>`<p${i===active?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

function net2PlusFascia(){
  const bank=(pos,n)=>`<span class="pax-term pax-${pos}" aria-hidden="true">${Array.from({length:n},()=>'<i></i>').join('')}</span>`;
  const lamps=['Power','OK','Server Connected','Server Link','Rx','Tx'];
  return `<div class="pax-plus" role="img" aria-label="Paxton Net2 Plus yellow controller board">
    ${bank('top',6)}${bank('left',16)}${bank('right',16)}${bank('bottom',5)}
    <div class="pax-plate" aria-hidden="true"><strong><i></i> Paxton <b>Net2 Plus</b></strong><span class="pax-card">682-493<br>DEMO CONTROLLER</span>
      ${lamps.map((label,i)=>`<span class="pax-lamp-tag pax-lamp-${i}"><i data-pax-lamp="${i}"></i>${label}</span>`).join('')}
      <span class="pax-port"></span><span class="pax-bolt"></span><span class="pax-bolt pax-bolt-lower"></span>
    </div>
  </div>
  <div class="lcd pax-desktop" aria-label="Net2 training exercise"></div>
  <ul class="leds" role="list" aria-label="Simulated controller indicators"></ul>`;
}

function net2NanoFascia(){
  const holes=n=>Array.from({length:n},()=>'<i></i>').join('');
  return `<div class="pax-nano-shell">
    <div class="pax-nano" role="img" aria-label="Paxton Net2 Nano cabinet with yellow wireless controller">
      <div class="nano-internal" id="nano-board-view" aria-hidden="true"><div class="nano-board">
        <div class="nano-term nano-term-left">${holes(8)}</div><div class="nano-term nano-term-right">${holes(12)}</div>
        <span class="nano-id">654-772<br>DEMO</span>
        <span class="nano-lamp nano-power"><i data-nano-lamp="0"></i>12V</span>
        <span class="nano-lamp nano-ok"><i data-nano-lamp="1"></i>OK</span>
        <span class="nano-lamp nano-air"><i data-nano-lamp="2"></i>Net2Air</span>
        <strong>Paxton | Net2 Nano</strong>
      </div><div class="nano-psu"><i></i><i></i><i></i><i></i><i></i></div><div class="nano-bay"></div></div>
      <div class="nano-cover" hidden aria-hidden="true"><b>▼</b><span>Paxton</span></div>
    </div>
    <button type="button" class="nano-toggle" data-key="cover-view" aria-controls="nano-board-view" aria-expanded="true">Show cabinet exterior</button>
  </div>
  <div class="lcd pax-desktop" aria-label="Net2 training exercise"></div>
  <ul class="leds" role="list" aria-label="Simulated Nano indicators"></ul>`;
}

function net2EventsScreen(state,screen){
  if(screen.registration){
    const r=screen.registration, type=r.nano?'Net2 Nano':'Net2 Plus';
    return `<div class="pax-bar"><strong>Doors</strong><span>Fictional training</span><button type="button" data-key="doors-back">Back</button></div>
    <div class="pax-filters">${r.nano?`<button type="button" data-key="sample-present-token"${r.bound?' disabled':''}>Present demo token</button>`:
      `<button type="button" data-key="sample-detect"${r.registered?' disabled':''}>Detect</button>`}</div>
    <p class="pax-count" role="status">${esc(r.description)}</p>
    <div class="pax-results" role="region" aria-label="Net2 sample controllers" tabindex="0"><table><thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Status</th></tr></thead>
      <tbody>${r.registered?`<tr${r.selected?' aria-current="true"':''}><td><button type="button" data-key="select-demo-controller">Training door</button></td><td>${type}</td><td>${r.nano?'Bound · Fictional':'Detected · Fictional'}</td></tr>`:
        '<tr><td colspan="3">No sample controller registered</td></tr>'}</tbody></table></div>
    ${r.confirm?`<p class="pax-selected">Remove only the sample record? No real device or door changes.</p><div class="pax-filters"><button type="button" data-key="remove-no">Cancel</button><button type="button" data-key="remove-yes">Confirm sample removal</button></div>`:
      r.canDelete?`<div class="pax-filters"><button type="button" data-key="remove-request">Remove sample controller</button></div>`:''}`;
  }
  if(!screen.events)return `<div class="pax-status"><strong>${esc(screen.title)}</strong>${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>`;
  const {rows,doors,count,current,columns,types,filtered,order,activeType}=screen.events;
  return `<div class="pax-bar"><strong>Events</strong><span>Read-only sample</span><button type="button" data-key="events-back">Back</button></div>
  <div class="pax-filters"><label>Search events<input type="search" data-pax-field="keyword" value="${esc(state.keyword)}" maxlength="80" autocomplete="off"></label>
    <button type="button" data-key="events-search">Search</button><button type="button" data-key="events-clear">Clear</button><button type="button" data-key="events-extend" aria-expanded="${state.advanced}">Extend View</button>
    <label>Door<select aria-label="Door" data-pax-field="door">${doors.map(([id,label])=>`<option value="${id}"${id===state.door?' selected':''}>${label}</option>`).join('')}</select></label></div>
  ${state.advanced?`<div class="pax-filters pax-advanced" aria-label="Advanced search"><label>Event type<select aria-label="Event type" data-pax-field="type">${types.map(([id,label])=>`<option value="${esc(id)}"${id===state.eventType?' selected':''}>${esc(label)}</option>`).join('')}</select></label><p>Press Search to apply.</p></div>`:''}
  <p class="pax-count" role="status">${esc(count)} · ${esc(order)}${filtered?' · Events filtered':''}${activeType!=='all'?' · '+esc(activeType):''}</p>
  ${rows.length?'':'<p class="pax-empty">No matching sample events.</p>'}
  <div class="pax-results" role="region" tabindex="0" aria-label="Net2 sample events"><table>
    <thead><tr>${columns.map(([id,label])=>`<th scope="col"${state.sort===id?' aria-sort="'+state.direction+'"':''}><button type="button" data-key="event-sort=${id}">${label}${state.sort===id?`<span aria-hidden="true"> ${state.direction==='ascending'?'↑':'↓'}</span>`:''}</button></th>`).join('')}</tr></thead>
    <tbody>${rows.map(row=>`<tr${row.id===state.selected?' aria-current="true"':''}><td><button type="button" data-key="event-row=${row.id}" aria-label="Select ${esc(row.where)} event at ${row.time}">12 Sep ${row.time}</button></td><td>${esc(row.user)}</td><td>${esc(row.where)}</td><td>${esc(row.event)}</td><td>${esc(row.details)}</td></tr>`).join('')}</tbody>
  </table></div><p class="pax-selected" role="status">${esc(current)}</p>`;
}

function comelit125Fascia(){
  return `<div class="co125-rack" role="img" aria-label="Comelit IPNVR125A rack front with Power and Link indicators">
    <div class="co125-ear" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="co125-face" aria-hidden="true"><div class="co125-curve"></div><div class="co125-recess">
      <span>ON/OFF<i></i></span><span>POWER<i class="co125-power"></i></span>
      <span>RESET<i></i></span><span>LINK<i class="co125-link"></i></span><b></b>
    </div></div>
    <div class="co125-ear" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  </div>
  <div class="co125-monitor"><div class="lcd co125-screen" aria-label="Comelit simulated monitor"></div></div>
  <ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}

function comelit125Screen(state,screen){
  const panes=[['device-log','Device Log'],['stream','Stream Info.'],['storage','HDD Setting']];
  if(state.role==='admin')panes.push(['channels','IP Channel Setting']);
  const nav=panes.map(([id,label])=>`<button type="button" data-key="${id}"${state.screen===id?' aria-current="page"':''}>${label}</button>`).join('');
  const select=(id,options,value)=>`<select data-co125-field="${id}">${options.map(([key,label])=>`<option value="${key}"${key===value?' selected':''}>${label}</option>`).join('')}</select>`;
  const dt=id=>`<input type="datetime-local" data-co125-field="${id}" value="${esc(state[id])}">`;
  const ch=screen.channelEditor;
  const results=ch?`<div class="co125-readout"><h3>Channel menu</h3>
    <button type="button" data-key="ipc-channel-select" aria-pressed="${ch.channelSelected}"${ch.camera?'':' disabled'}>CH 3 · ${ch.camera?'Fictional workshop camera':'Empty'}</button>
    <button type="button" data-key="ipc-delete"${ch.camera&&ch.channelSelected?'':' disabled'}>Delete</button>
    <h3>Search menu</h3><button type="button" data-key="ipc-search">Search</button>
    ${ch.found?`<button type="button" data-key="ipc-found-select" aria-pressed="${ch.searchSelected}"${ch.camera?' disabled':''}>Fictional workshop camera</button>
      <button type="button" data-key="ipc-save"${ch.searchSelected?'':' disabled'}>Save</button>`:''}
    <p role="status">${ch.searchSelected?'Demo camera marked for CH 3; select Save.':ch.camera?'Fictional camera registered.':'No camera is connected.'}</p></div>`
    :state.screen==='device-log'?`<div class="co125-fields">
      <label>Main Type of Log${select('type',Object.entries(screen.types),state.filter)}</label>
      <label>Sub Type${select('sub',state.filter==='exception'?[['all','All'],['video','Video lost']]:[['all','All']],state.sub)}</label>
      <label>From${dt('from')}</label><label>To${dt('to')}</label>
      <button type="button" data-key="search">Search</button>
    </div>
    <p class="co125-count" role="status">${esc(screen.error||screen.lines[1])}</p>
    <div class="co125-results" role="region" aria-label="Search results" tabindex="0"><table>
      <thead><tr><th scope="col">Time</th><th scope="col">Main Type</th><th scope="col">Sub Type</th><th scope="col">Channel</th><th scope="col">User</th></tr></thead>
      <tbody>${screen.rows.map(row=>`<tr${state.row===row.id?' aria-current="true"':''}><td><button type="button" data-key="row=${row.id}" aria-label="Select ${esc(row.sub)} at ${row.time.slice(11)}">${row.time.replace('T',' ')}</button></td><td>${esc(row.type)}</td><td>${esc(row.sub)}</td><td>${row.channel??'—'}</td><td>—</td></tr>`).join('')}</tbody>
    </table></div><p class="co125-selection" role="status">${esc(screen.current)}</p>`
    : `<div class="co125-readout">${screen.lines.map(line=>`<p>${esc(line)}</p>`).join('')}</div>`;
  return `<div class="co125-toolbar"><b>System</b><span>IPNVR125A · sample data</span></div><div class="co125-grid">
    <nav aria-label="System views">${nav}</nav><section aria-label="${esc(screen.title)}"><h2>${esc(screen.title)}</h2>${results}</section></div>`;
}

function agility4Fascia(air=false){
  const key=(id,label,name=label,off=false)=>`<button type="button" data-key="${id}" aria-label="${esc(name)}"${off?' aria-disabled="true" tabindex="-1"':''}>${esc(label)}</button>`;
  const off=(id,label,name=label)=>key('inert-'+id,label,name+', recognition only',true);
  return `<div class="ag4-pair">
    ${air?`<div class="air-cabinet" aria-label="LightSYS Air voice-equipped cabinet">
      <div class="air-voice" aria-hidden="true"></div><div class="air-lamps" aria-hidden="true">${['⏻','▣','⌁'].map((glyph,i)=>`<span>${glyph}<i data-air-lamp="${i}"></i></span>`).join('')}</div>
      <div class="air-lower" aria-hidden="true"></div>
    </div>`:`<div class="ag4-panel" aria-label="Agility 4 main cabinet"><div class="ag4-grille" aria-hidden="true"></div>
      <div class="ag4-strip" aria-hidden="true">${['⏻','▣','⌂','✓','△'].map((glyph,i)=>`<span><i data-ag4-lamp="${i}"></i>${glyph}</span>`).join('')}<b></b></div>
      <strong aria-hidden="true">RISCO</strong>
    </div>`}
    <div class="ag4-panda" tabindex="0" aria-label="${air?'LightSYS Air wireless Panda keypad':'Wireless Panda keypad'}">
      <div class="ag4-mask"><div class="lcd ag4-lcd" role="status" aria-live="polite" aria-atomic="true"></div></div>
      <div class="ag4-grid" role="group" aria-label="Panda keys">
        ${off('part','⌂','Part set')}${key('older','↰','Previous log or menu item')}${off('lock','▣','Set')}
        ${off('aux-a','✩','Auxiliary A')}${key('newer','↳','Next log or menu item')}${off('aux-b','✩','Auxiliary B')}
        ${[1,2,3,4,5,6,7,8,9].map(n=>off('digit-'+n,''+n)).join('')}
        ${key('back','⚙︎↩︎','Gear: back')}${off('digit-0','0')}${key('enter','OK','OK: open selected view')}
      </div>
    </div>
  </div><ul class="leds" role="list" aria-label="Agility main cabinet indicator states"></ul>`;
}

function agility4Screen(screen){
  return `<span class="s98-sr">${esc(screen.title)}</span>${screen.display.map((line,i)=>`<p${i===screen.row?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

function orisec40kFascia(){
  const key=(id,label,name=label,off=false)=>`<button type="button" data-key="${id}" aria-label="${esc(name)}"${off?' aria-disabled="true" tabindex="-1"':''}>${esc(label)}</button>`;
  const digit=n=>key('inert-digit-'+n,''+n,'Number '+n+', recognition only',true);
  const off=(id,label)=>key('inert-'+id,label,label+', recognition only',true);
  return `<div class="o40-cabinet" tabindex="0" aria-label="Orisec W-CP-40K keyed control panel">
    <div class="o40-bezel"><span class="o40-sensor" aria-hidden="true"></span><div class="lcd o40-lcd" role="status" aria-live="polite" aria-atomic="true"></div><i data-o40-led aria-hidden="true"></i></div>
    <div class="o40-controls">
      <div class="o40-block" role="group" aria-label="Numeric and function keypad">
        ${[1,2,3].map(digit).join('')}${off('arm','Arm')}
        ${[4,5,6].map(digit).join('')}${off('part','Part')}
        ${[7,8,9].map(digit).join('')}${off('area','Area')}
        ${key('enter','Enter ✓','Enter: open selected view')}${digit(0)}${off('clear','Clear ×')}${off('omit','Omit')}
      </div>
      <div class="o40-nav" role="group" aria-label="History navigation">
        ${key('up','▲','Up')}${key('down','▼','Down')}${key('left','◂','Left')}${key('right','▸','Right')}${off('chime','♫')}${key('back','Back','Back')}
      </div>
      <div class="o40-side" aria-hidden="true"><span></span><span></span></div>
    </div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}

function orisec40kScreen(screen){
  return `<span class="s98-sr">${esc(screen.title)}</span>${screen.display.map((line,i)=>{
    const current=(screen.selected!==undefined && i===screen.selected+1)||(screen.selected===undefined && !!screen.current && i===3);
    return `<p${current?' aria-current="true"':''}><span>${esc(line)}</span>${i===3&&screen.number!==undefined?`<b>${esc(String(screen.number))}</b>`:''}</p>`;
  }).join('')}`;
}

function ts510Fascia(){
  const lamps=(items,upper)=>items.map((label,i)=>`<span><i data-t5-lamp="${label}"></i><small>${upper?i+1:label}</small></span>`).join('');
  const key=(id,label,disabled=false)=>`<button type="button" data-key="${id}"${disabled?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  return `<div class="t5-cabinet" tabindex="0" aria-label="Menvier TS510 integrated LED keypad">
    <div class="t5-door" aria-hidden="true"><i></i><i></i></div>
    <div class="t5-controls">
      <div class="t5-lamps t5-upper" aria-hidden="true">${lamps(['Zone 1','Zone 2','Zone 3','Zone 4','Zone 5'],true)}</div>
      <div class="t5-lamps t5-lower" aria-hidden="true">${lamps(['POWER','TAMPER','CALL ENGR','PA','EXIT'],false)}</div>
      <div class="t5-keypad" role="group" aria-label="TS510 practice keys">
        ${[1,2,3,4,5,6,7,8,9].map(n=>key('digit-'+n,n,n===9)).join('')}
        <span class="t5-legend"><i></i>FUNCTION</span>${key('digit-0',0)}<span class="t5-legend"><i data-t5-lamp="UNSET"></i>UNSET</span>
      </div>
    </div>
    <div class="t5-stripe" aria-hidden="true"><b>MENVIER</b></div>
  </div>
  <div class="lcd r8p-reader t5-reader" role="status" aria-live="polite" aria-label="FINDR explanation, not a panel display"></div>
  <ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}

function sterlingFascia() {
  const key = (id, label, hint = '', inactive = false) => `<button type="button" data-key="${id}"${inactive?' aria-disabled="true" tabindex="-1"':''} aria-label="${esc(hint || label)}">${esc(label)}</button>`;
  const digits = ['ABC','DEF','GHI','JKL','MNO','PQR','STU','VWX','YZ','SPACE'];
  const number = n => `<div>${key('inert-'+n,''+n,'Display-only number '+n,true)}<small aria-hidden="true">${digits[(n+9)%10]}</small></div>`;
  return `<div class="sl10-shell" tabindex="0" aria-label="Sterling 10 legacy LCD remote">
    <div class="sl10-bezel"><div class="lcd sl10-lcd" role="status" aria-live="polite" aria-atomic="true"></div><b>STERLING</b></div>
    <div id="sl10-keys" class="sl10-keys" role="group" aria-label="Sterling keypad controls">
      ${key('inert-pa','P.A.','P.A., display only',true)}${[1,2,3,4].map(number).join('')}${key('inert-set','SET','SET, display only',true)}
      ${key('inert-fire','Fire','Fire, display only',true)}${[5,6,7,8].map(number).join('')}${key('func','FUNC','FUNC / ENTER: select option or leave log')}
      <span></span>${[9,0].map(number).join('')}${key('up','▲','Up: older entry')}${key('down','▼','Down: newer entry')}<span></span>
    </div>
    <div class="sl10-lid"><button type="button" data-key="cover" aria-controls="sl10-keys" aria-expanded="true">Close keypad cover</button></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}

function sterlingScreen(screen) {
  return `<span hidden>${esc(screen.title)}</span>${screen.display.map((line,i)=>`<p${i===0&&screen.current?' aria-current="true"':''}>${esc(line)}</p>`).join('')}`;
}

function euroMiniFascia(){
  const key=(id,label,off=false)=>`<button type="button" data-key="${id}" aria-label="${label}"${off?' aria-disabled="true" tabindex="-1"':''}>${label}</button>`;
  const digit=n=>key('inert-'+n,String(n),true);
  return `<div class="emin-shell" tabindex="0" aria-label="Interactive Castle EURO mini green LCD remote">
    <div class="emin-plate">
      <div class="emin-indicators" aria-hidden="true">${['Alert','Alarm','Tamper','Fault','Unset'].map(label=>`<span>${label}<i data-emin-lamp="${label}"></i></span>`).join('')}</div>
      <div class="emin-screen"><b>Castle</b><div class="lcd emin-lcd" role="status" aria-live="polite" aria-atomic="true"></div><i aria-hidden="true"></i></div>
      <div id="emin-keys" class="emin-keys" role="group" aria-label="Castle keypad covered controls">
        <div class="emin-digits">${[1,2,3,4,5,6,7,8,9].map(digit).join('')}${key('no','NO')}${digit(0)}${key('yes','YES')}</div>
        <div class="emin-areas">${key('a','A')}${key('b','B')}${key('c','C')}${key('d','D')}</div>
      </div><div class="emin-front-lid" hidden aria-hidden="true">EURO mini</div>
    </div>
    <div class="emin-lid"><button type="button" data-key="cover" aria-controls="emin-keys" aria-expanded="true">Close keypad cover</button></div>
  </div><ul class="leds" role="list" aria-label="Simulated indicators"></ul>`;
}
function euroMiniScreen(screen){
  return screen.display.map((line,i)=>`<p${screen.selectedRow===i?' aria-current="true"':''}>${esc(line)}</p>`).join('');
}

function renderTrainer(t) {
  let state = t.initialState(), lampTimeout, fermax123Timeout;
  const insp169 = t.fascia === 'notifier-inspire-e10-history';
  const tak168 = t.fascia === 'kentec-taktis-view-devices';
  const eat167 = t.fascia === 'eaton-xdetect-event-log';
  const ven166 = t.fascia === 'ventcroft-firetrax-p8-lamps';
  const pac165 = t.fascia === 'pac-511-dci-indicators';
  const nex164 = t.fascia === 'lynteck-nexus-8-log';
  const cas163 = t.fascia === 'castle-care-tech-1600-log';
  const sal162 = t.fascia === 'salto-space-cu4000-audit';
  const acc161 = t.fascia === 'ademco-accord-led-log';
  const fen160 = t.fascia === 'fenwalnet-8000-ml-versions';
  const tds159 = t.fascia === 'tdsi-gardis-archived-events';
  const nap158 = t.fascia === 'napco-firelink-event-history';
  const rad157 = t.fascia === 'radionics-d7024-history';
  const aba156 = t.fascia === 'abacus-72-lcd-log';
  const far155 = t.fascia === 'faraday-mpc6000-history';
  const cd154 = t.fascia === 'cdvi-atrium-a22-events';
  const pa153 = t.fascia === 'paxton10-video-playback';
  const lyn152 = t.fascia === 'honeywell-l5000-messages';
  const vs151 = t.fascia === 'ge-vigilant-vs2-history';
  const esp150 = t.fascia === 'paradox-esprit-646-troubles';
  const ac149 = t.fascia === 'autocall-4007es-trouble-log';
  const ultra148 = t.fascia === 'comelit-ultra-ut9270-directory';
  const dmp147 = t.fascia === 'dmp-xr550int-7872-events';
  const apex146 = t.fascia === 'entrotec-apex-type23';
  const iq145 = t.fascia === 'qolsys-iq-panel-2-plus-messages';
  const ats144 = t.fascia === 'aritech-ats1110a-log';
  const gw143 = t.fascia === 'gamewell-fci-7100-log';
  const ade142 = t.fascia === 'ade-accenta-gen4-lcd-log';
  const mir141 = t.fascia === 'mircom-fx-2000-ds-trouble';
  const sk140 = t.fascia === 'silent-knight-6808-legacy-history';
  const es139 = t.fascia === 'esser-iq8control-m-overview';
  const hk138 = t.fascia === 'hkc-10270-touch-log';
  const xt137 = t.fascia === 'came-xts7ip-recordings';
  const po136 = t.fascia === 'potter-pfc6006-history';
  const vp135 = t.fascia === 'visonic-powermax-pro-troubles';
  const be134 = t.fascia === 'bellagio-video-call';
  const aj133 = t.fascia === 'ajax-hub-2-states';
  const sv132 = t.fascia === 'samsung-svr960c-thumbnails';
  const ax130 = t.fascia === 'axis-edge-sample-playback';
  const vi129 = t.fascia === 'videx-6256-handset';
  const ty128 = t.fascia === 'tyco-mzx125-event-window';
  const hw127 = t.fascia === 'honeywell-hrde4x4-timeline';
  const ni126 = t.fascia === 'nittan-evo1-user-log';
  const si124 = t.fascia === 'siemens-fc360-event-log';
  const fm123 = t.fascia === 'fermax-veoxs9448-picture';
  const kf122 = t.fascia === 'kilsen-kfpaf2-public-events';
  const es121 = t.fascia === 'edwards-est3-3lcd-trouble';
  const fl120 = t.fascia === 'firelite-es200x-read-status';
  const cy119 = t.fascia === 'cygnus-snpro64-status';
  const ds118 = t.fascia === 'dedicated-sprite2-playback';
  const bo117 = t.fascia === 'bosch-avenar8000-history';
  const ai116 = t.fascia === 'aiphone-gtdmbn-directory';
  const ap115 = t.fascia === 'ampac-firefinder-en54-log';
  const zt114 = t.fascia === 'zeta-smart10-log';
  const dh113 = t.fascia === 'dahua-nvr-v242-log';
  const fc112 = t.fascia === 'fireclass-fc501-lcd';
  const em111 = t.fascia === 'ems-smartcell-lcd';
  const gf110 = t.fascia === 'gfe-junior-v4-lcd';
  const sp109 = t.fascia === 'spc-comfort-lcd';
  const ho108 = t.fascia === 'hochiki-firenet-plus-lcd';
  const hk107 = t.fascia === 'hikvision-v428-playback';
  const ax106 = t.fascia === 'axis-entry-manager-a1001';
  const se105 = t.fascia === 'simplex-4100es-touch';
  const ca104 = t.fascia === 'tunstall-careassist';
  const cf3 = t.fascia === 'eaton-cf3000-touch';
  const exg = t.fascia === 'advanced-exgo-readonly';
  const pnano = t.fascia === 'paxton-net2-nano-cabinet';
  const pplus = t.fascia === 'paxton-net2-plus-yellow';
  const co125 = t.fascia === 'comelit-ipnvr125a-rack';
  const air = t.fascia === 'risco-lightsys-air-panda';
  const ag4 = t.fascia === 'risco-agility-4-panda';
  const o40 = t.fascia === 'orisec-wcp40k-keyed';
  const t5 = t.fascia === 'menvier-ts510-led';
  const sl10 = t.fascia === 'sterling-10-legacy-lcd';
  const emin = t.fascia === 'castle-euro-mini-lcd';
  const vr8 = t.fascia === 'veritas-r8-led';
  const r8p = t.fascia === 'veritas-r8-plus-led';
  const s98 = t.fascia === 'scantronic-9851-9930';
  const m690 = t.fascia === 'ts690-networker-lcd';
  const xt2 = t.fascia === 'tynetec-xt2-display';
  const p61 = t.fascia === 'protec-6100-uk';
  const d20 = t.fascia === 'morley-dimension-20s';
  const p63 = t.fascia === 'protec-6300-rev6';
  const id2 = t.fascia === 'id2000';
  const twin = t.fascia === 'twinflexpro-8', axis = t.fascia === 'axis-en-5000v', pr65 = t.fascia === 'protec-6500', pearl = t.fascia === 'pearl-2loop', xfp = t.fascia === 'cast-xfp', cast = t.fascia === 'cast-zfp', haes = t.fascia === 'haes-esprit-apollo', cfp = t.fascia === 'cfp704', cpa = t.fascia === 'kentec-sigma-cpa', duo = t.fascia === 'fike-duonet', mx4 = t.fascia === 'mxpro4', mx = t.fascia === 'mxpro5', id3 = t.fascia === 'id3000', dx = t.fascia === 'morley-dxc1', zp = t.fascia === 'ziton-zp3', st = t.fascia === 'gent-sentri-one';
  const workflowLink = w => {
    // Digital copies with numbered HTML pages can link directly to the manual page.
    const source = new URL(t.source.url);
    if(w.sourceSection){
      const direct=new URL(w.sourceUrl||source.href);
      const href=direct.protocol==='https:'&&direct.origin===source.origin?direct.href:source.href;
      return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(w.sourceSection)}</a>`;
    }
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
  const buttons = demo => t.controls.filter(k=>Boolean(k.demo)===demo&&!k.hiddenShortcut).map(k=>
    `<button type="button" data-key="${esc(k.id)}" aria-label="${esc(keyLabels[k.label] || k.label)}">${esc(k.label)}</button>`).join('');
  content.innerHTML = `<div class="nav"><a class="button" href="#builds">← All test builds</a><a class="button" href="${packPath(t.packId)}">Open manual pack</a></div>
    <p class="eyebrow">OFFLINE TRAINING · ${esc(t.category.toUpperCase())}</p><h1>${esc(t.title)}</h1>
    <p class="intro">${esc(t.scope)}</p>
    ${t.roles?.length?`<div class="lab-access-bar"><label for="lab-access-role">Practice access mode</label>
      <select id="lab-access-role" data-lab-role>${t.roles.map(role=>`<option value="${esc(role.id)}"${role.id===state.role?' selected':''}>${esc(role.label)} mode</option>`).join('')}</select>
      <small>Switches the practice menus and actions. No real access code required.</small></div>`:''}
    <div class="player${mx?' mx-player':id3?' id3-player':dx?' dx-player':zp?' zp3-player':st?' sentri-player':mx4?' mx4-player':duo?' duo-player':cpa?' cpa-player':cfp?' cfp-player':haes?' haes-player':cast?' cast-zfp-player':xfp?' xfp-player':pearl?' pearl-player':pr65?' pr65-player':axis?' axis-en-player':twin?' tf-player':id2?' id2-player':p63?' p63-player':d20?' d20-player':p61?' p61-player':xt2?' xt2-player':m690?' m690-player':s98?' s98-player':vr8?' r8p-player vr8-player':r8p?' r8p-player':emin?' emin-player':sl10?' sl10-player':t5?' t5-player':o40?' o40-player':ag4?' ag4-player':air?' ag4-player air-player':co125?' co125-player':(pplus||pnano)?' pax-player':exg?' exgo-player':cf3?' cf3-player':ca104?' care104-player':se105?' se105-player':ax106?' axis106-player':hk107?' hik107-player':ho108?' hoch108-player':sp109?' spc109-player':gf110?' gfe110-player':em111?' ems111-player':fc112?' fc112-player':dh113?' dahua113-player':zt114?' zeta114-player':ap115?' ampac115-player':ai116?' aip116-player':bo117?' bosch117-player':ds118?' sprite118-player':cy119?' cygnus119-player':fl120?' firelite120-player':es121?' est121-player':kf122?' kfp122-player':fm123?' fermax123-player':si124?' siemens124-player':ni126?' nittan126-player':hw127?' hrde127-player':ty128?' tyco128-player':vi129?' videx129-player':ax130?' axis130-player':sv132?' svr132-player':aj133?' ajax133-player':be134?' bell134-player':vp135?' vis135-player':po136?' pot136-player':xt137?' xts137-player':hk138?' hkc138-player':es139?' ess139-player':sk140?' sk140-player':mir141?' mir141-player':ade142?' ade142-player':gw143?' gw143-player':ats144?' ats144-player':iq145?' iq145-player':apex146?' apex146-player':dmp147?' dmp147-player':ultra148?' ultra148-player':ac149?' ac149-player':esp150?' esp150-player':vs151?' vs151-player':lyn152?' lyn152-player':pa153?' pa153-player':cd154?' cd154-player':far155?' far155-player':aba156?' aba156-player':rad157?' rad157-player':nap158?' nap158-player':tds159?' tds159-player':fen160?' fen160-player':acc161?' acc161-player':sal162?' sal162-player':cas163?' cas163-player':nex164?' nex164-player':pac165?' pac165-player':ven166?' ven166-player':eat167?' eat167-player':tak168?' tak168-player':insp169?' insp169-player':''}"><section class="board${mx?' mx-board':''}" aria-label="Practice panel">
      ${mx ? mxproFascia() : id3 ? id3000Fascia() : dx ? morleyFascia() : zp ? zp3Fascia() : st ? sentriFascia() : mx4 ? mx4Fascia() : duo ? duonetFascia() : cpa ? cpaFascia() : cfp ? cfpFascia() : haes ? haesFascia() : cast ? castZfpFascia() : xfp ? castXfpFascia() : pearl ? pearlFascia() : pr65 ? protec6500Fascia() : axis ? axisEnFascia() : twin ? twinflexFascia() : id2 ? id2000Fascia() : p63 ? protec6300Fascia() : d20 ? dimension20Fascia() : p61 ? protec6100Fascia() : xt2 ? xt2ManagerFascia() : m690 ? ts690Fascia() : s98 ? scantronic9930Fascia() : (r8p || vr8) ? veritasR8PlusFascia(vr8) : emin ? euroMiniFascia() : sl10 ? sterlingFascia() : t5 ? ts510Fascia() : o40 ? orisec40kFascia() : (ag4 || air) ? agility4Fascia(air) : co125 ? comelit125Fascia() : pplus ? net2PlusFascia() : pnano ? net2NanoFascia() : exg ? exgoFascia() : cf3 ? cf3000Fascia() : ca104 ? careAssistFascia() : se105 ? simplex105Fascia() : ax106 ? axis106Fascia() : hk107 ? hik107Fascia() : ho108 ? hoch108Fascia() : sp109 ? spc109Fascia() : gf110 ? gfe110Fascia() : em111 ? ems111Fascia() : fc112 ? fc112Fascia() : dh113 ? dahua113Fascia(t) : zt114 ? zeta114Fascia(t) : ap115 ? ampac115Fascia(t) : ai116 ? aip116Fascia(t) : bo117 ? bosch117Fascia(t) : ds118 ? sprite118Fascia(t) : cy119 ? cygnus119Fascia(t) : fl120 ? firelite120Fascia(t) : es121 ? est121Fascia(t) : kf122 ? kfp122Fascia(t) : fm123 ? fermax123Fascia(t) : si124 ? siemens124Fascia(t) : ni126 ? nittan126Fascia(t) : hw127 ? hrde127Fascia(t) : ty128 ? tyco128Fascia(t) : vi129 ? videx129Fascia() : ax130 ? axis130Fascia() : sv132 ? svr132Fascia(t) : aj133 ? ajax133Fascia(t) : be134 ? bell134Fascia() : vp135 ? vis135Fascia() : po136 ? pot136Fascia() : xt137 ? xts137Fascia() : hk138 ? hkc138Fascia() : es139 ? ess139Fascia() : sk140 ? sk140Fascia() : mir141 ? mir141Fascia() : ade142 ? ade142Fascia() : gw143 ? gw143Fascia() : ats144 ? ats144Fascia() : iq145 ? iq145Fascia() : apex146 ? apex146Fascia() : dmp147 ? dmp147Fascia() : ultra148 ? ultra148Fascia() : ac149 ? ac149Fascia() : esp150 ? esp150Fascia() : vs151 ? vs151Fascia() : lyn152 ? lyn152Fascia() : pa153 ? pa153Fascia() : cd154 ? cd154Fascia() : far155 ? far155Fascia() : aba156 ? aba156Fascia() : rad157 ? rad157Fascia() : nap158 ? nap158Fascia() : tds159 ? tds159Fascia() : fen160 ? fen160Fascia() : acc161 ? acc161Fascia() : sal162 ? sal162Fascia() : cas163 ? cas163Fascia() : nex164 ? nex164Fascia() : pac165 ? pac165Fascia() : ven166 ? ven166Fascia() : eat167 ? eat167Fascia() : tak168 ? tak168Fascia() : insp169 ? insp169Fascia() : `${modelPhoto(t).replace('<img','<img class="fascia"')}
      <div class="lcd" role="status" aria-live="polite" aria-atomic="true"></div>
      <ul class="leds" role="list" aria-label="Simulated indicators"></ul>
      ${buttons(false)?`<p class="eyebrow">SUPPORTED PANEL KEYS</p><div class="keys">${buttons(false)}</div>`:''}
      ${buttons(true)?`<p class="eyebrow">FINDR SCENARIO CONTROLS</p><div class="demo">${buttons(true)}</div>`:''}`}
      ${mx || id3 || dx || zp || st || mx4 || duo || cpa || haes || cast || xfp || pearl || pr65 || axis || twin || id2 || p63 || d20 || p61 || xt2 || m690 || s98 || r8p || vr8 || emin || sl10 || t5 || o40 || ag4 || air || exg || cf3 || ca104 || se105 || ax106 || hk107 || ho108 || sp109 || gf110 || em111 || fc112 || dh113 || zt114 || ap115 || ai116 || bo117 ? '<p class="mx-cursor-label" data-cursor-label aria-hidden="true"></p>' : ''}
      ${haes ? `<div class="haes-touch" role="group" aria-label="Larger Apollo navigation buttons">
        ${t.controls.filter(k=>!k.demo).map(k=>`<button type="button" data-haes-key="${esc(k.id)}">${esc(k.label)}</button>`).join('')}
      </div>` : ''}
      ${mx || mx4 || id3 || dx || zp || st || duo || cpa || cfp || haes || cast || xfp || pearl || pr65 || axis || twin || id2 || p63 || d20 || p61 || xt2 || m690 || s98 || r8p || vr8 || emin || sl10 || t5 || o40 || ag4 || air || pplus || pnano || exg || cf3 || ca104 || se105 || ho108 || sp109 || gf110 || em111 || fc112 || fl120 || vi129 ? `<p class="eyebrow">FINDR SCENARIO CONTROLS</p><div class="demo">${buttons(true)}</div>` : ''}
      <p class="note" data-screen-note></p><button type="button" data-reset>Reset demo</button>
    </section><div><section class="scope" aria-labelledby="trainer-practice-guide"><h2 class="trainer-practice-guide" id="trainer-practice-guide">What you can try</h2>
      <p><a href="${esc(t.source.url)}" target="_blank" rel="noopener noreferrer">${esc(t.source.title)}</a></p>
      <ol class="source-list">${t.workflows.map(w=>`<li><strong>${esc(w.label)}</strong><p>${esc(w.description)}</p>${workflowLink(w)}</li>`).join('')}</ol>
      ${mx ? mxproMap() : ''}
      ${mx4 ? mx4Map(t) : ''}
      ${duo ? duonetMap() : ''}
      ${cast ? castZfpAudit(t) : ''}
      ${emin ? `<details class="mx-map" open><summary>Castle EURO mini menu and evidence</summary><ul class="mx-tree">
        <li><b>Open authorised log exercise → YES → YES.</b> B/D browse the fictional events; C shows area and user text. NO returns from the log; NO again leaves the exercise.</li>
        <li>The green cover-photo remote is recreated. Some Issue 5 examples and later remote variants show a blue screen. Static rings show that the Alert and Alarm lights would flash.</li>
        <li><a href="https://www.youtube.com/watch?v=w8CJaPKRrac" target="_blank" rel="noopener noreferrer">Castle-era field example</a> corroborates the case and key positions, not log software or access methods.</li>
      </ul></details>` : ''}
      ${r8p ? `<details class="mx-map" open><summary>Veritas R8 Plus LED history and evidence</summary><ul class="mx-tree">
        <li><b>Open read-only Basic Log menu → 4 → 1–7.</b> A ring marks the first zone; any other recorded zones remain steady. RESET only returns through the fictional views.</li>
        <li>The LED keypad shows the 7-event Basic Log. The separate 250-event Extended Log needs the optional LCD or supported interface and is not included.</li>
        <li><a href="https://www.texe.com/products/veritas-r8-plus/" target="_blank" rel="noopener noreferrer">Texecom product showcase</a> and the <a href="https://www.youtube.com/watch?v=xwzdc9Tsm44" target="_blank" rel="noopener noreferrer">official LED remote video</a> corroborate the physical design.</li>
      </ul></details>` : ''}
      ${s98 ? `<details class="mx-map" open><summary>Scantronic 9851 and 9930 LCD evidence</summary><ul class="mx-tree">
        <li><b>Read-only log exercise → 5.</b> Press 1 for older, 3 for newer, ✓ for the timestamp and × to leave.</li>
        <li>Use the separate fictional mains fault and restoration buttons to add sample events. A static ring stands for flashing; nothing connects to hardware.</li>
        <li>The <a href="https://www.youtube.com/watch?v=wnBTDWvjlVI" target="_blank" rel="noopener noreferrer">9651 bench clip</a> corroborates only the shared remote’s appearance. 9851 menus and records use 496694 Issue 1.</li>
      </ul></details>` : ''}
      ${m690 ? `<details class="mx-map" open><summary>Legacy TS690 Networker LCD menu map and evidence</summary><ul class="mx-tree">
        <li><b>Standard or Master → User Menu 1 → 2:</b> use the two fictional circuit buttons, then ESC to finish the walk and ENT to review in circuit-number order. ESC exits the review.</li>
        <li><b>Master only:</b> ENT from User Menu 1 opens the read-only User Menu 2 subexercise.</li>
        <li><b>Open read-only User Menu 2 → 9:</b> shows newest-first sample history. A/C browse, B reveals a fictional circuit label, ESC three times returns.</li>
        <li><b>AC OFF:</b> the green lamp uses a static ring to indicate the physical flash. The red Function lamp’s installation-specific setting is not assumed.</li>
        <li>The <a href="https://www.youtube.com/watch?v=KX5E4CctmMU" target="_blank" rel="noopener noreferrer">TS690 field clip</a> shows a related icon-key remote, not the lettered LCD shown on page 5. No access sequence, arming or setup is reproduced.</li>
      </ul></details>` : ''}
      ${xt2 ? `<details class="mx-map" open><summary>XT2 touchscreen sources and supported views</summary><ul class="mx-tree">
        <li><b>Alarm Status</b> compares new vs accepted fictional calls. Nothing can answer, end or route a call.</li>
        <li><b>Event Log</b> applies draft date, flat and event filters only on Refresh. <b>Flat Status</b> compares two groups of eight sample flats.</li>
        <li><a href="https://www.tynetec.co.uk/wp-content/uploads/2021/03/XT2-Managers-Panel-V3-Update.mp4" target="_blank" rel="noopener noreferrer">Legrand V3 showcase</a> verifies visual details; FM0817-6 defines the training subset.</li>
      </ul></details>` : ''}
      ${p61 ? `<details class="mx-map" open><summary>Protec 6100 menu map and evidence</summary><ul class="mx-tree">
        <li><b>User → Zone Options:</b> choose one fictional zone, highlight Testing and change it on or off. Disabled stays read-only.</li>
        <li><b>Engineer → Program Address Data:</b> use Snum to allocate or deallocate the one logged demo spare. Confirm the demo save. Other addresses and loop scanning are recognition only.</li>
        <li><b>View-only options:</b> browse faults, disablement status, alarm count and the two logs.</li>
        <li><b>Fire overview:</b> view the first and latest zone and use Enter to browse the sample addresses.</li>
        <li><a href="https://www.protec.co.uk/wp-content/uploads/2025/05/The-6100-Addressable-Solution.pdf#page=21" target="_blank" rel="noopener noreferrer">UK fascia showcase</a> and <a href="https://www.youtube.com/watch?v=5RPgIRPHxSE" target="_blank" rel="noopener noreferrer">Bosch Polska bench demo</a> confirm appearance. Issue 5 defines the UK user menu; the demo does not simulate codes or system controls.</li>
      </ul></details>` : ''}
      ${d20 ? `<details class="mx-map" open><summary>Dimension DX1e-20S menu map and evidence</summary><ul class="mx-tree"><li><b>Level 2 → 2: Test → 3: Zones.</b> Set up the fictional zone with arrows and ✓. To clear, select Stop All Zone Tests and confirm with ✓.</li>
        <li><b>Level 3 → 3: Loop → 2: Learn.</b> Confirm the demo fixture with ✓. Added/Removed reports the fictional spare change. <a href="https://fireandelectrical.co.uk/wp-content/uploads/2018/07/DX-1-2-Loop-Product-Manual.pdf#page=64">Dimension product manual p.64</a>.</li>
        <li><b>Read-only menu exercise → 5 View.</b> Page one: Devices, Log, Faults, Disablements and Service Info. Page two: Alarm Count, Voltages and Version. The shortcut never changes your practice role.</li>
        <li><b>Zone fault sample:</b> right arrow opens the point, then its text. X returns to the summary. No access or operational controls.</li>
        <li><a href="https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/literature-and-specs/datasheets/morley-ias-uk/hba-fire-DX1e-Component-Spares.pdf?download=false" target="_blank" rel="noopener noreferrer">Honeywell compact fascia photo</a>. The manual's larger panel has extra zone banks; this build has twenty.</li>
      </ul></details>` : ''}
      ${p63 ? `<details class="mx-map" open><summary>Protec 6300 Rev 6 menu map and evidence</summary><ul class="mx-tree">
        <li><b>User → Advanced Options → Walk Test:</b> choose a demo zone using Next/Previous, then select with the centre key. Reopen Walk Test and select OFF to clear it. The FINDR fixture can show or hide this option.</li>
        <li><b>High Security:</b> same-type exchange is documented separately, but standalone add/remove is unverified for this 6300. No engineer codes or exchange actions are reproduced.</li>
        <li><b>Menu → Advanced Options → Display Event Log.</b> Leave counter reset at No, choose the view, then browse the newest-first list.</li>
        <li><b>Read Analogue Data</b> moves through loop, block of eight addresses, channel and time average. <b>View Text</b> alternates loop and address.</li>
        <li>The centre square is labelled Silence Alarms on this variant. It only selects read-only screens here.</li>
        <li><a href="https://www.lboro.ac.uk/services/health-safety/documents/fire-alarm-panel/protec6300/" target="_blank" rel="noopener noreferrer">Installed-panel photos</a> and <a href="https://www.youtube.com/watch?v=nmRDnLCwa8A" target="_blank" rel="noopener noreferrer">6300 field footage</a> corroborate the layout. The operating manual defines selections and screens.</li>
      </ul></details>` : ''}
      ${id2 ? `<details class="mx-map" open><summary>ID2000 menu map and evidence</summary><ul class="mx-tree">
        <li><b>User → 0 Test → 0 Zone.</b> Enter the fictional zone and confirm. To end, press ×, then 0 Test → 0 Zone and confirm CANCEL TEST MODE. Engineer device enrolment/removal is not verified for this model.</li>
        <li><b>2 Log/Display → 1 Events.</b> Browse fictional history with arrows. ✓ selects date, then time.</li>
        <li><b>2 Log/Display → 0 Devices → 0 Display.</b> Select Sensor or Module and a sample zone. Select a device to display its sample percentage.</li>
        <li><b>5 Alarm Count.</b> Fictional count. All other numbered top-level functions are labels for recognition only.</li>
        <li><a href="https://www.notifier.es/documentacion/notifier/manualesobs/MIDT180.pdf#page=1" target="_blank" rel="noopener noreferrer">Manufacturer ID2000 cabinet photograph</a>. UK labels and navigation use the Issue 4 manual. ID2002 field test footage does not verify this menu.</li>
      </ul></details>` : ''}
      ${twin ? `<details class="mx-map" open><summary>Original TWINFLEXpro menu map and evidence</summary><ul class="mx-tree">
        <li><b>Level 2B Supervisor → Test Modes → Test Zone → Silent Test.</b> Enter a demo zone, then choose 1.START or 2.END. Level 2A User can test the indicator lamps but cannot run a zone walk test in this trainer. <a href="https://www.firequeen.co.uk/wp-content/uploads/2021/01/Fike-Twinflex-Pro-User-Guide.pdf#page=21">Fike user guide p. 21</a>.</li>
        <li><b>Normal:</b> load an alarm or fault and open View Events to read current events.</li>
        <li><b>Supervisor demo:</b> 5 → Enter opens View Logs. The four documented filters use fictional records. No operational controls are enabled.</li>
        <li><a href="https://www.youtube.com/watch?v=JyPfNotKBsU" target="_blank" rel="noopener noreferrer">Original pro demonstration (two-zone example)</a> supports the fascia family only. The eight-zone layout and menu flow use the original V2.00 manual.</li>
      </ul></details>` : ''}
      ${emin ? `<details class="mx-map" open><summary>EURO mini area walk test</summary><ul class="mx-tree">
        <li>Standard or Manager can open Walk Test. Select A–D, press YES, then trigger all the fictional detectors selected for that area. The test completes automatically.</li>
        <li>Reset Demo restarts the fictional quiz at any time. This is not a claim about a separate physical cancellation shortcut.</li></ul></details>` : ''}
      ${sl10 ? `<details class="mx-map" open><summary>Sterling 10 LCD walk test</summary><ul class="mx-tree">
        <li>Master and Engineer can enter via FUNC and the down arrow to WALK TEST. Choose the fictional set and use the local practice control to finish its countdown.</li>
        <li>The fictional Unset action ends the test, matching the older LCD guide. No credentials, real arming, alarm sound, or ICON controls.</li></ul></details>` : ''}
      ${r8p || vr8 ? `<details class="mx-map" open><summary>Fictional LED walk test</summary><ul class="mx-tree">
        <li>Choose Authorised User and open the practice exercise. Press PROG and 06. Test a fictional zone and match its numbered LED.</li>
        <li>Press RESET once to leave testing, then again to return to Unset. This wired exercise does not add or remove devices.</li>
        </ul></details>` : ''}
      ${pplus || pnano ? `<details class="mx-map" open><summary>Net2 Doors and operator roles</summary><ul class="mx-tree">
        <li>${pnano?'The virtual Nano binds using the demonstration token and training bridge; there is no Nano Detect button.':'The offline Doors screen uses Detect for a single virtual wired Net2 Plus.'}</li>
        <li>Events Only cannot open Doors. Supervisor and System Engineer can use the fictional Doors exercise; only System Engineer can remove its sample record. <a href="https://www.paxton-access.com/wp-content/uploads/2019/03/AN1073.pdf" target="_blank" rel="noopener noreferrer">Paxton Net2 operator privileges</a>.</li>
        <li>No physical door operation, access permissions, reset, credentials, network connection or fire/intruder walk test.</li></ul></details>` : ''}
      ${air ? `<details class="mx-map" open><summary>LightSYS Air Panda practice menus</summary><ul class="mx-tree">
        <li><b>Grand Master → Maintenance → Walk Test:</b> Full shows triggered zones and their type; Quick shows untriggered zones. Press a mapped Panda key to end. Source: June 2024 User Manual 5IN3047 B p.80.</li>
        <li><b>Installer → Install → Wireless Devices → Allocation → By RF → Zone:</b> allocate one fictional spare only. No actual device serials, signal or receiver. <a href="https://www.security-systems.nl/wp-content/uploads/downloads/5in3046_e_lightsys_air_full_installer_manual_en_web.pdf#page=43" target="_blank" rel="noopener noreferrer">RISCO 5IN3046 E pp.43, 150</a>.</li>
        <li>The documented Delete submenu is shown for recognition only. The exact deletion confirmation remains unverified.</li>
        </ul></details>` : ''}
      ${axis ? `<details class="mx-map" open><summary>Axis EN source and menu map</summary><ul class="mx-tree">
        <li>View Menu 2 → PANEL → LOCAL-HARDWARE or SOFTWARE. Read-only fictional data.</li>
        <li>View Menu 2 → LOG → All Events, Fire Events Only or Alarm Counter. Down shows older records; the number pad finds a fictional record.</li>
        <li>680-166 Rev 04 shows the exact UK-layout controls; region labels can differ. <a href="https://newagefireprotection.com/wp-content/uploads/2024/05/Advanced-Electronics-Presentation.pdf#page=10" target="_blank" rel="noopener noreferrer">Earlier Axis EN family showcase</a> is cabinet context, not proof of firmware.</li>
      </ul></details>` : ''}
      ${pr65 ? `<details class="mx-map" open><summary>Protec 6500 evidence and menu map</summary><ul class="mx-tree">
        <li><b>History:</b> all fires, all non-fires, View By Type and Historic Alarm Count. The visible type choices were corroborated from the 6500-only issue; additional types were not guessed.</li>
        <li><b>Faults:</b> use the sample Fault count to open auxiliary-supply detail. No acknowledge, printing, configuration or output control is simulated.</li>
        <li><a href="https://www.protec.co.uk/wp-content/uploads/2025/09/6500-Brochure.pdf#page=10" target="_blank" rel="noopener noreferrer">Protec 6500 cabinet brochure</a>,
          <a href="https://www.dhpolska.pl/sites/default/files/6500_-_instrukcja_uzytkownika.pdf#page=49" target="_blank" rel="noopener noreferrer">6500-specific menu screenshots</a> and
          <a href="https://www.youtube.com/watch?v=t-OW190GYVQ" target="_blank" rel="noopener noreferrer">6500 system-test video</a>. The video is visual corroboration only.</li>
      </ul></details>` : ''}
      ${pearl ? `<details class="mx-map" open><summary>Pearl practice menus and sources</summary><ul class="mx-tree">
        <li><b>Level 2 → 2 Start/End Tests → 1 Zones:</b> choose a fictional zone and press ✓. Use the Change Tabs key to review the TEST tab. Select the same zone on MENU and press ✓ to end only that zone’s test. See the operating manual, sections 5.2.1 and 5.2.1.2.</li>
        <li>Level 1 shows the status only. Level 3 is recognition only; device add/remove is not verified for Pearl.</li>
        <li><b>Level 2 → 4 View Status:</b></li>
        <li><b>1 Historic Log:</b> newest first highlighted; use arrows and ✓ to review a record.</li>
        <li><b>2 Device Status:</b> loop → sensor/module → sample address. Try 2, 1, 20; or 1, 2, 52 for CLIP. * refreshes fictional readings and × steps out.</li>
        <li><b>3 Alarm Count:</b> read-only installation total.</li>
        <li><a href="https://buildings.honeywell.com/gb/en/products/by-category/control-panels/fire-control-panels/fire-alarm-control-panels/pearl-intelligent-fire-alarm-panel" target="_blank" rel="noopener noreferrer">Honeywell Pearl family showcase</a> and <a href="https://www.youtube.com/watch?v=VRqYK0R7Vp4" target="_blank" rel="noopener noreferrer">NACA Pearl demo</a> are visual context. The two-loop manual verifies the model and menus.</li>
      </ul></details>` : ''}
      ${xfp ? `<details class="mx-map" open><summary>CAST XFP menu map and sources</summary><ul class="mx-tree">
        <li><b>Level 3 → Engineer Functions → Walk Test.</b> Choose the silent option, select a demo zone, then use scroll and Accept to set Walk Test Mode. Reverse to Normal operation to clear that zone; Escape only leaves the screen. Levels 1 and 2 can read active tests. <a href="https://c-tec.com/download?wpdmdl=12854#page=42">Engineer manual p. 42</a>.</li>
        <li><b>Level 3 → Commissioning Functions → Address Functions → Replace/Add Device.</b> Use the fictional vacant address. Exact single-device removal is not verified for this variant. <a href="https://c-tec.com/download?wpdmdl=12854#page=27">Engineer manual p. 27</a>.</li>
        <li><b>Menu:</b> only active-event entries appear. Lamp Test and Display Alarm Counter are available without access simulation.</li>
        <li><b>AL2 demo → Event Log Functions → Display Event History.</b> Print, reset, configuration and access labels are reference only.</li>
        <li><a href="https://c-tec.com/info/xfp-cast-resources/" target="_blank" rel="noopener noreferrer">C-TEC CAST XFP guides and training videos</a>. Video frames corroborate the panel family; DFU5020000 and the exact catalogue photo define this variant.</li>
      </ul></details>` : ''}
      ${haes ? `<details class="mx-map" open><summary>Esprit Apollo practice menus and evidence</summary><ul class="mx-tree">
        <li><b>Authorised User → User → Test → Settings → Zones:</b> select one of the fictional zones and choose Testing. Under On/Off select Without Sounders to start; choose OFF to end. UI-EAP-01 Issue 1.2 pp.42–43.</li>
        <li><b>Engineer → Config Panel → Learn:</b> recognition only, because the documented function is a whole-panel learn. Individual add/remove is not implemented.</li>
        <li><a href="https://www.youtube.com/watch?v=uRo3Rklrun0" target="_blank" rel="noopener noreferrer">Haes Esprit addressable training video</a> is supplementary to the exact Apollo Issue 1.2 manual.</li>
        <li><b>Open report demo → Report → History</b> shows fictional records. Up and Down move the highlight. Enter shows the selected timestamp.</li>
        <li><b>Report → Events → Fault</b> shows the current sample fault count and entries.</li>
        <li><b>Report → Versions</b> and <b>Report → Counter</b> show sample readings only. Other labels are for recognition.</li>
        <li>This demo opens the menu directly. It never enables controls or requests access codes.</li>
      </ul></details>` : ''}
      ${cfp ? `<p><a href="${esc(t.product.url)}" target="_blank" rel="noopener noreferrer">${esc(t.product.title)}</a><br>
         <a href="${esc(t.video.url)}" target="_blank" rel="noopener noreferrer">${esc(t.video.title)}</a><br>
         <small>Product footage is a cabinet reference; control behaviour is taken from the user manual.</small></p><p><b>Level 3 practice:</b> Open the simulated test controls, choose a zone with Next Option and toggle its test. Escape Access leaves the programming view; repeat the zone toggle to end the test. <a href="https://c-tec.com/download?wpdmdl=12203#page=15">CFP704-2 engineering guide</a>. No physical panel controls or outputs are operated.</p>` : ''}
      ${cpa ? `<details class="mx-map" open><summary>Sigma CP-A display map</summary><ul class="mx-tree">
        <li><b>Normal:</b> the two-digit System Mode display is blank.</li>
        <li><b>Level 2 practice:</b> Mode opens the t display, Select chooses a zone and Enter toggles that fictional zone in or out of test. Use Mode, Select and Enter again to clear it. <a href="https://kentec.co.uk/wp-content/uploads/2018/07/Man-1138-SigmaCP-A_ALARMSENSE_08.pdf#page=14">Kentec manual p. 14</a>.</li><li>The separate zone-test preview does not place a zone in test. Other Mode choices and Level 3 configuration are not simulated.</li>
        <li>Alarm, reset and configuration controls are recognition only. Use the practice selector instead of a physical key.</li>
      </ul></details>` : ''}
      ${dx ? morleyMenuMap(t) : ''}
      ${zp ? zp3Map(t) : ''}
      ${axis ? `<details class="mx-map" open><summary>Axis EN 5200V practice menus</summary><ul class="mx-tree">
        <li><b>Authorised User → Test → Zones:</b> choose Without Sounders for the fictional exercise. Esc and Finished Test clear the test state. See Axis EN 680-166 Rev 04 pp.33–34.</li>
        <li><b>Engineer → Loops → Loop 1 → Auto Learn:</b> add or remove one simulated spare only. Other loops and bulk choices are recognition only. <a href="https://www.advancedco.com/wp-content/uploads/680-165V-07-Axis-EN-Product-Manual.pdf#page=46" target="_blank" rel="noopener noreferrer">Advanced 5000V commissioning manual</a>.</li>
        <li>Level 1 can open read-only View reports. Level 4 is recognition only.</li></ul></details>` : ''}
      ${st ? sentriMap(t) : ''}
      ${id3 ? `<p><a href="${esc(t.video.url)}" target="_blank" rel="noopener noreferrer">${esc(t.video.title)}</a><br>
        <small>Field footage used for the fascia and key layout; read-only menus are mapped from the operating manual.</small></p>
        <details class="mx-map" open><summary>ID3000 menu map</summary><ul class="mx-tree">
          <li><b>User → 1: Test → 1: Zone Walk Test.</b> Select the fictional zone and confirm. Re-select the zone and confirm CANCEL TEST MODE to finish.</li>
          <li><b>Service → 6: Configuration → 1: Loop Device Configuration → 3: Learn Devices on Loops.</b> Manual learn is limited to one fictional spare, Loop 1 Sensor 05. <a href="https://notifierknowledge.com/downloads/ID3000/997-506-000-3.pdf#page=55">NOTIFIER Configuration Manual</a>.</li>
          <li><b>User → Log/display/print menu</b><ul>
            <li>Log/display device data → Sensor or Module → Zone → Device.</li>
            <li>Display/print event log → Event number, Date or Time. No printing.</li></ul></li>
          <li><b>User → View Alarm Count</b></li>
          <li>Other labels are for recognition only. This fictional trainer does not connect to equipment.</li>
        </ul></details>` : ''}
    </section><section class="feedback"><h2>Found a difference?</h2><p>Copy a note to share with your test group. Nothing is sent automatically.</p>
      <label>What did you expect and what happened?<textarea data-feedback rows="3" maxlength="2000"></textarea></label>
      <div class="actions"><button type="button" data-copy>Copy test note</button></div><p class="note" role="status" data-copy-status></p>
    </section></div></div>`;
  content.querySelector('[data-lab-role]')?.addEventListener('change',event=>{
    state=t.press(state,'practice-role:'+event.target.value);
    paint();
  });
  let axis130Timer=0, xts137Timer=0;
  const lynAudio=lyn152?content.querySelector('.lyn152-audio'):null;
  let lynTrack=-1;
  let abaTimeout, rad157Clock;
  const lcd = content.querySelector('.lcd'), leds = content.querySelector('.leds');
  const paint = ()=>{
    const screen = t.view(state);
    const role = content.querySelector('[data-lab-role]');
    if(role)role.value=state.role;
    if(t.controlAvailable)for(const button of content.querySelectorAll('.demo [data-key]'))
      button.hidden=!t.controlAvailable(state,button.dataset.key);
    let cursorLabel = mx && screen.matrix ? screen.matrix[screen.selected[0]][screen.selected[1]] : '';
    const textRows = screen.lines.map(line=>{
      // The MxPro list views mark exactly one current row in brackets.
      if (!mx || screen.matrix || !line.startsWith('[') || !line.endsWith(']')) return `<p>${esc(line)}</p>`;
      const row = line.slice(1,-1);
      cursorLabel = row.replace(/\s+/g,' ').trim();
      return `<p class="mx-selected mx-selected-row" aria-current="true">${esc(row)}</p>`;
    }).join('');
    const matrix = mx && screen.matrix ? `<div class="mx-menu" style="--mx-columns:${screen.matrix[0].length}">${screen.matrix.flatMap((row,r)=>row.map((label,c)=>
      `<span${r===screen.selected[0]&&c===screen.selected[1]?' class="mx-selected" aria-current="true"':''}>${esc(label || '')}</span>`)).join('')}</div>` : textRows;
    const focusXt2=xt2 && lcd.contains(document.activeElement)?{key:document.activeElement.dataset.key,filter:document.activeElement.dataset.xt2Filter}:null;
    const focusedCastKey=(cast||pr65)&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const co125Focus=(co125||pplus||pnano||cf3||ax106||hk107||dh113||zt114||bo117||cy119||fm123||ni126)&&lcd.contains(document.activeElement)
      ? (document.activeElement.dataset.co125Field||document.activeElement.dataset.paxField||document.activeElement.dataset.axis106Field||document.activeElement.dataset.hik107Field||document.activeElement.dataset.dahua113Field||document.activeElement.dataset.key):null;
    const ax130Focus=ax130&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const sv132Focus=sv132&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const aj133Focus=aj133&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const xt137Focus=xt137&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const iqFocus=iq145&&content.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const dmpFocus=dmp147&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const ultraFocus=ultra148&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const acFocus=ac149&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const lynFocus=lyn152&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const cdFocus=cd154&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    const napFocus=nap158&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    if(pac165){
      const colors={tx:'Red',rx:'Green'};
      for(const led of content.querySelectorAll('[data-pac165-lamp]')){
        const key=led.dataset.pac165Lamp, active=screen[key];
        led.classList.toggle('on',active);
        led.setAttribute('aria-label',colors[key]+' indicator '+(active?'on':'off'));
      }
    }
    if(nex164){
      const panel=content.querySelector('.nex164-unit');
      for(const button of panel.querySelectorAll('[data-key]')){
        button.setAttribute('aria-disabled',String(t.press(state,button.dataset.key)===state));
      }
      const caption=content.querySelector('.nex164-caption');
      caption.textContent=screen.screen==='history'?`Sample ${screen.indexLabel} · ${screen.code}: ${screen.meaning}`:'Lo · Log selected. Press YES.';
    }
    if(cas163){
      const panel=content.querySelector('.cas163-front');
      for(const button of panel.querySelectorAll('[data-key]')){
        button.setAttribute('aria-disabled',String(t.press(state,button.dataset.key)===state));
      }
      content.querySelector('.cas163-help').textContent=screen.hint;
    }
    if(acc161){
      const panel=content.querySelector('.acc161-unit');
      panel.querySelector('[data-key="0"]').setAttribute('aria-disabled',String(screen.screen==='history'));
      for(const led of panel.querySelectorAll('[data-zone]')){
        if(Number(led.dataset.zone)===screen.zone)led.setAttribute('aria-current','true');
        else led.removeAttribute('aria-current');
      }
    }
    if(fen160)for(const button of content.querySelectorAll('.fen160-box button[data-key]')){
      button.setAttribute('aria-disabled',String(t.press(state,button.dataset.key)===state));
    }
    const tdsFocus=tds159&&lcd.contains(document.activeElement)?document.activeElement.dataset.key:null;
    lcd.innerHTML = insp169 ? insp169Screen(screen) : tak168 ? tak168Screen(screen) : eat167 ? eat167Screen(screen) : ven166 ? ven166Screen(screen) : pac165 ? pac165Screen(screen) : nex164 ? nex164Screen(screen) : cas163 ? cas163Screen(screen) : sal162 ? sal162Screen(screen) : acc161 ? acc161Screen(screen) : fen160 ? fen160Screen(screen) : tds159 ? tds159Screen(screen) : nap158 ? nap158Screen(screen) : rad157 ? rad157Screen(screen) : aba156 ? aba156Screen(screen) : far155 ? far155Screen(screen) : cd154 ? cd154Screen(screen) : pa153 ? pa153Screen(screen) : lyn152 ? lyn152Screen(screen) : vs151 ? vs151Screen(screen) : esp150 ? esp150Screen(screen) : ac149 ? ac149Screen(screen) : ultra148 ? ultra148Screen(screen) : dmp147 ? dmp147Screen(screen) : apex146 ? apex146Screen(screen) : iq145 ? iq145Screen(screen) : ats144 ? ats144Screen(screen) : gw143 ? gw143Screen(screen) : ade142 ? ade142Screen(screen) : mir141 ? mir141Screen(screen) : sk140 ? sk140Screen(screen) : es139 ? ess139Screen(screen) : hk138 ? hkc138Screen(screen) : xt137 ? xts137Screen(screen) : po136 ? pot136Screen(screen) : vp135 ? vis135Screen(screen) : be134 ? bell134Screen(screen) : aj133 ? ajax133Screen(screen) : sv132 ? svr132Screen(screen) : ax130 ? axis130Screen(screen) : vi129 ? videx129Screen(screen) : ty128 ? tyco128Screen(screen) : hw127 ? hrde127Screen(state,screen) : ni126 ? nittan126Screen(state,screen) : si124 ? siemens124Screen(state,screen) : fm123 ? fermax123Screen(state,screen) : kf122 ? kfp122Screen(state,screen) : es121 ? est121Screen(screen) : fl120 ? firelite120Screen(state,screen) : cy119 ? cygnus119Screen(state,screen) : ds118 ? sprite118Screen(screen) : bo117 ? bosch117Screen(state,screen) : ai116 ? aip116Screen(state,screen) : ap115 ? ampac115Screen(state,screen) : zt114 ? zeta114Screen(state,screen) : dh113 ? dahua113Screen(state,screen) : fc112 ? fc112Screen(screen) : em111 ? ems111Screen(screen) : gf110 ? gfe110Screen(screen) : sp109 ? spc109Screen(screen,state) : ho108 ? hoch108Screen(screen) : hk107 ? hik107Screen(state,screen) : ax106 ? axis106Screen(state,screen) : se105 ? simplex105Screen(screen) : ca104 ? careAssistScreen(screen) : cf3 ? cf3000Screen(state,screen) : exg ? exgoScreen(screen) : (pplus||pnano) ? net2EventsScreen(state,screen) : co125 ? comelit125Screen(state,screen) : (ag4 || air) ? agility4Screen(screen) : o40 ? orisec40kScreen(screen) : sl10 ? sterlingScreen(screen) : emin ? euroMiniScreen(screen) : (r8p || vr8 || t5) ? veritasR8PlusScreen(screen) : s98 ? scantronic9930Screen(screen) : m690 ? ts690Screen(state,screen) : xt2 ? xt2ManagerScreen(state,screen) : p61 ? protec6100Screen(screen) : d20 ? dimension20Screen(screen) : p63 ? protec6300Screen(screen) : id2 ? id2000Screen(screen) : twin ? twinflexScreen(screen) : axis ? axisEnScreen(screen) : pr65 ? protec6500Screen(screen) : pearl ? pearlScreen(screen) : xfp ? castXfpScreen(screen) : cast ? castZfpScreen(screen) : id3 ? id3000Screen(screen) : zp ? zp3Screen(screen) : st ? sentriScreen(screen) : mx4 ? mx4Display(screen) : duo ? duonetScreen(screen) : haes ? haesScreen(screen) : `<strong>${esc(screen.title)}</strong>${dx?morleyRows(screen):cpa?screen.lines.map((line,i)=>`<p${i===0&&screen.current?' aria-current="true"':''}>${esc(line)}</p>`).join(''):matrix}`;
    if(co125Focus){
      const target=[...lcd.querySelectorAll('[data-co125-field],[data-pax-field],[data-axis106-field],[data-hik107-field],[data-dahua113-field],[data-key]')].find(el=>(el.dataset.co125Field||el.dataset.paxField||el.dataset.axis106Field||el.dataset.hik107Field||el.dataset.dahua113Field||el.dataset.key)===co125Focus);
      if(ni126&&(!target||target.disabled))lcd.querySelector('[data-nittan126-heading]')?.focus({preventScroll:true});
      else if(fm123&&(!target||target.disabled))lcd.querySelector('[data-fermax123-heading]')?.focus({preventScroll:true});
      else if(bo117&&(!target||target.disabled))lcd.querySelector('[data-bosch117-heading]')?.focus({preventScroll:true});
      else if(zt114&&(!target||target.disabled))lcd.querySelector('[data-zeta114-heading]')?.focus({preventScroll:true});
      else ((dh113&&(!target||target.disabled))?lcd.querySelector(co125Focus==='details'||co125Focus==='next'||co125Focus==='previous'?'[data-key="close-details"]':'[data-dahua113-heading]'):target)?.focus({preventScroll:true});
    }
    if(focusXt2){
      const target=[...lcd.querySelectorAll('[data-key],[data-xt2-filter]')].find(el=>focusXt2.key&&el.dataset.key===focusXt2.key||focusXt2.filter&&el.dataset.xt2Filter===focusXt2.filter);
      (target||lcd.querySelector('.xt2-view-title'))?.focus({preventScroll:true});
    }
    if(focusedCastKey){
      (Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===focusedCastKey)||
        lcd.querySelector('.cast-zfp-title, .pr65-body > strong')).focus({preventScroll:true});
    }
    if (id3) cursorLabel = screen.fields ? screen.fieldLabel + ' ' + screen.fields[screen.selectedField]
      : screen.rows?.[screen.selectedRow] || '';
    if (dx) cursorLabel=screen.matrix ? screen.matrix[screen.selected[0]][screen.selected[1]]
      : screen.rows?.[screen.selectedRow] || screen.current || '';
    if (zp || st || mx4 || duo || cpa || haes || cast || xfp || pearl || pr65 || axis || twin || id2 || p63 || d20 || p61 || xt2 || m690 || s98 || r8p || vr8 || emin || sl10 || t5 || o40 || ag4 || air || exg || cf3 || ca104 || se105 || ax106 || hk107 || ho108 || sp109 || gf110 || em111 || fc112 || dh113 || zt114 || ap115 || ai116 || bo117) cursorLabel=screen.current || '';
    if (st) {
      const lamp=content.querySelector('[data-sentri-lamp="Test"]');
      lamp.dataset.active=String(Boolean(screen.indicators?.find(i=>i.label==='Test')?.active));
      for (const [key,label] of [['menu-select',screen.legend[0]],['quit',screen.legend[1]]]) {
        const btn=content.querySelector(`[data-key="${key}"]`);
        btn.setAttribute('aria-label',label||'Inactive soft key');
        btn.setAttribute('aria-disabled',String(!label));
      }
    }
    if (mx || id3 || dx || zp || st || mx4 || duo || cpa || haes || cast || xfp || pearl || pr65 || axis || twin || id2 || p63 || d20 || p61 || xt2 || m690 || s98 || r8p || vr8 || emin || sl10 || t5 || o40 || ag4 || air || exg || cf3 || ca104 || se105 || ax106 || hk107 || ho108 || sp109 || gf110 || em111 || fc112 || dh113 || zt114 || ap115 || ai116 || bo117) content.querySelector('[data-cursor-label]').textContent = cursorLabel
      ? 'Highlighted: ' + cursorLabel : 'Screen: ' + screen.title;
    if(fl120)content.querySelector('[data-firelite120-trouble]').dataset.active=String(state.fault);
    if(fc112)content.querySelector('[data-fc112-fault]').dataset.active=String(state.scenario==='fault');
    if(em111)content.querySelector('[data-ems111-fault]').dataset.active=String(state.sample);
    const indicators=screen.indicators || [];
    if(cf3){
      for(const lamp of content.querySelectorAll('[data-cf3-lamp]')){
        const item=indicators.find(i=>i.label===lamp.dataset.cf3Lamp);
        lamp.dataset.active=String(Boolean(item?.active));
      }
      for(const zone of content.querySelectorAll('[data-cf3-zone]'))
        zone.dataset.mark=String(screen.active&&['4','7'].includes(zone.dataset.cf3Zone));

    }
    if(exg)for(const lamp of content.querySelectorAll('[data-exgo-lamp]')){
      const item=indicators.find(i=>i.label===lamp.dataset.exgoLamp);
      lamp.dataset.active=String(Boolean(item?.active));
    }
    if(pnano){
      for(const lamp of content.querySelectorAll('[data-nano-lamp]')){
        const item=indicators[Number(lamp.dataset.nanoLamp)];
        lamp.dataset.color=item?.color||'';
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.flashing=String(item?.pattern==='flashing');
      }
      content.querySelector('.nano-internal').hidden=state.coverClosed;
      content.querySelector('.nano-cover').hidden=!state.coverClosed;
      const toggle=content.querySelector('.nano-toggle');
      toggle.textContent=state.coverClosed?'Show board illustration':'Show cabinet exterior';
      toggle.setAttribute('aria-expanded',String(!state.coverClosed));
    }
    if(pplus)for(const lamp of content.querySelectorAll('[data-pax-lamp]')){
      const index=Number(lamp.dataset.paxLamp),item=indicators[index];
      lamp.dataset.active=String(Boolean(item?.active));lamp.dataset.color=item?.color||'';
      lamp.dataset.rate=item?.pattern==='flashing'?(index===1?screen.rate:'rapid'):'';
    }
    if(air)for(const lamp of content.querySelectorAll('[data-air-lamp]')){
      const item=indicators[Number(lamp.dataset.airLamp)];
      lamp.dataset.color=item?.color||'';
      lamp.dataset.flashing=String(item?.pattern==='flashing');
    }
    if(ag4)for(const lamp of content.querySelectorAll('[data-ag4-lamp]')){
      const item=indicators[Number(lamp.dataset.ag4Lamp)];
      lamp.dataset.active=String(Boolean(item?.active));
      lamp.dataset.color=item?.color||'';
      lamp.dataset.rate=item?.pattern==='flashing'?(item.label==='Power'?screen.rate:'rapid'):'';
    }
    if(o40)content.querySelector('[data-o40-led]').dataset.color=indicators[0]?.color||'';
    if(t5){
      for(const lamp of content.querySelectorAll('[data-t5-lamp]')){
        const item=indicators.find(x=>x.label===lamp.dataset.t5Lamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.flashing=String(item?.pattern==='flashing');
      }
      content.querySelector('.t5-cabinet').dataset.unset=String(!state.history);
      content.querySelector('.t5-cabinet').dataset.fn=String(state.history);
    }
    if(sl10){
      const cover=content.querySelector('.sl10-lid button');
      cover.setAttribute('aria-expanded',String(!state.covered));
      cover.textContent=state.covered?'Open keypad cover':'Close keypad cover';
      content.querySelector('.sl10-keys').hidden=state.covered;
    }
    if(emin){
      const cover=content.querySelector('.emin-shell [data-key="cover"]');
      cover.textContent=state.coverOpen?'Close keypad cover':'Open keypad cover';
      cover.setAttribute('aria-expanded',String(state.coverOpen));
      content.querySelector('.emin-keys').hidden=!state.coverOpen;
      content.querySelector('.emin-front-lid').hidden=state.coverOpen;
      for(const lamp of content.querySelectorAll('[data-emin-lamp]')){
        const item=indicators.find(x=>x.label===lamp.dataset.eminLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.flashing=String(item?.pattern==='flashing');
        lamp.dataset.color=item?.color||'';
      }
    }
    if(r8p||vr8){
      for(const lamp of content.querySelectorAll('[data-r8p-zone]')){
        const base='Zone '+lamp.dataset.r8pZone;
        const item=indicators.find(x=>x.label===base||x.label.startsWith(base+' '));
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.flashing=String(Boolean(item?.active&&(item.pattern==='flashing'||item.label.endsWith('(flash)'))));
      }
      const unsetLamp=content.querySelector('[data-r8p-status="unset"]');
      unsetLamp.dataset.active=String(state.phase==='overview'||state.phase==='testReady');
      unsetLamp.dataset.flashing=String(state.phase==='testReady');
    }
    if(vr8){
      const cover=content.querySelector('.r8p-cover button');
      cover.setAttribute('aria-expanded',String(!state.coverClosed));
      cover.textContent=state.coverClosed?'Open keypad cover':'Close keypad cover';
      content.querySelector('#vr8-keys').hidden=state.coverClosed;
    }
    if(s98){
      const mains=content.querySelector('[data-s98-lamp="mains"]');
      mains.dataset.active='true'; mains.dataset.flashing=String(state.mains==='interrupted');
      content.querySelector('[data-s98-lamp="service"]').dataset.active=String(state.mains==='interrupted');
    }
    if(m690){
      const cover=content.querySelector('[data-key="cover"]');
      cover.textContent=state.coverOpen?'Close keypad cover':'Open keypad cover';
      cover.setAttribute('aria-expanded',String(state.coverOpen));
      content.querySelector('.m690-grid').hidden=!state.coverOpen;
      content.querySelector('.m690-closed').hidden=state.coverOpen;
      for(const lamp of content.querySelectorAll('[data-m690-lamp]')){
        const item=indicators.find(item=>item.label===lamp.dataset.m690Lamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.flashing=String(item?.pattern==='flashing');
      }
    }
    if(p61) for(const lamp of content.querySelectorAll('[data-p61-lamp]')){
      const item=indicators.find(item=>item.label===lamp.dataset.p61Lamp);
      lamp.dataset.active=String(Boolean(item?.active));
      lamp.dataset.flashing=String(item?.pattern==='flashing');
      if(item?.color)lamp.dataset.color=item.color;
    }
    if(d20) for(const lamp of content.querySelectorAll('[data-d20-lamp]')){
      lamp.dataset.active=String(Boolean(indicators.find(item=>item.label===lamp.dataset.d20Lamp)?.active));
    }
    if(p63) for(const lamp of content.querySelectorAll('[data-p63-lamp]')){
      lamp.dataset.active=String(Boolean(indicators.find(item=>item.label===lamp.dataset.p63Lamp)?.active));
    }
    if(id2) for(const lamp of content.querySelectorAll('[data-id2-lamp]')){
      lamp.dataset.active=String(Boolean(indicators.find(item=>item.label===lamp.dataset.id2Lamp)?.active));
    }
    if(twin){
      for(const lamp of content.querySelectorAll('[data-tf-lamp]')){
        const item=indicators.find(x=>x.label===lamp.dataset.tfLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item?.pattern==='flashing'));
      }
    }
    if(axis){
      for(const lamp of content.querySelectorAll('[data-axis-lamp]')){
        const item=indicators.find(x=>x.label===lamp.dataset.axisLamp);
        lamp.dataset.active=String(Boolean(item?.active));
      }
    }
    if(pr65){
      for(const lamp of content.querySelectorAll('[data-pr65-lamp]')){
        const item=indicators.find(x=>x.label===lamp.dataset.pr65Lamp);
        lamp.dataset.active=String(lamp.dataset.pr65Lamp==='Power'||Boolean(item?.active));
        lamp.dataset.flashing=String(Boolean(item?.active&&item?.pattern==='flashing'));
      }
    }
    if(pearl){
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-pearl-lamp]')){
        const item=bank.get(lamp.dataset.pearlLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
      }
    }
    if(xfp){
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-xfp-lamp]')){
        const item=bank.get(lamp.dataset.xfpLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
      }
    }
    if(cast){
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-cast-lamp]')){
        const item=bank.get(lamp.dataset.castLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
      }
      for(const spare of content.querySelectorAll('.cast-spare'))spare.dataset.active=String(state.lamps);
    }
    if(haes){
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-haes-lamp]')){
        const item=bank.get(lamp.dataset.haesLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
      }
    }
    if(cfp){
      content.querySelector('[data-key="lamp-test"]').setAttribute('aria-disabled',String(!screen.accessed));
      for(const key of content.querySelectorAll('.demo button')){
        if(key.dataset.key==='close-lamp-demo') continue;
        key.setAttribute('aria-pressed',String(key.dataset.key===screen.demoSelection));
        const tag=key.querySelector('small');
        if(tag) tag.remove();
        if(key.dataset.key===screen.demoSelection){
          const chosen=document.createElement('small');
          chosen.textContent='Selected';
          key.append(chosen);
        }
      }
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-cfp-lamp]')){
        const item=bank.get(lamp.dataset.cfpLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
      }
    }
    if(cpa){
      const mode=content.querySelector('[data-cpa-mode]');
      mode.innerHTML=cpaMode(screen.mode);
      mode.setAttribute('aria-label',screen.mode?'System mode '+screen.mode:'System mode blank');
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-cpa-lamp]')){
        const item=bank.get(lamp.dataset.cpaLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(Boolean(item?.active&&item.pattern==='flashing'));
      }
    }
    if(duo){
      const bank=new Map(indicators.map(item=>[item.label,item]));
      for(const lamp of content.querySelectorAll('[data-duo-lamp]')){
        const item=bank.get(lamp.dataset.duoLamp);
        lamp.dataset.active=String(Boolean(item?.active));
        lamp.dataset.color=item?.color||'';
        lamp.dataset.flashing=String(item?.active&&item.pattern==='flashing');
      }
    }
    leds.innerHTML = (st?['Common Fault','Power','Common Fire','Test'].map(label=>indicators.find(i=>i.label===label)).filter(Boolean):indicators).map(indicatorMarker).join('');
    leds.hidden = !screen.indicators?.length;
    const flashNote = screen.indicators?.some(item=>item.active && item.pattern === 'flashing')
      ? 'Flashing is marked by a ring and label instead of animated.' : '';
    if(tdsFocus){
      const fallback=screen.screen==='dashboard'?'archive':'get';
      (lcd.querySelector('[data-key="'+tdsFocus+'"]:not([aria-disabled="true"])')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
    }
    if(napFocus){
      const fallback=screen.screen==='home'?'history':'full';
      (lcd.querySelector('[data-key="'+napFocus+'"]')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
    }
    if(rad157){
      const front=content.querySelector('.rad157-face');
      for(const button of front.querySelectorAll('[data-key]')){
        button.setAttribute('aria-disabled',String(t.press(state,button.dataset.key)===state));
      }
    }
    if(aba156){
      const front=content.querySelector('.aba156-case');
      for(const button of front.querySelectorAll('[data-key]')){
        button.setAttribute('aria-disabled',String(t.press(state,button.dataset.key)===state));
      }
    }
    if(far155){
      const front=content.querySelector('.far155-cabinet');
      for(const [index,button] of Array.from(front.querySelectorAll('[data-key]')).entries()){
        const name='M'+(index+1);
        button.setAttribute('aria-label',screen.map[index]?name+' · '+screen.map[index]:name);
        button.setAttribute('aria-disabled',String(t.press(state,button.dataset.key)===state));
      }
    }
    if(cdFocus){
      const fallback=screen.screen==='dashboard'?'events':screen.screen==='details'?'close-details':cdFocus==='close-details'&&screen.selected?'event-'+screen.selected:'detailed-view';
      (lcd.querySelector('[data-key="'+cdFocus+'"]:not([aria-disabled="true"])')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
    }
    if(pa153){
      const shell=content.querySelector('.pa153-shell');
      const scrub=shell.querySelector('[data-pa153-scrub]');
      scrub.value=String(screen.second);
      scrub.setAttribute('aria-valuetext',screen.time);
      const track=shell.querySelector('.pa153-bands');
      const pct=x=>100*x/screen.limit+'%';
      const stops=screen.segments.map(([a,b])=>'#d3ddce '+pct(a)+', #79be58 '+pct(a)+', #79be58 '+pct(b)+', #d3ddce '+pct(b));
      track.style.setProperty('--pa153-track','linear-gradient(90deg,#d3ddce,'+stops.join(',')+',#d3ddce)');
      const date=shell.querySelector('[data-key="choose-date"]');
      date.setAttribute('aria-expanded',String(screen.datePicker));
      date.textContent='▣ '+screen.days[screen.day].label;
      shell.querySelector('.pa153-date-menu').hidden=!screen.datePicker;
      for(const [i] of screen.days.entries())shell.querySelector('[data-key="date-'+i+'"]').setAttribute('aria-pressed',String(screen.day===i));
      const play=shell.querySelector('[data-key="toggle-play"]');
      play.textContent=screen.playing?'Ⅱ':'▶';
      play.setAttribute('aria-pressed',String(screen.playing));
      play.setAttribute('aria-disabled',String(!screen.watching||screen.datePicker));
      shell.querySelector('[data-key="speed"]').textContent=screen.speed+'×';
    }
    if(lynAudio){
      if(!screen.playing){
        lynAudio.pause();
        lynTrack=-1;
      }else if(lynTrack!==screen.selected){
        const index=screen.selected;
        lynTrack=index;
        lynAudio.src=t.audio[index];
        lynAudio.play().catch(()=>{
          if(!lcd.isConnected||lynTrack!==index||!t.view(state).playing)return;
          state=t.press(state,'stop');
          paint();
        });
      }
      if(lynFocus){
        const fallback=screen.screen==='home'?'messages':screen.playing?'stop':screen.selected<0?'sample-0':'play';
        (lcd.querySelector('[data-key="'+lynFocus+'"]:not([aria-disabled="true"])')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
      }
    }
    if(vs151){
      const front=content.querySelector('.vs151-cabinet');
      for(const k of front.querySelectorAll('[data-key]')){
        k.setAttribute('aria-disabled',String(k.dataset.key!=='menu'&&t.press(state,k.dataset.key)===state));
      }
    }
    if(esp150){
      const front=content.querySelector('.esp150-shell');
      const tbl=front.querySelector('[data-key="tbl"]'), second=front.querySelector('[data-key="2nd"]'), exit=front.querySelector('[data-key="return-practice"]');
      const focused=document.activeElement;
      tbl.dataset.lit='true';
      tbl.dataset.flash=String(screen.screen!=='standby');
      tbl.setAttribute('aria-disabled',String(screen.screen!=='standby'));
      second.setAttribute('aria-disabled',String(screen.screen!=='memory'));
      exit.hidden=screen.screen==='standby';
      for(const cap of front.querySelectorAll('[data-keycap]'))cap.dataset.lit=String(screen.visible.some(f=>String(f.key)===cap.dataset.keycap));
      if(focused===tbl&&screen.screen==='memory')second.focus({preventScroll:true});
      if(focused===second&&screen.screen==='current')exit.focus({preventScroll:true});
      if(focused===exit&&screen.screen==='standby')tbl.focus({preventScroll:true});
    }
    if(acFocus){
      const fallback=screen.screen==='standby'?'menu':screen.screen==='menu'?'trouble-log':screen.selected+1<screen.records.length?'down':'up';
      (lcd.querySelector('[data-key="'+acFocus+'"][aria-disabled=false]')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
    }
    if(ultraFocus){
      const fallback=screen.screen==='call'?'cancel':screen.rows[0]?.id||'letter-Q';
      (lcd.querySelector('[data-key="'+ultraFocus+'"]')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
    }
    if(dmpFocus){
      const fallback=screen.screen==='home'?(screen.page?'events':'carousel-down'):screen.screen==='display'?'select':screen.screen==='order'?'frst':screen.order==='frst'?'cmd':'back';
      (lcd.querySelector('[data-key="'+dmpFocus+'"][aria-disabled=false]')||lcd.querySelector('[data-key="'+fallback+'"]'))?.focus({preventScroll:true});
    }
    if(apex146){
      const front=content.querySelector('.apex146-case');
      for(const key of front.querySelectorAll('[data-key]')){
        const id=key.dataset.key;
        const enabled=id==='cancel'?screen.screen!=='idle':id==='call'?screen.screen==='entry':screen.screen==='idle'||(screen.screen==='entry'&&screen.digits.length<2);
        key.setAttribute('aria-disabled',String(!enabled));
      }
    }
    if(iq145){
      content.querySelector('.iq145-foot button').hidden=screen.screen==='home';
      const keys=['open-center','contact','alerts','messages','practice-home'];
      if(keys.includes(iqFocus)){
        const target=screen.screen==='home'?'open-center':iqFocus==='open-center'?'contact':iqFocus;
        content.querySelector('[data-key="'+target+'"]')?.focus({preventScroll:true});
      }
    }
    if(ats144){
      const front=content.querySelector('.ats144-case');
      const isMenu=['main','filters'].includes(screen.screen);
      const selectable=(screen.screen==='main'&&screen.row===1)||(screen.screen==='filters'&&screen.row===0);
      for(const [key,enabled] of Object.entries({menu:screen.screen==='idle','3':screen.screen==='main','1':screen.screen==='filters',up:isMenu||screen.screen==='history',down:isMenu||screen.screen==='history',right:selectable,enter:selectable||screen.screen==='history',left:screen.screen!=='idle',clear:screen.screen!=='idle'})){
        front.querySelector('[data-key="'+key+'"]').setAttribute('aria-disabled',String(!enabled));
      }
    }
    if(gw143){
      const front=content.querySelector('.gw143-case');
      for(const [key,enabled] of Object.entries({'1':screen.screen==='log','6':screen.screen==='main','7':screen.screen==='main'})){
        front.querySelector('[data-key="'+key+'"]').setAttribute('aria-disabled',String(!enabled));
      }
      const pager=content.querySelector('.gw143-sample');
      pager.hidden=screen.screen!=='history';
      pager.querySelector('[data-key="sample-older"]').setAttribute('aria-disabled',String(screen.index===2));
      pager.querySelector('[data-key="sample-newer"]').setAttribute('aria-disabled',String(screen.index===0));
    }
    if(ade142){
      const front=content.querySelector('.ade142-case');
      front.dataset.day=String(screen.screen==='idle');
      for(const key of front.querySelectorAll('[data-key]')){
        const id=key.dataset.key;
        const available=id==='prog'?['idle','log'].includes(screen.screen):
          id==='chime'?screen.screen.startsWith('program'):
          id==='reset'?screen.screen!=='idle':
          id==='set'?['log','lookup'].includes(screen.screen):
          ['up','omit'].includes(id)?screen.screen==='log':
          screen.screen==='lookup'||(screen.screen==='format'&&id==='1');
        key.setAttribute('aria-disabled',String(!available));
      }
    }
    if(mir141){
      const front=content.querySelector('.mir141-case');
      front.querySelector('[data-key="trouble-queue"]').setAttribute('aria-pressed',String(screen.screen==='queue'));
      for(const key of ['up','down'])front.querySelector('[data-key="'+key+'"]').setAttribute('aria-disabled',String(screen.screen!=='queue'));
    }
    if(sk140){
      const front=content.querySelector('.sk140-case');
      for(const [key,enabled] of Object.entries({enter:screen.screen==='idle'||(screen.screen==='menu'&&screen.row===2),right:screen.screen==='idle',left:screen.screen!=='idle','3':screen.screen==='menu',up:screen.screen!=='idle',down:screen.screen!=='idle'})){
        front.querySelector('[data-key="'+key+'"]').setAttribute('aria-disabled',String(!enabled));
      }
    }
    if(es139){
      const front=content.querySelector('.ess139-case');
      front.querySelector('[data-key="f1"]').setAttribute('aria-label',screen.screen==='overview'?'F1 Status':'F1 Overview');
      front.querySelector('[data-key="f4"]').setAttribute('aria-label',screen.screen==='overview'?'F4 Alarm counter (reference only)':'F4 Info');
      front.querySelector('[data-key="f4"]').setAttribute('aria-disabled',String(screen.screen!=='detail'));
      for(const key of ['up','down'])front.querySelector('[data-key="'+key+'"]').setAttribute('aria-disabled',String(screen.screen!=='overview'));
    }
    if(hk138){
      content.querySelector('.hkc138-browse').hidden=!screen.inLog;
      content.querySelector('.hkc138-browse [data-key="older"]').setAttribute('aria-disabled',String(screen.row>=screen.max-1));
      content.querySelector('.hkc138-browse [data-key="newer"]').setAttribute('aria-disabled',String(screen.row===0));
    }
    if(xt137){
      if(xt137Focus){
        const focus=Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===xt137Focus)||lcd.querySelector('[data-key="toggle"],[data-key="back"]');
        focus?.focus({preventScroll:true});
      }
      if(!screen.playing){clearTimeout(xts137Timer);xts137Timer=0;}
      else if(!xts137Timer)xts137Timer=setTimeout(()=>{
        xts137Timer=0;
        if(!lcd.isConnected||!state.playing)return;
        state=t.press(state,'tick');
        paint();
      },500);
    }
    if(vp135){
      const front=content.querySelector('.vis135-case');
      const lamps=new Map(screen.indicators.map(lamp=>[lamp.label,lamp.active]));
      for(const lamp of front.querySelectorAll('[data-vis135-lamp]'))lamp.dataset.vis135On=String(lamps.get(lamp.dataset.vis135Lamp));
      front.querySelector('[data-key="demo-normal"]').setAttribute('aria-pressed',String(!screen.active));
      front.querySelector('[data-key="demo-trouble"]').setAttribute('aria-pressed',String(screen.active));
    }
    if(aj133){
      const scenario=content.querySelector('.ajax133-scenarios');
      scenario.querySelector('[data-key="sample-normal"]').setAttribute('aria-pressed',String(!screen.active));
      scenario.querySelector('[data-key="sample-power"]').setAttribute('aria-pressed',String(screen.active));
      if(aj133Focus){
        const focus=Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===aj133Focus)||lcd.querySelector('[data-key="back"],[data-key="devices"]');
        focus?.focus({preventScroll:true});
      }
    }
    if(sv132Focus){
      const active=Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===sv132Focus)||content.querySelector('.svr132-pad [data-key="enter"]');
      active?.focus({preventScroll:true});
    }
    if(ax130){
      if(ax130Focus){
        const active=Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===ax130Focus)||lcd.querySelector('[data-key="overview"],[data-key="playback"]');
        active?.focus({preventScroll:true});
      }
      if(!screen.playing) {clearTimeout(axis130Timer);axis130Timer=0;}
      else if(!axis130Timer)axis130Timer=setTimeout(()=>{
        axis130Timer=0;
        if(!lcd.isConnected||!state.playing)return;
        state=t.press(state,'tick');
        paint();
      },500);
    }
    if(vi129){
      const front=content.querySelector('.videx129-case');
      const handset=front.querySelector('[data-key="handset"]');
      const label=screen.lifted?'Replace handset':'Lift handset';
      handset.setAttribute('aria-label',label);
      handset.setAttribute('aria-pressed',String(screen.lifted));
      handset.querySelector('span').textContent=label;
      for(const item of front.querySelectorAll('[data-key^="volume-"]'))item.setAttribute('aria-pressed',String(item.dataset.key==='volume-'+screen.volume));
      for(const item of front.querySelectorAll('[data-key^="brightness-"]'))item.setAttribute('aria-disabled',String(!screen.picture));
      content.querySelector('[data-key="demo-call"]').setAttribute('aria-disabled',String(screen.picture||screen.lifted));
    }
    content.querySelector('[data-screen-note]').textContent = [screen.note, flashNote].filter(Boolean).join(' ');
  };
  if(insp169){
    lcd.addEventListener('change',event=>{
      if(!event.target.matches('[data-insp169-role]'))return;
      state=t.press(state,'role-'+event.target.value);
      paint();lcd.querySelector('[data-insp169-role]')?.focus({preventScroll:true});
    });
    lcd.addEventListener('input',event=>{
      if(!event.target.matches('[data-insp169-term]'))return;
      state=t.press(state,'term:'+event.target.value);
      const screen=t.view(state);
      lcd.querySelector('.insp169-events').innerHTML=insp169Items(screen);
      lcd.querySelector('.insp169-count').textContent=screen.rows.length+' sample event'+(screen.rows.length===1?'':'s');
    });
  }
  if(tak168)lcd.addEventListener('change',event=>{
    const target=event.target;
    const role=target.matches('[data-tak168-role]');
    const value=target.matches('[data-tak168-value]');
    if(!role&&!value)return;
    state=t.press(state,(role?'role-':'value:')+target.value);
    paint();lcd.querySelector(role?'[data-tak168-role]':'[data-tak168-value]')?.focus({preventScroll:true});
  });
  if(eat167)lcd.addEventListener('change',event=>{
    const target=event.target;
    const role=target.matches('[data-eat167-role]');
    const date=target.matches('[data-eat167-date]');
    if(!role&&!date)return;
    state=t.press(state,(role?'role-':'date:')+target.value);
    paint();lcd.querySelector(role?'[data-eat167-role]':'[data-eat167-date]')?.focus({preventScroll:true});
  });
  if(sal162){
    const sync = event=>{
      const field=event.target.dataset.sal162Field;
      if(field)state=t.press(state,'set',{field,value:event.target.value});
    };
    lcd.addEventListener('input',sync);
    lcd.addEventListener('change',sync);
    lcd.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&event.target.tagName==='INPUT'&&event.target.dataset.sal162Field){
        event.preventDefault();
        lcd.querySelector('[data-key="search"]')?.click();
      }
    });
  }
  if(tds159){
    lcd.addEventListener('input',event=>{
      const field=event.target.dataset.tds159Field;
      if(field)state=t.press(state,'field:'+field+':'+event.target.value);
    });
    lcd.addEventListener('keydown',event=>{
      if(event.key!=='Enter'||event.target.dataset.tds159Field!=='term')return;
      event.preventDefault();
      state=t.press(state,'add-term');paint();
      lcd.querySelector('[data-tds159-field="term"]')?.focus({preventScroll:true});
    });
  }
  if(cd154){
    lcd.addEventListener('dblclick',event=>{
      const key=event.target.closest('[data-key^="event-"]');
      if(!key)return;
      const next=t.press(t.press(state,key.dataset.key),'inspect');
      if(next!==state){state=next;paint();}
    });
    lcd.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&t.view(state).screen==='details'){
        event.preventDefault();
        state=t.press(state,'close-details');paint();
      }
    });
  }
  if(pa153){
    const scrub=content.querySelector('[data-pa153-scrub]');
    scrub.addEventListener('input',()=>{state=t.press(state,'scrub-'+scrub.value);paint();});
    const dateButton=content.querySelector('[data-key="choose-date"]');
    const rail=content.querySelector('.pa153-rail');
    rail.addEventListener('click',event=>{
      const key=event.target.closest('button')?.dataset.key;
      const shouldFocus=key==='close-date'||/^date-[01]$/.test(key||'');
      if(shouldFocus)queueMicrotask(()=>dateButton.focus({preventScroll:true}));
    });
    const clock=setInterval(()=>{
      if(!lcd.isConnected){clearInterval(clock);return;}
      if(document.hidden)return;
      const next=t.press(state,'tick');
      if(next!==state){state=next;paint();}
    },1000);
  }
  if(lynAudio){
    const routing=new AbortController();
    const dispose=()=>{lynAudio.pause();lynAudio.removeAttribute('src');lynAudio.load();routing.abort();};
    for(const event of ['hashchange','pagehide'])window.addEventListener(event,dispose,{signal:routing.signal});
    lynAudio.addEventListener('ended',()=>{
      if(!lcd.isConnected||lynTrack<0||!t.view(state).playing)return;
      state=t.press(state,'track-ended');
      paint();
    },{signal:routing.signal});
  }
  let acc161Clock=0, nex164Clock=0, ven166Timer=0;
  if(ds118){
    const demoClock=setInterval(()=>{
      if(!lcd.isConnected){clearInterval(demoClock);return;}
      if(document.hidden)return;
      const next=t.press(state,'tick');
      if(next!==state){state=next;paint();}
    },750);
  }
  content.querySelector('.board').addEventListener('click',event=>{
    const key = event.target.closest('button');
    if (key?.dataset.key && key.getAttribute('aria-disabled')!=='true') {
      if(insp169){
        const id=key.dataset.key, retain=key===document.activeElement;
        state=t.press(state,id);paint();
        if(retain){
          const controls=Array.from(lcd.querySelectorAll('button[data-key]')).filter(el=>el.getAttribute('aria-disabled')!=='true');
          const target=id==='search'&&state.search?lcd.querySelector('[data-insp169-term]'):null;
          (target||controls.find(el=>el.dataset.key===id)||controls[0])?.focus({preventScroll:true});
        }
        return;
      }
      if(tak168){
        const id=key.dataset.key, retain=key===document.activeElement;
        state=t.press(state,id);paint();
        if(retain){
          const controls=Array.from(lcd.querySelectorAll('button[data-key]')).filter(el=>el.getAttribute('aria-disabled')!=='true');
          (controls.find(el=>id==='back'&&state.screen==='events'&&state.selectedEvent&&el.dataset.key==='event-detail:'+state.selectedEvent)
           ||controls.find(el=>el.dataset.key===id)||controls[0])?.focus({preventScroll:true});
        }
        return;
      }
      if(eat167){
        const id=key.dataset.key, retain=key===document.activeElement;
        state=t.press(state,id);paint();
        if(retain){
          const controls=Array.from(lcd.querySelectorAll('button[data-key]')).filter(el=>el.getAttribute('aria-disabled')!=='true');
          (controls.find(el=>el.dataset.key===id)||controls[0])?.focus({preventScroll:true});
        }
        return;
      }
      if(ven166){
        const id=key.dataset.key, retain=key===document.activeElement;
        const restore=()=>Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===id)?.focus({preventScroll:true});
        state=t.press(state,id);paint();
        if(retain)restore();
        if(id==='test-lamps'){
          clearTimeout(ven166Timer);
          ven166Timer=setTimeout(()=>{
            if(!lcd.isConnected||!state.testing)return;
            const restoreFocus=document.activeElement?.dataset.key===id;
            state=t.press(state,'complete');paint();
            if(restoreFocus)restore();
          },2400);
        }
        return;
      }
      if(pac165){
        const id=key.dataset.key, retain=key===document.activeElement;
        state=t.press(state,id);paint();
        if(retain)Array.from(lcd.querySelectorAll('[data-key]')).find(el=>el.dataset.key===id)?.focus({preventScroll:true});
        return;
      }
      if(sal162){
        const action=key.dataset.key, before=state;
        state=t.press(state,action);
        if(action==='search'&&state===before&&state.editing==='date'){
          lcd.querySelector('.sal162-error').hidden=false;
          return;
        }
        paint();
        const focus=action.startsWith('filter-')?lcd.querySelector('[data-sal162-field]'):
          action==='audit-trail'?lcd.querySelector('[data-key="filter-date"]'):
          state.screen==='audit'?lcd.querySelector('[data-key="filter-'+(before.editing||action.replace('remove-',''))+'"]'):null;
        focus?.focus({preventScroll:true});
        return;
      }
      state=t.press(state,zp&&key.dataset.key.startsWith('keypad-')?key.dataset.key.slice(7):key.dataset.key);
      if(nex164){
        clearInterval(nex164Clock);
        if(state.screen==='history'){
          if(matchMedia('(prefers-reduced-motion: reduce)').matches)state=t.press(state,'tick');
          else nex164Clock=setInterval(()=>{
            if(!lcd.isConnected){clearInterval(nex164Clock);return;}
            if(document.hidden)return;
            state=t.press(state,'tick');
            lcd.innerHTML=nex164Screen(t.view(state));
          },1600);
        }
      }
      if(acc161&&key.dataset.key==='0'){
        clearInterval(acc161Clock);
        acc161Clock=setInterval(()=>{
          if(!lcd.isConnected){clearInterval(acc161Clock);return;}
          if(document.hidden)return;
          state=t.press(state,'tick');
          paint();
          if(state.screen==='done')clearInterval(acc161Clock);
        },850);
      }
      if(fm123&&key.dataset.key==='demo'){
        clearTimeout(fermax123Timeout);
        fermax123Timeout=setTimeout(()=>{
          if(!lcd.isConnected)return;
          state=t.press(state,'timeout');
          paint();
        },30000);
      }
      if(rad157){
        clearInterval(rad157Clock);
        if(state.screen==='history')rad157Clock=setInterval(()=>{
          if(!lcd.isConnected){clearInterval(rad157Clock);return;}
          if(document.hidden)return;
          state=t.press(state,'swap-hint');
          paint();
        },4000);
      }

      if(aba156){
        clearTimeout(abaTimeout);
        if(state.description)abaTimeout=setTimeout(()=>{
          if(!lcd.isConnected)return;
          state=t.press(state,'clear-description');
          paint();
        },2000);
      }
      if(cd154&&key.dataset.key.startsWith('event-')){
        for(const row of lcd.querySelectorAll('[data-key^="event-"]')){
          row.setAttribute('aria-pressed',String(row.dataset.key==='event-'+state.selected));
        }
        lcd.querySelector('[data-key="inspect"]').setAttribute('aria-disabled',String(!state.selected));
        return;
      }
      paint();
      if((cast&&key.dataset.key==='lamp-test'&&state.lamps)||(xfp&&key.dataset.key==='accept'&&state.screen==='lamps')){
        clearTimeout(lampTimeout);
        lampTimeout=setTimeout(()=>{
          if(!lcd.isConnected)return;
          state=t.press(state,xfp?'lamp-expire':'lamp-expired');
          paint();
        },2000);
      }
    }
    else if (haes && key?.dataset.haesKey) { state=t.press(state,key.dataset.haesKey);paint(); }
    else if (key?.hasAttribute('data-reset')) { state=t.initialState();paint(); }
  });
  if(pplus||pnano){
    lcd.addEventListener('input',event=>{
      if(event.target.dataset.paxField==='keyword')state=t.press(state,'event-keyword='+event.target.value);
    });
    lcd.addEventListener('change',event=>{
      if(event.target.dataset.paxField==='type')state=t.press(state,'event-type='+event.target.value);
      if(event.target.dataset.paxField==='door'){
        state=t.press(state,'event-door='+event.target.value);
        paint();
      }
    });
    lcd.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&event.target.dataset.paxField==='keyword'){
        event.preventDefault();state=t.press(state,'events-search');paint();
      }
    });
  }
  if(ty128)content.querySelector('.tyco128-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key={ArrowUp:'up',ArrowDown:'down'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(hw127)content.querySelector('.hrde127-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'esc',Enter:'sel'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(si124)content.querySelector('.siemens124-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'back',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(kf122)content.querySelector('.kfp122-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',Enter:'press',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(es121)content.querySelector('.est121-case').addEventListener('keydown',event=>{
    const key={ArrowUp:'previous',ArrowDown:'next',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(fl120)content.querySelector('.firelite120-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={Escape:'esc',Enter:'enter'}[event.key]||(/^[0-9]$/.test(event.key)?'digit-'+event.key:'');
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(ai116)content.querySelector('.aip116-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key={ArrowUp:'up',ArrowDown:'down',Escape:'cancel'}[event.key]||(/^[0-9]$/.test(event.key)?'digit-'+event.key:'');
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(ap115)content.querySelector('.ampac115-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key={ArrowLeft:'previous',ArrowRight:'next',Escape:'back','0':'digit-0','1':'digit-1','3':'digit-3'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(zt114)lcd.addEventListener('keydown',event=>{
    const key={ArrowUp:'up',ArrowDown:'down',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(dh113)lcd.addEventListener('change',event=>{
    const field=event.target.dataset.dahua113Field;
    if(field==='type'||field==='period'){state=t.press(state,'pick-'+field+':'+event.target.value);paint();}
  });
  if(co125)lcd.addEventListener('change',event=>{
    const field=event.target.dataset.co125Field;
    if(field){const next=t.press(state,field+'='+event.target.value);if(next!==state){state=next;paint();}}
  });
  if(xt2)lcd.addEventListener('change',event=>{
    const field=event.target.dataset.xt2Filter;
    if(field){const next=t.press(state,field+'='+event.target.value);if(next!==state){state=next;paint();}}
  });
  if(pr65)lcd.addEventListener('change',event=>{
    if(event.target.matches('[data-pr65-date]')){
      const next=t.press(state,'from:'+event.target.value);
      if(next!==state){state=next;paint();}
    }
  });
  if (mx || mx4) content.querySelector(mx4?'.mx4-cabinet':'.mx-enclosure').addEventListener('keydown',event=>{
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || (event.key==='Enter' && event.target.closest('button'))) return;
    const physical = {ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'esc',Enter:'enter',m:'menu'}[event.key]
      || (/^[0-9]$/.test(event.key) ? 'digit-' + event.key : '');
    if (physical) {event.preventDefault();state=t.press(state,physical);paint();}
  });
  if(fc112)content.querySelector('.fc112-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'escape'}[event.key]||(/^[1-7]$/.test(event.key)?'key-'+event.key:'');
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(em111)content.querySelector('.ems111-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'one',ArrowRight:'two',ArrowDown:'three',ArrowLeft:'four',Escape:'four',Enter:'select'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(gf110)content.querySelector('.gfe110-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={Enter:'enter',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(sp109)content.querySelector('.spc109-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={Enter:'select',Escape:'exit'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(ho108)content.querySelector('.hoch108-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'exit'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(hk107)content.querySelector('.hik107-case').addEventListener('change',event=>{
    const field=event.target.dataset.hik107Field;
    if(field==='day'||field==='channel'||field==='minute'){state=t.press(state,'pick-'+field+':'+event.target.value);paint();}
  });
  if(ax106)content.querySelector('.axis106-case').addEventListener('change',event=>{
    const field=event.target.dataset.axis106Field;
    if(field==='door'||field==='topic'){state=t.press(state,'filter-'+field+':'+event.target.value);paint();}
  });
  if(ca104)content.querySelector('.care104-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',Enter:'select'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(cf3)content.querySelector('.cf3-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const key={ArrowUp:'up',ArrowDown:'down'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(exg)content.querySelector('.exgo-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const key={ArrowUp:'up',ArrowDown:'down'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(ag4||air)content.querySelector('.ag4-panda').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'older',ArrowLeft:'older',ArrowDown:'newer',ArrowRight:'newer',Enter:'enter',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(o40)content.querySelector('.o40-cabinet').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'enter',Escape:'back'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(t5)content.querySelector('.t5-cabinet').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const key=/^[0-8]$/.test(event.key)?'digit-'+event.key:event.key==='Escape'?'digit-0':'';
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(sl10)content.querySelector('.sl10-shell').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const key={ArrowUp:'up',ArrowDown:'down',Escape:'func'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(emin)content.querySelector('.emin-shell').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={a:'a',b:'b',c:'c',d:'d',enter:'yes',escape:'no'}[event.key.toLowerCase()];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(r8p||vr8)content.querySelector('.r8p-shell').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const key=/^[0-7]$/.test(event.key)?'digit-'+event.key:event.key==='Escape'?'reset-view':event.key.toLowerCase()==='p'?'prog-test':'';
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(s98)content.querySelector('.s98-shell').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={1:'older',3:'newer',5:'five',9:'nine',Escape:'exit-log',Enter:'timestamp'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(m690)content.querySelector('.m690-shell').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={a:'a',b:'b',c:'c',2:'two',9:'nine',enter:'ent',escape:'esc'}[event.key.toLowerCase()];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(p61)content.querySelector('.p61-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'back',Enter:'enter'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(d20)content.querySelector('.d20-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'enter',Escape:'back',x:'back',
      1:'one',2:'two',3:'three',4:'four',5:'five',6:'six',7:'seven',8:'eight'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(p63)content.querySelector('.p63-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowLeft:'previous',ArrowRight:'next',ArrowUp:'previous',ArrowDown:'next',Enter:'select',Escape:'menu',m:'menu'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(id2)content.querySelector('.id2-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const physical={ArrowUp:'up',ArrowDown:'down',Escape:'back',Enter:'select'}[event.key]
      ||(/^[0-9]$/.test(event.key)?'digit-'+event.key:'');
    if(physical){event.preventDefault();state=t.press(state,physical);paint();}
  });
  if (id3) content.querySelector('.id3-enclosure').addEventListener('keydown',event=>{
    if (event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button'))) return;
    const physical = {ArrowUp:'older',ArrowDown:'newer',ArrowLeft:'left',ArrowRight:'right',Escape:'back',
      Enter:'select','*':'search-mode'}[event.key]
      || (/^[0-9]$/.test(event.key)?'digit-'+event.key:'');
    if(physical){event.preventDefault();state=t.press(state,physical);paint();}
  });
  if (dx) content.querySelector('.dx-enclosure').addEventListener('keydown',event=>{
    if (event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button'))) return;
    const physical={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'select',Escape:'back'}[event.key]
      || (/^[0-9]$/.test(event.key)?'digit-'+event.key:'');
    if(physical){event.preventDefault();state=t.press(state,physical);paint();}
  });
  if (zp) content.querySelector('.zp3-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey)return;
    const physical={ArrowUp:'up',ArrowDown:'down',Escape:'back',Home:'home',m:'menu',F1:'f1'}[event.key]
      || (/^[0-9]$/.test(event.key)?'digit-'+event.key:'');
    if(physical){event.preventDefault();state=t.press(state,physical);paint();}
  });
  if (haes) content.querySelector('.haes-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'return',Enter:'enter'}[event.key];
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(pearl)content.querySelector('.pearl-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'back',Enter:'select','*':'refresh',
      c:'clear',t:'change-tab',1:'one',2:'two',3:'three'}[event.key]||(/^\d$/.test(event.key)?'digit-'+event.key:'');
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  if(axis)content.querySelector('.axis-en-case').addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||(event.key==='Enter'&&event.target.closest('button')))return;
    const key={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'esc',Enter:'enter',m:'menu'}[event.key]
      ||(/^\d$/.test(event.key)?'digit-'+event.key:'');
    if(key){event.preventDefault();state=t.press(state,key);paint();}
  });
  const input = content.querySelector('[data-feedback]'), copied=content.querySelector('[data-copy-status]');
  content.querySelector('[data-copy]').addEventListener('click',async ()=>{
    const screen=t.view(state);
    const role=t.roles?.find(r=>r.id===state.role)?.label;
    const text=[`FINDR test build: ${t.title}`,`Web build: ${labRelease}`,`Manual: ${t.source.title}`,...(role?[`Practice role: ${role}`]:[]),`Screen: ${screen.title} · ${screen.lines.join(' / ')}`,
      `Page: ${location.href}`, `Tester notes: ${input.value.trim() || '[Describe the steps and what differed]'}`].join('\n');
    try {await navigator.clipboard.writeText(text);copied.textContent='Test note copied.';}
    catch {input.value=text;input.focus();input.select();copied.textContent='Select and copy the test note from the box.';}
  });
  paint();
}
function route() {
  const version=++routeVersion, hash=location.hash;
  if (hash==='#packs') { void renderPacks(version);return; }
  const buildHash=hash==='#build/advanced-mxpro5'?'#build/mxpro5':hash;
  const t=buildHash.startsWith('#build/') && trainers.find(t=>buildHash==='#build/'+t.id);
  if (t) renderTrainer(t);
  else renderBuilds();
}
window.addEventListener('hashchange',()=>{route();window.scrollTo(0,0);});
route();
