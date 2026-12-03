import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ade-accenta-gen4-lcd.mjs';
const apply=(...keys)=>keys.reduce(t.press,t.initialState());
const sample=['prog','chime','1'];
test('Accenta LCD training enters its authorized user event log using Chime and format 1',()=>{
 assert.equal(t.view(apply('prog')).lines[0],'0>Walk Test');
 const choice=apply('prog','chime');
 assert.strictEqual(t.press(choice,'2'),choice);
 assert.match(t.view(apply(...sample)).lines[0],/^249>/);
 assert.match(t.view(apply(...sample,'up')).lines[0],/^248>/);
 assert.match(t.view(apply(...sample,'up','omit')).lines[0],/^249>/);
 assert.deepEqual(apply(...sample,'reset','reset'),t.initialState());
});
test('Accenta LCD Prog accepts a numbered fictional log entry, with Set also showing its detail',()=>{
 const enter=[...sample,'prog','2','4','8','set'];
 assert.match(t.view(apply(...enter)).lines[0],/^248>/);
 assert.equal(t.view(apply(...enter,'set')).lines[0],'Sample panel');
 assert.equal(t.view(apply(...sample,'prog','9','9','9','set')).lines[1],'No sample entry');
 for(const s of [apply(),apply('prog'),apply('prog','chime'),apply(...sample),apply(...enter),apply(...enter,'set')]){
  assert.equal(t.view(s).lines.length,2);assert.ok(t.view(s).lines.every(x=>x.length<=16));
 }
});
test('Accenta LCD does not process credentials, arm, isolate, or test',()=>{
 for(const s of [apply(),apply('prog'),apply(...sample)]){
  for(const k of ['0','4','7','9','code','arm','walk-test','pa','isolate','bypass'])assert.strictEqual(t.press(s,k),s);
 }
});
