import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/protec-6500.mjs';

test('6500 exact model and archived manufacturer evidence are distinguished from 6000PLUS', () => {
  assert.equal(trainer.id, 'protec-6500');
  assert.equal(trainer.image, 'protec-6500.webp');
  assert.match(trainer.source.title, /RDM0001\/3_2/);
  for (const workflow of trainer.workflows) {
    const page = new URL(workflow.sourceUrl);
    assert.equal(page.searchParams.get('page'), String(workflow.pdfPage));
    assert.equal(page.hostname, new URL(trainer.source.url).hostname);
  }
});

test('6500 sample fault summary and detail do not simulate actuation', () => {
  const start = trainer.initialState();
  assert.equal(trainer.press(start, 'fault-summary'), start);
  const fault = trainer.press(start, 'demo-auxiliary');
  assert.ok(trainer.view(fault).indicators.every(i => i.active && i.pattern === 'flashing'));
  const detail = trainer.press(fault, 'fault-summary');
  assert.equal(trainer.view(detail).title, 'Fault detail');
  assert.equal(trainer.press(detail, 'accept'), detail);
  assert.equal(trainer.press(detail, 'reset'), detail);
  assert.deepEqual(trainer.press(detail, 'demo-normal'), start);
});

test('6500 history splits fictional fire and non-fire events with no mutations', () => {
  const initial = trainer.initialState();
  assert.equal(trainer.press(initial, 'all-fires'), initial);
  const history = trainer.press(initial, 'history');
  const fire = trainer.press(history, 'all-fires');
  assert.equal(trainer.view(fire).lines.length, 1);
  assert.match(trainer.view(fire).lines[0], /fire event/);
  const faults = trainer.press(fire, 'all-non-fires');
  assert.equal(trainer.view(faults).lines.length, 2);
  assert.ok(trainer.view(faults).lines.every(line => /fault/.test(line)));
  assert.equal(trainer.view(history).title, 'History');
  assert.equal(trainer.press(faults, 'demo-return').screen, 'status');
});

test('6500 view by type filters from Today or the chosen date and preserves the selected row',()=>{
  const run=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  const types=run('history','types','type-2','today');
  assert.equal(trainer.view(types).current,'3 Faults');
  const results=trainer.press(types,'accept');
  assert.equal(trainer.view(results).lines.length,1);
  assert.match(trainer.view(results).lines[0],/Auxiliary supply fault/);
  const returned=trainer.press(results,'exit');
  assert.equal(trainer.view(returned).selectedRow,2);
  const earlier=trainer.press(trainer.press(returned,'from:2026-12-03T00:00'),'accept');
  assert.equal(trainer.view(earlier).lines.length,2);
});

test('6500 historic count popup is read-only and OK restores its selected history button',()=>{
  const count=['history','count'].reduce(trainer.press,trainer.initialState());
  assert.equal(trainer.view(count).modal,true);
  assert.equal(trainer.press(count,'reset'),count);
  assert.equal(trainer.view(trainer.press(count,'ok')).current,'Historic Alarm Count');
});

test('System View skips the panel picker for this single-panel sample, and summary and empty loop agree',()=>{
 const state=['system-view','panel-summary'].reduce(trainer.press,trainer.initialState());
 assert.match(trainer.view(state).lines.join(' '),/Loop 1 · 6 assigned devices.*Loop 2 · 0 assigned devices/);
 const system=trainer.press(state,'exit');
 assert.equal(trainer.view(system).selected,'panel-summary');
 const loop=['device-state','card-1'].reduce(trainer.press,system);
 assert.deepEqual(trainer.view(loop).menu[1],['loop-2','Loop 2 · 0 devices',true]);
 assert.equal(trainer.press(loop,'loop-2'),loop);
});

test('Device State and direct Device Detail use the same record and keep distinct return paths',()=>{
 const open=(entry)=>['system-view',entry,'card-1','loop-1'].reduce(trainer.press,trainer.initialState());
 const grid=open('device-state'),list=open('device-detail');
 assert.equal(trainer.view(grid).menu.filter(([id])=>/^device-\d+$/.test(id)).length,6);
 assert.equal(trainer.press(grid,'device-999'),grid);
 assert.equal(trainer.view(trainer.press(grid,'device-help')).title,'Device State · Help');
 const a=trainer.press(grid,'device-011'), b=trainer.press(list,'device-011');
 assert.deepEqual(trainer.view(a).lines,trainer.view(b).lines);
 assert.match(trainer.view(a).lines.join(' '),/011.*Heat detector.*Demo workshop/);
 assert.equal(trainer.press(a,'exit').screen,'device-state');
 assert.equal(trainer.press(b,'exit').screen,'device-list');
 for(const k of ['actuate','disable','login','export','sound-alarms','reset'])assert.equal(trainer.press(a,k),a);
});
