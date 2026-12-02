import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/risco-agility-4.mjs';
const view = state=>trainer.view(state);
const led = (state,prefix)=>view(state).indicators.find(x=>x.label.startsWith(prefix));

test('UK Agility 4 simulates main-panel Ready and open-zone recognition only',()=>{
  const state=trainer.initialState();
  assert.equal(view(state).indicators.length,5);
  assert.equal(led(state,'Ready').active,true);
  const open=trainer.press(state,'open-zones');
  assert.equal(led(open,'Ready').active,false);
  assert.match(view(open).lines.join(' '),/open zones/);
  assert.strictEqual(trainer.press(state,'enter'),state);
  assert.strictEqual(trainer.press(state,'constructor'),state);
  assert.ok(trainer.controls.every(c=>c.demo===true));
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
  assert.ok(trainer.workflows.every(w=>w.pdfPage===9));
});
