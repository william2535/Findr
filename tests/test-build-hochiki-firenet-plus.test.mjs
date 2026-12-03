import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/hochiki-firenet-plus.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('FireNET Plus Level 3 practice can filter and browse fictional Trouble events',()=>{
  const user=run('demo-trouble','right','down');
  assert.equal(t.view(user).title,'Sample Trouble');
  const log=run('practice-role:three','down','down','right','right','down','down','right');
  assert.equal(t.view(log).title,'View Trouble Events');
  assert.equal(t.view(t.press(log,'down')).lines.at(-1),'2 of 2');
  assert.equal(t.view(t.press(log,'exit')).current,'Trouble · 2');
});
test('FireNET Plus cannot clear, print or manipulate any control',()=>{
  const log=run('practice-role:three','down','down','right','down','down','right');
  assert.match(t.view(log).note,/cannot change or clear/);
  for(const action of ['clear','export','disable','activate','reset'])assert.equal(t.press(log,action),log);
  assert.equal(t.view(t.press(log,'practice-role:one')).title,'System Normal');
});
