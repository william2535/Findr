import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/advanced-axis-en.mjs';

const interact = (...keys) => keys.reduce(trainer.press,trainer.initialState());
const enterPanel = ['menu','enter','down','down','enter','enter'];

test('Axis EN follows the documented two-page VIEW to PANEL route', () => {
  const panel = interact(...enterPanel);
  assert.equal(trainer.view(panel).title,'Panel Information');
  assert.match(trainer.view(panel).lines[0],/^\[LOCAL-HARDWARE\].+SOFTWARE/);
  assert.match(trainer.view(panel).lines[1],/NETWORK-HARDWARE/);
  assert.equal(trainer.view(trainer.press(panel,'esc')).title,'View Menu 2');
  assert.equal(trainer.view(trainer.initialState()).indicators.find(i=>i.label==='Power').color,'green');
});

test('Axis EN local diagnostics scroll through simulated two-loop circuit readings', () => {
  const local = interact(...enterPanel,'enter');
  assert.equal(trainer.view(local).title,'Panel Circuits');
  assert.match(trainer.view(local).lines[1],/› Sounder A/);
  const bottom = ['down','down','down','down','down','down'].reduce(trainer.press,local);
  assert.match(trainer.view(bottom).lines.at(-1),/› Loop 2 Load/);
  assert.match(trainer.view(bottom).note,/fictional readings/);
  assert.equal(trainer.press(bottom,'down'),bottom);
  assert.equal(trainer.view(trainer.press(bottom,'esc')).title,'View Menu 2');
});

test('Axis EN software branches distinguish panel program ID from display card', () => {
  const software = interact(...enterPanel,'right','enter');
  const panelRecord = trainer.press(software,'enter');
  assert.equal(trainer.view(panelRecord).title,'Panel Software');
  assert.match(trainer.view(panelRecord).lines[0],/PROGRAM ID/);
  const display = ['right','enter'].reduce(trainer.press,software);
  assert.match(trainer.view(display).lines[1],/Display Card/);
  assert.equal(trainer.view(trainer.press(display,'esc')).title,'Software');
});

test('Axis EN leaves network, programming, and output options outside the trainer', () => {
  const network = interact(...enterPanel,'down','enter');
  assert.match(trainer.view(network).note,/Reference only/);
  const local = interact(...enterPanel,'enter');
  for (const key of ['silence','reset','disable','commission','test','0']) assert.equal(trainer.press(local,key),local);
  assert.match(trainer.source.title,/Axis EN.*680-166.*5000V/);
});

const enterLog=['menu','enter','down','down','enter','down','right','enter'];
test('Axis EN log follows the documented filter and returns to highlighted LOG',()=>{
  const choose=interact(...enterLog);
  assert.deepEqual(trainer.view(choose).lines,['ALL EVENTS','FIRE EVENTS ONLY','ALARM COUNTER']);
  assert.equal(trainer.view(choose).current,'ALL EVENTS');
  const all=trainer.press(choose,'enter');
  assert.equal(trainer.view(all).current,'Entry 0076');
  assert.match(trainer.view(trainer.press(all,'down')).lines.join(' '),/POINT FAULT/);
  assert.equal(trainer.view(trainer.press(all,'esc')).current,'LOG');
});
test('Axis EN fire-only records are searchable by number; counter is read-only',()=>{
  const fire=interact(...enterLog,'down','enter');
  assert.match(trainer.view(trainer.press(fire,'down')).lines.join(' '),/Entry 0074.*FIRE ALARM/);
  const found=['digit-7','digit-4','enter'].reduce(trainer.press,fire);
  assert.equal(trainer.view(found).current,'Entry 0074');
  const miss=['digit-7','digit-5','enter'].reduce(trainer.press,fire);
  assert.match(trainer.view(miss).note,/No matching entry/);
  const count=interact(...enterLog,'down','down','enter');
  assert.equal(trainer.view(count).title,'View Alarm Counter');
  assert.equal(trainer.press(count,'reset'),count);
});
