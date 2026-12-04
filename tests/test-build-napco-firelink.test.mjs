import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/napco-firelink-event-history.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('FireLink offline history differentiates latest and full sample views',()=>{
 assert.equal(t.view(run()).rows.length,0);
 assert.equal(t.view(run('history')).rows.length,3);
 assert.equal(t.view(run('history','full')).rows.length,8);
 assert.equal(t.view(run('history','full','latest')).rows.length,3);
 assert.deepEqual(run('history','full','back'),t.initialState());
});
test('FireLink history does not enable any portal credentials, configuration or live control',()=>{
 for(const s of [run(),run('history'),run('history','full')])
  for(const k of ['login','panel-id','connect','program','reset','download','restore','user','acknowledge'])assert.strictEqual(t.press(s,k),s);
});
