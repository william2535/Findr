import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/notifier-inspire-e10-history.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('INSPIRE opens and closes fictional rows, and search combines with quick filters',()=>{
 const history=run('menu','event-history');
 assert.equal(t.view(history).rows.length,6);
 const faults=run('menu','event-history','filter-fault');
 assert.equal(t.view(faults).rows.length,2);
 const first=t.press(faults,'event-706');
 assert.equal(t.view(first).expanded,'706');
 assert.deepEqual(t.press(first,'event-706'),faults);
 const filtered=run('menu','event-history','filter-fault','search','term:training');
 assert.equal(t.view(filtered).rows.length,1);
 assert.equal(t.view(filtered).rows[0][0],'703');
 assert.strictEqual(t.press(filtered,'event-706'),filtered);
});
test('INSPIRE Level 1 cannot open history and commands are absent',()=>{
 const menu=run('role-l1','menu');
 assert.strictEqual(t.press(menu,'event-history'),menu);
 const history=run('menu','event-history');
 for(const s of [menu,history,t.initialState()])for(const key of ['reset','evacuate','silence','mute','test','disable','enable','PIN','clear','delete','commission','export'])assert.strictEqual(t.press(s,key),s);
});
