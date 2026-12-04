import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/fenwalnet-8000-ml-versions.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('Fenwal versions menu and back navigation distinguish the CPU and Display',()=>{
 assert.equal(t.view(run('7','1')).title,'Main CPU');
 assert.equal(t.view(run('7','1','back','4','1')).title,'Main Display');
 assert.ok(t.view(run('7','4','1')).lines.some(line=>line.startsWith('Main Display Boot Version')));
 assert.deepEqual(run('7','4','1','back','back','back'),t.initialState());
});
test('Fenwal only allows read-only sample version navigation',()=>{
 for(const s of [run(),run('7'),run('7','4'),run('7','1'),run('7','4','1')]){
  for(const k of ['reset','0','drill','silence','release','isolate','set','test','constructor','__proto__'])assert.strictEqual(t.press(s,k),s);
 }
});
