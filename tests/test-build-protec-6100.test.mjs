import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/protec-6100.mjs';

const start=()=>trainer.initialState();
const indicators=screen=>trainer.view(trainer.press(start(),screen)).indicators.filter(x=>x.active);
test('6100 is tied to the exact fascia and original issue 4 user guide',()=>{
  assert.equal(trainer.id,'protec-6100');
  assert.equal(trainer.image,'protec-6100.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/N93-571-87 Issue 4/);
  assert.deepEqual(trainer.workflows.map(w=>w.pdfPage),[9,15,10,21,22]);
  assert.deepEqual(indicators('normal').map(x=>x.label),['Power']);
});
test('fictional fire and fault distinguish the active numbered indicator colours',()=>{
  const fire=indicators('fire'), fault=indicators('zone-fault');
  assert.deepEqual(fire.map(x=>x.label),['Power','General Fire','Zone 2','Zone 7']);
  assert.deepEqual(fault.map(x=>x.label),['Power','General Fault','Zone 4']);
  assert.deepEqual(fire.slice(2).map(x=>[x.color,x.pattern]),[['red','flashing'],['red','flashing']]);
  assert.deepEqual([fault[2].color,fault[2].pattern],['yellow','flashing']);
});
test('separate sample logs open newest first and browsing does not mutate or clear records',()=>{
  const state=trainer.press(start(),'fire-log');
  assert.match(trainer.view(state).lines.join(' '),/Event 001.*Device in alarm.*Address 018/);
  const prev=trainer.press(state,'left');
  assert.match(trainer.view(prev).lines.join(' '),/Event 002.*Address 004/);
  assert.equal(trainer.press(prev,'left'),prev);
  assert.equal(trainer.press(prev,'reset-panel'),prev);
  assert.deepEqual(trainer.press(prev,'right'),state);
  assert.deepEqual(trainer.press(prev,'enter'),start());
  assert.match(trainer.view(trainer.press(start(),'general-log')).lines.join(' '),/Event 001.*Device fault.*Address 022/);
});
