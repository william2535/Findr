import test from 'node:test';
import assert from 'node:assert/strict';
import { magnifiedValue, mountTextSize } from '../public/app/text-size.mjs';

test('only absolute text sizes are scaled, leaving relative inheritance intact', () => {
  assert.equal(magnifiedValue('16px'), 'calc((16px) * var(--findr-text-scale, 1))');
  assert.ok(magnifiedValue('clamp(12px, 4vw, 18px)'));
  for (const value of ['1.2em', '1rem', '100%', '1.5', 'inherit', 'var(--custom)', ''])
    assert.equal(magnifiedValue(value), null);
});

test('toggle preserves priority, skips print, and saves a reversible device preference', () => {
  const updates = [];
  const style = {getPropertyValue: key => key === 'font-size' ? '16px' : '1.5', getPropertyPriority: () => 'important',
    setProperty: (...args) => updates.push(args)};
  let click, pressed, saved;
  const button = {addEventListener: (event,fn) => {click=fn;}, setAttribute: (name,value) => {pressed=value;}};
  const rule = {selectorText:'p',style};
  const document = {getElementById: () => button, documentElement: {dataset:{}},
    styleSheets: [{cssRules:[rule,{conditionText:'print',cssRules:[rule]}]}]};
  mountTextSize(document, () => ({getItem: () => 'false',setItem: (name,value) => {saved=value;}}));
  assert.equal(pressed,'false');
  assert.deepEqual(updates,[]);
  click(); assert.equal(pressed,'true'); assert.equal(saved,'true');
  assert.deepEqual(updates,[['font-size','calc((16px) * var(--findr-text-scale, 1))','important']]);
  click(); assert.equal(pressed,'false'); assert.equal(saved,'false');
  click(); assert.equal(updates.length,1);
});
