import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/castle-care-tech-1600-log.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('Castle reads a trouble record, skips dates with hash, and exits with star at a full stop',()=>{
 assert.equal(t.view(run('3','0','hash')).lines[0],'t');
 assert.equal(t.view(run('3','0','hash','hash')).mark,'F-4');
 assert.equal(t.view(run('3','0','hash','hash','hash')).mark,'.');
 assert.deepEqual(run('3','0','hash','hash','hash','star'),t.initialState());
 assert.equal(run('3','0','hash','hash','hash','hash').index,1);
});
test('Castle sends eight timestamp digits individually and never accepts a real code or alarm action',()=>{
 let s=run('3','0','hash','0');
 assert.equal(t.view(s).mark,'F-4');
 let digits='';
 for(let i=0;i<8;i++){s=t.press(s,'0');digits+=t.view(s).mark;}
 assert.equal(digits,'14301807');
 assert.equal(t.view(t.press(s,'0')).mark,'.');
 for(const v of [t.initialState(),run('3','0','hash')])for(const key of ['1','2','4','5','6','7','8','9','A','B','C','D','arm','disarm','reset','test','PIN','bypass'])assert.strictEqual(t.press(v,key),v);
});
