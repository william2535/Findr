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
  assert.deepEqual(imported,['open-log','demo-fault','demo-normal']);
  assert.equal(trainer.image,'notifier-id3000.webp');
  assert.equal(trainer.packId,'notifier-fire');
});
