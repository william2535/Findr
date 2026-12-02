import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {trainer as mx} from '../public/app/test-builds/mxpro5.mjs';
import {trainer as no} from '../public/app/test-builds/notifier-id3000.mjs';
import {trainer as ve} from '../public/app/test-builds/veritas-r8.mjs';
import {trainer as me} from '../public/app/test-builds/menvier-ts510.mjs';
const here = path => new URL('../public/app/'+path,import.meta.url);
const read = path => JSON.parse(readFileSync(here(path),'utf8'));

test('all panel packs remain represented, with only real published model/pack cross-links',()=>{
  const packs=read('test-builds/packs.json');
  const source=read('data/packs.json');
  assert.deepEqual(packs.map(p=>p.pack_id).sort(),source.map(p=>p.id).sort());
  assert.equal(packs.reduce((n,p)=>n+p.models,0),617);
  for(const t of [mx,no,ve,me]){
    const pack=source.find(p=>p.id===t.packId);
    assert.ok(pack);
    assert.ok(existsSync(here('panels/'+t.image)));
    assert.ok(t.workflows.length>0 && t.workflows.every(w=>w.label && Number.isInteger(w.pdfPage) && w.pdfPage>0));
    assert.equal(new Set(t.controls.map(k=>k.id)).size,t.controls.length);
    const state=t.initialState(),view=t.view(state);
    assert.ok(view.title && Array.isArray(view.lines));
    for(const key of t.controls) assert.ok(t.view(t.press(state,key.id)).title);
  }
});
