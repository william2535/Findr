import {EXTRA_TOOLBOX_DEFINITIONS, UNIT_CATEGORIES, calculateExtraTool} from './toolbox-extra-calculators.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const storageKey = 'findr:toolbox:extras:v1';
const format = value => typeof value === 'number' ? new Intl.NumberFormat('en-GB', {maximumSignificantDigits:12}).format(value) : String(value);
const sourceLink = value => { try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch { return ''; } };

/** These tools calculate locally. Draft storage is optional and never gates a result. */
export function createExtraToolboxController({app}) {
  let current = null, loaded = false, saveWarning = '';
  const drafts = Object.fromEntries(EXTRA_TOOLBOX_DEFINITIONS.map(tool => [tool.id, structuredClone(tool.defaults)]));
  const find = selector => app.querySelector(selector);

  function load() {
    if (loaded) return;
    loaded = true;
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (stored?.schemaVersion !== 1) return;
      for (const tool of EXTRA_TOOLBOX_DEFINITIONS) {
        for (const key of Object.keys(tool.defaults)) {
          const value = stored.drafts?.[tool.id]?.[key];
          if (typeof value === 'string' && value.length <= 80) drafts[tool.id][key] = value;
        }
      }
    } catch { saveWarning = 'Calculations work, but saved inputs could not be read.'; }
    const units = drafts['unit-converter'];
    const category = UNIT_CATEGORIES.find(item => item.id === units.category) || UNIT_CATEGORIES[0];
    units.category = category.id;
    for (const key of ['fromUnit','toUnit']) if (!category.units.some(unit => unit.value === units[key])) units[key] = category.defaults[key];
  }

  function collect() {
    if (!current) return;
    const form = find('#toolbox-extra-form');
    if (!form) return;
    for (const element of form.elements) {
      if (Object.hasOwn(drafts[current.id], element.name)) drafts[current.id][element.name] = String(element.value).slice(0,80);
    }
  }

  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({schemaVersion:1,drafts})); saveWarning = ''; }
    catch { saveWarning = 'Calculations work, but these inputs could not be saved on this device.'; }
    const status = find('#toolbox-extra-save');
    if (status) status.textContent = saveWarning || 'Inputs kept on this device';
  }

  function field(definition) {
    const {key, label, type, hint} = definition, value = drafts[current.id][key], id = 'toolbox-extra-' + key;
    const describedBy = `${id}-error${hint ? ` ${id}-hint` : ''}`;
    let options = definition.options || [];
    if (current.id === 'unit-converter' && ['fromUnit','toUnit'].includes(key)) {
      options = UNIT_CATEGORIES.find(item => item.id === drafts[current.id].category).units;
    }
    const control = type === 'select'
      ? `<select id="${id}" name="${esc(key)}" aria-describedby="${describedBy}">${options.map(option => `<option value="${esc(option.value)}"${value === option.value ? ' selected' : ''}>${esc(option.label)}</option>`).join('')}</select>`
      : `<input id="${id}" name="${esc(key)}" type="${type === 'number' ? 'number' : 'text'}" inputmode="decimal" ${type === 'number' ? 'step="any"' : 'autocomplete="off" spellcheck="false"'} value="${esc(value)}" placeholder="${esc(definition.placeholder || '')}" required aria-describedby="${describedBy}">`;
    return `<label class="toolbox-field" for="${id}"><span>${esc(label)}</span>${control}${hint ? `<small id="${id}-hint">${esc(hint)}</small>` : ''}<small class="toolbox-field-error" id="${id}-error"></small></label>`;
  }

  function clearResult() {
    const output = find('#toolbox-extra-result'), errors = find('#toolbox-extra-errors');
    if (output) { output.hidden = true; output.innerHTML = ''; }
    if (errors) { errors.hidden = true; errors.textContent = ''; }
    for (const element of app.querySelectorAll('#toolbox-extra-form [aria-invalid]')) element.removeAttribute('aria-invalid');
    for (const element of app.querySelectorAll('#toolbox-extra-form .toolbox-field-error')) element.textContent = '';
  }

  function render(slug) {
    load();
    current = EXTRA_TOOLBOX_DEFINITIONS.find(tool => tool.slug === slug);
    if (!current) return;
    app.innerHTML = `<section class="toolbox-page toolbox-extra"><div class="toolbox-top"><a class="back" href="#toolbox">← Tool box</a><a class="subtle" href="#home">Home</a></div><div class="eyebrow">FINDR / TOOL BOX</div><h1>${esc(current.title)}</h1><p class="toolbox-lead">${esc(current.description)}</p><form id="toolbox-extra-form" class="toolbox-form" novalidate><div class="toolbox-fields">${current.fields.map(field).join('')}</div><div id="toolbox-extra-errors" class="toolbox-error-summary" role="alert" hidden></div><div class="toolbox-actions"><button type="submit" class="primary">${current.id === 'unit-converter' ? 'Convert' : 'Calculate'}</button>${current.id === 'unit-converter' ? '<button type="button" class="secondary" data-toolbox-extra="swap">Swap units</button>' : ''}<button type="button" class="secondary" data-toolbox-extra="reset">Reset</button></div><p class="toolbox-footnote" id="toolbox-extra-save">${esc(saveWarning || 'Inputs kept on this device')}</p></form><section id="toolbox-extra-result" class="toolbox-result" aria-live="polite" tabindex="-1" hidden></section></section>`;
  }

  function calculate() {
    collect(); save(); clearResult();
    const result = calculateExtraTool(current.id, drafts[current.id]);
    if (result.status !== 'calculated') {
      const errors = Object.entries(result.errors || {});
      for (const [key,message] of errors) {
        const field = find('#toolbox-extra-form').elements.namedItem(key), label = find('#toolbox-extra-' + key + '-error');
        field?.setAttribute('aria-invalid','true');
        if (label) label.textContent = message;
      }
      const summary = find('#toolbox-extra-errors');
      summary.textContent = errors.map(([,message]) => message).join(' ') || result.summary || 'Check the inputs before calculating.';
      summary.hidden = false;
      find('#toolbox-extra-form [aria-invalid="true"]')?.focus();
      return;
    }
    const sourceItems = (result.sourceRefs || []).map(source => {
      const url = sourceLink(source.url);
      return url ? `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a></li>` : '';
    }).join('');
    const notes = [...new Set([...(result.warnings || []),...(result.notes || [])])].filter(note => !(result.assumptions || []).includes(note));
    const output = find('#toolbox-extra-result');
    output.innerHTML = `<div class="eyebrow">${current.id === 'unit-converter' ? 'CONVERTED VALUE' : 'SUBNET RESULT'}</div><h2>${esc(result.summary)}</h2><dl class="toolbox-values">${(result.results || []).map(([label,value,unit]) => `<div><dt>${esc(label)}</dt><dd>${esc(format(value))}${unit ? ` <span>${esc(unit)}</span>` : ''}</dd></div>`).join('')}</dl><div class="toolbox-result-notes">${notes.map(note => `<p>${esc(note)}</p>`).join('')}</div><details class="toolbox-more"><summary>Method &amp; references</summary>${(result.formulas || []).map(formula => `<p class="toolbox-formula">${esc(formula)}</p>`).join('')}${(result.assumptions || []).map(note => `<p>${esc(note)}</p>`).join('')}${sourceItems ? `<ul class="toolbox-sources">${sourceItems}</ul><small>Reference links need a connection. Calculations run on this device.</small>` : ''}</details>`;
    output.hidden = false;
    output.focus({preventScroll:true});
    output.scrollIntoView({block:'nearest',behavior:'auto'});
  }

  app.addEventListener('submit', event => {
    if (event.target.id !== 'toolbox-extra-form') return;
    event.preventDefault(); calculate();
  });
  app.addEventListener('input', event => {
    if (!event.target.closest('#toolbox-extra-form')) return;
    collect(); save(); clearResult();
  });
  app.addEventListener('change', event => {
    if (!event.target.closest('#toolbox-extra-form')) return;
    collect();
    if (event.target.name === 'category') {
      const category = UNIT_CATEGORIES.find(item => item.id === drafts[current.id].category) || UNIT_CATEGORIES[0];
      Object.assign(drafts[current.id], {category:category.id, ...category.defaults});
      save(); render(current.slug);
      find('#toolbox-extra-category')?.focus();
    } else { save(); clearResult(); }
  });
  app.addEventListener('click', event => {
    const button = event.target.closest('[data-toolbox-extra]');
    if (!button?.closest('#toolbox-extra-form') || !current) return;
    if (button.dataset.toolboxExtra === 'reset') { drafts[current.id] = structuredClone(current.defaults); save(); render(current.slug); }
    if (button.dataset.toolboxExtra === 'swap') {
      collect();
      const draft = drafts[current.id];
      [draft.fromUnit,draft.toUnit] = [draft.toUnit,draft.fromUnit];
      save(); render(current.slug); calculate();
    }
  });
  return {render};
}
