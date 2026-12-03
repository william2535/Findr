import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/nittan-evolution-1.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('Evolution 1 read-only log is gated by the Full user practice selector',()=>{
 const init=t.initialState();assert.equal(go(init,'log'),init);
 const log=go(init,'practice-role:user','log');
 assert.deepEqual(t.view(log).list.map(r=>r.category),['fault','alarm','test','fault']);
 const s=go(log,'down','down');
 assert.equal(t.view(s).current,'Sample historical test record');
 assert.equal(go(s,'start-test','clear','mute','reset'),s);
 assert.deepEqual(go(s,'practice-role:observer'),init);
});
