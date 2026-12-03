import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/kentec-sigma-cpa.mjs';

const active = state => trainer.view(state).indicators.filter(lamp => lamp.active).map(lamp => lamp.label);

test('Kentec CP-A training binds the exact AlarmSense eight-zone fascia and manual, not Sigma CP', () => {
  assert.equal(trainer.id, 'kentec-sigma-cpa');
  assert.match(trainer.scope, /KA11080M2/);
  assert.equal(trainer.image, 'kentec-sigma-cp-a-alarmsense.webp');
  assert.match(trainer.source.title, /Man-1138 Issue 08/);
  assert.equal(trainer.packId, 'kentec-fire');
  const labelled = trainer.view(trainer.initialState()).indicators.map(lamp => lamp.label);
  assert.equal(labelled.filter(label => /^Zone \d Fire$/.test(label)).length, 8);
  assert.equal(labelled.filter(label => /^Zone \d Fault$/.test(label)).length, 8);
  assert.deepEqual(trainer.controls.filter(control => !control.demo).map(control => control.id), ['mode','lamp-test','buzzer-silence','select-zone','confirm-preview']);
});

test('Fictional fire and fault scenarios switch indicators without mixing states or accepting panel commands', () => {
  const initial = trainer.initialState();
  assert.deepEqual(active(initial), ['Power On']);
  const fire = trainer.press(initial, 'zone-fire');
  assert.deepEqual(active(fire), ['Fire (common)', 'Power On', 'Zone 2 Fire']);
  assert.match(trainer.view(fire).lines[0], /flashing/);
  const zone = trainer.press(fire, 'zone-fault');
  assert.deepEqual(active(zone), ['Power On', 'Fault', 'Zone 4 Fault']);
  assert.deepEqual(active(trainer.press(zone, 'sounder-fault')), ['Power On', 'Sounder Fault', 'Fault']);
  assert.deepEqual(active(trainer.press(zone, 'power-fault')), ['Power On', 'Power Fault', 'Fault']);
  assert.strictEqual(trainer.press(zone, 'reset'), zone);
  assert.deepEqual(active(trainer.press(zone, 'normal')), active(initial));
  assert.deepEqual(active(initial), ['Power On']);
});

test('Lamp test illuminates every lamp without altering the existing fictional alarm', () => {
  const fire = trainer.press(trainer.initialState(), 'zone-fire');
  const test = trainer.press(fire, 'lamp-test');
  assert.equal(active(test).length, 26);
  assert.equal(trainer.view(test).mode, '');
  assert.deepEqual(trainer.press(test, 'lamp-test'), fire);
  const quiet = trainer.press(fire,'buzzer-silence');
  assert.ok(active(quiet).includes('Alarm/Fault Warning Silenced'));
  assert.ok(active(quiet).includes('Zone 2 Fire'));
  assert.equal(trainer.view(quiet).indicators.find(i=>i.label==='Zone 2 Fire').pattern,'flashing');
});

test('Read-only zone preview highlights and wraps the display without changing any lamps', () => {
  const fault = trainer.press(trainer.initialState(), 'zone-fault');
  let state = trainer.press(fault,'preview');
  assert.equal(trainer.view(state).mode,'t1');
  for(let i=2;i<=8;i++){
    state=trainer.press(state,'select-zone');
    assert.equal(trainer.view(state).mode,'t'+i);
    assert.equal(trainer.view(state).current,'Zone '+i);
  }
  state=trainer.press(state,'select-zone');
  state=trainer.press(state,'confirm-preview');
  assert.match(trainer.view(state).lines[0],/Zone 1 previewed/);
  assert.deepEqual(active(state),active(fault));
  for (const key of ['mode','reset','disable-zone','silence-sound','access-key']) assert.equal(trainer.press(state,key),state);
  assert.deepEqual(trainer.press(state,'exit-preview'),fault);
});

test('Kentec Level 2 t mode confirms and clears one fictional zone',()=>{
  const use=(s,...keys)=>keys.reduce(trainer.press,s);
  const base=trainer.initialState();
  assert.equal(trainer.press(base,'mode'),base);
  const prep=use(base,'practice-role:al2','mode','select-zone');
  assert.equal(trainer.view(prep).mode,'t2');
  assert.equal(trainer.controlAvailable(prep,'demo-zone-detector'),false);
  const live=use(prep,'confirm-preview','demo-zone-detector');
  assert.deepEqual(live.onTest,[2]);
  assert.deepEqual(live.tested,[2]);
  assert.equal(trainer.view(live).indicators.find(i=>i.label==='Test Mode On').active,true);
  assert.equal(trainer.view(live).indicators.find(i=>i.label==='Zone 2 Fault').active,true);
  const clear=use(live,'confirm-preview');
  assert.deepEqual(clear.tested,[]);
  assert.equal(trainer.view(clear).indicators.find(i=>i.label==='Test Mode On').active,false);
  assert.equal(use(base,'practice-role:al3','mode').operatingTest,false);
});
