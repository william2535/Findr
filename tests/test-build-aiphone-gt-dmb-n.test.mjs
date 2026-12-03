import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/aiphone-gt-dmb-n.mjs';
const go=(...keys)=>keys.reduce(t.press,t.initialState());
test('GT-DMB-N list scrolls and highlights synthetic entries',()=>{
  assert.equal(t.view(go('down')).unit,'101');
  assert.equal(t.view(go('down','down')).unit,'103');
  assert.equal(t.view(go('up')).unit,'301');
  assert.equal(t.view(go('down','cancel')).title,'SELECT UNIT');
});
test('GT-DMB-N sample digits find a fictional unit; other actions are inert',()=>{
  const selected=go('digit-2','digit-0','digit-5');
  assert.equal(t.view(selected).unit,'205');
  assert.equal(t.view(selected).current,'DEMO WORKSHOP');
  assert.equal(t.view(go('digit-9')).unit,undefined);
  for(const k of ['call','unlock','nfc','program','camera'])assert.equal(t.press(selected,k),selected);
});
