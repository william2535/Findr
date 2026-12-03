import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {trainer} from '../public/app/test-builds/pyronix-sterling-10.mjs';

const run = (initial, ...actions) => actions.reduce((state, action) => trainer.press(Object.freeze(state), action), initial);

test('the trainer uses the Sterling 10 LCD cabinet asset and exact archived guide', async () => {
  assert.equal(trainer.id, 'pyronix-sterling-10');
  assert.match(trainer.source.title, /LCD.*RINS211-4/);
  assert.equal(new URL(trainer.source.url).protocol, 'https:');
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [3, 4, 2, 2, 2]);
  assert.deepEqual(trainer.controls.filter(control => !control.demo).map(x => x.id), ['up', 'down', 'func', 'cover']);
  const app = new URL('../public/app/', import.meta.url);
  const panels = JSON.parse(await readFile(new URL('data/panels.json', app)));
  assert.equal(panels.find(panel => panel.image === trainer.image).id, 'pyronix-sterling-10');
  const packs = JSON.parse(await readFile(new URL('data/packs.json', app)));
  assert.ok(packs.find(pack => pack.id === trainer.packId).panel_ids.includes(trainer.id));
  await access(new URL(`panels/${trainer.image}`, app));
});

test('all four fictional faults reach their matching read-only LCD record', () => {
  const initial = trainer.initialState();
  const cases = {
    bell: 'Bell fuse failure', auxiliary: 'Auxiliary fuse failure',
    telephone: 'Telephone line failure', mains: 'Mains (AC) failure',
  };
  for (const [type, label] of Object.entries(cases)) {
    const status = run(initial, `show-${type}`);
    assert.equal(trainer.view(status).lines[0] === 'Power Fail', type === 'mains');
    const record = run(status, 'view-fault');
    assert.equal(trainer.view(record).lines[0], label);
    assert.deepEqual(run(record, 'back'), status);
    assert.deepEqual(run(record, 'clear'), initial);
  }
});

test('clearing and replacing scenarios cannot retain an unrelated or stale record', () => {
  const initial = trainer.initialState();
  const first = run(initial, 'show-bell', 'view-fault');
  const next = run(first, 'show-telephone');
  assert.equal(trainer.view(next).title, 'Demo LCD status');
  assert.equal(trainer.view(run(next, 'view-fault')).lines[0], 'Telephone line failure');
  assert.match(trainer.view(run(next, 'clear', 'view-fault')).lines[0], /No active fault/);
  for (const key of ['1', '2', 'show-unknown', 'show-constructor', null]) assert.equal(run(next, key), next);
});

test('the snapshot log is bounded, newest first, and FUNC only closes the view', () => {
  const initial = trainer.initialState();
  const newest = run(initial, 'open-log');
  assert.equal(trainer.view(newest).display[0], 'SYSTEM DISARMED');
  assert.equal(run(newest, 'down'), newest);
  const older = run(newest, 'up');
  assert.match(trainer.view(older).current, /^Entry 2 of 3: INTRUDER ALARM/);
  const oldest = run(older, 'up');
  assert.match(trainer.view(oldest).current, /Entry 3 of 3: TAMPER ALARM/);
  assert.equal(run(oldest, 'up'), oldest);
  assert.deepEqual(run(oldest, 'down'), older);
  assert.equal(trainer.view(run(oldest, 'func')).title, 'Demo LCD status');
  assert.deepEqual(run(oldest, 'open-log'), newest);
});

test('covered and unsupported keys leave the fictional log unchanged', () => {
  const log = run(trainer.initialState(), 'open-log');
  const covered = run(log, 'cover');
  assert.ok(covered.covered);
  assert.equal(run(covered, 'up', 'down', 'func', 'inert-pa', 'inert-set'), covered);
  assert.deepEqual(run(covered, 'cover'), log);
});

test('Sterling LCD Master and Engineer can walk-test fictional sets and Unset clears',()=>{
  const initial=trainer.initialState();
  const limited=run(initial,'practice-role:limited','func','down','func');
  assert.equal(limited.screen,'status');
  for(const role of ['master','engineer']){
    const active=run(initial,'practice-role:'+role,'func','down','func','down','func','demo-sterling-arm','demo-sterling-zone');
    assert.deepEqual(trainer.view(active).display,['SYSTEM ARMED','F DOOR']);
    const stopped=run(active,'demo-sterling-unset');
    assert.equal(stopped.screen,'status');
    assert.equal(stopped.triggered,false);
  }
});
