import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/risco-lightsys-air.mjs';
const view=state=>trainer.view(state);
const led=(state,label)=>view(state).indicators.find(item=>item.label===label);

test('LightSYS Air shows the correct three main-panel indicators without accepting out-of-view keys',()=>{
  const normal=trainer.initialState();
  assert.deepEqual(view(normal).indicators.map(x=>[x.label,x.color]),[['Power','green'],['Status','green'],['Communication','green']]);
  assert.strictEqual(trainer.press(normal,'enter'),normal);
  assert.strictEqual(trainer.press(normal,'constructor'),normal);
  assert.equal(trainer.fascia,'risco-lightsys-air-panda');
  assert.deepEqual(trainer.controls.filter(x=>!x.demo).map(x=>x.id),['older','newer','enter','back']);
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


const run=(state,...keys)=>keys.reduce((s,k)=>trainer.press(Object.freeze(s),k),state);
test('Air View Trouble follows the selected scenario and Back retains the focused branch',()=>{
  const initial=trainer.initialState(), trouble=run(initial,'comms-trouble');
  const menu=run(trouble,'demo-menu');
  assert.equal(view(menu).current,'View');
  const t=run(menu,'enter','enter');
  assert.equal(view(t).current,'Comms trouble');
  assert.equal(led(t,'Communication').pattern,'flashing');
  const alarm=run(t,'back','newer','enter');
  assert.equal(view(alarm).current,'Demo Office');
  assert.equal(view(run(alarm,'older')).current,'Demo Store');
  assert.equal(view(run(alarm,'back')).current,'Alarm Memory');
  assert.equal(view(run(alarm,'back','back')).current,'View');
});

test('Air’s Event Log holds timestamped fictional records and does not alter panel lamps',()=>{
  const initial=trainer.initialState();
  const log=run(initial,'demo-menu','newer','enter');
  assert.deepEqual(view(log).lines,['AC restored','15/06 09:48']);
  assert.equal(view(run(log,'older')).current,'AC trouble');
  assert.deepEqual(view(run(log,'older')).indicators,view(initial).indicators);
  assert.equal(run(log,'inert-part','digit-2',null),log);
});

test('Air Grand Master Full and Quick walk-test results intentionally differ',()=>{
  const initial=trainer.initialState();
  const menu=run(initial,'practice-role:grand','newer','newer','enter','enter');
  const full=run(menu,'enter','demo-air-zone-2','enter');
  assert.deepEqual(view(full).display,['Full test results','Zone 02 · Hall','PIR']);
  const quick=run(menu,'newer','enter','demo-air-zone-1','back');
  assert.deepEqual(view(quick).display,['Quick test results','Zone 02 · Hall']);
  assert.match(view(run(quick,'newer')).current,/Zone 03/);
  assert.equal(run(initial,'demo-menu','newer','newer','enter').screen,'events');
});

test('Air Installer learns only one fictional spare, with Delete recognition only',()=>{
  const installer=run(trainer.initialState(),'practice-role:installer');
  const learned=run(installer,'enter','enter','newer','enter','enter','enter','enter','enter','demo-air-rf');
  assert.equal(learned.spare,true);
  assert.match(view(learned).current,/Allocated · Demo PIR/);
  const deletion=run(installer,'enter','enter','newer','newer','enter');
  assert.equal(view(deletion).current,'Recognition only');
  assert.equal(run(deletion,'enter'),deletion);
});
