import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/entrotec-apex-type23.mjs';
const replay=(...keys)=>keys.reduce(t.press,t.initialState());
test('Apex Type 23 dials and cancels only its fictional flat 27',()=>{
 assert.equal(t.view(replay('2','7','call')).title,'Calling flat 27');
 assert.equal(t.view(replay('2','7','call','cancel')).title,'Enter number');
 assert.match(t.view(replay('2','7','call','cancel')).note,/cancelled/);
 assert.equal(t.view(replay('2','8','call')).title,'Not in this demo');
 assert.equal(t.view(replay('2','7','0','call')).title,'Calling flat 27');
});
test('Apex Type 23 never operates any door, reader or camera',()=>{
 for(const state of [replay(),replay('2','7'),replay('2','7','call')]){
  for(const key of ['unlock','reader','0-unlock','camera','A','B','C','diamond','trades','connect','relay','pin'])assert.strictEqual(t.press(state,key),state);
 }
});
