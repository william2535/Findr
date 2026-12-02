import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/protec-6300.mjs';

test('6300 exact model and visual source remain distinct from 6100', () => {
  assert.equal(trainer.id, 'protec-6300');
  assert.equal(trainer.image, 'protec-6300.webp');
  assert.equal(trainer.packId, 'protec-fire');
  assert.match(trainer.source.title, /93-518-18 Issue 3 Rev 6/);
  assert.match(trainer.scope, /4\.54/);
  assert.match(trainer.view(trainer.initialState()).lines[0], /SYSTEM NORMAL/);
});

test('6300 fault list has two distinct fictional addresses and a safe return', () => {
  const normal = trainer.initialState();
  const first = trainer.press(normal, 'demo-faults');
  assert.match(trainer.view(first).lines[1], /017/);
  const second = trainer.press(first, 'next');
  assert.match(trainer.view(second).lines[1], /044/);
  assert.deepEqual(trainer.press(second, 'previous'), first);
  assert.deepEqual(trainer.press(second, 'menu'), normal);
});

test('6300 event log reads newest first and toggles address versus location without actuating', () => {
  const log = trainer.press(trainer.initialState(), 'demo-log');
  assert.match(trainer.view(log).lines[0], /EVENT 01\*/);
  const location = trainer.press(log, 'select');
  assert.equal(trainer.view(location).lines[1], 'Training room');
  assert.deepEqual(trainer.press(location, 'select'), log);
  const older = trainer.press(trainer.press(location, 'next'), 'next');
  assert.match(trainer.view(older).lines[0], /EVENT 03 of/);
  assert.match(trainer.view(older).lines[1], /Address 022/);
  assert.strictEqual(trainer.press(log, 'reset'), log);
  assert.strictEqual(trainer.press(log, 'silence'), log);
  assert.equal(trainer.press(log, 'menu').screen, 'advanced');
});
