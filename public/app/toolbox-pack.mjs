import {TOOLBOX_PACK} from './toolbox-pack-manifest.mjs';
import {TOOLBOX_ESSENTIALS,BUNDLED_TOOLBOX_CATALOGUE} from './toolbox-essentials.mjs';
import {calculatePackTool,PACK_CALCULATOR_IDS} from './toolbox-pack-calculators.mjs';
export {BUNDLED_TOOLBOX_CATALOGUE} from './toolbox-essentials.mjs';

const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=value=>Number(value).toLocaleString(undefined,{maximumSignificantDigits:8});
const safeURL=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password?u.href:'';}catch{return '';}};

// Historical pack validation remains available for existing recovery tooling.
// Built-in tools never inspect or overwrite a previously downloaded pack.
export function validateToolboxPack(data){
 if(data?.schemaVersion!==1||data.id!==TOOLBOX_PACK.id||data.version!==TOOLBOX_PACK.version||!Array.isArray(data.tools)||data.tools.length!==PACK_CALCULATOR_IDS.length||!Array.isArray(data.guides)||data.guides.length>20)throw new Error('This tool box pack format is not supported. Update FINDR before retrying.');
 if(new Set(data.tools.map(t=>t.id)).size!==data.tools.length)throw new Error('Duplicate calculator in pack.');
 for(const tool of data.tools){if(!PACK_CALCULATOR_IDS.includes(tool.id)||!Array.isArray(tool.fields)||tool.fields.length>8||tool.fields.some(f=>!/^\w{1,30}$/.test(f.key)))throw new Error('Invalid calculator definition.');}
 for(const guide of data.guides)if(!TOOLBOX_PACK.assets.some(a=>a.path===guide.image&&a.type==='image/svg+xml'))throw new Error('Invalid picture reference.');
 return data;
}

export function createToolboxPackController({app}={}){
 const pack=TOOLBOX_ESSENTIALS;
 function sources(ids){return `<details class="toolbox-more"><summary>Sources & assumptions</summary><ul>${(ids||[]).map(id=>{const s=pack.sources?.[id],url=safeURL(s?.url);return url?`<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`:'';}).join('')}</ul><p>Calculations and picture guides run on this device. Reference links need a connection. Source review: ${esc(pack.checkedAt)}. These aids do not establish compliance or replace the equipment’s instructions.</p></details>`;}
 function cards(){return `<h2>Calculators</h2><div class="toolbox-pack-grid">${BUNDLED_TOOLBOX_CATALOGUE.tools.map(t=>`<a class="toolbox-pack-card" href="${esc(t.href)}"><span aria-hidden="true">${t.id.includes('cctv')||t.id==='bandwidth'?'▣':'⚒'}</span><h3>${esc(t.title)}</h3><p>${esc(t.description)}</p></a>`).join('')}</div><h2>Quick picture guides</h2><div class="toolbox-pack-grid">${BUNDLED_TOOLBOX_CATALOGUE.guides.map(g=>`<a class="toolbox-pack-card" href="${esc(g.href)}"><img loading="lazy" src="${esc(g.imageURL)}" alt="${esc(g.alt)}"><h3>${esc(g.title)}</h3></a>`).join('')}</div>`;}
 function toolPage(tool){return `<h1>${esc(tool.title)}</h1><p>${esc(tool.description)}</p><form id="toolbox-pack-form" data-tool="${esc(tool.id)}" class="toolbox-form" novalidate><div class="toolbox-fields">${tool.fields.map(f=>`<label class="toolbox-field">${esc(f.label)}<input id="toolbox-pack-${esc(f.key)}" type="number" name="${esc(f.key)}" value="${esc(f.default??'')}" inputmode="decimal" min="0" step="any" ${f.max?`max="${esc(f.max)}"`:''} aria-describedby="toolbox-pack-error-${esc(f.key)}" required><small id="toolbox-pack-error-${esc(f.key)}" data-pack-field-error="${esc(f.key)}"></small></label>`).join('')}</div><div class="toolbox-actions"><button class="primary" type="submit">Calculate</button></div><p class="toolbox-formula">${esc(tool.formula)}</p><div id="toolbox-pack-result" class="toolbox-result" hidden tabindex="-1" aria-live="polite"></div></form>${sources(tool.sources)}`;}
 function guidePage(guide){const url=esc(guide.imageURL);return `<h1>${esc(guide.title)}</h1><figure class="toolbox-pack-picture"><a href="${url}" target="_blank" rel="noopener"><img src="${url}" alt="${esc(guide.alt)}"></a><figcaption>Tap the picture to open full size.</figcaption></figure><p>${esc(guide.alt)}</p>${guide.notes.map(note=>`<p class="toolbox-note">${esc(note)}</p>`).join('')}${sources(guide.sources)}`;}
 function render(slug=''){
  const tool=slug.startsWith('tool--')&&BUNDLED_TOOLBOX_CATALOGUE.tools.find(t=>t.id===slug.slice(6)),guide=slug.startsWith('guide--')&&BUNDLED_TOOLBOX_CATALOGUE.guides.find(g=>g.id===slug.slice(7));
  const inner=tool?toolPage(tool):guide?guidePage(guide):slug?'<h1>Tool not found</h1><p>Choose a calculator or picture guide from Tool box.</p>':`<h1>On-site essentials</h1><p>Calculators and picture guides, included in FINDR.</p>${cards()}`;
  app.innerHTML=`<section class="toolbox-page toolbox-pack"><a class="back" href="#toolbox">← Tool box</a>${inner}</section>`;
 }
 function submit(event){
  if(event.target.id!=='toolbox-pack-form')return;event.preventDefault();const form=event.target,result=calculatePackTool(form.dataset.tool,Object.fromEntries(new FormData(form)));
  form.querySelectorAll('input').forEach(input=>input.removeAttribute('aria-invalid'));form.querySelectorAll('[data-pack-field-error]').forEach(el=>el.textContent='');
  const output=form.querySelector('#toolbox-pack-result');output.hidden=false;
  if(result.status!=='calculated'){for(const [key,message]of Object.entries(result.errors)){const field=form.elements.namedItem(key);field?.setAttribute('aria-invalid','true');const target=form.querySelector(`[data-pack-field-error="${key}"]`);if(target)target.textContent=message;}output.textContent='Check the highlighted values before calculating.';(form.querySelector('[aria-invalid=true]')||output).focus();return;}
  output.innerHTML=`<h2>Calculated estimate</h2><dl class="toolbox-values">${result.results.map(([label,value,unit])=>`<div><dt>${esc(label)}</dt><dd>${format(value)} <span>${esc(unit)}</span></dd></div>`).join('')}</dl>${result.notes.map(note=>`<p class="toolbox-note">${esc(note)}</p>`).join('')}`;output.focus({preventScroll:true});output.scrollIntoView({block:'nearest'});
 }
 function input(event){if(event.target.closest('#toolbox-pack-form')){const result=app.querySelector('#toolbox-pack-result');if(result)result.hidden=true;}}
 app.addEventListener('submit',submit);
 app.addEventListener('input',input);
 return {render,dispose:()=>{app.removeEventListener('submit',submit);app.removeEventListener('input',input);}};
}
