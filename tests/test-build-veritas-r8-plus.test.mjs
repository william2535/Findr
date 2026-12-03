import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {trainer} from '../public/app/test-builds/veritas-r8-plus.mjs';

const apply = (state, ...keys) => keys.reduce((s, key) => trainer.press(Object.freeze(s), key), state);

test('the exact R8 Plus catalogue entry and guide are distinct from Veritas R8', async () => {
  assert.equal(trainer.id, 'veritas-r8-plus');
  assert.equal(trainer.image, 'texecom-veritas-r8-plus.webp');
  assert.match(trainer.source.title, /INS046-8/);
  assert.equal(new URL(trainer.source.url).protocol, 'https:');
  assert.deepEqual(trainer.workflows.map(w => w.pdfPage), [7, 6, 6, 7]);
  assert.ok(trainer.controls.some(control=>control.id==='demo-menu'&&control.demo));
  const app = new URL('../public/app/', import.meta.url);
  const panels = JSON.parse(await readFile(new URL('data/panels.json', app)));
  assert.equal(panels.find(item => item.image === trainer.image).id, 'texecom-veritas-r8-plus');
  const packs = JSON.parse(await readFile(new URL('data/packs.json', app)));
  assert.ok(packs.find(pack => pack.id === trainer.packId).panel_ids.includes('texecom-veritas-r8-plus'));
  await access(new URL(`panels/${trainer.image}`, app));
});

test('each of seven fictional records distinguishes first zone from later steady indicators', () => {
  const open = apply(trainer.initialState(), 'open-log');
  assert.match(trainer.view(open).title, /newest/);
  const expected = [[6, 2, 8], [2], [1, 4], [3, 4, 5], [5], [8, 7], [7, 6, 1]];
  for (const [i, [first, ...later]] of expected.entries()) {
    const screen = trainer.view(apply(open, `event-${i + 1}`));
    assert.match(screen.title, new RegExp(`Demo event ${i + 1} of 7`));
    assert.deepEqual(screen.indicators.filter(led => led.active && /\(flash\)/.test(led.label)), [
      {label: `Zone ${first} (flash)`, active: true},
    ]);
    assert.deepEqual(screen.indicators.filter(led => led.active && /\(steady\)/.test(led.label)).map(led => led.label),
      later.sort((a, b) => a - b).map(zone => `Zone ${zone} (steady)`));
    assert.equal(screen.indicators.length, 8);
  }
  assert.match(trainer.view(apply(open, 'event-7')).title, /oldest/);
});

test('demo overview clears all lights and ignores unsupported controls', () => {
  const idle = trainer.initialState();
  assert.equal(apply(idle, 'event-3'), idle);
  const event = apply(idle, 'open-log', 'event-5');
  for (const key of ['event-8', 'event-01', '1', '']) assert.equal(apply(event, key), event);
  assert.deepEqual(apply(event, 'close-log'), idle);
  assert.ok(trainer.view(idle).indicators.every(led => !led.active));
});

test('Veritas R8 Plus gate permits only the basic history selection and simulated exit',()=>{
  const idle=trainer.initialState();
  assert.equal(apply(idle,'digit-4','digit-1'),idle);
  const menu=apply(idle,'demo-menu');
  assert.equal(trainer.view(menu).current,'4: Basic Log');
  assert.equal(apply(menu,'digit-1','inert-prog','inert-omit'),menu);
  const select=apply(menu,'digit-4');
  assert.equal(trainer.view(select).current,'1–7: Select sample record');
  const event=apply(select,'digit-7');
  assert.match(trainer.view(event).current,/Event 7 · First zone 7/);
  assert.equal(apply(event,'digit-1'),event);
  assert.deepEqual(apply(event,'reset-view','reset-view'),idle);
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
