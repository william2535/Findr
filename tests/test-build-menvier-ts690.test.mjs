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
