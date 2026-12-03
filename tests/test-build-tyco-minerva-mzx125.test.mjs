import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/tyco-minerva-mzx125.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('MZX125 F5 moves through fictional event groups without altering counts',()=>{
 const base=t.initialState(), first=go(base,'up');
 assert.equal(t.view(base).current,'Sample supply supervision fault');
 assert.equal(t.view(first).current,'Sample detector missing');
 const warning=go(first,'f5');
 assert.equal(t.view(warning).group,'Warning');
 assert.deepEqual(t.view(warning).counts,t.view(base).counts);
 assert.equal(go(warning,'reset','mute','ack'),warning);
 assert.deepEqual(go(warning,'f5','f5'),base);
});
