import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/fireclass-fc501.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('FC501 Level 1 shortcut, fault filter, information blocks and back',()=>{
 assert.equal(t.view(run('key-3','key-5')).lines[0],'* FAULT · 1/2');
 assert.equal(t.view(run('key-3','key-5','right')).current,'Demo lobby detector');
 assert.equal(t.view(run('key-3','key-5','down')).current,'Demo panel · Zone 5');
 assert.equal(t.view(run('key-3','escape')).title,'FC501 · Main screen');
});
test('FC501 event categories cannot operate live functions',()=>{
 const s=run('key-3','key-4');
 assert.match(t.view(s).current,/No matching/);
 for(const a of ['clear','test','disable','auth','export'])assert.equal(t.press(s,a),s);
});
