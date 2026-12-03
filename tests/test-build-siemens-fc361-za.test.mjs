import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/siemens-fc361-za.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('FC361-ZA Observer cannot browse Level 2 fictional Event memory',()=>{
 const init=t.initialState();
 assert.equal(go(init,'menu','right'),init);
 const l2=go(init,'practice-role:l2','menu','right','right','right');
 assert.equal(t.view(l2).title,'Rec. 001 of 003');
 const n=go(l2,'down');
 assert.equal(t.view(n).current,'− Sample trouble cleared');
 assert.equal(go(n,'delete','reset','enable'),n);
 assert.deepEqual(go(n,'practice-role:observer'),init);
});
