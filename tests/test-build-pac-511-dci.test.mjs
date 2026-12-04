import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/pac-511-dci-indicators.mjs';
test('PAC 511 DCi snapshots show the red local and green peer LEDs',()=>{
 const start=t.initialState();
 const a=t.press(start,'sample-a'), b=t.press(start,'sample-b'), c=t.press(start,'sample-c');
 assert.deepEqual([t.view(a).tx,t.view(a).rx],[true,false]);
 assert.deepEqual([t.view(b).tx,t.view(b).rx],[false,true]);
 assert.deepEqual([t.view(c).tx,t.view(c).rx],[false,false]);
 assert.equal(t.view(t.press(a,'answer-local')).complete,true);
 assert.equal(t.view(t.press(a,'answer-peer')).complete,false);
 assert.equal(t.view(t.press(b,'answer-peer')).complete,true);
 assert.match(t.view(t.press(c,'answer-idle')).feedback,/does not establish a fault/);
});
test('PAC requires a sample to answer and exposes no control or connectivity',()=>{
 const start=t.initialState(), a=t.press(start,'sample-a');
 assert.strictEqual(t.press(start,'answer-local'),start);
 for(const key of ['one-touch','wire','connect','unlock','override','configuration','clear','restart','sample-__proto__'])assert.strictEqual(t.press(a,key),a);
});
