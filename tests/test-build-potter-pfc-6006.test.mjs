import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/potter-pfc-6006.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('Potter PFC-6006 enters numbered sample history and moves across individual details',()=>{
 const start=t.initialState();
 const menu=go(start,'enter');
 assert.deepEqual(t.view(menu).lines,['Main Menu','1=View History']);
 const history=go(menu,'one');
 const trouble=go(history,'left');
 assert.equal(t.view(trouble).title,'AC TROUBLE');
 assert.deepEqual(go(trouble,'right'),history);
 assert.deepEqual(go(trouble,'esc'),start);
});
test('Potter PFC-6006 provides a retained read-only history list',()=>{
 const history=go(t.initialState(),'enter','one');
 const list=go(history,'down','down');
 assert.equal(t.view(list).screen,'list');
 assert.equal(t.view(list).lines[1],'AC TROUBLE');
 assert.equal(go(list,'reset','disable','program','clear-history'),list);
 assert.deepEqual(go(list,'esc','enter','one'),history);
});
