import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/mircom-fx-2000-ds.mjs';
const apply=(...keys)=>keys.reduce(t.press,t.initialState());
test('FX-2000 DS opens the newest sample active trouble and loops using cursor keys',()=>{
 assert.equal(t.view(apply('trouble-queue')).lines[3],'TRB 001 of 003');
 assert.equal(t.view(apply('trouble-queue','up')).lines[3],'TRB 002 of 003');
 assert.equal(t.view(apply('trouble-queue','down')).lines[3],'TRB 003 of 003');
 assert.deepEqual(apply('trouble-queue','up','up','up'),apply('trouble-queue'));
 assert.deepEqual(apply('trouble-queue','up','trouble-queue'),apply('trouble-queue'));
 for(const s of [apply(),apply('trouble-queue'),apply('trouble-queue','up'),apply('trouble-queue','down')]){
  assert.equal(t.view(s).lines.length,4);
  assert.ok(t.view(s).lines.every(line=>line.length<=20));
 }
});
test('FX-2000 DS recognises non-exercise keys without changing fictional state',()=>{
 for(const s of [apply(),apply('trouble-queue')]){
  for(const key of ['reset','ack','drill','menu','silence','stage2','lamp-test','info','access-code']){
   assert.strictEqual(t.press(s,key),s);
  }
 }
});
