import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/edwards-est3-3-lcd.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('Standard EST3 Local queue scrolls fictional Trouble rows without acknowledgement',()=>{
 const s=t.initialState();
 assert.equal(go(s,'previous'),s);
 const n=go(s,'next');
 assert.equal(t.view(n).current,'Sample detector trouble');
 const d=go(n,'details');
 assert.equal(t.view(d).title,'Trouble Details');
 assert.ok(t.view(d).lines.includes('Sample detector unavailable'));
 assert.equal(go(d,'next','acknowledge','clear','reset'),d);
 assert.deepEqual(go(d,'back','previous'),s);
});
