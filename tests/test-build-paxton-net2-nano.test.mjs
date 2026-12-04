import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {trainer} from '../public/app/test-builds/paxton-net2-nano.mjs';

const see = scenario => trainer.view(trainer.press(Object.freeze(trainer.initialState()), scenario));

test('the exact Net2 Nano board, pack and Paxton page are attached', async () => {
  const app = new URL('../public/app/', import.meta.url);
  const panels = JSON.parse(await readFile(new URL('data/panels.json', app)));
  const packs = JSON.parse(await readFile(new URL('data/packs.json', app)));
  assert.equal(panels.find(panel => panel.image === trainer.image).id, 'paxton-net2-nano');
  assert.ok(packs.find(pack => pack.id === trainer.packId).panel_ids.includes(trainer.id));
  assert.equal(trainer.category, 'Access control');
  assert.equal(new URL(trainer.source.url).hostname, 'www.paxton-access.com');
  assert.match(trainer.source.title, /ins-30075/);
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [2, 3, 5, 4, 2, 2, 2]);
  await access(new URL(`panels/${trainer.image}`, app));
});

test('power and software indications are green, and only OK represents flashing', () => {
  assert.ok(see('no-power').indicators.every(i => !i.active));
  const [power, ok, air] = see('running').indicators;
  assert.deepEqual(power, {label: '12V power', active: true, color: 'green'});
  assert.equal(ok.active, true);
  assert.equal(ok.color, 'green');
  assert.equal(ok.pattern, 'flashing');
  assert.equal(air.active, false);
});

test('wireless snapshot adds only the blue activity indicator', () => {
  const quiet = see('running').indicators;
  const active = see('wireless').indicators;
  assert.deepEqual(quiet.slice(0, 2), active.slice(0, 2));
  assert.deepEqual(active[2], {label: 'Net2Air · wireless activity', active: true, color: 'blue'});
  assert.match(see('running').note, /does not prove a fault/);
});

test('all interactions are fictional snapshots and unknown buttons are inert', () => {
  assert.ok(trainer.controls.every(control => control.demo));
  const state = Object.freeze(trainer.initialState());
  for (const key of ['relay', 'unlock', 'pair', 'constructor', '', null]) {
    assert.equal(trainer.press(state, key), state);
  }
});


const run=(state,...keys)=>keys.reduce((s,k)=>trainer.press(Object.freeze(s),k),state);
test('Nano cabinet view and wireless indicator are independent of desktop Events',()=>{
  const initial=trainer.initialState();
  assert.equal(trainer.fascia,'paxton-net2-nano-cabinet');
  const wireless=run(initial,'wireless');
  const events=run(wireless,'events-open','event-door=workshop');
  assert.equal(trainer.view(events).events.rows.length,3);
  const selected=run(events,'event-row=3','cover-view');
  assert.equal(selected.coverClosed,true);
  assert.match(trainer.view(selected).events.current,/10:14.*Workshop/);
  assert.deepEqual(trainer.view(wireless).indicators,trainer.view(selected).indicators);
  const leave=run(selected,'events-back','cover-view');
  assert.deepEqual(leave,wireless);
  assert.equal(run(events,'unlock','enrol','reset','pair'),events);
});

test('Nano only binds a virtual token, and removing a sample record is not an unbind',()=>{
  const go=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  assert.equal(go('practice-role:engineer','sample-detect').registered,false);
  const issued=go('practice-role:supervisor','sample-present-token');
  assert.equal(trainer.view(issued).registration.bound,true);
  const gone=['practice-role:engineer','select-demo-controller','remove-request','remove-yes'].reduce(trainer.press,issued);
  assert.equal(trainer.view(gone).registration.registered,false);
  assert.equal(trainer.view(gone).registration.bound,true);
  assert.equal(trainer.press(gone,'sample-present-token'),gone);
});
