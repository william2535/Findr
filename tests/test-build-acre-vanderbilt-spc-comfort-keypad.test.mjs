import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/acre-vanderbilt-spc-comfort-keypad.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('SPC Comfort gates Event Log with the local User practice role',()=>{
  assert.equal(t.view(run('select')).title,'SPC Comfort standby');
  const log=run('practice-role:user','select');
  assert.equal(t.view(log).title,'EVENT LOG');
  assert.equal(t.view(t.press(log,'exit')).title,'User menu');
  assert.equal(t.view(t.press(log,'practice-role:status')).title,'SPC Comfort standby');
});
test('SPC Comfort synthetic dates and steps preserve the newest event on the last line',()=>{
  const first=run('practice-role:user','select','demo-day-02');
  const older=t.press(first,'demo-next');
  assert.equal(t.view(older).current,'14:41 · Sample status update');
  assert.match(t.view(older).lines.at(-1),/15:05/);
  for(const k of ['auth','arm','bypass','configure','export'])assert.equal(t.press(older,k),older);
});
