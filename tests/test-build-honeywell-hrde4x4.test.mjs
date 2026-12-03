import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/honeywell-hrde4x4.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('Honeywell timeline walks date, hour, channel and marked sample times',()=>{
 const init=t.initialState();
 const minute=go(init,'search','down','sel','sel','sel');
 assert.equal(t.view(minute).title,'Timeline Search · 60 minute');
 assert.deepEqual(t.view(minute).markers,[true,true,false,false]);
 const clip=go(minute,'sel');assert.equal(t.view(clip).title,'Sample Playback');
 assert.equal(go(clip,'record','archive','copy'),clip);
 const missed=go(minute,'right','right','sel');assert.equal(t.view(missed).title,'No sample clip');
 const filtered=go(minute,'down');assert.equal(t.view(filtered).channel,'1');
 assert.deepEqual(t.view(filtered).markers,[true,false,false,false]);
});
