import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/esser-iq8control-m.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('IQ8Control M cursor selects a fictional current message, not historical events',()=>{
 const start=t.initialState(), selected=go(start,'down');
 assert.equal(t.view(start).title,'Overview');
 assert.equal(t.view(selected).item.type,'Trouble');
 const details=go(selected,'f1');
 assert.equal(t.view(details).title,'1. TROUBLE');
 const info=go(details,'f4');
 assert.equal(t.view(info).item.info,'Fictional supply supervision report');
 assert.deepEqual(go(info,'f1'),selected);
});
test('IQ8Control M stays read-only with all unsupported functions inert',()=>{
 const start=t.initialState();
 assert.equal(go(start,'f4','reset','silence','disable','unlock','test','history'),start);
 const next=go(start,'f1');
 assert.equal(go(next,'f2','f3','acknowledge'),next);
 assert.deepEqual(t.view(next).data,t.view(start).data);
});
