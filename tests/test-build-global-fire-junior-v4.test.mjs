import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/global-fire-junior-v4.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('JUNIOR V4 Historic Log requires a simulated user with specific permission',()=>{
  assert.equal(t.view(run('enter','demo-entry-2')).title,'System On');
  const entry=run('practice-role:log-user','enter','enter','demo-entry-2','enter');
  assert.equal(t.view(entry).title,'Historic Log · Entry 2');
  assert.match(t.view(entry).lines[0],/Demo supply fault/);
  assert.equal(t.view(t.press(entry,'back')).title,'Display Historic Log');
  assert.equal(t.view(t.press(entry,'practice-role:status')).title,'System On');
});
test('JUNIOR V4 practice has no real log clearing, device or test control',()=>{
  const r=run('practice-role:log-user','enter','enter','demo-entry-2','enter');
  for(const a of ['clear','test','disable','export','login'])assert.equal(t.press(r,a),r);
});
