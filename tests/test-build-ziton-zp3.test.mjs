import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/ziton-zp3.mjs';

const run = (...keys) => keys.reduce(trainer.press,trainer.initialState());

test('ZP3 default fault view shows first and latest, More opens the omitted zone',() => {
  assert.equal(trainer.view(trainer.initialState()).title,'ZITON FIRE SYSTEM');
  const zone=trainer.view(run('demo-faults'));
  assert.match(zone.lines[1],/01 Z004/);
  assert.match(zone.lines[2],/03 Z009/);
  assert.equal(zone.indicators.find(i=>i.label==='More ↓').active,true);
  const more=trainer.view(run('demo-faults','down'));
  assert.match(more.lines[2],/02 Z007/);
  assert.equal(trainer.view(run('demo-faults','down','down')).indicators.find(i=>i.label==='More ↑').active,true);
});

test('ZP3 View Points displays point identity and Fault restores the zone summary',() => {
  const point=trainer.view(run('demo-faults','view-points','down'));
  assert.match(point.lines[0],/FAULT \(Point\) 1026/);
  assert.match(point.lines[1],/Demo room 3 ceiling/);
  assert.match(point.lines[2],/Z007/);
  assert.equal(trainer.view(run('demo-faults','view-points','fault')).title,'Fault alarms by zone');
  assert.match(trainer.view(run('demo-faults','view-points','down','down','down')).lines[0],/1041/);
});

test('ZP3 includes only documented display keys; outputs and control functions are inert',() => {
  const state=run('demo-faults');
  for (const key of ['accept','reset','test','silence','disable','program','pin']) assert.equal(trainer.press(state,key),state);
  assert.equal(trainer.image,'ziton-zp3.webp');
  assert.match(trainer.source.title,/503-1160ZE-U-12/);
});
