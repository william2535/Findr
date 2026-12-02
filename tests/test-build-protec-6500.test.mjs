import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/protec-6500.mjs';

test('6500 exact model and archived manufacturer evidence are distinguished from 6000PLUS', () => {
  assert.equal(trainer.id, 'protec-6500');
  assert.equal(trainer.image, 'protec-6500.webp');
  assert.match(trainer.source.title, /RDM0001\/3_2/);
  for (const workflow of trainer.workflows) {
    const page = new URL(workflow.sourceUrl);
    assert.equal(page.searchParams.get('page'), String(workflow.pdfPage));
    assert.equal(page.hostname, new URL(trainer.source.url).hostname);
  }
});

test('6500 sample fault summary and detail do not simulate actuation', () => {
  const start = trainer.initialState();
  assert.equal(trainer.press(start, 'fault-summary'), start);
  const fault = trainer.press(start, 'demo-auxiliary');
  assert.ok(trainer.view(fault).indicators.every(i => i.active && i.pattern === 'flashing'));
  const detail = trainer.press(fault, 'fault-summary');
  assert.equal(trainer.view(detail).title, 'Fault detail');
  assert.equal(trainer.press(detail, 'accept'), detail);
  assert.equal(trainer.press(detail, 'reset'), detail);
  assert.deepEqual(trainer.press(detail, 'demo-normal'), start);
});

test('6500 history splits fictional fire and non-fire events with no mutations', () => {
  const initial = trainer.initialState();
  assert.equal(trainer.press(initial, 'all-fires'), initial);
  const history = trainer.press(initial, 'history');
  const fire = trainer.press(history, 'all-fires');
  assert.equal(trainer.view(fire).lines.length, 1);
  assert.match(trainer.view(fire).lines[0], /fire event/);
  const faults = trainer.press(fire, 'all-non-fires');
  assert.equal(trainer.view(faults).lines.length, 2);
  assert.ok(trainer.view(faults).lines.every(line => /fault/.test(line)));
  assert.equal(trainer.view(history).title, 'History');
  assert.equal(trainer.press(faults, 'demo-return').screen, 'status');
});
