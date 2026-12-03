import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/gent-sentri-one.mjs';

const {initialState,press,view} = trainer;
const use = (state,...keys) => keys.reduce(press,state);

test('SenTRI ONE uses the exact catalogue fascia and Issue 1 five-key manual',()=>{
  assert.equal(trainer.image,'gent-sentri-one.webp');
  assert.equal(trainer.packId,'gent-fire');
  assert.match(trainer.source.title,/4188-978 Issue 1/);
  assert.deepEqual(trainer.controls.filter(control=>control.demo).map(control=>control.id),['demo-sentri-detector','demo-fault','demo-normal']);
});

test('SenTRI ONE shows the green power lamp and amber common fault when the fictional scenario has faults',()=>{
  const normal = Object.freeze(initialState());
  const fault = press(normal,'demo-fault');
  assert.deepEqual(view(normal).indicators.filter(i=>i.active).map(i=>i.color),['green']);
  assert.deepEqual(view(fault).indicators.filter(i=>i.active).map(i=>i.color),['green','amber']);
  assert.match(view(fault).lines[0],/FAULT:2/);
  assert.match(view(fault).lines.join(' '),/Zone 4/);
  assert.match(view(press(fault,'plus')).lines.join(' '),/Zone 2/);
  assert.deepEqual(press(fault,'demo-normal'),normal);
});

test('SenTRI ONE Historic opens at entry 1 and the + / − keys stay within the stored entries',()=>{
  const open = use(initialState(),'demo-fault','menu-select','menu-select','cycle','menu-select','menu-select');
  assert.equal(view(open).title,'Event Log (4)');
  assert.match(view(open).lines[0],/^1:/);
  const end = use(open,'plus','plus','plus','plus');
  assert.match(view(end).lines[0],/^4:/);
  assert.match(view(press(end,'minus')).lines[0],/^3:/);
  assert.equal(view(press(end,'quit')).title,'Menu');
});

test('SenTRI ONE Active Fault list is separate from Historic and contains no configuration controls',()=>{
  const log = state=>use(state,'menu-select','menu-select','menu-select','cycle','menu-select','menu-select');
  const faults = log(press(initialState(),'demo-fault'));
  assert.equal(view(faults).title,'Fault Log (2)');
  assert.match(view(press(faults,'plus')).lines.join(' '),/Zone 2/);
  assert.equal(view(log(initialState())).title,'Fault Log (0)');
  for (const key of ['print','password','reset','disable','silence']) assert.equal(press(faults,key),faults);
});

test('SenTRI ONE Customer form saves one synthetic zone, quits unsaved edits and clears explicitly',()=>{
  const form=use(initialState(),'menu-select','cycle','menu-select','cycle','menu-select');
  const draft=use(form,'cycle','cycle','plus');
  assert.deepEqual(draft.zoneTests,[]);
  assert.equal(view(draft).current,'Test: [ YES ]');
  assert.deepEqual(use(draft,'quit').zoneTests,[]);
  const active=use(draft,'menu-select','menu-select','demo-sentri-detector');
  assert.deepEqual(active.zoneTests,[1]);
  assert.deepEqual(active.tested,[1]);
  assert.equal(view(active).indicators.find(i=>i.label==='Test').active,true);
  const cleared=use(active,'cycle','cycle','minus','menu-select');
  assert.deepEqual(cleared.zoneTests,[]);
  assert.deepEqual(cleared.tested,[]);
});

test('SenTRI ONE other roles do not borrow Customer menu permissions',()=>{
  const start=initialState();
  for(const [role,screen] of [['al1','status'],['al3','reference'],['al4','reference']]){
    const state=use(start,'practice-role:'+role,'menu-select');
    assert.equal(state.role,role);
    assert.equal(state.screen,screen);
    assert.deepEqual(state.zoneTests,[]);
  }
});
