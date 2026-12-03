import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/fermax-duox-veo-xs-9448.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('Fermax video shortcut requires a generated picture and Apply keeps only the local adjustment',()=>{
 const base=t.initialState();assert.equal(go(base,'menu','unlock','call'),base);
 const adj=go(base,'demo','menu','brightness','plus','plus');
 assert.equal(t.view(adj).shown.brightness,7);
 assert.equal(t.view(go(adj,'cancel')).shown.brightness,5);
 assert.equal(t.view(go(adj,'apply')).shown.brightness,7);
 assert.equal(t.view(go(adj,'timeout')).title,'VEO-XS');
});
test('Fermax contrast and colour affect independent preview values',()=>{
 const start=go(t.initialState(),'demo','menu','contrast','minus','apply','menu','colour','plus');
 assert.deepEqual(t.view(start).shown,{brightness:5,contrast:4,colour:6});
 assert.deepEqual(t.view(go(start,'cancel')).shown,{brightness:5,contrast:4,colour:5});
});
