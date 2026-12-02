import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/haes-esprit.mjs';

const active=screen=>screen.indicators.filter(led=>led.active).map(led=>led.label);
const start=()=>trainer.initialState();
const example=key=>trainer.view(trainer.press(start(),key));

test('uses the Esprit Apollo fascia and correct manufacturer edition, not sibling variants',()=>{
  assert.equal(trainer.id,'haes-esprit');
  assert.equal(trainer.image,'haes-esprit-apollo.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/UI-EAP-01 Issue 1.2/);
  assert.deepEqual([...new Set(trainer.workflows.map(w=>w.pdfPage))],[1,28,32]);
  assert.deepEqual(active(trainer.view(start())),['Supply Healthy']);
  assert.equal(trainer.view(start()).indicators.filter(led=>led.label.startsWith('Zone ')).length,18);
});

test('first and latest fire locations match only their active zone indicators',()=>{
  assert.deepEqual(active(example('one-zone')),['Supply Healthy','General Fire','Zone 2']);
  const multiple=example('two-zones');
  assert.deepEqual(active(multiple),['Supply Healthy','General Fire','Zone 2','Zone 7']);
  assert.match(multiple.lines.join(' '),/First alarm: Zone 2.*Latest alarm: Zone 7/);
});

test('fault list scrolling remains read-only and clamped; unsupported physical controls are ignored',()=>{
  const state=trainer.press(start(),'faults');
  assert.equal(trainer.press(state,'up'),state);
  const moved=trainer.press(state,'right');
  assert.equal(moved.cursor,1);
  assert.equal(state.cursor,0);
  assert.match(trainer.view(moved).lines.join(' '),/2 of 2/);
  assert.equal(trainer.press(moved,'down'),moved);
  assert.equal(trainer.press(moved,'reset'),moved);
  assert.equal(trainer.press(moved,'left').cursor,0);
  assert.deepEqual(active(trainer.view(state)),active(trainer.view(moved)));
  assert.deepEqual(active(example('power')),['Supply Healthy','General Fault','Power Supply Fault']);
});
