import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ems-smartcell-control-panel.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('SmartCell level 1 browses current faults without opening history',()=>{
  const current=run('demo-faults','two','three');
  assert.equal(t.view(current).title,'Current faults');
  assert.equal(t.view(current).current,'Z02 A01 · FAULT');
  assert.equal(t.press(current,'select'),current);
  assert.equal(t.view(t.press(current,'four')).title,'Current fault sample');
});
test('SmartCell level 2 filters newest-first history and returns to the chosen filter',()=>{
  const r=run('practice-role:level2','select','select','three','three','select');
  assert.equal(t.view(r).current,'Z02 A04 · FAULT');
  assert.equal(t.view(t.press(r,'three')).current,'Z02 A01 · FAULT');
  assert.equal(t.view(t.press(r,'four')).current,'Fault 002');
  assert.equal(t.view(t.press(r,'practice-role:level1')).title,'System Normal');
  for(const key of ['disable','test','silence','reset','login'])assert.equal(t.press(r,key),r);
});
