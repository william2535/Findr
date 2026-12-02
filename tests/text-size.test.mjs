import test from 'node:test';
import assert from 'node:assert/strict';
import { magnifiedValue, mountTextSize } from '../public/app/text-size.mjs';

test('only absolute text sizes are scaled, leaving relative inheritance intact', () => {
  assert.equal(magnifiedValue('16px'), 'calc((16px) * var(--findr-text-scale, 1))');
  assert.ok(magnifiedValue('clamp(12px, 4vw, 18px)'));
  for (const value of ['1.2em', '1rem', '100%', '1.5', 'inherit', 'var(--custom)', ''])
    assert.equal(magnifiedValue(value), null);
});

function mockPage(saved) {
  const updates = [];
  const style = {getPropertyValue: key => key === 'font-size' ? '16px' : '1.5', getPropertyPriority: () => 'important',
    setProperty: (...args) => updates.push(args)};
  const printStyle = {...style, setProperty: () => assert.fail('print styles must not be scaled')};
  const button = {
    addEventListener: (event, fn) => { button.click = fn; },
    setAttribute: (name, value) => { button[name] = value; },
  };
  const document = {getElementById: () => button, documentElement: {dataset:{}},
    styleSheets: [{cssRules:[{selectorText:'p', style}, {conditionText:'print',cssRules:[{selectorText:'p', style:printStyle}]}]}]};
  const storage = {getItem: () => saved, setItem: (name, value) => { saved = value; }};
  mountTextSize(document, () => storage);
  return { button, dataset: document.documentElement.dataset, storage, updates };
}

test('each tap increases text until maximum, then returns to normal', () => {
  const { button, dataset, storage, updates } = mockPage(null);
  assert.equal(dataset.textSize, 'normal');
  assert.match(button['aria-label'], /Increase.*100%/);
  assert.deepEqual(updates, []);
  button.click();
  assert.equal(dataset.textSize, 'large');
  assert.equal(storage.getItem(), 'large');
  assert.match(button['aria-label'], /Increase.*130%/);
  assert.deepEqual(updates,[['font-size','calc((16px) * var(--findr-text-scale, 1))','important']]);
  button.click();
  assert.equal(dataset.textSize, 'extra-large');
  assert.equal(storage.getItem(), 'extra-large');
  assert.match(button['aria-label'], /Reset.*160%/);
  button.click();
  assert.equal(dataset.textSize, 'normal');
  assert.equal(storage.getItem(), 'normal');
  assert.equal(updates.length, 1);
});

test('restores extra-large and migrates older preferences', () => {
  for (const [stored, expected] of [['extra-large','extra-large'], ['large','large'], ['true','large'], ['false','normal'], ['bad','normal']]) {
    assert.equal(mockPage(stored).dataset.textSize, expected);
  }
});
