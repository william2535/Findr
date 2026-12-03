import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/videx-6256.mjs';
const go=(s,...keys)=>keys.reduce(trainer.press,s);

test('Videx 6256 simulates answering and hanging up one fictional call',()=>{
  const start=trainer.initialState();
  assert.equal(go(start,'brightness-left'),start);
  const ring=go(start,'demo-call');
  assert.equal(trainer.view(ring).picture,true);
  const call=go(ring,'handset');
  assert.equal(trainer.view(call).stage,'conversation');
  assert.equal(go(call,'door-release','camera-recall','service','privacy'),call);
  assert.deepEqual(go(call,'handset'),start);
  assert.equal(go(go(start,'handset'),'demo-call').stage,'standby');
});
test('Videx 6256 changes only the visible fictional sample and mock call tone switch',()=>{
  const ring=go(trainer.initialState(),'demo-call','volume-high');
  const dark=go(ring,...Array(12).fill('brightness-left'));
  const light=go(dark,...Array(12).fill('brightness-right'));
  assert.equal(trainer.view(dark).brightness,0);
  assert.equal(trainer.view(light).brightness,10);
  assert.equal(light.volume,'high');
  assert.equal(go(light,'volume-low').volume,'low');
});
