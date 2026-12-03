import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/simplex-4100es.mjs';
const run=(...keys)=>keys.reduce(t.press,t.initialState());
test('Simplex color touchscreen shows fictional category totals separately',()=>{
  assert.deepEqual(t.view(run('demo-events')).counters,[['FIRE',0],['PRI2',0],['SUPV',1],['TRBL',2]]);
  assert.deepEqual(t.view(run('demo-normal')).counters,[['FIRE',0],['PRI2',0],['SUPV',0],['TRBL',0]]);
});
test('Simplex menu references do not change sample events or operate any controls',()=>{
  const menu=run('demo-events','menu','reference-3');
  assert.equal(t.view(menu).current,'Trouble Log');
  assert.match(t.view(menu).note,/reference label/);
  for(const key of ['ack','reset','evacuate','bypass','panel-setup'])assert.equal(t.press(menu,key),menu);
  assert.equal(t.view(t.press(menu,'home')).title,'Sample activity');
});
