import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/eaton-cf3000.mjs';
const run=(s,...keys)=>keys.reduce((a,key)=>trainer.press(Object.freeze(a),key),s);

test('CF3000 is the UK touchscreen, with first and last sample faults',()=>{
  const initial=trainer.initialState();
  assert.equal(trainer.packId,'eaton-cooper-fire');
  assert.equal(trainer.fascia,'eaton-cf3000-touch');
  assert.equal(trainer.view(initial).title,'System Healthy');
  const faults=run(initial,'show-faults');
  assert.deepEqual(trainer.view(faults).lines,['First event: Demo north lobby','Last event: Demo store room']);
  const first=run(faults,'faults-tab');
  assert.equal(trainer.view(first).selected.zone,4);
  const last=run(first,'down');
  assert.equal(trainer.view(last).selected.zone,7);
  assert.deepEqual(run(last,'down'),last);
  assert.equal(run(last,'row-latest'),last);
  assert.deepEqual(run(last,'healthy'),initial);
});

test('CF3000 sample log sorts and filters without changing the panel state',()=>{
  const initial=trainer.initialState(), log=run(initial,'open-log');
  assert.equal(trainer.view(log).selected.time,'10:19');
  assert.equal(trainer.view(run(log,'oldest')).selected.time,'10:00');
  const filtered=run(log,'fault','oldest');
  assert.equal(trainer.view(filtered).rows.length,2);
  assert.equal(trainer.view(filtered).selected.zone,4);
  assert.equal(trainer.view(run(filtered,'newest')).selected.zone,7);
  assert.equal(trainer.view(run(filtered,'restore')).rows.length,1);
  assert.equal(trainer.view(run(filtered,'restore')).selected.type,'Restore');
  assert.deepEqual(trainer.view(log).indicators,trainer.view(initial).indicators);
  assert.equal(run(log,'reset','silence','disable','erase','program','supervisor','inert-code'),log);
});
