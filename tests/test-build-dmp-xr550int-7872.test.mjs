import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/dmp-xr550int-7872-events.mjs';
const apply=(...k)=>k.reduce(t.press,t.initialState());
const open=['carousel-down','events','select'];
test('7872-BINT Events shortcut and both supported XR550INT log directions',()=>{
 assert.equal(apply('events').screen,'home');
 assert.equal(t.view(apply(...open,'frst')).title,'SYSTEM TROUBLE');
 assert.equal(t.view(apply(...open,'frst','cmd')).title,'BATTERY CHECK');
 assert.equal(t.view(apply(...open,'lst')).title,'SYSTEM RESTORED');
 assert.equal(t.view(apply(...open,'lst','back')).title,'BATTERY CHECK');
 assert.deepEqual(apply(...open,'lst','home'),t.initialState());
});
test('XR550INT practice cannot request credentials, operate anything, or sort real events',()=>{
 for(const state of [apply(),apply(...open),apply(...open,'lst')]){
  for(const key of ['pin','fob','srt','backdoor','invalid-code','enrol','add-code','reset','silence','unlock','arm','disarm','call','connect','print'])assert.strictEqual(t.press(state,key),state);
 }
});
