import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/bosch-avenar-panel-8000.mjs';
const go=(s,...ks)=>ks.reduce(t.press,s);
test('AVENAR event type draft does not change the history until Show',()=>{
 const filter=go(t.initialState(),'maintenance','history','types');
 assert.equal(go(filter,'show'),filter);
 const pending=go(filter,'kind-fault');assert.equal(t.view(pending).current,'Fault');
 const results=go(pending,'show');
 assert.deepEqual(t.view(results).rows.map(r=>r.id),['002','004']);
 assert.equal(go(results,'clear-log','delete','print','walk-test'),results);
 const full=go(results,'change','all');
 assert.deepEqual(t.view(full).rows.map(r=>r.id),['001','002','003','004']);
});
