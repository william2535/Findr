import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/fike-twinflexpro.mjs';

const active = view => view.indicators.filter(item=>item.active).map(item=>item.label);
const scene = (key) => trainer.view(trainer.press(trainer.initialState(),key));

test('uses exact original TWINFLEXpro manual and fascia; controls are fictional only',()=>{
  assert.equal(trainer.id,'fike-twinflexpro');
  assert.equal(trainer.image,'fike-twinflexpro.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/26-1028 Issue 3/);
  assert.deepEqual([...new Set(trainer.workflows.map(item=>item.pdfPage))],[9,13]);
  assert.ok(trainer.controls.every(control=>control.demo === true));
  const baseline=trainer.initialState();
  assert.equal(trainer.press(baseline,'reset-system'),baseline);
  assert.deepEqual(active(trainer.view(baseline)),['POWER']);
});

test('fire alarm examples identify the source through the documented steady versus flashing state',()=>{
  assert.deepEqual(active(scene('detector')),['FIRE','POWER','Zone 3 — alarm']);
  assert.deepEqual(active(scene('callpoint')),active(scene('detector')));
  assert.match(scene('detector').lines.join(' '),/Zone 3 red steady/);
  assert.match(scene('callpoint').lines.join(' '),/Zone 3 red flashing/);
});

test('yellow system indicators distinguish zone fault and loss of mains without implying loss of power',()=>{
  assert.deepEqual(active(scene('zone-fault')),['FAULT','POWER','ZONE — fault']);
  assert.deepEqual(active(scene('supply-fault')),['FAULT','POWER','POWER FAULT']);
  assert.match(scene('supply-fault').lines.join(' '),/standby power/);
  assert.deepEqual(active(trainer.view(trainer.press({scenario:'zone-fault'},'normal'))),['POWER']);
});
