import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/paradox-esprit-646-troubles.mjs';
const act=(...k)=>k.reduce(t.press,t.initialState());
test('Esprit 646 LED keypad separates remembered trouble from current trouble',()=>{
 assert.deepEqual(t.view(act('2nd')).visible,[]);
 assert.deepEqual(t.view(act('tbl')).visible.map(f=>f.key),[1,3]);
 assert.deepEqual(t.view(act('tbl','2nd')).visible.map(f=>f.key),[1]);
 assert.equal(t.view(act('tbl','2nd')).ac,true);
 assert.deepEqual(act('tbl','2nd','return-practice','tbl'),act('tbl'));
});
test('Esprit 646 simulation cannot clear history or perform functions other than inspection',()=>{
 for(const s of [act(),act('tbl'),act('tbl','2nd')])
  for(const k of ['clear','enter','arm','disarm','byp','mem','reset','chime','signon','connect','1','3','stay','away']) assert.strictEqual(t.press(s,k),s);
});
