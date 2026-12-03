import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/c-tec-cfp-alarmsense.mjs';

const active = s => trainer.view(s).indicators.filter(lamp => lamp.active).map(lamp => lamp.label);

test('CFP AlarmSense trainer acknowledges shared fascia and limits display to the four-zone CFP704-2', () => {
  const state = trainer.initialState();
  assert.equal(trainer.image, 'c-tec-cfp-alarmsense.webp');
  assert.match(trainer.title, /CFP704-2/);
  assert.match(trainer.scope, /shares the cabinet picture/);
  assert.equal(trainer.packId, 'c-tec-fire');
  assert.match(trainer.source.title, /DFU7001020 Rev 2/);
  assert.equal(trainer.view(state).indicators.filter(lamp => /^Zone [1-4] Fire$/.test(lamp.label)).length, 4);
  assert.equal(trainer.view(state).indicators.filter(lamp => /Zone [5-8]/.test(lamp.label)).length, 0);
  assert.deepEqual(trainer.controls.filter(control => !control.demo).map(control => control.id), ['mute-internal','lamp-test']);
});

test('CFP AlarmSense scenarios independently distinguish fire, zone fault, supply fault and sounder fault', () => {
  const state = trainer.initialState();
  assert.deepEqual(active(state), ['Supply Present']);
  const fire = trainer.press(state, 'fire');
  assert.deepEqual(active(fire), ['Supply Present', 'General Fire', 'Zone 2 Fire']);
  assert.match(trainer.view(fire).lines[0], /flashing red/);
  const zone = trainer.press(fire, 'zone-fault');
  assert.deepEqual(active(zone), ['Supply Present', 'General Fault', 'Zone 3 Fault/Disable/Test']);
  assert.deepEqual(active(trainer.press(zone, 'supply-fault')), ['Supply Present', 'General Fault', 'Power Supply Fault']);
  assert.deepEqual(active(trainer.press(zone, 'sounder-fault')), ['Supply Present', 'General Fault', 'Sounder Status']);
  assert.strictEqual(trainer.press(zone, 'reset'), zone);
  assert.deepEqual(active(trainer.press(zone, 'normal')), active(state));
});

test('exact four-zone lamp exercise preserves the underlying alarm or fault, and cannot grant access', () => {
  const state = trainer.press(trainer.initialState(), 'zone-fault');
  assert.strictEqual(trainer.press(state,'lamp-test'),state);
  const muted=trainer.press(state,'mute-internal');
  assert.deepEqual(active(muted),active(state));
  assert.match(trainer.view(muted).lines.join(' '),/Internal sounder: muted/);
  const accessed=trainer.press(muted,'open-lamp-demo');
  assert.deepEqual(active(accessed),['Supply Present','General Fault','Accessed','Zone 3 Fault/Disable/Test']);
  const lampTest=trainer.press(accessed,'lamp-test');
  assert.equal(active(lampTest).length,23);
  assert.ok(trainer.view(lampTest).indicators.every(l=>!l.pattern));
  assert.equal(trainer.view(lampTest).demoSelection,'open-lamp-demo');
  assert.deepEqual(trainer.press(lampTest,'lamp-test'),accessed);
  assert.deepEqual(trainer.press(lampTest,'close-lamp-demo'),muted);
  assert.ok(trainer.view(muted).indicators.some(l=>l.label==='Zone 3 Fault/Disable/Test'&&l.pattern==='flashing'));
  for(const key of ['next-option','disable','reset','silence-sounders','digit-1']) assert.strictEqual(trainer.press(accessed,key),accessed);
});

test('CFP704-2 practises four fictional zones only in Level 3, and reversal clears the Test lamp',()=>{
  const use=(s,...keys)=>keys.reduce(trainer.press,s);
  const base=trainer.initialState();
  assert.equal(use(base,'practice-test-menu','practice-next','practice-toggle-test'),base);
  const opened=use(base,'practice-role:al3','practice-test-menu');
  assert.equal(trainer.controlAvailable(opened,'practice-detector'),false);
  const started=use(opened,'practice-next','practice-toggle-test','practice-exit','practice-detector');
  assert.deepEqual(started.onTest,[1]);
  assert.deepEqual(started.tested,[1]);
  assert.ok(active(started).includes('Test'));
  assert.ok(active(started).includes('Zone 1 Fault/Disable/Test'));
  const ready=use(started,'practice-test-menu','practice-next','practice-toggle-test','practice-exit');
  assert.deepEqual(ready.onTest,[]);
  assert.deepEqual(ready.tested,[]);
  assert.equal(active(ready).includes('Test'),false);
});
