import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/hkc-securewave-10270-touch.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('HKC SW-10270 User mode opens only the sample user log',()=>{
 const start=t.initialState();
 assert.equal(t.view(start).title,'View User Log ?');
 assert.equal(go(start,'next','engineer','program'),start);
 const user=go(start,'yes','older','older');
 assert.equal(t.view(user).title,'Demo supply fault');
 assert.equal(t.view(user).max,2);
});
test('HKC SW-10270 Manager mode gates the engineer log without any credential or date edit',()=>{
 const start=go(t.initialState(),'practice-role:manager');
 assert.equal(t.view(start).title,'Set Date & Time');
 assert.equal(go(start,'yes'),start);
 const entry=go(start,'next');
 assert.equal(t.view(entry).title,'View Eng. Log ?');
 const log=go(entry,'yes','older','older');
 assert.equal(t.view(log).title,'Demo maintenance note');
 assert.equal(t.view(log).max,3);
 assert.equal(go(log,'practice-role:user').role,'user');
 assert.equal(t.view(go(log,'quit')).title,'Set Date & Time');
});
