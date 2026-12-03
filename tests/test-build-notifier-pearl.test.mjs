import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/notifier-pearl.mjs';

const {initialState,press,view} = trainer;
const use = (state,...keys) => keys.reduce(press,state);

test('Pearl has the exact two-loop manual and catalogue match',()=>{
  assert.equal(trainer.packId,'notifier-fire');
  assert.equal(trainer.image,'notifier-pearl.webp');
  assert.match(trainer.source.title,/997-670-000-2/);
  assert.deepEqual(trainer.controls.filter(control=>control.demo).map(control=>control.id),
    ['open-view','demo-fault','demo-normal']);
});

test('Pearl fault status shows the affected zone on the LCD but never invents a zone fault lamp',()=>{
  const normal = Object.freeze(initialState());
  const fault = press(normal,'demo-fault');
  assert.equal(view(normal).title,'Status Normal');
  assert.equal(view(fault).title,'Fault summary');
  assert.deepEqual(view(fault).indicators.filter(i=>i.active).map(i=>i.label),['Power','Fault']);
  assert.match(view(fault).lines.join(' '),/Zone 4/);
  assert.ok(view(fault).indicators.every(i=>!i.label.startsWith('Zone')));
  assert.deepEqual(press(fault,'demo-normal'),normal);
});

test('Pearl opens the newest historic event and scrolls without wrapping',()=>{
  const menu = use(initialState(),'demo-fault','open-view');
  const log = press(menu,'one');
  assert.deepEqual(log,press(menu,'select'));
  assert.match(view(log).title,/\(5 of 5\)/);
  assert.match(view(log).lines.find(l=>l.startsWith('▶')),/20-Nov 10:16/);
  assert.equal(press(log,'down').cursor,4);
  const oldest = use(log,'up','up','up','up','up');
  assert.equal(oldest.cursor,0);
  assert.equal(press(oldest,'down').cursor,1);
});

test('Pearl reads historic record details and returns to the same position, with no print or disable actions',()=>{
  const log = use(initialState(),'open-view','select','up');
  const detail = press(log,'select');
  assert.match(view(detail).title,/View Entry Detail \(3 of 4\)/);
  assert.match(view(detail).lines.join(' '),/Point fault cleared Zone 2 · Demo office/);
  assert.deepEqual(press(detail,'back'),log);
  assert.equal(view(use(detail,'back','back')).title,'View Status Menu');
  assert.equal(view(use(detail,'back','back','back')).title,'Status Normal');
  for (const unsupported of ['print','disable','pin','silence']) assert.equal(press(detail,unsupported),detail);
});

test('Numbered View Status opens the documented OPAL sample and restores the selection',()=>{
  const screen=use(initialState(),'open-view','two','two','one','two','digit-0','select');
  assert.equal(view(screen).title,'Loop 2 Sensor 20');
  assert.match(view(screen).lines.join(' '),/OPAL OPT/);
  assert.notDeepEqual(view(press(screen,'refresh')).lines,view(screen).lines);
  assert.match(view(press(screen,'down')).lines.join(' '),/Demo serial/);
  assert.equal(view(use(screen,'back','back','back','back')).current,'2: Device Status');
});

test('CLIP sample demonstrates adjacent address, and Alarm Count is read-only',()=>{
  const screen=use(initialState(),'open-view','two','one','two','digit-5','one','select');
  assert.match(view(screen).lines[0],/Not configured/);
  assert.match(view(press(screen,'right')).lines[0],/CLIP MMX/);
  const count=use(initialState(),'open-view','down','down','select');
  assert.equal(view(count).title,'Alarm Count');
  assert.equal(view(press(count,'back')).current,'3: Alarm Count');
  assert.equal(press(count,'clear-counter'),count);
});
