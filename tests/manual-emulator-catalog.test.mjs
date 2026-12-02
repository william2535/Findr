import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {catalogueText} from '../scripts/build-manual-emulator-catalog.mjs';
import {interactiveKeypadCount,interactiveFireCount} from '../public/app/manual-emulator-catalog.mjs';
import {manualEmulatorDisclosure} from '../public/app/manual-emulator-section.mjs';

const app = path => new URL(`../public/app/${path}`,import.meta.url);
const read = name => JSON.parse(readFileSync(app(`data/${name}.json`),'utf8'));
const {trainers,packs} = read('manual-emulator-catalog');
test('catalogue matches the trainer engines and includes every actual panel pack',()=>{
  assert.equal(readFileSync(app('data/manual-emulator-catalog.json'),'utf8'), catalogueText());
  assert.deepEqual(packs.map(p=>p.id).sort(),read('packs').map(p=>p.id).sort());
  const ids = new Set(packs.map(p=>p.id));
  assert.ok(packs.some(p=>p.trainerCount===0));
  for (const [i,t] of trainers.entries()) {
    assert.ok(t.count>0 && t.count <= (trainers[i-1]?.count ?? Infinity));
    assert.ok(t.packIds.length && t.packIds.every(id=>ids.has(id)));
    assert.ok(t.route.startsWith('#') && (!t.image || existsSync(app('panels/'+t.image))));
  }
  for (const pack of packs) {
    assert.equal(pack.trainerCount, trainers.filter(t=>t.packIds.includes(pack.id)).length);
    assert.ok(!pack.image || existsSync(app('panels/'+pack.image)));
  }
});

test('ranking excludes headings, reference entries, unimplemented actions and aliases',()=>{
  const refs=[{sourceId:'manual'}];
  const nodes={
    edit:{id:'edit',mode:'choice',sourceRefs:refs}, alias:{id:'alias',behaviorId:'edit',mode:'choice',sourceRefs:refs},
    menu:{id:'menu',mode:'menu',sourceRefs:refs}, reference:{id:'reference',mode:'info',sourceRefs:refs},
    unsupported:{id:'unsupported',mode:'action',action:'unsupported',sourceRefs:refs}, hidden:{id:'hidden',mode:'action',sourceRefs:refs},
  };
  assert.equal(interactiveKeypadCount({nodes,reachable:Object.keys(nodes).filter(id=>id!=='hidden')}),1);
  assert.equal(interactiveFireCount({nodes:[
    {simulationStatus:'implemented',kind:'command',sourceRefs:refs}, {simulationStatus:'implemented',kind:'menu',sourceRefs:refs},
    {simulationStatus:'reference-only',kind:'command',sourceRefs:refs}, {simulationStatus:'conditional',kind:'setting',sourceRefs:refs},
  ]}),1);
});

test('section is a native collapsed disclosure and is last on the picker',()=>{
  assert.match(manualEmulatorDisclosure(),/^<details class="manual-emulator-section">/);
  assert.match(manualEmulatorDisclosure(),/<summary>Emulators based on manuals<\/summary>/);
  assert.match(readFileSync(app('emulator.mjs'),'utf8'),/emulator-footer-note.*?<\/p>\s*\$\{manualEmulatorDisclosure\(\)\}\s*<\/section>/);
});
