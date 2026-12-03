import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/paxton10-video-playback.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('Paxton10 date selection, timeline and sample playback use the same timestamp',()=>{
 assert.equal(t.view(run()).title,'No recording at this time');
 assert.equal(t.view(run('seek-motion')).time,'15:00:22');
 assert.equal(t.view(run('choose-date','date-1','seek-motion','speed','tick')).time,'15:00:14');
 assert.equal(t.view(run('seek-motion','rewind-15')).title,'No recording at this time');
 assert.equal(t.view(run('scrub-44','toggle-play','tick')).playing,false);
 assert.equal(t.view(run('choose-date','date-1','scrub-50')).title,'Recorded video');
});
test('No live camera, export or configuration operations exist',()=>{
 for(const s of [run(),run('seek-motion'),run('choose-date')]){
  for(const k of ['live','login','camera-connect','export','delete','unlock','configure','device','scrub-91'])assert.strictEqual(t.press(s,k),s);
 }
});
