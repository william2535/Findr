import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/menvier-ts510.mjs';

const active = view => view.indicators.filter(light => light.active).map(light => light.label);
test('TS510 exposes the manual’s five zone and five front-panel status lights', () => {
  const initial = trainer.initialState();
  assert.deepEqual(trainer.view(initial).indicators.map(light => light.label),
    ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'POWER', 'TAMPER', 'CALL ENGR', 'PA', 'EXIT']);
  assert.deepEqual(active(trainer.view(initial)), ['POWER']);
  assert.equal(trainer.workflows[0].pdfPage, 2);
});
test('fictional fault choices replace indications and never operate keypad keys', () => {
  const original = trainer.initialState();
  const mains = trainer.press(original, 'mains-loss');
  const line = trainer.press(mains, 'line-trouble');
  const tamper = trainer.press(line, 'zone-tamper');
  assert.deepEqual(active(trainer.view(original)), ['POWER']);
  assert.deepEqual(active(trainer.view(mains)), []);
  assert.deepEqual(active(trainer.view(line)), ['POWER', 'CALL ENGR']);
  assert.match(trainer.view(line).lines.join(' '), /flashing/);
  assert.deepEqual(active(trainer.view(tamper)), ['Zone 3', 'POWER', 'TAMPER']);
  assert.deepEqual(trainer.press(tamper, 'normal'), original);
  assert.strictEqual(trainer.press(tamper, '1'), tamper);
  assert.strictEqual(trainer.press(tamper, 'constructor'), tamper);
  assert.ok(trainer.controls.every(key => key.demo === true));
  assert.ok(trainer.workflows.slice(1).every(workflow => workflow.pdfPage === 10));
});
