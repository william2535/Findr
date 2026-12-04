import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/lynteck-nexus-8-log.mjs';
test('Nexus Lo opens numbered sample entries and keeps the code on the matching sample',()=>{
 const start=t.initialState();
 assert.deepEqual(t.view(start).lines,['Lo']);
 const first=t.press(start,'yes');
 assert.deepEqual(t.view(first).lines,['01']);
 assert.deepEqual(t.view(t.press(first,'tick')).lines,['PF']);
 const next=t.press(first,'yes');
 assert.deepEqual(t.view(next).lines,['02']);
 assert.deepEqual(t.view(t.press(next,'tick')).lines,['Po']);
 assert.deepEqual(t.press(next,'escape'),start);
});
test('Nexus leaves log playback isolated, with no commands other than browsing',()=>{
 const start=t.initialState(), first=t.press(start,'yes');
 for(const s of [start,first])for(const key of ['1','2','3','4','5','6','7','8','9','0','pin','program','reset','test','arm','disarm','no','omit'])assert.strictEqual(t.press(s,key),s);
 assert.strictEqual(t.press(start,'tick'),start);
});
