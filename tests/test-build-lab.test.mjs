import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {trainers} from '../public/app/test-builds/registry.mjs';
const here = path => new URL('../public/app/'+path,import.meta.url);
const read = path => JSON.parse(readFileSync(here(path),'utf8'));

test('all panel packs remain represented, with only real published model/pack cross-links',()=>{
  const packs=read('test-builds/packs.json');
  const source=read('data/packs.json');
  assert.deepEqual(packs.map(p=>p.pack_id).sort(),source.map(p=>p.id).sort());
  assert.equal(packs.reduce((n,p)=>n+p.models,0),617);
  const panels = read('data/panels.json');
  assert.equal(new Set(trainers.map(t=>t.id)).size,trainers.length);
  const moduleIds=readdirSync(here('test-builds/')).filter(name=>name.endsWith('.mjs') && !['registry.mjs','test-builds.mjs'].includes(name)).map(name=>name.slice(0,-4));
  assert.deepEqual(trainers.map(t=>t.id).sort(), moduleIds.sort());
  for(const t of trainers){
    const pack=source.find(p=>p.id===t.packId);
    assert.ok(pack);
    assert.ok(panels.some(p=>pack.panel_ids.includes(p.id)&&p.image===t.image),t.id+' must use a photo in its linked pack');
    assert.equal(new URL(t.source.url).protocol,'https:');
    for (const w of t.workflows.filter(w=>w.sourceUrl)) {
      assert.equal(new URL(w.sourceUrl).protocol,'https:');
      assert.equal(new URL(w.sourceUrl).origin,new URL(t.source.url).origin);
    }
    assert.ok(existsSync(here('panels/'+t.image)));
    assert.ok(t.workflows.length>0 && t.workflows.every(w=>w.label && ((Number.isInteger(w.pdfPage) && w.pdfPage>0) || (typeof w.sourceSection==="string" && w.sourceSection.trim() && w.sourceUrl && new URL(w.sourceUrl).hash.length>1))));
    assert.equal(new Set(t.controls.map(k=>k.id)).size,t.controls.length);
    const state=t.initialState(),view=t.view(state);
    assert.ok(view.title && Array.isArray(view.lines));
    for(const key of t.controls) assert.ok(t.view(t.press(state,key.id)).title);
  }
});
