import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/risco-agility-4.mjs';
const view = state=>trainer.view(state);
const led = (state,prefix)=>view(state).indicators.find(x=>x.label.startsWith(prefix));

test('UK Agility 4 simulates main-panel Ready and open-zone recognition remains available',()=>{
  const state=trainer.initialState();
  assert.equal(view(state).indicators.length,5);
  assert.equal(led(state,'Ready').active,true);
  const open=trainer.press(state,'open-zones');
  assert.equal(led(open,'Ready').active,false);
  assert.match(view(open).lines.join(' '),/open zones/);
  assert.strictEqual(trainer.press(state,'enter'),state);
  assert.strictEqual(trainer.press(state,'constructor'),state);
  assert.equal(trainer.fascia,'risco-agility-4-panda');
  assert.deepEqual(trainer.controls.filter(c=>!c.demo).map(c=>c.id),['older','newer','enter','back']);
});
test('AC and battery faults distinguish documented Power flash patterns without blinking the UI',()=>{
  const state=trainer.initialState();
  const ac=trainer.press(state,'ac-fault'), battery=trainer.press(ac,'low-battery');
  assert.match(view(ac).lines[0],/rapid green flash/);
  assert.match(view(battery).lines[0],/slow green flash/);
  assert.equal(led(ac,'Fault').active,true);
  assert.equal(led(ac,'Fault').color,'amber');
  assert.equal(led(ac,'Power').pattern,'flashing');
  assert.equal(led(state,'Power').pattern,undefined);
  assert.match(view(ac).note,/without flashing/);
  assert.deepEqual(trainer.press(battery,'ready'),state);
  assert.ok(trainer.workflows.slice(3).every(w=>w.pdfPage===9));
});


const run=(state,...keys)=>keys.reduce((s,k)=>trainer.press(Object.freeze(s),k),state);
test('Panda browses the sample log and remembers selection without changing the cabinet scenario',()=>{
  const ac=run(trainer.initialState(),'ac-fault');
  const menu=run(ac,'demo-menu');
  assert.equal(view(menu).current,'Event Log');
  const log=run(menu,'enter');
  assert.equal(view(log).lines[0],'AC restored');
  assert.deepEqual(run(log,'newer'),log);
  assert.equal(view(run(log,'older')).lines[0],'AC fault');
  assert.deepEqual(run(log,'older','older','older'),run(log,'older','older'));
  const faults=run(log,'back','newer','enter');
  assert.equal(view(faults).current,'AC fault');
  assert.equal(view(run(faults,'back')).current,'Current Faults');
  assert.deepEqual(run(ac,'digit-1','inert-lock','enter'),ac);
  assert.deepEqual(run(faults,'back','back').scenario,ac.scenario);
});

test('Agility 4 walks through documented start without implying a physical stop key',()=>{
  const key=(s,...keys)=>keys.reduce(trainer.press,s);
  const initial=trainer.initialState();
  const locked=key(initial,'practice-role:unset');
  assert.equal(trainer.controlAvailable(locked,'demo-ag4-activity'),false);
  assert.equal(key(locked,'demo-ag4-activity'),locked);
  const start=key(initial,'demo-ag4-activity','enter');
  assert.equal(trainer.view(start).current,'Start Walk Test');
  const active=key(start,'enter');
  assert.equal(key(active,'back'),active);
  assert.equal(trainer.view(key(active,'demo-ag4-trigger')).current,'Workshop detected');
  const ended=key(active,'demo-ag4-stop');
  assert.deepEqual(ended,initial);
});
