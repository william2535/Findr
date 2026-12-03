import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
import {trainer} from '../public/app/test-builds/veritas-r8.mjs';

const activeZones = state => trainer.view(state).indicators
  .filter(indicator => indicator.active).map(indicator => indicator.label);

test('the manual and exact catalogue model are attached to the limited trainer', async () => {
  assert.equal(trainer.id, 'veritas-r8');
  assert.equal(trainer.packId, 'texecom-security');
  assert.match(trainer.source.title, /INS036-5/);
  assert.equal(new URL(trainer.source.url).protocol, 'https:');
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [7, 6, 3, 3, 7]);
  assert.equal(trainer.controls.filter(control => control.demo).length, 19);
  assert.equal(trainer.fascia, 'veritas-r8-led');
  await access(new URL(`../public/app/panels/${trainer.image}`, import.meta.url));
});

test('all zone combinations map to the matching LEDs and can be cleared', () => {
  for (let mask = 0; mask < 256; mask++) {
    const initial = Object.freeze(trainer.initialState());
    let state = initial;
    const expectActive = [];
    for (let zone = 1; zone <= 8; zone++) {
      if ((mask & (1 << (zone - 1))) === 0) continue;
      state = trainer.press(Object.freeze(state), `zone-${zone}`);
      expectActive.push(`Zone ${zone}`);
    }
    assert.deepEqual(activeZones(state), expectActive);
    assert.equal(initial.openMask, 0);
    assert.equal(trainer.view(state).indicators.length, 8);
    assert.deepEqual(activeZones(trainer.press(Object.freeze(state), 'clear-zones')), []);
  }
});

test('independent demo inputs are reversible and unsupported inputs are ignored', () => {
  const two = trainer.press(trainer.press(trainer.initialState(), 'zone-2'), 'zone-5');
  assert.deepEqual(activeZones(trainer.press(two, 'zone-2')), ['Zone 5']);
  assert.match(trainer.view(two).lines[0], /2, 5/);
  assert.match(trainer.view(trainer.initialState()).lines[0], /No demo zones open/);
  for (const key of ['zone-0', 'zone-9', 'zone-01', '1', '', null]) {
    assert.equal(trainer.press(two, key), two);
  }
});


const run = (state,...keys) => keys.reduce((s,key)=>trainer.press(Object.freeze(s),key),state);

test('standard R8 shows the first zone separately from later zones across all seven samples', () => {
  const initial=trainer.initialState();
  const selection=run(initial,'demo-log');
  assert.equal(run(initial,'digit-1'),initial);
  for(let n=1;n<=7;n++){
    const record=run(selection,'digit-'+n);
    const view=trainer.view(record);
    const first=view.indicators.filter(i=>i.pattern==='flashing');
    assert.equal(first.length,1);
    assert.ok(first[0].active);
    assert.equal(run(record,'digit-2'),record);
    assert.match(view.current,/^Event /);
  }
  const recent=run(selection,'digit-1');
  assert.deepEqual(activeZones(recent),['Zone 3','Zone 5','Zone 7']);
  assert.match(trainer.view(run(selection,'digit-7')).title,/oldest/);
  assert.deepEqual(run(recent,'reset-view','reset-view'),initial);
});

test('the closed cover blocks keypad input, and history preserves the zone exercise', () => {
  const openZone=run(trainer.initialState(),'zone-8');
  const selection=run(openZone,'demo-log');
  const closed=run(selection,'cover');
  assert.equal(run(closed,'digit-1','reset-view'),closed);
  const returned=run(closed,'cover','digit-2','reset-view','reset-view');
  assert.deepEqual(activeZones(returned),['Zone 8']);
  assert.equal(run(closed,'inert-prog','inert-omit','inert-full'),closed);
});

test('Veritas wired LED walk test highlights the fictional zone and requires both Reset steps',()=>{
  const start=trainer.initialState();
  const go=(...keys)=>keys.reduce(trainer.press,start);
  assert.equal(go('practice-role:engineer','walk-ready').phase,'overview');
  const active=go('walk-ready','prog-test','digit-0','digit-6','walk-zone-4');
  assert.equal(active.phase,'walk');
  assert.deepEqual(trainer.view(active).indicators.filter(i=>i.active).map(i=>i.label),['Zone 4']);
  const menu=trainer.press(active,'reset-view');
  assert.equal(menu.phase,'testEnd');
  assert.equal(trainer.view(menu).indicators.filter(i=>i.active).length,8);
  const done=trainer.press(menu,'reset-view');
  assert.equal(done.phase,'overview');
  assert.equal(trainer.view(done).indicators.filter(i=>i.active).length,0);
});
