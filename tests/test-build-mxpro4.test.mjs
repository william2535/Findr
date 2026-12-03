import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/mxpro4.mjs';

const sequence = (initial, ...keys) => keys.reduce(trainer.press, initial);
const startView = () => sequence(trainer.initialState(), 'menu', 'enter');
const startLog = () => sequence(startView(), 'right', 'right', 'right', 'right', 'enter');

test('MxPro 4 uses one two-row view menu, with LOG on the first row', () => {
  const menu = startView();
  assert.deepEqual(trainer.view(menu).lines, [
    '[FIRES]   FAULTS   ALARMS   DISABLED   LOG', 'INPUTS   OUTPUTS   PANEL   NETWORK   LOGIC',
  ]);
  const log = startLog();
  assert.equal(trainer.view(log).title, 'View Log');
  assert.equal(trainer.view(trainer.press(log, 'esc')).title, 'View Menu');
});

test('MxPro 4 fault list reports loop, address and state before location detail', () => {
  const home = trainer.initialState();
  const byView = sequence(startView(), 'right', 'enter');
  assert.equal(trainer.view(byView).title, 'Zones in Fault');
  assert.deepEqual(trainer.view(trainer.press(home, 'right')).lines, trainer.view(byView).lines);
  const inputs = sequence(byView, 'down', 'right');
  assert.match(trainer.view(inputs).lines.join(' '), /2\s+026\.0\s+DEVICE MISSING/);
  const detail = trainer.press(inputs, 'right');
  assert.equal(trainer.view(detail).title, 'Point detail · Zone 0021');
  assert.match(trainer.view(detail).lines.join(' '), /Upper landing detector/);
  assert.equal(trainer.view(sequence(detail, 'esc', 'esc', 'esc')).title, 'View Menu');
});

test('MxPro 4 log supports newest first, fire-only and the read-only counter', () => {
  const log = startLog();
  const all = trainer.press(log, 'enter');
  assert.match(trainer.view(all).lines[0], /0044/);
  assert.match(trainer.view(trainer.press(all, 'down')).lines[0], /0043/);
  const fire = sequence(log, 'down', 'enter');
  assert.match(trainer.view(fire).lines[0], /0042/);
  assert.match(trainer.view(fire).lines[1], /FIRE ALARM/);
  const counter = sequence(log, 'down', 'down', 'enter');
  assert.deepEqual(trainer.view(counter).lines, ['0000000002']);
  assert.equal(trainer.press(counter, 'reset'), counter);
  assert.equal(trainer.view(sequence(counter,'esc')).title, 'View Menu');
});

test('MxPro 4 does not activate reference-only menus or undocumented inputs', () => {
  const view = startView();
  const selectNetwork = sequence(view, 'down', 'right', 'right', 'right', 'enter');
  assert.match(trainer.view(selectNetwork).note, /reference only/i);
  for (const key of ['disable','configure','mute','reset','2']) assert.equal(trainer.press(view,key),view);
  assert.match(trainer.source.title, /680-015-10A/);
});

test('Mx-4200 Level 2 cursor matches the manual and keeps unsupported options inert', () => {
  const menu=trainer.press(trainer.initialState(),'menu');
  assert.deepEqual(trainer.view(menu).matrix, [
    ['VIEW','DISABLE','ENABLE'], ['TEST','PRINT','COMMISSION'], [null,'STATUS',null],
  ]);
  assert.equal(trainer.view(menu).current,'VIEW');
  const print=sequence(menu,'right','down','enter');
  assert.equal(trainer.view(print).current,'PRINT');
  assert.match(trainer.view(print).note,/reference only/i);
  const log=startLog();
  assert.equal(trainer.view(log).current,'ALL EVENTS');
  assert.equal(trainer.view(trainer.press(log,'down')).current,'FIRE EVENTS ONLY');
  assert.equal(trainer.view(trainer.press(log,'esc')).current,'LOG');
});

test('Mx-4200 Level 2 uses its own Test and Finished Test menus',()=>{
  const {initialState,press,view}=trainer;
  const go=(s,...keys)=>keys.reduce(press,s);
  const user=go(initialState(),'practice-role:al1');
  assert.deepEqual(view(user).matrix,[['ENABLE CONTROLS','VIEW'],['LED TEST','STATUS']]);
  const start=go(user,'practice-role:al2','down','enter','enter','enter','enter','sample-detector');
  assert.match(view(start).lines[1],/0008\s+IN TEST !/);
  assert.equal(view(start).indicators.find(i=>i.label==='Test').active,true);
  assert.equal(view(go(start,'esc','enter')).indicators.find(i=>i.label==='Test').active,false);
});

test('Mx-4200 Engineer Auto Learn records and deletes one fictional spare',()=>{
  const {initialState,press,view}=trainer;
  const go=(s,...keys)=>keys.reduce(press,s);
  const engineer=go(initialState(),'practice-role:al3');
  assert.deepEqual(view(engineer).matrix[1],['OUTPUTS','TIME/DATE','VIEW']);
  const add=go(engineer,'enter','enter','demo-loop-spare','right','enter','enter');
  assert.match(view(add).lines[1],/013 · Demo spare present/);
  const removed=go(add,'esc','demo-loop-spare','right','enter','down','enter');
  assert.match(view(removed).lines[1],/013 · No demo record/);
});
