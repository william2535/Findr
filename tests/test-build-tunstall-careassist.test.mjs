import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/tunstall-careassist.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('UK CareAssist scrolls through already recorded fictional events and fields',()=>{
  const state=run('demo-history','select');
  assert.match(t.view(state).lines[0],/001\/004 \(Cleared\)/);
  assert.match(t.view(t.press(state,'right')).lines[0],/002\/004 \(Raised\)/);
  assert.equal(t.view(t.press(state,'demo-next-field')).lines[1],'Demo lounge');
  const last=run('demo-history','select','right','right','right');
  assert.equal(t.press(last,'right'),last);
  assert.deepEqual(t.press(last,'demo-close-history'),t.initialState());
});
test('CareAssist offers no export, local acknowledgement, or device control',()=>{
  const display=run('demo-history','down');
  assert.equal(t.view(display).current,'Send to PC');
  assert.equal(t.press(display,'select'),display);
  assert.equal(t.controlAvailable(display,'demo-next-field'),false);
  const record=run('demo-history','select');
  for(const key of ['ack','clear','power','reset-hardware','send-to-pc'])
    assert.equal(t.press(record,key),record);
});
