import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/c-tec-cfp-alarmsense.mjs';

const active = s => trainer.view(s).indicators.filter(lamp => lamp.active).map(lamp => lamp.label);

test('CFP AlarmSense trainer acknowledges shared fascia and limits display to the four-zone CFP704-2', () => {
  const state = trainer.initialState();
  assert.equal(trainer.image, 'c-tec-cfp-alarmsense.webp');
  assert.match(trainer.title, /CFP704-2/);
  assert.match(trainer.scope, /shares the cabinet picture/);
  assert.equal(trainer.packId, 'c-tec-fire');
  assert.match(trainer.source.title, /DFU7001020 Rev 2/);
  assert.equal(trainer.view(state).indicators.filter(lamp => /^Zone [1-4] Fire$/.test(lamp.label)).length, 4);
  assert.equal(trainer.view(state).indicators.filter(lamp => /Zone [5-8]/.test(lamp.label)).length, 0);
  assert.ok(trainer.controls.every(control => control.demo));
});

test('CFP AlarmSense scenarios independently distinguish fire, zone fault, supply fault and sounder fault', () => {
  const state = trainer.initialState();
  assert.deepEqual(active(state), ['Supply Present']);
  const fire = trainer.press(state, 'fire');
  assert.deepEqual(active(fire), ['Supply Present', 'General Fire', 'Zone 2 Fire']);
  assert.match(trainer.view(fire).lines[0], /flashing red/);
  const zone = trainer.press(fire, 'zone-fault');
  assert.deepEqual(active(zone), ['Supply Present', 'General Fault', 'Zone 3 Fault/Disable/Test']);
  assert.deepEqual(active(trainer.press(zone, 'supply-fault')), ['Supply Present', 'General Fault', 'Power Supply Fault']);
  assert.deepEqual(active(trainer.press(zone, 'sounder-fault')), ['Supply Present', 'General Fault', 'Sounder Status']);
  assert.strictEqual(trainer.press(zone, 'reset'), zone);
  assert.deepEqual(active(trainer.press(zone, 'normal')), active(state));
});
