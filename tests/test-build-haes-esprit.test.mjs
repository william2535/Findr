import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/haes-esprit.mjs';

const active=screen=>screen.indicators.filter(led=>led.active).map(led=>led.label);
const start=()=>trainer.initialState();
const example=key=>trainer.view(trainer.press(start(),key));

test('uses the Esprit Apollo fascia and correct manufacturer edition, not sibling variants',()=>{
  assert.equal(trainer.id,'haes-esprit');
  assert.equal(trainer.image,'haes-esprit-apollo.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/UI-EAP-01 Issue 1.2/);
  assert.deepEqual([...new Set(trainer.workflows.map(w=>w.pdfPage))],[42,1,36,70,78,80,28,32]);
  assert.deepEqual(active(trainer.view(start())),['Supply Healthy']);
  assert.equal(trainer.view(start()).indicators.filter(led=>led.label.startsWith('Zone ')).length,18);
});

test('first and latest fire locations match only their active zone indicators',()=>{
  assert.deepEqual(active(example('one-zone')),['Supply Healthy','General Fire','Zone 2']);
  const multiple=example('two-zones');
  assert.deepEqual(active(multiple),['Supply Healthy','General Fire','Zone 2','Zone 7']);
  assert.match(multiple.lines.join(' '),/First alarm: Zone 2.*Latest alarm: Zone 7/);
});

test('fault list scrolling remains read-only and clamped; unsupported physical controls are ignored',()=>{
  const state=trainer.press(start(),'faults');
  assert.equal(trainer.press(state,'up'),state);
  const moved=trainer.press(state,'right');
  assert.equal(moved.cursor,1);
  assert.equal(state.cursor,0);
  assert.match(trainer.view(moved).lines.join(' '),/2 of 2/);
  assert.equal(trainer.press(moved,'down'),moved);
  assert.equal(trainer.press(moved,'reset'),moved);
  assert.equal(trainer.press(moved,'left').cursor,0);
  assert.deepEqual(active(trainer.view(state)),active(trainer.view(moved)));
  assert.deepEqual(active(example('power')),['Supply Healthy','General Fault','Power Supply Fault']);
});


const run=(...keys)=>keys.reduce(trainer.press,start());
const report=['open-report','right','right','enter'];

test('main icons and Report history selection follow the documented keys',()=>{
  const main=run('open-report');
  assert.deepEqual(trainer.view(main).lines,['User','Config','Report','Eng']);
  assert.equal(trainer.press(main,'up'),main);
  const history=run(...report,'right','right','right','enter','down');
  assert.equal(trainer.view(history).current,'0041 : BATTERY MISSING');
  const stamp=trainer.press(history,'enter');
  assert.match(trainer.view(stamp).lines[0],/0041 : 03-DEC-26 09:12:48/);
  assert.equal(trainer.view(trainer.press(stamp,'return')).current,'History');
});

test('current fault report follows the chosen scenario and returns to Main Menu',()=>{
  const faults=run('faults',...report,'enter','right','enter');
  assert.match(trainer.view(faults).lines[0],/F 2/);
  assert.equal(trainer.view(trainer.press(faults,'return')).current,'Report');
  const normal=run(...report,'enter','right','enter');
  assert.match(trainer.view(normal).lines[0],/F 0/);
  assert.deepEqual(active(trainer.view(faults)),['Supply Healthy','General Fault','Power Supply Fault']);
});

test('version and counter views are read-only and never simulate access',()=>{
  const config=run('open-report','right','enter');
  assert.equal(trainer.view(config).current,'Config');
  assert.match(trainer.view(config).note,/recognition only/);
  const versions=run(...report,'right','right','enter');
  assert.match(trainer.view(versions).lines[0],/DISPLAY VER/);
  const counter=run(...report,'right','right','right','right','enter');
  for(const key of ['enter','access','reset','clear-count']) assert.equal(trainer.press(counter,key),counter);
});

test('Esprit Apollo needs separate zone selection and silent activation in authorised user mode',()=>{
  const use=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  const denied=use('open-report','enter');
  assert.equal(denied.role,'al1');
  assert.equal(denied.page,'main');
  const active=use('practice-role:al2','enter','right','enter','right','enter','enter','enter','return','left','enter','right','right','enter','demo-haes-detector');
  assert.equal(active.walkOn,true);
  assert.deepEqual(active.tested,[1]);
  const stopped=['left','left','enter'].reduce(trainer.press,active);
  assert.equal(stopped.walkOn,false);
  assert.deepEqual(stopped.tested,[]);
  assert.equal(trainer.view(stopped).indicators.find(i=>i.label==='Test Mode').active,false);
});

test('Esprit Apollo Engineer Learn gives recognition only and does not modify devices',()=>{
  const learn=['practice-role:al3','enter','enter'].reduce(trainer.press,trainer.initialState());
  assert.equal(trainer.view(learn).title,'Learn Panel');
  assert.equal(trainer.press(learn,'enter'),learn);
});
