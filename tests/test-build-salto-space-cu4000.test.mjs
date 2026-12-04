import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/salto-space-cu4000-audit.mjs';
const audit=()=>t.press(t.initialState(),'audit-trail');
const set=(s,field,value)=>t.press(s,'set',{field,value});
const filter=(s,field,value)=>t.press(set(t.press(s,'filter-'+field),field,value),'search');
test('Salto uses the default seven dates and can combine and clear filters',()=>{
 let s=audit();
 assert.equal(t.view(s).rows.length,7);
 s=filter(s,'source','workshop');
 assert.equal(t.view(s).rows.length,3);
 s=filter(s,'operation','Access denied');
 assert.equal(t.view(s).rows.length,1);
 s=t.press(s,'remove-operation');
 s=filter(s,'person','sample engineer');
 assert.equal(t.view(s).rows.length,1);
});
test('Salto applies a date range on Search, rejects inverted dates and has no live controls',()=>{
 let s=t.press(audit(),'filter-date');
 s=set(s,'from','2026-11-27');
 assert.equal(t.view(s).rows.length,7);
 s=t.press(s,'search');
 assert.equal(t.view(s).rows.length,8);
 s=t.press(s,'filter-date');
 s=set(s,'from','2026-12-06');
 assert.strictEqual(t.press(s,'search'),s);
 for(const action of ['purge','export','connect','record','unlock','credential','remove-date','print','controller-setup'])assert.strictEqual(t.press(s,action),s);
});
