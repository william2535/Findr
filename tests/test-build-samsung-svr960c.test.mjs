import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/samsung-svr960c.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
const setup=()=>go(t.initialState(),'search','down','down','down','enter');
test('SVR-960C front Search runs only the documented synthetic Thumbnail exercise',()=>{
 const start=t.initialState();
 assert.equal(go(start,'enter'),start);
 assert.equal(t.view(go(start,'search','enter')).title,'Search');
 const settings=setup();
 assert.equal(t.view(settings).title,'Thumbnail');
 const results=go(settings,'search');
 assert.equal(t.view(results).frames.length,16);
 const clip=go(results,'right','down','enter');
 assert.equal(t.view(clip).time,'08:12:05');
 assert.equal(t.view(clip).title,'Sample playback');
 assert.equal(t.view(go(clip,'func')).title,'Thumbnail');
 assert.equal(go(clip,'copy','record','power'),clip);
});
test('SVR-960C thumbnail fixture honours edited channel, start time and spacing',()=>{
 const settings=go(setup(),'enter','up','enter','down','enter','right','right','up','enter','down','enter','up','enter');
 assert.equal(settings.channel,2);
 assert.equal(settings.min,13);
 assert.equal(settings.interval,2);
 const playback=go(settings,'search','thumbnail-15');
 assert.equal(playback.result,15);
 assert.equal(t.view(playback).time,'08:13:30');
});
