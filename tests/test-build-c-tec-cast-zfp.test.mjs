import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/c-tec-cast-zfp.mjs';

const {initialState,press,view} = trainer;
const use = (state,...keys) => keys.reduce(press,state);

test('CAST ZFP is linked to the exact CAST manual and catalogue face, not the Apollo edition',()=>{
  assert.equal(trainer.image,'c-tec-zfp-cast.webp');
  assert.equal(trainer.packId,'c-tec-fire');
  assert.match(trainer.source.title,/DFU5030050 Rev 3/);
  assert.deepEqual(trainer.controls.filter(control=>control.demo).map(control=>control.id),
    ['demo-fault','demo-normal','open-log']);
});

test('CAST ZFP shows the documented Power and Fault indicator colours and pattern',()=>{
  const normal = Object.freeze(initialState());
  const fault = press(normal,'demo-fault');
  assert.equal(view(normal).title,'Normal');
  assert.deepEqual(view(normal).indicators.filter(i=>i.active),[{label:'Power',active:true,color:'green'}]);
  assert.deepEqual(view(fault).indicators.find(i=>i.label==='Fault'),
    {label:'Fault',active:true,color:'yellow',pattern:'flashing'});
  assert.deepEqual(press(fault,'demo-normal'),normal);
  assert.equal(press(normal,'faults'),normal);
});

test('CAST ZFP Faults tab is read-only and retains the selected fault on return from details',()=>{
  const list = use(initialState(),'demo-fault','faults');
  assert.equal(view(list).title,'Faults · 1 / 2');
  assert.match(view(list).lines[0],/Zone 1/);
  const selected = use(list,'down','down');
  assert.match(view(selected).lines[0],/Zone 2/);
  const detail = press(selected,'fault-detail');
  assert.match(view(detail).lines[1],/Loop 1 · Address 008/);
  assert.deepEqual(press(detail,'back'),selected);
  assert.equal(press(detail,'reset'),detail);
});

test('CAST ZFP shows newest events first and separates alarm-only history without changing status',()=>{
  const menu = use(initialState(),'demo-fault','open-log');
  const full = press(menu,'event-log');
  assert.match(view(full).title,/Event Log · 1 \/ 6/);
  assert.match(view(full).lines[0],/11:16 · Fault/);
  const filtered = use(full,'back','alarm-log');
  assert.match(view(filtered).title,/Alarm Log · 1 \/ 2/);
  assert.match(view(filtered).lines[0],/10:17 · Fire/);
  assert.match(view(press(filtered,'down')).lines[0],/09:20 · Fire/);
  assert.equal(view(filtered).indicators.find(i=>i.label==='Fire').active,false);
  assert.equal(press(filtered,'clear-log'),filtered);
  assert.equal(press(filtered,'print'),filtered);
});
