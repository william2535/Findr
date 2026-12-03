import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/notifier-id3000.mjs';

const { initialState, press, view } = trainer;

test('Notifier recognises power and a fictional fault without mutating the original scenario', () => {
  const normal = Object.freeze(initialState());
  const fault = press(normal,'demo-fault');
  assert.equal(view(normal).indicators.find(i=>i.label==='Power').active,true);
  assert.equal(view(normal).indicators.find(i=>i.label==='Fault').active,false);
  assert.equal(view(fault).indicators.find(i=>i.label==='Fault').active,true);
  assert.match(view(fault).lines.join(' '),/Zone 4/);
  assert.deepEqual(press(fault,'demo-normal'),normal);
});

test('Notifier opens at the newest event and scrolls without wrapping', () => {
  let state = press(initialState(),'open-log');
  assert.match(view(state).lines[0],/^\[00091\]/);
  assert.equal(press(state,'newer').index,state.index);
  for (let i=0; i<7; i++) state = press(state,'older');
  assert.match(view(state).lines[0],/^\[00088\]/);
  assert.match(view(press(state,'newer')).lines[0],/^\[00089\]/);
  assert.equal(view(press(state,'back')).title,'Panel status');
});

test('Notifier search uses event, date and time fields and skips empty dates and hours', () => {
  const open = press(press(initialState(),'demo-fault'),'open-log');
  assert.match(view(open).lines[0],/^\[00092\]/);
  let state = press(open,'search-mode');
  assert.match(view(state).lines[0],/\[20-Nov\]/);
  state = press(state,'older');
  assert.match(view(state).lines[0],/^00089.*\[18-Nov\]/);
  state = press(state,'search-mode');
  assert.match(view(state).lines[0],/\[10:05\]/);
  state = press(state,'newer');
  assert.match(view(state).lines[0],/^00091.*\[16:12\]/);
  assert.match(view(press(state,'search-mode')).lines[0],/^\[00091\]/);
});

test('Only bounded offline recognition and read-only log navigation are exposed', () => {
  const open = press(initialState(),'open-log');
  assert.equal(press(open,'print'),open);
  assert.equal(press(open,'disable'),open);
  assert.equal(press(open,'password'),open);
  const imported = trainer.controls.filter(control=>control.demo).map(control=>control.id);
  assert.deepEqual(imported,['demo-detector','demo-spare','open-log','demo-fault','demo-normal']);
  assert.equal(trainer.image,'notifier-id3000.webp');
  assert.equal(trainer.packId,'notifier-fire');
});

const keys = (s,...seq) => seq.reduce(press,s);
test('Original Change Tabs path highlights one row, opens the event log and restores the selection',()=>{
  const user = keys(initialState(),'change-tabs');
  assert.equal(view(user).rows.length,4);
  assert.equal(view(user).selectedRow,0);
  const menu = keys(user,'newer','newer','search-mode');
  assert.equal(menu.screen,'log-menu');
  const open = keys(menu,'digit-3');
  assert.deepEqual(view(open).fields,['00091','18-Nov','16:12']);
  assert.equal(view(open).fieldLabel,'Event number');
  assert.equal(view(keys(open,'search-mode')).fieldLabel,'Date');
  const returned = keys(open,'back');
  assert.equal(view(returned).rows[view(returned).selectedRow],'3: Display/print event log');
  assert.equal(view(keys(returned,'back')).rows[2],'3: Log/display/print menu');
  assert.equal(keys(returned,'back','back').screen,'status');
});

test('ID3000 scrolls the menu in a four-line window and keeps non-training options inert',()=>{
  const user = keys(initialState(),'change-tabs');
  assert.equal(view(user).moreBelow,true);
  const count = keys(user,'newer','newer','newer','newer','select');
  assert.equal(view(count).lines[0],'ALARM COUNT = 0000');
  const back = keys(count,'back'), screen = view(back);
  assert.equal(screen.moreAbove,true);
  assert.equal(screen.rows[screen.selectedRow],'5: View Alarm Count');
  const reference = keys(back,'digit-2');
  assert.equal(reference.screen,'user');
  assert.equal(reference.reference,true);
  assert.equal(keys(reference,'password').screen,'user');
  assert.equal(keys(user,'digit-3','digit-2').screen,'log-menu');
});

test('Device data can be browsed without logging, changing or printing anything',()=>{
  const user = keys(initialState(),'change-tabs','digit-3','digit-1');
  assert.deepEqual(view(user).rows,['1: SENSOR','2: MODULE']);
  const sensors = keys(user,'select','digit-4');
  assert.deepEqual(view(sensors).rows,['L1 S04: Workshop smoke']);
  assert.match(view(keys(sensors,'right')).extra,/31%/);
  assert.equal(view(keys(sensors,'right','left')).extra,'');
  assert.equal(keys(sensors,'select'),sensors);
  assert.equal(keys(sensors,'digit-2'),sensors);
  assert.equal(view(keys(sensors,'back')).rows[2],'4: Workshop');
  const empty = keys(user,'digit-2','digit-2');
  assert.equal(view(empty).selectedRow,-1);
  assert.equal(keys(empty,'right'),empty);
});

test('User walk test starts, detects a fictional fixture and clears on cancel',()=>{
  const user=keys(initialState(),'practice-role:al1','practice-role:al2');
  const start=keys(user,'digit-1','digit-1','digit-2','select','demo-detector');
  assert.equal(start.walkZone,0);
  assert.ok(view(start).indicators.find(i=>i.label==='Test').active);
  const end=keys(start,'change-tabs','digit-1','digit-1','digit-2','select');
  assert.equal(end.walkZone,-1);
  assert.equal(view(end).indicators.find(i=>i.label==='Test').active,false);
});

test('Service Manual Learn accepts or deletes only the fictional spare',()=>{
  const add=keys(initialState(),'practice-role:al3','digit-6','digit-1','demo-spare','digit-3','select','digit-3');
  assert.equal(add.learned,true);
  assert.equal(view(add).lines[1],'CONFIGURED');
  const del=keys(add,'back','demo-spare','digit-3','select','digit-2');
  assert.equal(del.learned,false);
  assert.equal(view(del).lines[1],'DELETED');
});
