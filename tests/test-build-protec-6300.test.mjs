import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/protec-6300.mjs';

test('6300 exact model and visual source remain distinct from 6100', () => {
  assert.equal(trainer.id, 'protec-6300');
  assert.equal(trainer.image, 'protec-6300.webp');
  assert.equal(trainer.packId, 'protec-fire');
  assert.match(trainer.source.title, /93-518-18 Issue 3 Rev 6/);
  assert.match(trainer.scope, /4\.54/);
  assert.match(trainer.view(trainer.initialState()).lines[0], /SYSTEM NORMAL/);
});

test('6300 fault list has two distinct fictional addresses and a safe return', () => {
  const normal = trainer.initialState();
  const first = trainer.press(normal, 'demo-faults');
  assert.match(trainer.view(first).lines[1], /017/);
  const second = trainer.press(first, 'next');
  assert.match(trainer.view(second).lines[1], /044/);
  assert.deepEqual(trainer.press(second, 'previous'), first);
  assert.deepEqual(trainer.press(second, 'menu'), normal);
});

test('6300 event log reads newest first and toggles address versus location without actuating', () => {
  const log = trainer.press(trainer.initialState(), 'demo-log');
  assert.match(trainer.view(log).lines[0], /EVENT 01\*/);
  const location = trainer.press(log, 'select');
  assert.equal(trainer.view(location).lines[1], 'Training room');
  assert.deepEqual(trainer.press(location, 'select'), log);
  const older = trainer.press(trainer.press(location, 'next'), 'next');
  assert.match(trainer.view(older).lines[0], /EVENT 03 of/);
  assert.match(trainer.view(older).lines[1], /Address 022/);
  assert.strictEqual(trainer.press(log, 'reset'), log);
  assert.strictEqual(trainer.press(log, 'silence'), log);
  assert.equal(trainer.press(log, 'menu').screen, 'advanced');
});

const send = (...keys) => keys.reduce(trainer.press,trainer.initialState());
const adv=['menu','previous','previous','select'];
test('6300 real 4.54 keypad reaches the no-reset history and never changes counters',()=>{
  const count=send(...adv,'select');
  assert.match(trainer.view(count).current,/NO$/);
  assert.equal(trainer.press(count,'next'),count);
  const recent=send(...adv,'select','select','select');
  assert.match(trainer.view(recent).lines[0],/EVENT 01 of 03/);
  const faultOnly=send('demo-log','menu','select','select','next','select');
  assert.match(trainer.view(faultOnly).lines[0],/EVENT 01\* of 02/);
  assert.equal(trainer.press(faultOnly,'inert-sound'),faultOnly);
  const menu=send(...adv,'previous','select');
  assert.equal(menu.screen,'advanced');
});

test('6300 analogue and text views move the selected field in documented order',()=>{
  const analogue=send(...adv,'next','select','next','select','next','select','next','select','next');
  const view=trainer.view(analogue);
  assert.equal(view.current,'Time average T01');
  assert.equal(view.displayRows[0][0].text,'LP2');
  assert.equal(view.displayRows[0][2].text,'09');
  assert.equal(view.displayRows[1][0].text,'Ch2');
  assert.equal(trainer.view(trainer.press(analogue,'select')).current,'Loop 2');
  const text=send(...adv,'next','next','select','next','select','next');
  assert.equal(trainer.view(text).current,'Address 02');
  assert.equal(trainer.view(text).lines[1],'Demo office');
});

test('6300 exposes Walk Test only in the configured User exercise and clears explicitly on OFF',()=>{
  const use=(s,...keys)=>keys.reduce(trainer.press,s);
  const initial=trainer.initialState();
  const path=['menu','previous','previous','select','previous','previous'];
  assert.equal(trainer.view(use(initial,...path)).current,'Walk Test?');
  const unconfigured=use(initial,'demo-protec63-setup',...path);
  assert.equal(trainer.view(unconfigured).current,'Lamp Test?');
  assert.equal(trainer.view(use(initial,'practice-role:high','menu')).title,'High security');
  const on=use(initial,...path,'select','next','select','demo-protec63-detector','menu','select');
  assert.equal(on.walkZone,1);
  assert.equal(on.walkTested,true);
  const off=use(on,'previous','select');
  assert.equal(off.walkZone,0);
  assert.equal(off.walkTested,false);
  assert.equal(trainer.view(off).indicators.find(x=>x.label==='Test').active,false);
});
