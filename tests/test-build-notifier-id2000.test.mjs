import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/notifier-id2000.mjs';

const {initialState,press,view} = trainer;
const use = (state,...keys) => keys.reduce(press,state);

test('ID2000 uses the exact catalogue image and Issue 4 manual',()=>{
  assert.equal(trainer.image,'notifier-id2000.webp');
  assert.equal(trainer.packId,'notifier-fire');
  assert.match(trainer.source.title,/997-434-000-4 Issue 4/);
  assert.deepEqual(trainer.controls.filter(control=>control.demo).map(control=>control.id),
    ['open-log','demo-fault','demo-normal']);
});

test('ID2000 sample fault lights panel and zone indicators, without changing inputs on a real panel',()=>{
  const idle = Object.freeze(initialState());
  const fault = press(idle,'demo-fault');
  assert.deepEqual(view(idle).indicators.filter(i=>i.active).map(i=>i.label),['Power']);
  assert.deepEqual(view(fault).indicators.filter(i=>i.active).map(i=>i.label),
    ['Power','Fault','Zone 4 fault / disable / test']);
  assert.match(view(fault).lines[0],/STATUS: FAULT/);
  assert.deepEqual(press(fault,'demo-normal'),idle);
  assert.equal(press(fault,'disable'),fault);
});

test('ID2000 sample log scrolls bounded events and returns to whichever status was active',()=>{
  const sample = use(initialState(),'demo-fault','open-log');
  assert.equal(view(sample).lines[0],'20-Nov   09:12');
  assert.equal(view(press(sample,'up')).lines[0],'20-Nov   09:12');
  assert.equal(view(press(sample,'down')).lines[0],'18-Nov   11:05');
  assert.equal(view(use(sample,'down','down','down','down','down')).lines[0],'16-Nov   08:10');
  assert.match(view(press(sample,'back')).lines[0],/STATUS: FAULT/);
  assert.equal(press(sample,'print'),sample);
});

test('ID2000 uses separate date and time confirmations, including empty dates and a strict time cutoff',()=>{
  const open = press(initialState(),'open-log');
  const date = use(open,'select','down');
  assert.match(view(date).lines[1],/\[19-Nov\]/);
  const time = use(date,'down','select','down');
  assert.match(view(time).lines[1],/18-Nov\s+\[11:00\]/);
  assert.equal(view(press(time,'select')).lines[0],'18-Nov   11:05');
  assert.equal(view(press(time,'back')).lines[0],view(open).lines[0]);
  const empty = use(open,'select','select','select');
  assert.match(view(empty).lines[0],/No sample events/);
  assert.equal(view(press(empty,'down')).lines[0],view(open).lines[0]);
});
