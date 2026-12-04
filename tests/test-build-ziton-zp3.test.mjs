import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/ziton-zp3.mjs';

const run = (...keys) => keys.reduce(trainer.press,trainer.initialState());

test('ZP3 default fault view shows first and latest, More opens the omitted zone',() => {
  assert.equal(trainer.view(trainer.initialState()).title,'ZITON FIRE SYSTEM');
  const zone=trainer.view(run('demo-faults'));
  assert.match(zone.lines[1],/01 Z004/);
  assert.match(zone.lines[2],/03 Z009/);
  assert.equal(zone.indicators.find(i=>i.label==='More ↓').active,true);
  const more=trainer.view(run('demo-faults','down'));
  assert.match(more.lines[2],/02 Z007/);
  assert.equal(trainer.view(run('demo-faults','down','down')).indicators.find(i=>i.label==='More ↑').active,true);
});

test('ZP3 View Points displays point identity and Fault restores the zone summary',() => {
  const point=trainer.view(run('demo-faults','view-points','down'));
  assert.match(point.lines[0],/FAULT \(Point\) 1026/);
  assert.match(point.lines[1],/Demo room 3 ceiling/);
  assert.match(point.lines[2],/Z007/);
  assert.equal(trainer.view(run('demo-faults','view-points','fault')).title,'Fault alarms by zone');
  assert.match(trainer.view(run('demo-faults','view-points','down','down','down')).lines[0],/1041/);
});

test('ZP3 includes only documented display keys; outputs and control functions are inert',() => {
  const state=run('demo-faults');
  for (const key of ['accept','reset','test','silence','disable','program','pin']) assert.equal(trainer.press(state,key),state);
  assert.equal(trainer.image,'ziton-zp3.webp');
  assert.match(trainer.source.title,/503-1160ZE-U-12/);
});

test('documented numbered menus do not use arrows or Enter to select',()=>{
  const main=run('menu');
  assert.equal(trainer.press(main,'down'),main);
  assert.equal(trainer.press(main,'enter'),main);
  const reports=run('menu','digit-1','digit-2');
  assert.equal(trainer.view(reports).title,'REPORTS TO DISPLAY');
  assert.equal(trainer.view(reports).selectedRow,1);
  const version=trainer.press(reports,'digit-2');
  assert.equal(trainer.view(version).current,'Main panel software 3.12');
  assert.equal(trainer.view(trainer.press(version,'f1')).title,'PERIPHERAL SOFTWARE');
  const restored=trainer.press(version,'back');
  assert.equal(trainer.view(restored).selectedRow,1);
  assert.equal(trainer.view(restored).current,'Last choice: 2. Software version');
});

test('Home preserves the report underlying the menu and unsupported actions do not open',()=>{
  const active=run('demo-faults','view-points','down');
  const version= ['menu','digit-1','digit-2','digit-2'].reduce(trainer.press,active);
  assert.deepEqual(trainer.view(trainer.press(version,'home')),trainer.view(active));
  const blocked=run('menu','digit-3');
  assert.equal(trainer.view(blocked).title,'MAIN MENU');
  assert.match(trainer.view(blocked).note,/recognition only/);
});

test('Maintenance is a role-gated reference and does not mutate the sample fault display',()=>{
  const operator=run('demo-faults','menu','digit-2');
  assert.equal(trainer.view(operator).title,'MAIN MENU');
  const ref=run('demo-faults','practice-role:maintenance','menu','digit-2');
  assert.match(trainer.view(ref).title,/MAINTENANCE · REFERENCE/);
  assert.equal(trainer.press(ref,'enter'),ref);
  const back=trainer.press(ref,'practice-role:operator');
  assert.equal(trainer.view(back).title,'Fault alarms by zone');
});

test('point status and archives browse distinct fictional records and restore the selected menu',()=>{
 const keys=['demo-faults','menu','digit-1','digit-2'];
 const point=run(...keys,'digit-1','keypad-down');
 assert.deepEqual(trainer.view(point).lines,['1026 · Demo meeting room 3','Optical smoke · Zone 007','Sensitivity: Normal','Condition: Fault']);
 assert.equal(trainer.view(trainer.press(point,'back')).selectedRow,0);
 const archives=run(...keys,'digit-3','down','down','down','down');
 assert.equal(trainer.view(archives).current,'Fire event · 10:01');
 assert.equal(trainer.view(trainer.press(archives,'up')).current,'Status restored · 10:04');
 assert.equal(trainer.view(trainer.press(archives,'back')).selectedRow,2);
});
test('System status drills into all four read-only report types',()=>{
 const system=['menu','digit-1','digit-2','digit-4'];
 for(const [index,title] of ['OUTPUTS','POINTS','POINTS DISABLED',"ECU'S"].entries()){
  const opened=run(...system,'digit-'+(index+1));
  assert.equal(trainer.view(opened).title,title);
  assert.equal(trainer.view(trainer.press(opened,'back')).selectedRow,index);
  assert.equal(trainer.press(opened,'disable'),opened);
 }
 const disabled=trainer.view(run(...system,'digit-3','down'));
 assert.equal(disabled.lines[2],'Record 1 of 1');
 assert.match(disabled.lines[0],/^1052/);
});
test('Keypad test reports active keys and repeated key exits without operating it',()=>{
 const start=run('menu','digit-1','digit-5','home','digit-4');
 assert.equal(trainer.view(start).lines[0],'Last key: 4');
 assert.equal(trainer.press(start,'reset'),start);
 const next=trainer.press(start,'home');
 assert.equal(trainer.view(next).lines[0],'Last key: Home');
 const end=trainer.press(next,'home');
 assert.equal(trainer.view(end).title,'OPERATOR');
 assert.equal(trainer.view(end).selectedRow,4);
});
