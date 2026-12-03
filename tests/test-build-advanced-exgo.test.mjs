import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/advanced-exgo.mjs';

const demo = (...keys) => keys.reduce(trainer.press,trainer.initialState());

test('ExGo read-only recognition compares normal and fault samples',() => {
  const initial=trainer.initialState();
  assert.equal(trainer.view(initial).lines[0],'SYSTEM NORMAL');
  assert.deepEqual(trainer.view(initial).indicators.map(i=>i.active),[true,false,false]);
  assert.match(trainer.view(demo('answer-normal')).note,/^Correct/);
  const fault = demo('next-sample');
  assert.equal(trainer.view(fault).lines[0],'1 of 1 conditions:');
  assert.match(trainer.view(fault).lines[1],/DETECTION ZONE 1/);
  assert.deepEqual(trainer.view(fault).indicators.map(i=>i.active),[true,true,false]);
  assert.match(trainer.view(trainer.press(fault,'answer-normal')).note,/^Look again/);
  assert.match(trainer.view(trainer.press(fault,'answer-fault')).note,/^Correct/);
  assert.deepEqual(trainer.view(fault).lines,trainer.view(trainer.press(fault,'answer-fault')).lines);
});

test('ExGo condition scroll is bounded; scenario navigation does not change panel settings',() => {
  const two = demo('next-sample','next-sample');
  assert.match(trainer.view(two).lines[0],/1 of 2/);
  const next = trainer.press(two,'down');
  assert.match(trainer.view(next).lines[0],/2 of 2/);
  assert.match(trainer.view(next).lines[1],/DETECTION ZONE 3/);
  assert.equal(trainer.press(next,'down'),next);
  assert.deepEqual(trainer.press(next,'up'),two);
  assert.deepEqual(trainer.press(next,'next-sample'),trainer.initialState());
});

test('ExGo scope exposes no safety, programming, or release controls',() => {
  const state=trainer.initialState();
  for (const key of ['release','abort','hold','reset','mute','disable','menu','program','1']) {
    assert.equal(trainer.press(state,key),state);
  }
  assert.deepEqual(trainer.controls.filter(k=>!k.demo).map(k=>k.id),['up','down']);
  assert.match(trainer.source.title,/680-148.*Rev 02/);
  assert.deepEqual(trainer.workflows.map(w=>w.pdfPage),[5,11,14]);
});


test('ExGo sample fault history is bounded, newest first and does not modify the status exercise',()=>{
  const fault=demo('next-sample');
  const history=trainer.press(fault,'history-open');
  assert.equal(trainer.fascia,'advanced-exgo-readonly');
  assert.match(trainer.view(history).current,/3\/3.*ZONE 3/);
  const older=trainer.press(history,'up');
  assert.match(trainer.view(older).current,/2\/3.*ZONE 2/);
  assert.equal(trainer.press(history,'down'),history);
  assert.deepEqual(trainer.view(history).indicators,trainer.view(fault).indicators);
  assert.deepEqual(trainer.press(older,'history-back'),fault);
  for(const key of ['release','abort','hold','reset','mute','disable','menu','program','1','enter']){
    assert.equal(trainer.press(older,key),older);
  }
});
