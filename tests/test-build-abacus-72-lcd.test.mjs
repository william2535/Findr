import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/abacus-72-lcd-log.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('Abacus Log, View, YES/PART older then NO newer, and temporary descriptor',()=>{
 const latest=run('3','1');
 assert.equal(t.view(latest).lines[1],'04 Nite');
 assert.equal(t.view(t.press(latest,'yes')).lines[1],'02 Day');
 assert.equal(t.view(t.press(t.press(latest,'yes'),'no')).lines[1],'04 Nite');
 const detail=t.press(latest,'1');
 assert.equal(t.view(detail).lines[1],'SAMPLE LOBBY');
 assert.deepEqual(t.press(detail,'clear-description'),latest);
 assert.equal(t.press(latest,'esc').screen,'log');
});
test('Abacus practice log does not process credentials, arm or run a test',()=>{
 for(const s of [run(),run('3'),run('3','1')]){
  for(const k of ['password','arm','disarm','bypass','connect','test','reset','print','4','2','9'])assert.strictEqual(t.press(s,k),s);
 }
});
