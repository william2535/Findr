import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/aritech-ats1110a-log.mjs';
const apply=(...keys)=>keys.reduce(t.press,t.initialState());
test('ATS1110A practice uses the documented 3 → 1 event log path and selectable list',()=>{
 const path=['menu','3','1'];
 assert.equal(t.view(apply(...path)).lines[1],'TEST RECORD');
 assert.equal(t.view(apply(...path,'down')).lines[1],'SYSTEM CHECK');
 assert.equal(t.view(apply(...path,'down','enter')).lines[1],'Sample office');
 assert.deepEqual(apply('menu','down','right','enter'),apply(...path));
 assert.equal(t.view(apply('menu','down')).selected,1);
 assert.deepEqual(apply(...path,'clear','left','clear'),t.initialState());
});
test('ATS1110A does not simulate outputs, tracking, access or credentials and exactly fits the screen',()=>{
 for(const state of [apply(),apply('menu'),apply('menu','3'),apply('menu','3','down','down'),apply('menu','3','1','enter')]){
  const lines=t.view(state).lines;
  assert.equal(lines.length,2);
  assert.ok(lines.every(x=>x.length<=16));
  for(const key of ['0','2','4','5','6','7','8','9','set','off','partset','pin','fob','bypass','connect','alarm'])assert.strictEqual(t.press(state,key),state);
 }
});
