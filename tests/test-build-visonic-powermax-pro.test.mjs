import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/visonic-powermax-pro.mjs';
const go=(s,...keys)=>keys.reduce(t.press,s);
test('PowerMax Pro displays the status clock before cycling fictional trouble records',()=>{
 const start=t.initialState();
 assert.equal(go(start,'info'),start);
 const troubled=go(start,'demo-trouble');
 assert.equal(t.view(troubled).title,'READY TRBL');
 const clock=go(troubled,'info');
 assert.equal(t.view(clock).title,'READY 10:45');
 const first=go(clock,'info'), second=go(first,'info');
 assert.deepEqual(t.view(first).lines,['Z09 LOW BATT','DEMO STUDY']);
 assert.deepEqual(t.view(second).lines,['Z16 LOW BATT','DEMO LANDING']);
 assert.deepEqual(go(second,'info'),troubled);
 assert.equal(t.view(second).indicators.find(i=>i.label==='Trouble').active,true);
});
test('PowerMax Pro trouble exercise never clears or configures equipment',()=>{
 const s=go(t.initialState(),'demo-trouble','info','info');
 assert.equal(go(s,'installer','disarm','set','bypass','delete'),s);
 const reset=go(s,'demo-normal');
 assert.deepEqual(reset,t.initialState());
 assert.equal(t.view(reset).indicators.find(i=>i.label==='Trouble').active,false);
});
