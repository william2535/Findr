import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/faraday-mpc6000-history.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('MPC-6000 contextual membrane controls open and scroll the synthetic history',()=>{
 const third=run('m4','m4','m4');
 assert.equal(t.view(third).map[1],'View History');
 const first=t.press(third,'m2');
 assert.equal(t.view(first).record[1],'TRB · RESTORED');
 assert.equal(t.view(t.press(first,'m2')).record[1],'TRB · NO RESPONSE');
 assert.deepEqual(t.press(first,'m3'),third);
 assert.deepEqual(t.press(third,'m3'),t.initialState());
});
test('MPC-6000 provides no operational or privileged actions',()=>{
 for(const s of [run(),run('m4'),run('m4','m4'),run('m4','m4','m4'),run('m4','m4','m4','m2')]){
  for(const k of ['alarm','drill','reset','lamp-test','clear','technician','password','unlock','ack','silence'])assert.strictEqual(t.press(s,k),s);
 }
});
