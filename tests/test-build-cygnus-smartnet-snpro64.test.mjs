import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/cygnus-smartnet-sn-cie20-a.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('Cygnus Level 1 blue tabs switch only fictional read-only status lists',()=>{
 const base=t.initialState();assert.equal(t.view(base).rows.length,0);
 const faults=go(base,'tab-faults');assert.equal(t.view(faults).rows.length,2);
 const other=go(faults,'tab-other');assert.equal(t.view(other).rows.length,1);
 const onTest=go(other,'tab-on-test');assert.equal(t.view(onTest).rows.length,0);
 for(const k of ['mute','clear','log-on','acknowledge','test','reset'])assert.equal(t.press(faults,k),faults);
 assert.deepEqual(t.view(go(other,'tab-faults')).rows,t.view(faults).rows);
});
