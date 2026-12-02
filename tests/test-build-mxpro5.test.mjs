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
  const reference = trainer.press(viewMenu,'enter');
  assert.equal(trainer.view(reference).title,'View Menu 1');
  assert.match(trainer.view(reference).note,/reference only/i);
  for (const unsupported of ['reset','mute','silence','disable','network','configure','2']) {
    assert.equal(trainer.press(viewMenu,unsupported),viewMenu);
  }
  assert.ok(trainer.workflows.every(({pdfPage})=>pdfPage>=14&&pdfPage<=25));
});
