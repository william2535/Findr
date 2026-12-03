import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/dedicated-micros-digital-sprite-2.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('Sprite 2 Review shows every synthetic frame and Pause steps one frame',()=>{
 const s=t.initialState();
 const play=go(s,'play','tick');assert.equal(play.frame,2);
 const review=go(play,'play','tick');assert.equal(review.mode,'review');assert.equal(review.frame,3);
 const pause=go(review,'pause');assert.equal(go(pause,'tick'),pause);
 assert.equal(go(pause,'forward').frame,4);
 assert.equal(go(pause,'rewind').frame,2);
 assert.deepEqual(go(pause,'mode'),s);
});
test('Sprite 2 transport caps speed and stops at final fixture frame',()=>{
 const speed=go(t.initialState(),'play','forward','forward','forward','forward');
 assert.equal(speed.speed,3);assert.equal(go(speed,'tick').frame,4);
 const last=go(speed,...Array(12).fill('tick'));
 assert.equal(last.frame,23);assert.equal(last.mode,'paused');
 assert.equal(go(last,'record','copy','export'),last);
});
