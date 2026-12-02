import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/risco-lightsys-air.mjs';
const view=state=>trainer.view(state);
const led=(state,label)=>view(state).indicators.find(item=>item.label===label);

test('LightSYS Air shows the correct three main-panel indicators and no active keypad controls',()=>{
  const normal=trainer.initialState();
  assert.deepEqual(view(normal).indicators.map(x=>[x.label,x.color]),[['Power','green'],['Status','green'],['Communication','green']]);
  assert.strictEqual(trainer.press(normal,'enter'),normal);
  assert.strictEqual(trainer.press(normal,'constructor'),normal);
  assert.ok(trainer.controls.every(item=>item.demo===true));
  assert.ok(trainer.workflows.some(x=>x.pdfPage===8));
});
test('LightSYS Air distinguishes red AC and amber battery from flashing amber communication trouble',()=>{
  const initial=trainer.initialState();
  const ac=trainer.press(initial,'ac-trouble');
  const battery=trainer.press(ac,'battery-trouble');
  const comms=trainer.press(battery,'comms-trouble');
  assert.equal(led(ac,'Power').color,'red');
  assert.equal(led(battery,'Power').color,'amber');
  assert.equal(led(battery,'Power').pattern,undefined);
  assert.equal(led(comms,'Power').color,'green');
  assert.equal(led(comms,'Communication').color,'amber');
  assert.equal(led(comms,'Communication').pattern,'flashing');
  assert.match(view(comms).lines[0],/slow amber/);
  assert.deepEqual(trainer.press(comms,'normal'),initial);
  assert.ok(trainer.workflows.some(x=>x.pdfPage===9));
});
