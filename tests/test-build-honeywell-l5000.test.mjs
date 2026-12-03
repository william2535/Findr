import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/honeywell-l5000-messages.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('L5000 must select a sample, plays in order, and supports stop and return',()=>{
 const list=run('messages');
 assert.strictEqual(t.press(list,'play'),list);
 const first=run('messages','sample-0','play');
 assert.equal(t.view(first).caption,'Practice note. The sample delivery is on the shelf.');
 const next=t.press(first,'track-ended');
 assert.equal(t.view(next).caption,'Practice note. The demo visit is at ten.');
 assert.equal(t.press(next,'track-ended').playing,false);
 assert.equal(t.press(first,'stop').playing,false);
 assert.deepEqual(t.press(first,'back'),t.initialState());
 assert.equal(t.audio.length,2);
 assert.ok(t.audio.every(x=>x.startsWith('data:audio/mpeg;base64,')&&x.length>1000));
});
test('L5000 has no microphone, deletion, remote or security controls',()=>{
 const s=run('messages','sample-1');
 for(const k of ['add','record','mic','delete','delete-all','panic','arm','off','connect','phone'])assert.strictEqual(t.press(s,k),s);
});
