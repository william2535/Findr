import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/qolsys-iq-panel-2-plus-messages.mjs';
const apply=(...keys)=>keys.reduce(t.press,t.initialState());
test('IQ Panel 2 Plus envelope opens the separate alert and provider message tabs',()=>{
 assert.equal(t.view(apply('open-center')).title,'Message Center');
 assert.equal(t.view(apply('open-center','alerts')).rows.length,2);
 assert.match(t.view(apply('open-center','alerts')).rows[0].label,/low battery/);
 assert.equal(t.view(apply('open-center','messages')).rows.length,1);
 assert.deepEqual(apply('open-center','messages','practice-home'),t.initialState());
});
test('IQ Panel 2 Plus rehearses reading and never mutates pending notices or operates anything',()=>{
 for(const state of [apply(),apply('open-center'),apply('open-center','alerts'),apply('open-center','messages')]){
  for(const key of ['ack','ack-all','acknowledge-all','delete','clear','dismiss','set','arm','off','video','call','credentials','panic','open-camera']){
   assert.strictEqual(t.press(state,key),state);
  }
 }
 const state=apply('open-center','alerts','messages','alerts');
 assert.equal(t.view(state).rows.length,2);
 assert.ok(Object.isFrozen(t.view(state).rows[0]));
});
