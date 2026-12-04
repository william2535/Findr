import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ventcroft-firetrax-p8-lamps.mjs';
test('VFT-P8 lights 30 unique indicators in the lamp preview and restores the prior sample',()=>{
 const start=t.initialState(), zone=t.press(start,'example-zone'), testState=t.press(zone,'test-lamps');
 assert.deepEqual(t.view(start).lit,['power']);
 assert.deepEqual(t.view(zone).lit,['power','general-fault','fault-3']);
 assert.equal(new Set(t.view(testState).lit).size,30);
 assert.deepEqual(t.press(testState,'complete'),zone);
 assert.strictEqual(t.press(testState,'example-repeater'),testState);
 assert.deepEqual(t.view(t.press(zone,'example-repeater')).lit,['power','general-fault','repeater']);
});
test('VFT-P8 provides no actuation, reset, walk test, authentication or disablement',()=>{
 for(const s of [t.initialState(),t.press(t.initialState(),'test-lamps')]){
  for(const key of ['enable','disable','reset','mute','evacuate','walk-test','code','unlock','access','test-zone','activate','silence','example-__proto__'])assert.strictEqual(t.press(s,key),s);
 }
});
