import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {trainer} from '../public/app/test-builds/paxton-net2-plus.mjs';

const pick = (state, label) => trainer.view(state).indicators.find(indicator => indicator.label.startsWith(label));
const see = scene => trainer.press(Object.freeze(trainer.initialState()), scene);

test('the scoped source and pictured board match Net2 Plus rather than Classic', async () => {
  assert.equal(trainer.id, 'paxton-net2-plus');
  assert.equal(trainer.category, 'Access control');
  assert.match(trainer.source.title, /INS-30080/);
  assert.equal(new URL(trainer.source.url).hostname, 'www.paxton-access.com');
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [2, 3, 1, 3, 4, 3, 3, 3, 3]);
  assert.equal(trainer.controls.length, 8);
  assert.ok(trainer.controls.every(control => control.demo));
  const app = new URL('../public/app/', import.meta.url);
  const panels = JSON.parse(await readFile(new URL('data/panels.json', app)));
  assert.equal(panels.find(panel => panel.image === trainer.image).model, 'Net2 Plus');
  const packs = JSON.parse(await readFile(new URL('data/packs.json', app)));
  assert.ok(packs.find(pack => pack.id === trainer.packId).panel_ids.includes(trainer.id));
  await access(new URL(`panels/${trainer.image}`, app));
});

test('power-up and running both report power and distinguish their documented heartbeat speeds', () => {
  const boot = see('boot');
  const normal = trainer.initialState();
  assert.match(pick(boot, 'OK').label, /fast/);
  assert.match(pick(normal, 'OK').label, /slow/);
  for (const state of [boot, normal]) {
    assert.equal(pick(state, '12/24V').color, 'green');
    assert.equal(pick(state, '12/24V').active, true);
    assert.equal(pick(state, 'OK').pattern, 'flashing');
    assert.equal(pick(state, 'Server Connected').active, false);
  }
});

test('link speed changes the link lamp, not the independent server indication', () => {
  const hundred = see('server-100');
  const ten = see('server-10');
  assert.equal(pick(hundred, 'Server Link').color, 'green');
  assert.match(pick(ten, 'Server Link').label, /orange \/ 10 Mbit\/s/);
  assert.equal(pick(ten, 'Server Link').color, 'amber');
  assert.deepEqual(pick(hundred, 'Server Connected'), pick(ten, 'Server Connected'));
  assert.equal(pick(ten, 'Server Connected').active, true);
});

test('receiving and responding are distinct static moments and unknown inputs do nothing', () => {
  const receiving = see('receive');
  const response = see('response');
  assert.equal(pick(receiving, 'Rx').active, true);
  assert.equal(pick(receiving, 'Rx').color, 'red');
  assert.equal(pick(receiving, 'Tx').active, false);
  assert.equal(pick(response, 'Tx').active, true);
  assert.equal(pick(response, 'Tx').color, 'green');
  assert.equal(pick(response, 'Rx').active, false);
  for (const key of ['unlock', 'relay', 'constructor', '', null]) {
    assert.equal(trainer.press(Object.freeze(response), key), response);
  }
});


const run=(state,...keys)=>keys.reduce((s,k)=>trainer.press(Object.freeze(s),k),state);
test('Net2 Plus keeps board state independent of keyword and door filtering',()=>{
  const ten=see('server-10');
  const events=run(ten,'events-open');
  assert.equal(trainer.view(events).events.rows[0].time,'10:24');
  const typed=run(events,'event-keyword=WorkShop');
  assert.equal(trainer.view(typed).events.rows.length,5);
  const searched=run(typed,'events-search');
  assert.deepEqual(trainer.view(searched).events.rows.map(x=>x.time),['10:18','10:14','09:56']);
  assert.equal(run(searched,'event-row=5'),searched);
  assert.match(trainer.view(run(searched,'event-row=4')).events.current,/Workshop/);
  assert.equal(trainer.view(run(searched,'event-door=reception')).events.rows.length,0);
  assert.deepEqual(trainer.view(run(searched,'events-clear')).events.rows,trainer.view(events).events.rows);
  assert.equal(pick(searched,'Server Link').color,'amber');
  assert.deepEqual(run(searched,'events-back'),ten);
});

test('Net2 Events rejects unsupported filters and cannot perform any access operation',()=>{
  const events=run(see('standby'),'events-open');
  assert.equal(run(events,'unlock','bypass','event-door=invalid','event-row=unknown'),events);
  assert.equal(trainer.view(run(events,'event-door=reception')).events.rows.length,2);
});

test('Plus Detect is fictional, role-checked and removable by System Engineer only',()=>{
  const use=(state,...keys)=>keys.reduce(trainer.press,state);
  const start=trainer.initialState();
  assert.equal(use(start,'doors-open','sample-detect'),start);
  const listed=use(start,'practice-role:supervisor','sample-detect','select-demo-controller');
  assert.equal(trainer.view(listed).registration.registered,true);
  assert.equal(use(listed,'remove-request','remove-yes'),listed);
  const gone=use(listed,'practice-role:engineer','select-demo-controller','remove-request','remove-yes');
  assert.equal(trainer.view(gone).registration.registered,false);
});
