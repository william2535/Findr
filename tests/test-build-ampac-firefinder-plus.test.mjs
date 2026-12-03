import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/ampac-firefinder-plus-en54.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('FireFinder PLUS documented log subset is fictional and immutable',()=>{
  const initial=t.initialState();
  assert.equal(go(initial,'digit-5','clear','enable','reset'),initial);
  for(const [key,name] of [['digit-0','ALARM'],['digit-1','FAULT'],['digit-3','SYSTEM']]){
   const log=go(initial,key);
   assert.equal(t.view(log).title,name+' LOG');assert.equal(go(log,'previous'),log);
   const next=go(log,'next');assert.notEqual(t.view(log).current,t.view(next).current);
   assert.equal(go(next,'next'),next);assert.deepEqual(go(next,'previous'),log);
   assert.deepEqual(go(next,'back'),initial);
  }
});
