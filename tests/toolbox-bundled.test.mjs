import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {TOOLBOX_ESSENTIALS} from '../public/app/toolbox-essentials.mjs';
import {BUNDLED_TOOLBOX_CATALOGUE,createToolboxPackController} from '../public/app/toolbox-pack.mjs';
import {PACK_CALCULATOR_IDS} from '../public/app/toolbox-pack-calculators.mjs';
import {TOOLBOX_PACK} from '../public/app/toolbox-pack-manifest.mjs';

test('built-in catalogue preserves all six calculator definitions and six sourced picture guides',async()=>{
 const original=JSON.parse(await readFile(new URL('../toolbox-packs/onsite-v1/pack.json',import.meta.url),'utf8'));
 assert.deepEqual(TOOLBOX_ESSENTIALS,original);
 const {tools,guides}=BUNDLED_TOOLBOX_CATALOGUE;
 assert.deepEqual(tools.map(tool=>tool.id),PACK_CALCULATOR_IDS);
 assert.equal(guides.length,6);
 assert.equal(new Set([...tools,...guides].map(item=>item.href)).size,12);
 for(const tool of tools){
  assert.equal(tool.href,'#toolbox/pack-tool--'+tool.id);
  assert.deepEqual(tool.fields,original.tools.find(item=>item.id===tool.id).fields);
  assert.ok(tool.description&&tool.formula&&tool.sources.length);
 }
 for(const guide of guides){
  assert.equal(guide.href,'#toolbox/pack-guide--'+guide.id);
  assert.equal(guide.description,guide.alt);
  assert.ok(guide.alt&&guide.notes.length&&guide.sources.length);
 }
});

test('every bundled picture resolves to an original local SVG with its historical verified bytes',async()=>{
 for(const guide of BUNDLED_TOOLBOX_CATALOGUE.guides){
  const expectedURL=new URL('../public/app/toolbox-guides/'+guide.image,import.meta.url);
  assert.equal(guide.imageURL,expectedURL.href);
  const bytes=await readFile(expectedURL);
  const asset=TOOLBOX_PACK.assets.find(item=>item.path===guide.image);
  assert.equal(bytes.length,asset.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);
  const svg=bytes.toString('utf8');
  assert.match(svg,/<svg\b/);
  assert.doesNotMatch(svg,/<(?:script|foreignObject|iframe|image)\b|\bon\w+\s*=|(?:href|src)\s*=/i);
 }
});

test('all built-in routes render immediately when network, browser storage and old pack storage are unavailable',t=>{
 const unavailable=()=>{throw new Error('Built-in tools must not use optional storage or network');};
 for(const [key,descriptor]of Object.entries({
  indexedDB:{get:unavailable},
  localStorage:{get:unavailable},
  navigator:{value:{get storage(){return unavailable();}}},
  fetch:{value:unavailable},
 })){
  const previous=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,...descriptor});
  t.after(()=>{if(previous)Object.defineProperty(globalThis,key,previous);else delete globalThis[key];});
 }
 const listeners=new Map();
 const app={innerHTML:'',addEventListener:(type,listener)=>listeners.set(type,listener),removeEventListener:(type,listener)=>{assert.equal(listeners.get(type),listener);listeners.delete(type);}};
 const controller=createToolboxPackController({app,get store(){return unavailable();}});
 for(const tool of BUNDLED_TOOLBOX_CATALOGUE.tools){
  assert.equal(controller.render(tool.href.slice('#toolbox/pack-'.length)),undefined);
  assert.ok(app.innerHTML.includes(`data-tool="${tool.id}"`),tool.id);
  assert.match(app.innerHTML,/<a class="back" href="#toolbox">/);
  for(const field of tool.fields)assert.ok(app.innerHTML.includes(`name="${field.key}"`),`${tool.id}.${field.key}`);
  assert.doesNotMatch(app.innerHTML,/Checking saved pack|Download tool box pack|Resume tool box pack/);
 }
 for(const guide of BUNDLED_TOOLBOX_CATALOGUE.guides){
  controller.render(guide.href.slice('#toolbox/pack-'.length));
  assert.ok(app.innerHTML.includes(`<img src="${guide.imageURL}"`),guide.id);
  assert.match(app.innerHTML,/<a class="back" href="#toolbox">/);
  assert.doesNotMatch(app.innerHTML,/Checking saved pack|Download tool box pack|Resume tool box pack/);
 }
 controller.render();
 for(const item of [...BUNDLED_TOOLBOX_CATALOGUE.tools,...BUNDLED_TOOLBOX_CATALOGUE.guides])assert.ok(app.innerHTML.includes(`href="${item.href}"`));
 controller.render('tool--missing');
 assert.match(app.innerHTML,/Tool not found/);
 assert.match(app.innerHTML,/<a class="back" href="#toolbox">/);
 controller.dispose();
 assert.equal(listeners.size,0);
});
