import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/kentec-taktis-view-devices.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('Taktis filters by loop or zone, permits multiple types and opens More Details',()=>{
 const base=run('view-devices');
 assert.equal(t.view(base).rows.length,3);
 const zone=run('view-devices','by-zone','value:3','type:Smoke detector','type:Monitor module');
 assert.equal(t.view(zone).rows.length,2);
 const selected=t.press(zone,'sel-201');
 const detail=t.press(selected,'more');
 assert.equal(t.view(detail).detail[5],'No reply');
 assert.deepEqual(t.press(detail,'back'),selected);
 const heat=t.press(t.press(t.press(zone,'all-types'),'type:Heat detector'),'sel-201');
 assert.equal(t.view(heat).rows.length,0);
 assert.strictEqual(t.press(heat,'more'),heat);
});
test('Taktis keeps device details read-only and refuses device access in Level 1',()=>{
 const l1=run('role-l1');
 assert.strictEqual(t.press(l1,'view-devices'),l1);
 for(const s of [l1,run('view-devices'),run('view-devices','sel-101','more')])for(const k of ['disable','enable','test','add','remove','learn','PIN','unlock','reset','isolate','evacuate'])assert.strictEqual(t.press(s,k),s);
});
