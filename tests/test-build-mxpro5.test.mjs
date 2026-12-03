import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/mxpro5.mjs';

const simulate = (starting, ...keys) => keys.reduce(trainer.press, starting);
const enterFaults = ['menu', 'enter', 'right', 'enter'];
const enterLog = ['menu','enter','down','down','enter','down','right','enter'];

test('MxPro 5 lists a simulated fault and allows viewing its point without mutation', () => {
  const initial = trainer.initialState();
  assert.equal(trainer.view(initial).indicators.find(({label})=>label==='Fault').active,true);
  assert.equal(trainer.view(initial).indicators.find(({label})=>label==='Fire').active,false);
  const faults = simulate(initial, ...enterFaults);
  assert.equal(trainer.view(faults).title, 'Zones in Fault');
  const detail = simulate(faults,'down','right','right');
  assert.equal(trainer.view(detail).title, 'Point detail · Zone 0012');
  assert.match(trainer.view(detail).lines.join(' '), /LOOP 2\s+ADDRESS 031/);
  assert.equal(trainer.view(simulate(detail,'esc','esc','esc')).title,'View Menu 1');
  assert.equal(trainer.view(simulate(initial,'right','esc')).title,trainer.view(initial).title);
  assert.equal(initial.screen,'home');
});

test('MxPro 5 event history opens newest first; fire-only filters out device faults', () => {
  const options = simulate(trainer.initialState(), ...enterLog);
  assert.equal(trainer.view(options).title,'View Log');
  const all = trainer.press(options,'enter');
  assert.match(trainer.view(all).lines[0],/0104/);
  assert.match(trainer.view(trainer.press(all,'down')).lines[0],/0103/);
  assert.deepEqual(trainer.view(trainer.press(all,'up')),trainer.view(all));
  const fires = simulate(options,'down','enter');
  assert.equal(trainer.view(fires).title,'View Fire Events');
  assert.match(trainer.view(fires).lines.slice(0,2).join(' '),/0102.+FIRE ALARM/);
  assert.match(trainer.view(simulate(fires,'down','down','down')).lines[0],/0101/);
  assert.equal(trainer.view(trainer.press(fires,'esc')).title,'View Menu 2');
  const counter = simulate(options,'down','down','enter');
  assert.equal(trainer.view(counter).title,'View Alarm Counter');
  assert.equal(trainer.view(counter).lines[0], '0000000002');
  assert.deepEqual(trainer.view(trainer.press(counter,'enter')),trainer.view(counter));
  assert.equal(trainer.view(trainer.press(counter,'esc')).title,'View Menu 2');
});

test('MxPro 5 keeps undocumented controls outside the training scope', () => {
  const viewMenu = simulate(trainer.initialState(),'menu','enter');
  const reference = simulate(trainer.initialState(),'menu','right','enter');
  assert.equal(trainer.view(reference).title,'Level 2 Menu');
  assert.match(trainer.view(reference).note,/reference only/i);
  assert.equal(trainer.view(trainer.press(viewMenu,'enter')).title,'View Menu 1');
  for (const unsupported of ['reset','mute','silence','disable','network','configure','2']) {
    assert.equal(trainer.press(viewMenu,unsupported),viewMenu);
  }
  assert.ok(trainer.workflows.every(({pdfPage})=>(pdfPage>=14&&pdfPage<=25)||pdfPage===33));
});


test('Level 2 and both View pages match the UK menu shapes and cursor movement', () => {
  const main = trainer.press(trainer.initialState(),'menu');
  assert.deepEqual(trainer.view(main).matrix,[
    ['VIEW','DISABLE','ENABLE'],['TEST','DELAY','TOOLS'],[null,'STATUS',null],
  ]);
  const marked=simulate(main,'right','down');
  assert.deepEqual(trainer.view(marked).selected,[1,1]);
  assert.deepEqual(trainer.view(simulate(main,'enter','down','down','enter')).matrix,[
    ['PANEL','NETWORK','WARNINGS'],['SUPERVISORY','LOG',null],[null,'Next Menu',null],
  ]);
});

test('read-only input zone selection supports numbers, cancel and point details', () => {
  const inputs=simulate(trainer.initialState(),'menu','enter','down','right','enter');
  assert.equal(trainer.view(inputs).title,'Inputs');
  let choice=simulate(inputs,'digit-2','digit-0');
  assert.ok(trainer.view(choice).lines.includes('# 20'));
  assert.deepEqual(trainer.view(trainer.press(choice,'esc')),trainer.view(inputs));
  choice=simulate(choice,'enter','right');
  assert.equal(trainer.view(choice).title,'Inputs in Zone 0020');
  assert.match(trainer.view(choice).lines.join(' '),/Lobby detector/);
  assert.equal(trainer.view(simulate(inputs,'digit-4','enter')).title,'Inputs');
});

test('Panel lists four-loop controller diagnostics and distinguishes software from network', () => {
  const panel = simulate(trainer.initialState(),'menu','enter','down','down','enter','enter');
  assert.equal(trainer.view(panel).title,'Panel Information');
  const local = simulate(panel,'enter',...Array(20).fill('down'));
  assert.match(trainer.view(local).lines.join(' '),/Loop 4 V.In/);
  assert.equal(trainer.view(trainer.press(local,'esc')).title,'View Menu 2');
  const software=simulate(panel,'right','enter','enter');
  assert.match(trainer.view(software).lines.join(' '),/PROGRAM ID/);
  const other=simulate(panel,'down','enter','down','right');
  assert.equal(trainer.view(other).title,'Network Panel Circuits');
  const network=simulate(trainer.initialState(),'menu','enter','down','down','enter','right','enter');
  assert.equal(trainer.press(network,'digit-0'),network);
});

test('number keys select an existing log entry without changing simulated history', () => {
  const events=simulate(trainer.initialState(),...enterLog,'enter');
  const chosen=simulate(events,'digit-1','digit-0','digit-1','enter');
  assert.match(trainer.view(chosen).lines[0],/0101/);
  assert.match(trainer.view(events).lines[0],/0104/);
});

test('back highlights the software or network entry the learner just left',()=>{
  const panel=simulate(trainer.initialState(),'menu','enter','down','down','enter','enter');
  const software=simulate(panel,'right','enter','right','enter','esc');
  assert.deepEqual(trainer.view(software).selected,[0,1]);
  const parent=trainer.press(software,'esc');
  assert.equal(trainer.view(parent).title,'Panel Information');
  assert.deepEqual(trainer.view(parent).selected,[0,1]);
  const nodeMenu=simulate(panel,'down','enter','esc');
  assert.deepEqual(trainer.view(nodeMenu).selected,[1,0]);
  const fromNetwork=simulate(panel,'esc','right','enter','esc');
  assert.deepEqual(trainer.view(fromNetwork).selected,[0,1]);
});

test('Level 1 has no test or loop routes; the selector opens real menus',()=>{
  const s=simulate(trainer.initialState(),'practice-role:al1');
  assert.deepEqual(trainer.view(s).matrix,[['ENABLE CONTROLS','VIEW'],['LED-TEST','STATUS']]);
  assert.equal(simulate(s,'sample-detector','demo-loop-spare').wireSpare,false);
  assert.equal(simulate(s,'right','enter').screen,'view1');
  assert.equal(simulate(s,'practice-role:al3').screen,'commission1');
});

test('authorised walk test toggles selected zone and Finish clears flags',()=>{
  const testState=simulate(trainer.initialState(),'menu','down','enter','enter','enter','enter','sample-detector');
  assert.deepEqual(testState.onTest,[0]);
  assert.deepEqual(testState.struck,[0]);
  assert.match(trainer.view(testState).lines[1],/IN TEST !/);
  assert.equal(trainer.view(testState).indicators.find(i=>i.label==='Test').active,true);
  const complete=simulate(testState,'esc','enter');
  assert.equal(trainer.view(complete).indicators.find(i=>i.label==='Test').active,false);
  assert.equal(complete.struck.length,0);
  assert.equal(simulate(testState,'practice-role:al1').onTest.length,0);
});

test('Level 3 Auto Learn accepts and deletes only the fictional spare',()=>{
  const root=simulate(trainer.initialState(),'practice-role:al3','enter','enter','demo-loop-spare','right','enter');
  assert.equal(root.screen,'learnNew');
  assert.equal(simulate(root,'down','enter').storedSpare,false);
  const learned=simulate(root,'enter');
  assert.equal(learned.storedSpare,true);
  const listed=simulate(learned,'esc','enter');
  assert.ok(trainer.view(listed).lines.some(x=>x.includes('015.0')));
  const missing=simulate(learned,'esc','demo-loop-spare','right','enter');
  assert.equal(simulate(missing,'enter').storedSpare,true);
  const deleted=simulate(missing,'down','enter','esc','enter');
  assert.equal(deleted.storedSpare,false);
  assert.deepEqual(trainer.view(deleted).lines,['[014.0 SMOKE]','Bench area detector']);
});
