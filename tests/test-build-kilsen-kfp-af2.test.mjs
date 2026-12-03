import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/kilsen-kfp-af2.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('KFP F1 and jog dial browse only public fictional events',()=>{
 const initial=t.initialState();
 const faults=go(initial,'f1','down','down','press');
 assert.equal(t.view(faults).title,'Faults');
 assert.equal(t.view(faults).rows.length,2);
 const next=go(faults,'down');assert.equal(t.view(next).current,'Sample detector communication fault');
 assert.equal(go(next,'reset','acknowledge','disable'),next);
 assert.equal(t.view(go(next,'back','up','press')).title,'Alerts');
 assert.equal(t.view(go(next,'back','back')).title,'KFP-AF2 · Public view');
});
