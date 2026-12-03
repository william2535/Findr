import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/menvier-ts510.mjs';

const active = view => view.indicators.filter(light => light.active).map(light => light.label);
test('TS510 exposes the manual’s five zone and five front-panel status lights', () => {
  const initial = trainer.initialState();
  assert.deepEqual(trainer.view(initial).indicators.map(light => light.label),
    ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'POWER', 'TAMPER', 'CALL ENGR', 'PA', 'EXIT', 'UNSET']);
  assert.deepEqual(active(trainer.view(initial)), ['POWER']);
  assert.equal(trainer.workflows[0].pdfPage, 9);
});
test('fictional fault choices replace indications and never operate keypad keys', () => {
  const original = trainer.initialState();
  const mains = trainer.press(original, 'mains-loss');
  const line = trainer.press(mains, 'line-trouble');
  const tamper = trainer.press(line, 'zone-tamper');
  assert.deepEqual(active(trainer.view(original)), ['POWER']);
  assert.deepEqual(active(trainer.view(mains)), []);
  assert.deepEqual(active(trainer.view(line)), ['POWER', 'CALL ENGR']);
  assert.match(trainer.view(line).lines.join(' '), /flashing/);
  assert.deepEqual(active(trainer.view(tamper)), ['Zone 3', 'POWER', 'TAMPER']);
  assert.deepEqual(trainer.press(tamper, 'normal'), original);
  assert.strictEqual(trainer.press(tamper, '1'), tamper);
  assert.strictEqual(trainer.press(tamper, 'constructor'), tamper);
  assert.equal(trainer.fascia,'menvier-ts510-led');
  assert.ok(trainer.controls.filter(key=>!key.demo).every(key=>/^digit-[0-8]$/.test(key.id)));
  assert.ok(trainer.workflows.slice(3).every(workflow => workflow.pdfPage === 10));
  assert.equal(trainer.view(line).indicators.find(i=>i.label==='CALL ENGR').pattern,'flashing');
});

test('eight fictional records follow the manual’s oldest-to-newest numbering', () => {
  const initial=trainer.initialState();
  assert.equal(trainer.press(initial,'digit-8'),initial);
  const fault=trainer.press(initial,'mains-loss');
  const opened=trainer.press(fault,'demo-history');
  assert.equal(trainer.view(opened).current,'1–8: Select sample record');
  const first=trainer.press(opened,'digit-1');
  const last=trainer.press(first,'digit-8');
  assert.match(trainer.view(first).title,/oldest/);
  assert.match(trainer.view(last).title,/newest/);
  assert.deepEqual(active(trainer.view(first)),['Zone 2','POWER']);
  assert.deepEqual(active(trainer.view(last)),['Zone 3','POWER']);
  for(const key of ['9','digit-9','program','inert-fn',null])assert.equal(trainer.press(last,key),last);
  assert.deepEqual(trainer.press(last,'digit-0'),fault);
});

test('TS510 User 1 finishes the light-only test with End; User 2 cannot start it',()=>{
  const go=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  assert.equal(go('practice-role:user2','digit-2').walk,false);
  const testing=go('digit-2','demo-ts510-z4');
  assert.equal(testing.walk,true);
  assert.ok(active(trainer.view(testing)).includes('Zone 4'));
  const done=trainer.press(testing,'digit-0');
  assert.equal(done.walk,false);
  assert.deepEqual(active(trainer.view(done)),['POWER','UNSET']);
});
