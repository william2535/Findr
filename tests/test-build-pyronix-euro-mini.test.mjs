import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/pyronix-euro-mini.mjs';

const active = state => trainer.view(state).indicators.filter(light=>light.active).map(light=>light.label);
test('EURO mini distinguishes alert and authorised fault recognition from idle',()=>{
  const idle = trainer.initialState();
  assert.deepEqual(trainer.view(idle).indicators.map(light=>light.label),['Alert','Alarm','Tamper','Fault','Unset']);
  assert.deepEqual(active(idle),[]);
  assert.deepEqual(active(trainer.press(idle,'alert')),['Alert']);
  const fault = trainer.press(idle,'fault');
  assert.equal(trainer.view(fault).title,'MAINS FAIL');
  assert.deepEqual(active(fault),['Fault']);
  assert.equal(trainer.press(fault,'yes'),fault);
  assert.ok(trainer.workflows.some(item=>item.pdfPage===6));
});
test('EURO mini log uses its documented YES, B, C, D and NO roles in a fictional authorised exercise',()=>{
  const initial = trainer.initialState();
  assert.equal(trainer.press(initial,'yes'),initial);
  const review = trainer.press(initial,'start-log');
  assert.equal(trainer.view(review).title,'REVIEW LOG?');
  const prompt = trainer.press(review,'yes');
  assert.equal(trainer.view(prompt).title,'Panel Log?');
  const events = trainer.press(prompt,'yes');
  const next = trainer.press(events,'d');
  assert.notDeepEqual(trainer.view(next).lines,trainer.view(events).lines);
  assert.deepEqual(trainer.view(trainer.press(next,'b')).lines,trainer.view(events).lines);
  const details = trainer.press(next,'c');
  assert.equal(trainer.view(details).title,'Event context');
  assert.match(trainer.view(details).lines[0],/^Area:/);
  assert.equal(trainer.view(trainer.press(details,'no')).title,'Panel Log?');
  assert.deepEqual(trainer.press(trainer.press(details,'no'),'no'),initial);
  assert.equal(trainer.press(events,'1'),events);
  assert.ok(trainer.workflows.some(item=>item.pdfPage===31));
});

test('Castle cover gates keys and alert versus fault distinguishes visible lamp styles',()=>{
  const {initialState,press,view}=trainer, idle=initialState();
  const alert=view(press(idle,'alert')).indicators.find(lamp=>lamp.active);
  const fault=view(press(idle,'fault')).indicators.find(lamp=>lamp.active);
  const alarm=view(press(idle,'alarm-info')).indicators.find(lamp=>lamp.active);
  assert.deepEqual([alert.color,alert.pattern],['amber','flashing']);
  assert.deepEqual([fault.color,fault.pattern],['amber',undefined]);
  assert.deepEqual([alarm.color,alarm.pattern],['red','flashing']);
  const review=press(idle,'start-log');
  const closed=press(review,'cover');
  assert.equal(closed.coverOpen,false);
  assert.equal(press(closed,'yes'),closed);
  assert.deepEqual(press(closed,'cover'),review);
  assert.equal(press(review,'inert-1'),review);
});
