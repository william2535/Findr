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
  assert.deepEqual(trainer.workflows.map(w=>w.pdfPage),[20,32,10,16,11,17,22,23]);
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

test('6100 gives User only one walk-test zone, with real selection, fixture trigger and cleanup',()=>{
  const on=run('enter','right','right','right','right','enter','down','down','right','demo-protec61-detector');
  assert.equal(trainer.view(on).current,'Testing   on');
  assert.equal(on.testZone,1);
  assert.equal(on.tested,true);
  const other=['down','right','down','down','right'].reduce(trainer.press,on);
  assert.equal(other.testZone,1);
  assert.equal(other.zone,2);
  const off=['down','right','down','down','right'].reduce(trainer.press,other);
  assert.equal(off.testZone,0);
  assert.equal(off.tested,false);
  assert.equal(trainer.view(off).indicators.find(x=>x.label==='General Test').active,false);
});

test('6100 engineer save commits just the logged fictional spare; level 1 cannot open menus',()=>{
  assert.equal(run('practice-role:al1','demo-menu','enter').screen,'normal');
  const path=[...Array(11).fill('right'),'enter'];
  const warn=run('practice-role:al3',...path,'down','right','enter');
  assert.equal(warn.allocated,false);
  assert.equal(trainer.press(warn,'left').screen,'program-address');
  const stored=trainer.press(warn,'enter');
  assert.equal(stored.allocated,true);
  const cleared=['enter',...path,'down','left','enter','enter'].reduce(trainer.press,stored);
  assert.equal(cleared.allocated,false);
});
