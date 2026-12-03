import assert from 'node:assert/strict';
import {test} from 'node:test';
import {trainer as t} from '../public/app/test-builds/bell-system-bellagio.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('Bellagio only calls the generated flat and cancels to the clean prompt',()=>{
 const start=t.initialState();
 assert.equal(go(start,'bell'),start);
 const entry=go(start,'digit-2','digit-7');
 assert.equal(t.view(entry).number,'27');
 const call=go(entry,'bell');
 assert.equal(t.view(call).destination,'Sample flat 27');
 assert.equal(go(call,'digit-1','reception','open','access-key'),call);
 assert.deepEqual(go(call,'cancel'),start);
 assert.equal(t.view(go(start,'digit-9','bell')).title,'No sample flat');
});
test('Bellagio reception is a separate simulated call and real access is inert',()=>{
 const start=t.initialState();
 assert.equal(t.view(go(start,'reception')).destination,'Sample reception');
 assert.equal(go(start,'access-key','fob','engineer'),start);
 assert.deepEqual(go(start,'reception','cancel'),start);
});
