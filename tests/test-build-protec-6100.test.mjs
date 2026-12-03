import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/protec-6100.mjs';

const start=()=>trainer.initialState();
const indicators=screen=>trainer.view(trainer.press(start(),screen)).indicators.filter(x=>x.active);
test('6100 is tied to the exact fascia and issue 5 user guide',()=>{
  assert.equal(trainer.id,'protec-6100');
  assert.equal(trainer.image,'protec-6100.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/N93-571-87 Issue 5/);
  assert.deepEqual(trainer.workflows.map(w=>w.pdfPage),[10,16,11,17,22,23]);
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

const run=(...keys)=>keys.reduce(trainer.press,start());
test('6100 user menu cycles through exact labels and returns to the current option',()=>{
  const menu=run('demo-menu');
  assert.equal(trainer.view(menu).current,'View Faults');
  const count=run('demo-menu','left','left','left','left','enter');
  assert.equal(trainer.view(count).current,'5 alarms');
  assert.equal(trainer.view(trainer.press(count,'enter')).current,'View Alarm Count');
  const inert=run('demo-menu','right','right');
  assert.equal(trainer.view(inert).current,'Clear System Faults');
  assert.equal(trainer.press(inert,'enter'),inert);
  assert.equal(trainer.press(menu,'1'),menu);
  assert.equal(trainer.view(run('demo-menu','left','enter')).title,'SYSTEM NORMAL');
});

test('6100 user menu supplies empty history and actual fictional fault views',()=>{
  const emptyFire=run('demo-empty','left','left','left','enter');
  assert.equal(trainer.view(emptyFire).current,'No events to view');
  const fault=run('zone-fault','demo-menu','enter');
  assert.match(trainer.view(fault).current,/Address 022/);
  assert.match(trainer.view(trainer.press(fault,'left')).current,/Address 017/);
  const fire=run('fire','enter','right');
  assert.match(trainer.view(fire).current,/Address 024/);
  assert.equal(trainer.view(trainer.press(fire,'enter')).title,'Fire condition');
});
