import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/autocall-4007es-trouble-log.mjs';
const apply=(...k)=>k.reduce(t.press,t.initialState());
test('Autocall 4007ES blue highlight moves through ordinary fictional trouble history',()=>{
 assert.equal(apply('trouble-log').screen,'standby');
 const s=apply('menu','trouble-log');
 assert.equal(t.view(s).lines[2],'Fault restored');
 const next=t.press(s,'down');
 assert.equal(t.view(next).lines[2],'No answer');
 assert.deepEqual(t.press(next,'up'),s);
 assert.equal(t.press(next,'return').screen,'menu');
 assert.deepEqual(t.press(t.press(next,'return'),'return'),t.initialState());
});
test('Autocall history is read-only and all physical or destructive controls inert',()=>{
 for(const state of [apply(),apply('menu'),apply('menu','trouble-log')]){
  for(const key of ['clear','reset','alarm-functions','silence','ack','test','configure','unlock','login','delete','release'])assert.strictEqual(t.press(state,key),state);
 }
});
