import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/c-tec-cast-xfp.mjs';
const {initialState,press,view}=trainer;
const run=(...keys)=>keys.reduce(press,initialState());
test('XFP502/CA uses the 32-zone CAST model and conditional menu',()=>{
  assert.match(trainer.title,/XFP502\/CA/);
  assert.match(trainer.source.title,/DFU5020000 Rev 3/);
  assert.equal(view(initialState()).indicators.filter(x=>x.label.startsWith('Zone ')).length,32);
  assert.equal(view(run('menu','down','down')).current,'Lamp Test');
  assert.equal(view(run('demo-fault','menu','down','down')).current,'Display Fault Events');
});
test('fault info has three documented views and persists until changing selection',()=>{
  const detail=run('demo-fault','down','info','info');
  assert.match(view(detail).lines[0],/Loop 2 · Address 008/);
  assert.match(view(press(detail,'up')).lines[0],/Zone 1/);
  assert.equal(view(run('demo-fire')).indicators.find(i=>i.label==='Zone 4').pattern,'flashing');
});
test('AL2 event history begins at newest, Up goes older, and Escape restores selection',()=>{
  const history=run('demo-al2','down','down','down','down','accept','down','accept');
  assert.match(view(history).lines[0],/Event 499/);
  assert.match(view(press(history,'up')).lines[0],/Event 498/);
  assert.equal(view(press(history,'back')).current,'Display Event History');
  assert.equal(press(history,'resetlog'),history);
});
test('lamps light briefly and return with the option still highlighted',()=>{
  const lamp=run('menu','down','down','accept');
  assert.equal(view(lamp).indicators.filter(i=>i.active).length,43);
  assert.equal(view(press(lamp,'lamp-expire')).current,'Lamp Test');
});

test('AL3 alone changes fictional zone test state; observers can read it',()=>{
  const {initialState,press,view}=trainer;
  const use=(s,...keys)=>keys.reduce(press,s);
  const one=use(initialState(),'practice-role:al3','down','accept','accept','accept','accept','down','accept');
  assert.deepEqual(one.onTest,[1]);
  assert.equal(view(one).indicators.find(i=>i.label==='Test').active,true);
  const observer=use(one,'practice-role:al1','down','down','accept');
  assert.equal(view(observer).title,'Display Zones in Test');
  const clear=use(observer,'practice-role:al3','down','accept','accept','accept','accept','up','accept');
  assert.deepEqual(clear.onTest,[]);
  assert.equal(view(clear).indicators.find(i=>i.label==='Test').active,false);
});

test('only a vacant fictional spare is added via Replace/Add Device',()=>{
  const {initialState,press,view}=trainer;
  const use=(s,...keys)=>keys.reduce(press,s);
  const waiting=use(initialState(),'practice-role:al3','accept','down','accept','down','accept','accept','accept');
  assert.equal(waiting.spare,false);
  const added=press(waiting,'demo-fit');
  assert.equal(view(added).title,'Demo device added');
  assert.equal(press(added,'demo-fault').spare,true);
});
