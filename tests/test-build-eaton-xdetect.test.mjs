import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/eaton-xdetect-event-log.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('xDetect uses separate viewing and filter screens with five records per page',()=>{
 const first=run('event-log','view-log','filter-fault'), second=t.press(first,'down');
 assert.equal(t.view(first).title,'Event Log Results');
 assert.equal(t.view(first).records.length,5);
 assert.ok(t.view(first).records.every(r=>r[2]==='Fault'));
 assert.equal(t.view(second).records.length,1);
 assert.deepEqual(t.press(second,'up'),first);
 assert.equal(t.press(second,'back').screen,'filters');
 assert.strictEqual(t.press(second,'down'),second);
});
test('xDetect date samples and genuine read-only Level 1 / Level 2 gating',()=>{
 const day=run('event-log','view-log','filter-date','date:2026-12-02','apply-date');
 assert.equal(t.view(day).records.length,3);
 assert.ok(t.view(day).records.every(r=>r[0]==='2026-12-02'));
 const limited=t.press(day,'role-l1');
 assert.equal(limited.screen,'main');
 assert.strictEqual(t.press(limited,'event-log'),limited);
 assert.equal(t.press(t.press(limited,'role-l2'),'event-log').screen,'event-menu');
 for(const state of [day,limited,t.initialState()])for(const key of ['erase','evacuate','disable','silence','reset','download','pin','commission'])assert.strictEqual(t.press(state,key),state);
});
