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
  assert.deepEqual(view(fault).indicators.filter(i=>i.active),[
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
  assert.deepEqual(log,use(menu,'right','select'));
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

test('documented status and actions grid route follows arrows and restores View selection',()=>{
  const status=use(initialState(),'select');
  assert.equal(view(status).matrix.length,3);
  assert.deepEqual(view(status).selected,[0,0]);
  const actions=use(status,'down','down','select');
  assert.equal(actions.screen,'actions');
  const menu=use(actions,'right','down','select');
  assert.equal(menu.screen,'view');
  assert.deepEqual(view(menu).selected,[0,0]);
  const log=use(menu,'right','select');
  const returnToView=use(log,'down','back');
  assert.deepEqual(view(returnToView).selected,[0,1]);
  assert.equal(use(returnToView,'back').actionsIndex,3);
  assert.equal(use(returnToView,'back','back').statusIndex,4);
});

test('single-loop devices open at Loop 1 and keep the choice when details close',()=>{
  const list=use(initialState(),'open-view','digit-1');
  assert.equal(view(list).title,'Devices · Loop 1');
  assert.equal(view(list).selectedRow,0);
  const details=use(list,'down','down','select');
  assert.match(view(details).lines.join(' '),/S021.*Demo workshop/);
  assert.equal(view(use(details,'back')).selectedRow,2);
  assert.deepEqual(view(use(details,'back','back')).selected,[0,0]);
});

test('mutating Actions are reference-only and never collect codes',()=>{
  const menu=use(initialState(),'select','digit-5');
  for(const code of [2,3,5,6,7]){
    const result=press(menu,'digit-'+code);
    assert.equal(result.screen,'actions');
    assert.equal(result.reference,true);
    assert.match(view(result).note,/not interactive/);
  }
  assert.equal(press(menu,'password'),menu);
  assert.equal(use(menu,'digit-4','digit-6').screen,'alarm-count');
});

test('DXc1 Level 2 starts and clears a silent demo walk test via OK',()=>{
  const start=use(initialState(),'practice-role:al1','digit-5');
  assert.equal(start.screen,'panel-menu');
  const tested=use(start,'practice-role:al2','digit-1','digit-4','right','right','up','select','demo-detector');
  assert.deepEqual(tested.testedZones,[1]);
  assert.equal(view(tested).indicators.find(i=>i.label==='Test').active,true);
  const cleared=use(tested,'right','right','up','select');
  assert.deepEqual(cleared.testedZones,[]);
  assert.equal(view(cleared).indicators.find(i=>i.label==='Test').active,false);
});

test('DXc1 Engineer one-loop Learn adds or removes the fictional spare',()=>{
  const added=use(initialState(),'practice-role:al3','two','demo-spare','two','select');
  assert.match(view(added).lines[1],/Added:1 Removed:0/);
  const removed=use(added,'back','demo-spare','two','select');
  assert.match(view(removed).lines[1],/Added:0 Removed:1/);
});
