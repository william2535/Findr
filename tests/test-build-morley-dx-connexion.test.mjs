import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/morley-dx-connexion.mjs';

const {initialState,press,view} = trainer;
const use = (state,...keys) => keys.reduce(press,state);

test('DX ConneXion has the exact catalogue image, family and Revision 03 source',()=>{
  assert.equal(trainer.packId,'morley-ias-fire');
  assert.equal(trainer.image,'morley-ias-dx-connexion.webp');
  assert.match(trainer.source.title,/996-202-600-3 Rev\. 03/);
});

test('DX ConneXion initially shows the latest active fault on the status display',()=>{
  const normal = Object.freeze(initialState());
  const fault = press(normal,'demo-fault');
  assert.equal(view(normal).title,'Status Normal');
  assert.deepEqual(view(fault).indicators,[
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:true,color:'yellow'},
  ]);
  assert.match(view(fault).lines[1],/Zone 3/);
  assert.match(view(press(fault,'up')).lines[1],/Zone 1/);
  assert.deepEqual(press(fault,'demo-normal'),normal);
});

test('DX ConneXion View Log starts at entry 001 and can be opened directly or with OK',()=>{
  const menu = use(initialState(),'demo-fault','open-view');
  const log = press(menu,'two');
  assert.deepEqual(log,press(menu,'select'));
  assert.match(view(log).lines[0],/^001\/4/);
  assert.match(view(press(log,'down')).lines[0],/^002\/4/);
  assert.match(view(use(log,'down','down','down','down')).lines[0],/^004\/4/);
  assert.equal(view(press(log,'back')).title,'View Menu');
  assert.equal(press(log,'print'),log);
});

test('DX ConneXion View Faults starts at the first active fault and handles absence of faults',()=>{
  const menu = use(initialState(),'demo-fault','open-view');
  const selected = use(menu,'down','select');
  assert.deepEqual(press(menu,'three'),selected);
  assert.match(view(selected).lines[1],/Zone 1/);
  assert.match(view(press(selected,'down')).lines[1],/Zone 3/);
  assert.deepEqual(view(use(initialState(),'open-view','three')).lines,['No faults present']);
  assert.match(view(use(selected,'back','back')).lines[1],/Zone 3/);
});
