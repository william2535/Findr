import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/silent-knight-6808-legacy.mjs';
const apply=(...keys)=>keys.reduce(t.press,t.initialState());
test('Legacy 6808 enters sample history by documented menu number and returns left',()=>{
 for(const entry of ['enter','right']){
  const menu=apply(entry);
  assert.equal(t.view(menu).focus,1);
  const latest=t.press(menu,'3');
  assert.equal(t.view(latest).lines[3],'1/3 10:42  03 DEC');
  assert.equal(t.view(t.press(latest,'down')).lines[3],'2/3 10:39  03 DEC');
  assert.equal(t.view(t.press(t.press(latest,'down'),'up')).lines[3],'1/3 10:42  03 DEC');
  assert.equal(t.view(t.press(latest,'left')).focus,2);
  assert.deepEqual(t.press(t.press(latest,'left'),'left'),t.initialState());
 }
});
test('Legacy 6808 arrow selection is highlighted and every display stays inside 4×20',()=>{
 const rows=[apply(),apply('enter'),apply('enter','down'),apply('enter','down','down'),apply('enter','3'),apply('enter','3','down','down')];
 for(const s of rows){ const v=t.view(s); assert.equal(v.lines.length,4); assert.ok(v.lines.every(x=>x.length<=20));}
 const chosen=apply('enter','down','down');
 assert.equal(t.view(chosen).lines[t.view(chosen).focus],'3 Event History');
 assert.equal(t.press(chosen,'enter').screen,'history');
});
test('Legacy 6808 never enables non-history actions or accepts credentials',()=>{
 for(const s of [apply(),apply('enter'),apply('enter','3')]){
  for(const key of ['ack','silence','reset','drill','0','1','2','4','5','6','7','8','9','#','code','macros'])assert.strictEqual(t.press(s,key),s);
 }
});
