import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/fire-lite-es-200x.mjs';
const go=(...k)=>k.reduce(t.press,t.initialState());
test('Fire-Lite read status reports sample detector and module with three digits',()=>{
 const d=go('enter','digit-1','digit-1','digit-1','digit-0','digit-4','digit-1');
 const m=go('mode','digit-1','digit-1','digit-2','digit-0','digit-5','digit-2');
 assert.equal(t.view(d).current,'NORMAL SMOKE(PHOTO)');
 assert.equal(t.view(m).current,'NORMAL MONITOR');
 for(const key of ['program','erase','evacuate','reset'])assert.equal(t.press(m,key),m);
 assert.equal(t.view(t.press(d,'demo-trouble')).title,'SYSTEM TROUBLE');
});
test('Fire-Lite read-only unknown sample and Escape remain local',()=>{
 const s=go('enter','digit-1','digit-1','digit-1','digit-9','digit-9','digit-9');
 assert.equal(t.view(s).current,'NO SAMPLE POINT');
 assert.deepEqual(t.view(t.press(s,'esc')).lines,['ENTER DETECTOR#','***']);
});
