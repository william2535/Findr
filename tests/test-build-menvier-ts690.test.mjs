import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/menvier-ts690.mjs';
const press = (state,...keys) => keys.reduce((current,key)=>trainer.press(current,key),state);
const screen = state=>trainer.view(state);

test('TS690 recognises normal and fictional AC OFF status on LCD only',()=>{
  const idle=trainer.initialState();
  assert.equal(screen(idle).title,'SYSTEM OPEN');
  assert.deepEqual(screen(idle).indicators,[{label:'Power',active:true},{label:'Function',active:false}]);
  const noMains=press(idle,'power-loss');
  assert.equal(screen(noMains).title,'AC OFF');
  assert.match(screen(noMains).note,/flash/);
  assert.strictEqual(press(noMains,'1','ent','esc'),noMains);
  assert.deepEqual(press(noMains,'normal'),idle);
  assert.ok(trainer.workflows.some(item=>item.pdfPage===40));
});
test('TS690 recent-first read-only log supports A/C, LCD circuit text and three ESC presses',()=>{
  const idle=trainer.initialState();
  const log=press(idle,'open-log');
  assert.equal(screen(log).title,'AC RESTORED');
  assert.equal(screen(press(log,'c')).title,'AC RESTORED');
  assert.equal(screen(press(log,'a')).title,'AC OFF');
  assert.equal(screen(press(log,'a','a','a')).title,'ALARM 05');
  assert.equal(screen(press(log,'a','a','b')).title,'Demo corridor');
  assert.equal(screen(press(log,'a','a','b','c')).title,'AC OFF');
  assert.strictEqual(press(log,'b'),log);
  assert.equal(screen(press(log,'esc')).title,'Returning to open display');
  assert.equal(screen(press(log,'esc','esc')).title,'Returning to open display');
  assert.deepEqual(press(log,'esc','esc','esc'),idle);
  assert.ok(trainer.workflows.some(item=>item.pdfPage===35));
});

test('legacy TS690 has a gated read-only Menu 2, no credential or actuation route',()=>{
  const idle=trainer.initialState();
  assert.equal(press(idle,'nine'),idle);
  const menu=press(idle,'open-menu');
  assert.equal(screen(menu).current,'9: View Log');
  assert.equal(press(menu,'inert-1','inert-ent','inert-d'),menu);
  const log=press(menu,'nine');
  assert.equal(screen(log).current,'AC RESTORED');
  assert.equal(screen(press(log,'a','a','b')).current,'Demo corridor');
  assert.deepEqual(press(log,'esc','esc','esc'),idle);
});

test('TS690 fold-down cover gates clicks and AC OFF exposes a no-motion flashing marker',()=>{
  const initial=trainer.initialState();
  const log=press(initial,'open-log');
  const covered=press(log,'cover');
  assert.equal(covered.coverOpen,false);
  assert.equal(press(covered,'a'),covered);
  assert.deepEqual(press(covered,'cover'),log);
  const power=screen(press(initial,'power-loss')).indicators[0];
  assert.deepEqual(power,{label:'Power',active:true,color:'green',pattern:'flashing'});
});

test('TS690 Standard tests two fictional circuits, ESC ends the walk and ENT reviews in order',()=>{
  const start=press(trainer.initialState(),'practice-role:standard');
  assert.equal(press(start,'open-log','ent'),start);
  const tested=press(start,'two','demo-cct-14','demo-cct-12','esc','ent');
  assert.equal(tested.screen,'walk-review');
  assert.equal(screen(tested).lines[0],'CCT 12 Healthy');
  assert.equal(screen(press(tested,'ent')).lines[0],'CCT 14 Healthy');
  const end=press(tested,'esc','esc');
  assert.equal(screen(end).title,'SYSTEM OPEN');
  assert.equal(end.role,'standard');
  assert.equal(screen(press(start,'practice-role:master','ent')).title,'User menu 2');
});
