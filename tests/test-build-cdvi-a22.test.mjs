import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/cdvi-atrium-a22-events.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('A22 Events filters the sample table and retains a visible selected record',()=>{
 const plain=run('events');
 assert.strictEqual(t.press(plain,'filter-access'),plain);
 const filtered=run('events','detailed-view','filter-access');
 assert.equal(t.view(filtered).rows.length,3);
 assert.strictEqual(t.press(filtered,'event-103'),filtered);
 const details=run('events','detailed-view','filter-access','event-104','inspect');
 assert.equal(t.view(details).record.message,'Battery absent');
 assert.equal(t.press(details,'close-details').selected,104);
 assert.equal(run('events','event-103','detailed-view','filter-access').selected,null);
});
test('A22 only filters fictional records and never connects or performs device operations',()=>{
 for(const s of [run(),run('events'),run('events','event-104','inspect')]){
  for(const k of ['lock','unlock','lockdown','macro','credentials','user-create','print','connect','export','login'])assert.strictEqual(t.press(s,k),s);
 }
});
