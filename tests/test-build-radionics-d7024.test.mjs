import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/radionics-d7024-history.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('D7024 displays latest first, scrolls, toggles text and returns without erasing',()=>{
 assert.match(t.view(run('history')).title,/PWR RSTR/);
 assert.match(t.view(run('history','nine')).title,/LOCAL TRBL/);
 assert.equal(t.view(run('history','nine','seven','swap-hint')).lines[1],'7-BACK 9-FORWARD');
 assert.deepEqual(run('history','nine','clear','history'),run('history'));
});
test('D7024 review has no live operation or programming',()=>{
 for(const s of [run(),run('history')]){
  for(const k of ['drill','silence','reset','disable','program','credentials','history-clear','export','test','one'])assert.strictEqual(t.press(s,k),s);
 }
});
