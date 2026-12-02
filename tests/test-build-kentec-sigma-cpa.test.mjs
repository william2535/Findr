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
  assert.ok(trainer.controls.every(control => control.demo));
});

test('Fictional fire and fault scenarios switch indicators without mixing states or accepting panel commands', () => {
  const initial = trainer.initialState();
  assert.deepEqual(active(initial), ['Power On']);
  const fire = trainer.press(initial, 'zone-fire');
  assert.deepEqual(active(fire), ['Power On', 'Fire (common)', 'Zone 2 Fire']);
  assert.match(trainer.view(fire).lines[0], /flashing/);
  const zone = trainer.press(fire, 'zone-fault');
  assert.deepEqual(active(zone), ['Power On', 'Fault', 'Zone 4 Fault']);
  assert.deepEqual(active(trainer.press(zone, 'sounder-fault')), ['Power On', 'Fault', 'Sounder Fault']);
  assert.deepEqual(active(trainer.press(zone, 'power-fault')), ['Power On', 'Fault', 'Power Fault']);
  assert.strictEqual(trainer.press(zone, 'reset'), zone);
  assert.deepEqual(active(trainer.press(zone, 'normal')), active(initial));
  assert.deepEqual(active(initial), ['Power On']);
});
