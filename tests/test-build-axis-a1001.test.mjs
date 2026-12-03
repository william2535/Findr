import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/axis-a1001.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('AXIS Entry Manager keeps filter selections as drafts until Apply filters',()=>{
  const log=run('event-log','filter-door:lobby','filter-topic:card');
  assert.equal(t.view(log).rows.length,4);
  const filtered=t.press(log,'apply');
  assert.deepEqual(t.view(filtered).rows.map(r=>r.id),['r3']);
  assert.equal(t.press(filtered,'event-r4'),filtered);
  const expanded=t.press(filtered,'event-r3');
  assert.equal(expanded.selected,'r3');
  assert.equal(t.press(expanded,'event-r3').selected,null);
});
test('AXIS practice has no door actions, settings, exports, or device discovery',()=>{
  const state=run('event-log','event-r3');
  for(const key of ['unlock','add-user','export','scan','bypass'])
    assert.equal(t.press(state,key),state);
  assert.equal(t.view(t.press(state,'overview')).title,'Overview');
});
