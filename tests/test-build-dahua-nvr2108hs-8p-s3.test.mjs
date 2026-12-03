import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/dahua-nvr2108hs-8p-s3.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
const log=()=>go(t.initialState(),'maintenance','log');
test('Dahua search applies draft type/period only on Search',()=>{
  const started=log();
  assert.equal(t.view(started).rows.length,0);
  const all=go(started,'search');
  assert.equal(t.view(all).rows.length,4);
  const draft=go(all,'pick-type:system');
  assert.equal(t.view(draft).rows.length,4);
  const filtered=go(draft,'search');
  assert.deepEqual(t.view(filtered).rows.map(r=>r.id),['d4','d2']);
  const empty=go(filtered,'pick-period:previous','search');
  assert.equal(t.view(empty).lines[0],'No matching sample records');
});
test('Dahua details stay on matching immutable sample results',()=>{
  const s=go(log(),'pick-type:system','search','row-d4','details');
  assert.equal(s.detail,true);
  assert.equal(go(s,'previous'),s);
  assert.equal(t.view(go(s,'next')).focus.id,'d2');
  assert.equal(go(s,'row-d1','clear','delete','export'),s);
  const changed=t.view(s).focus; changed.what='tampered';
  assert.notEqual(t.view(s).focus.what,'tampered');
  assert.equal(go(s,'close-details').detail,false);
  assert.deepEqual(go(s,'home'),t.initialState());
});
