import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/comelit-ultra-ut9270-directory.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('UT9270 name search matches several fictional visitors and reflects local cancellation',()=>{
 assert.equal(t.view(run()).rows.length,0);
 assert.deepEqual(t.view(run('letter-R','letter-O')).rows.map(r=>r.name),['Rowan Alder','Robin Beck']);
 const call=run('letter-R','letter-O','visitor-1');
 assert.equal(t.view(call).calling,'Robin Beck');
 assert.deepEqual(t.press(call,'cancel'),run('letter-R','letter-O'));
 assert.equal(t.view(run('letter-Z','letter-Z')).title,'No matches');
 assert.equal(t.view(run('letter-Z','backspace')).title,'Search name');
});
test('UT9270 only calls a visible fictional result and has no operations or credentials',()=>{
 for(const state of [run(),run('letter-R','letter-O'),run('letter-R','letter-O','visitor-0')]){
  for(const key of ['visitor-2','visitor-9','unlock','rfid','credentials','access-code','network','camera','configure','delete'])assert.strictEqual(t.press(state,key),state);
 }
});
