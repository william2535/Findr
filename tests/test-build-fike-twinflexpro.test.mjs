import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/fike-twinflexpro.mjs';

const active = view => view.indicators.filter(item=>item.active).map(item=>item.label);
const scene = (key) => trainer.view(trainer.press(trainer.initialState(),key));

test('uses exact original TWINFLEXpro manual and fascia; controls are fictional only',()=>{
  assert.equal(trainer.id,'fike-twinflexpro');
  assert.equal(trainer.image,'fike-twinflexpro.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/26-1028 Issue 3/);
  assert.deepEqual([...new Set(trainer.workflows.map(item=>item.pdfPage))],[9,13,16,23,21]);
  assert.equal(trainer.controls.filter(control=>!control.demo).length,14);
  const baseline=trainer.initialState();
  assert.equal(trainer.press(baseline,'reset-system'),baseline);
  assert.deepEqual(active(trainer.view(baseline)),['POWER']);
});

test('fire alarm examples identify the source through the documented steady versus flashing state',()=>{
  assert.deepEqual(active(scene('detector')),['FIRE','POWER','Zone 3 — alarm']);
  assert.deepEqual(active(scene('callpoint')),active(scene('detector')));
  assert.match(scene('detector').lines.join(' '),/Zone 3 red steady/);
  assert.match(scene('callpoint').lines.join(' '),/Zone 3 red flashing/);
});

test('yellow system indicators distinguish zone fault and loss of mains without implying loss of power',()=>{
  assert.deepEqual(active(scene('zone-fault')),['FAULT','POWER','ZONE — fault']);
  assert.deepEqual(active(scene('supply-fault')),['FAULT','POWER','POWER FAULT']);
  assert.match(scene('supply-fault').lines.join(' '),/standby power/);
  assert.deepEqual(active(trainer.view(trainer.press({scenario:'zone-fault'},'normal'))),['POWER']);
});


test('normal current events require a fictional active state and Escape restores the selection',()=>{
  const run=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  assert.equal(trainer.view(run('open-current')).title,'Normal indications');
  const fault=run('zone-fault','open-current','enter','digit-2','enter');
  assert.match(trainer.view(fault).lines.join(' '),/Demo store.*Device missing/);
  const back=trainer.press(fault,'esc');
  assert.equal(trainer.view(back).current,'Current Faults');
  assert.equal(trainer.view(back).lines.length,3);
});

test('Supervisor numbered choices require Enter and the four log filters do not change indications',()=>{
  const run=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  const menu=run('open-supervisor','digit-5');
  assert.equal(trainer.view(menu).title,'Supervisor Menu');
  assert.equal(trainer.view(menu).current,'View Logs');
  const logs=trainer.press(menu,'enter');
  assert.deepEqual(trainer.view(logs).lines,['1. All Event Logs','2. Fire Logs','3. Fault Logs','4. Panel Event Logs']);
  const faults=run('open-supervisor','digit-5','enter','digit-3','enter');
  assert.match(trainer.view(faults).lines.join(' '),/Device missing/);
  assert.equal(trainer.view(trainer.press(faults,'esc')).current,'Fault Logs');
  assert.ok(!trainer.view(faults).indicators.find(i=>i.label==='FAULT').active);
  assert.equal(trainer.press(faults,'reset'),faults);
});

test('role selector separates User lamp exercise from Supervisor silent zone testing',()=>{
  const use=(s,...keys)=>keys.reduce(trainer.press,s);
  const user=use(trainer.initialState(),'practice-role:user','digit-2','enter');
  assert.deepEqual(trainer.view(user).lines,['1. Test Cntrls & Disp']);
  assert.equal(trainer.view(use(user,'enter','digit-2','enter')).title,'LEDs TESTING');
  const input=use(user,'practice-role:supervisor','digit-2','enter','digit-2','enter','digit-1','enter');
  assert.equal(trainer.view(input).title,'Silent Test (Zones)');
  assert.equal(trainer.press(input,'enter').screen,'testInput');
  const start=use(input,'digit-0','digit-3','enter','digit-1','demo-detector');
  assert.deepEqual(start.onTest,[3]);
  assert.deepEqual(start.tested,[3]);
  assert.ok(active(trainer.view(start)).includes('TEST'));
  const end=trainer.press(start,'digit-2');
  assert.deepEqual(end.onTest,[]);
  assert.equal(active(trainer.view(end)).includes('TEST'),false);
});
