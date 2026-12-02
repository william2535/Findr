const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const packLink = id => '#pack/' + encodeURIComponent(id);
const photo = filename => filename
  ? `<img src="./panels/${encodeURIComponent(filename)}" alt="" loading="lazy" decoding="async">`
  : '<span class="manual-emulator-placeholder" aria-hidden="true">PDF</span>';

export const manualEmulatorDisclosure = () => `<details class="manual-emulator-section">
  <summary>Emulators based on manuals</summary>
  <div class="manual-emulator-content" data-manual-emulator-content></div>
</details>`;

function renderCatalogue(data) {
  const packs = new Map(data.packs.map(pack => [pack.id,pack]));
  const categories = {fire:"Fire", security:"Intruder", cctv:"CCTV", "access-control":"Access control", "warden-call":"Warden call"};
  return `<p>Ranked by the number of manual-backed controls, settings and status screens you can try. Reference-only menus don’t count. These trainers don’t connect to real panels.</p>
    <label class="manual-emulator-search">Find a panel or pack<input type="search" placeholder="Try Galaxy or C-TEC"></label>
    <h2>Working emulators <span class="pill">${data.trainers.length}</span></h2>
    <ol class="manual-emulator-list" role="list" aria-label="Working emulators, most detailed first">${data.trainers.map((t,index) =>
      `<li data-filter="${esc([t.title,t.kind,...t.packIds.map(id=>packs.get(id)?.title)].join(' ').toLowerCase())}">
        ${photo(t.image)}<div><strong>${esc(t.title)}</strong><small>#${index+1} · ${esc(t.kind)} · ${t.count} interactive entries</small>
        ${t.packIds.map(id=>`<a class="manual-emulator-pack-link" href="${packLink(id)}">${esc(packs.get(id)?.title || 'Manual pack')}</a>`).join(' ')}</div>
        <a class="primary" href="${esc(t.route)}" aria-label="Open ${esc(t.title)} from manuals">Open</a>
      </li>`).join('')}</ol>
    <p class="manual-emulator-no-results" data-no-trainer hidden>No working emulator matches.</p>
    <details class="manual-emulator-packs"><summary>Browse all ${data.packs.length} manual packs</summary>
      <p>A pack can cover more models than its emulators. The panel photo is for identification, not proof of compatibility.</p>
      <ul class="manual-emulator-list" role="list" aria-label="Manual pack emulator coverage">${data.packs.map(pack =>
        `<li data-filter="${esc([pack.title,pack.brand,pack.category].join(' ').toLowerCase())}">
          ${photo(pack.image)}<div><strong>${esc(pack.title)}</strong><small>${esc(categories[pack.category] || pack.category)} · ${pack.manualCount} manuals · ${pack.trainerCount ? pack.trainerCount + (pack.trainerCount === 1 ? ' working emulator' : ' working emulators') : pack.manualCount ? 'Manuals only' : 'No emulator yet'}</small></div>
          <a class="secondary" href="${packLink(pack.id)}" aria-label="Open ${esc(pack.title)} manuals">Manuals</a>
        </li>`).join('')}</ul>
      <p class="manual-emulator-no-results" data-no-pack hidden>No manual pack matches.</p>
    </details>`;
}

let catalogue;
function fetchCatalogue() {
  return catalogue ??= fetch('./data/manual-emulator-catalog.json').then(response => {
    if (!response.ok) throw new Error('Catalogue unavailable');
    return response.json();
  }).catch(error => { catalogue = undefined; throw error; });
}

export function mountManualEmulatorCatalogue(disclosure) {
  if (!disclosure) return;
  const host = disclosure.querySelector('[data-manual-emulator-content]');
  let ready = false, loading = false;
  const load = async () => {
    if (!disclosure.open || ready || loading) return;
    loading = true;
    host.innerHTML = '<p role="status">Loading manual-backed emulators…</p>';
    try {
      host.innerHTML = renderCatalogue(await fetchCatalogue());
      const input = host.querySelector('input[type="search"]'), packs = host.querySelector('.manual-emulator-packs');
      const trainerRows = [...host.querySelectorAll('ol > li[data-filter]')];
      const packRows = [...packs.querySelectorAll('li[data-filter]')];
      const filter = rows => {
        const terms = input.value.toLowerCase().trim().split(/\s+/);
        for (const row of rows) row.hidden = !terms.every(term => row.dataset.filter.includes(term));
        return rows.some(row => !row.hidden);
      };
      input.addEventListener('input', () => {
        const hasTrainers = filter(trainerRows), hasPacks = filter(packRows);
        host.querySelector('[data-no-trainer]').hidden = hasTrainers;
        host.querySelector('[data-no-pack]').hidden = hasPacks;
        if (!hasTrainers && hasPacks) packs.open = true;
      });
      ready = true;
    } catch {
      host.innerHTML = '<p role="status">Couldn’t load the list. The existing emulators above still work.</p><button type="button" class="secondary">Try again</button>';
      host.querySelector('button').addEventListener('click',load);
    } finally { loading = false; }
  };
  disclosure.addEventListener('toggle',load);
  void load();
}
