import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ge-vigilant-vs2-history.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
const start=['menu','enter','enter'];
test('Vigilant VS2 All and Alarm reports lead to the documented LCD view',()=>{
 const all=run(...start,'enter','enter');
 assert.equal(t.view(all).record.type,'TROUBLE');
 assert.equal(t.view(run(...start,'down','enter','enter')).record.type,'ALARM');
 assert.equal(t.view(t.press(all,'down')).record.state,'ACTIVE');
 assert.equal(t.press(t.press(all,'cancel'),'cancel').screen,'reports');
 assert.deepEqual(t.press(all,'menu'),t.initialState());
});
test('Vigilant VS2 sample leaves other menus and equipment operations inactive',()=>{
 const open=run(...start,'enter');
 for(const k of ['reset','ack','drill','print','clear','silence','add','test','passcode'])assert.strictEqual(t.press(open,k),open);
 const print=t.press(open,'down');assert.strictEqual(t.press(print,'enter'),print);
 const date=run(...start,'down','down');assert.strictEqual(t.press(date,'enter'),date);
});
