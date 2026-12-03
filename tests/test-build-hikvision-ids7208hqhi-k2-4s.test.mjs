import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/hikvision-ids7208hqhi-k2-4s.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('Hikvision synthetic playback changes with channel, date and timeline',()=>{
  assert.equal(t.view(run('playback')).segments.length,2);
  assert.equal(t.view(run('playback','clip-0')).hasFrame,true);
  assert.equal(t.view(run('playback','pick-minute:629')).hasFrame,false);
  assert.equal(t.view(run('playback','pick-channel:3')).segments.length,0);
  assert.equal(t.view(run('playback','pick-channel:3','pick-day:02','clip-1')).at,'10:45');
});
test('Hikvision synthetic playback does not change settings, log in, or export',()=>{
  const s=run('playback');
  for(const key of ['export','delete-recording','network','login','pick-minute:1000','pick-day:01','pick-channel:8'])
    assert.equal(t.press(s,key),s,key);
});
