import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/axis-s3008-mk-ii.mjs';
const run=(s,...k)=>k.reduce(t.press,s);
test('Axis Edge finds continuous, no recording, then motion on a fictional date',()=>{
 const original=t.initialState(), s=run(original,'playback','date-14');
 assert.equal(t.view(s).clip.type,'Continuous');
 const gap=run(s,'seek-4');
 assert.equal(t.view(gap).clip,undefined);
 const motion=run(gap,'next');
 assert.equal(t.view(motion).clip.type,'Motion');
 assert.equal(t.view(run(motion,'step-forward')).timeLabel,'09:15:06.5');
 assert.equal(t.view(run(motion,'previous')).clip.type,'Continuous');
 const e=run(s,'date-15','next','toggle','step-forward');
 assert.equal(t.view(e).title,'No sample recordings');assert.equal(e.time,0);
});
test('Axis Edge has bounded playback and never exports a recording',()=>{
 const s=run(t.initialState(),'playback','seek-14','speed-two','toggle','tick');
 assert.equal(s.time,15);assert.equal(s.playing,false);
 assert.equal(run(s,'export','login','cloud'),s);
 assert.equal(run(s,'toggle').time,0);
 assert.equal(run(s,'toggle','overview','tick').playing,false);
});
