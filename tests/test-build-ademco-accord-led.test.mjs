import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ademco-accord-led-log.mjs';
test('Accord replays the 16 newest-first samples and represents repeats and completion',()=>{
 let s=t.press(t.initialState(),'0');
 assert.deepEqual([t.view(s).zone,t.view(s).pulse,s.index],[3,1,0]);
 s=t.press(s,'tick');
 assert.deepEqual([t.view(s).zone,t.view(s).pulse,s.index],[3,1,1]);
 for(let i=1;i<15;i++)s=t.press(s,'tick');
 assert.equal(t.view(s).zone,2);
 s=t.press(s,'tick');
 assert.deepEqual([s.screen,t.view(s).zone,t.view(s).pulse],['done',null,2]);
 assert.strictEqual(t.press(s,'tick'),s);
 assert.equal(t.press(s,'0').index,0);
});
test('Accord log contains no code, programming, arming or output action',()=>{
 const start=t.initialState(), history=t.press(start,'0');
 assert.strictEqual(t.press(start,'tick'),start);
 assert.strictEqual(t.press(history,'0'),history);
 for(const s of [start,history])for(const key of ['1','2','3','4','5','6','7','8','9','#','✓','arm','disarm','reset','prog','unlock','isolate'])assert.strictEqual(t.press(s,key),s);
});
