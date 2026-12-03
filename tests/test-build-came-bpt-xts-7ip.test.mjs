import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/came-bpt-xts-7ip.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('CAME XTS7IP shows missed calls and returns to the exact source of the sample clip',()=>{
 const home=t.initialState(),calls=go(home,'calls');
 assert.equal(t.view(calls).missed,2);
 assert.equal(t.view(calls).calls.filter(r=>r.clip).length,1);
 const clip=go(calls,'play-sample');
 assert.equal(clip.from,'calls');
 assert.equal(go(clip,'back').screen,'calls');
 assert.equal(go(home,'recordings','play-sample','back').screen,'recordings');
 assert.equal(go(clip,'unlock','delete','call-contact'),clip);
});
test('CAME XTS7IP synthetic clips pause, finish and return safely',()=>{
 const home=t.initialState(),play=go(home,'recordings','play-sample');
 assert.equal(t.view(go(play,'tick','tick')).frame,2);
 const paused=go(play,'toggle','tick');
 assert.equal(paused.frame,0);
 const ended=go(play,...Array(11).fill('tick'));
 assert.equal(ended.playing,false);
 assert.equal(ended.frame,8);
 assert.equal(go(ended,'toggle').frame,0);
 assert.deepEqual(go(play,'home','tick'),{...home,watched:true});
});
