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
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [3, 3, 3, 3]);
  assert.equal(trainer.controls.length, 6);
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
