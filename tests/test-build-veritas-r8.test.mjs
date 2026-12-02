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
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [3, 3, 7]);
  assert.ok(trainer.controls.every(control => control.demo));
  assert.equal(trainer.controls.length, 9);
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
