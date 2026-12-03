import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ajax-hub-2-jeweller.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('Ajax Hub 2 normal states are only shown under Devices, with no Malfunction route',()=>{
 const first=t.initialState();
 assert.equal(go(first,'hub'),first);
 const states=go(first,'devices','hub');
 assert.equal(t.view(states).title,'Hub 2');
 assert.equal(t.view(states).fields.find(f=>f.label==='Battery charge').value,'100%');
 assert.equal(go(states,'faults','arm','unpair','settings'),states);
 assert.equal(t.view(go(states,'back')).title,'Devices');
});
test('Ajax Hub 2 fictional power fault opens its read-only detail and clears on normal fixture',()=>{
 const list=go(t.initialState(),'devices','sample-power');
 assert.equal(t.view(list).active,true);
 const states=go(list,'hub');
 assert.deepEqual(t.view(states).fields.filter(f=>f.fault).map(f=>f.label),['External power']);
 assert.equal(t.view(go(states,'faults')).title,'Malfunction');
 assert.equal(t.view(go(states,'faults','sample-normal')).active,false);
 assert.equal(t.view(go(states,'faults','sample-normal')).title,'Hub 2');
});
