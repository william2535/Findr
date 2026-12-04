import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as t} from '../public/app/test-builds/tdsi-gardis-archived-events.mjs';
const run=(...k)=>k.reduce(t.press,t.initialState());
test('GARDiS offline archive requires Get events and filters date, time, category and keyword',()=>{
 assert.equal(t.view(run('archive')).rows.length,0);
 assert.equal(t.view(run('archive','get')).rows.length,4);
 assert.equal(t.view(run('archive','field:term:Lobby','add-term','get')).rows.length,2);
 assert.equal(t.view(run('archive','field:term:Lobby','add-term','type-0','get')).rows.length,1);
 assert.equal(t.view(run('archive','field:from:2026-12-02','field:to:2026-12-02','field:fromTime:11:00','get')).rows.length,1);
 assert.equal(t.view(run('archive','get','clear-filters')).rows.length,0);
});
test('Offline archive has no credentials or controls other than sample filtering',()=>{
 for(const s of [run(),run('archive'),run('archive','get')])
  for(const k of ['login','connect','unlock','door','print','export','live','card','download','settings'])assert.strictEqual(t.press(s,k),s);
});
