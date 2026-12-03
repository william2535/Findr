import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/gamewell-fci-7100-log.mjs';
const apply=(...ids)=>ids.reduce(t.press,t.initialState());
test('FCI 7100 opens the latest read-only event with Menu, Log 6, Display Log 1',()=>{
 const flow=['menu','6','1'];
 assert.match(t.view(apply(...flow)).lines[0],/^TROUBLE RESTORED/);
 assert.match(t.view(apply(...flow,'sample-older')).lines[0],/^TROUBLE\s+10:47/);
 assert.deepEqual(apply(...flow,'sample-older','sample-newer'),apply(...flow));
 for(const state of [apply(),apply('menu'),apply('menu','6'),apply(...flow),apply('menu','7')]){
  assert.equal(t.view(state).lines.length,2);
  assert.ok(t.view(state).lines.every(line=>line.length<=40));
 }
 assert.deepEqual(apply(...flow,'menu','menu','menu'),t.initialState());
});
test('7100 Info is reachable but field commands are inert',()=>{
 assert.match(t.view(apply('menu','7')).lines[1],/DEMO-1/);
 for(const state of [apply(),apply('menu'),apply('menu','6'),apply('menu','6','1')]){
  for(const key of ['2','3','4','5','8','9','0','clear','print','ack','reset','silence','credentials','left','right']){
   assert.strictEqual(t.press(state,key),state);
  }
 }
});
