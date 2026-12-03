import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/comelit-ipnvr125a.mjs';

const start=()=>trainer.initialState();
const show=(key)=>trainer.view(trainer.press(start(),key));
test('exact IPNVR125A fascia and manufacturer guide with only simulation controls',()=>{
  assert.equal(trainer.category,'CCTV');
  assert.equal(trainer.packId,'comelit-cctv');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/MT_IPNVR_100_EN_9ED/);
  assert.deepEqual(trainer.workflows.map(x=>x.pdfPage),[7,10,43,33,34,34]);
  assert.ok(trainer.controls.every(x=>x.demo===true));
  assert.match(trainer.view(start()).lines.join(' '),/POWER and LINK/);
});
test('main-type filters select matching fictional records and reset on reopening',()=>{
  const log=trainer.press(start(),'device-log');
  assert.match(trainer.view(log).lines.join(' '),/4 sample records/);
  const exception=trainer.press(log,'exception');
  assert.match(trainer.view(exception).lines.join(' '),/2 sample records/);
  assert.ok(trainer.view(exception).lines.slice(2).every(line=>line.includes('Exception')));
  assert.equal(log.filter,'all');
  assert.equal(trainer.press(exception,'device-log').filter,'all');
  for(const key of ['alarm','operation']){
    assert.match(trainer.view(trainer.press(log,key)).lines.join(' '),/1 sample records/);
  }
  assert.equal(trainer.press(exception,'export'),exception);
});
test('stream and disk statuses are fictional read-only snapshots',()=>{
  assert.match(show('stream').lines.join(' '),/Main Stream · Sub Stream/);
  assert.match(show('storage').lines.join(' '),/Capacity: 500,000 MB.*Free Space: 122,880 MB/);
  const disk=trainer.press(start(),'storage');
  assert.equal(trainer.press(disk,'format'),disk);
  assert.equal(trainer.press(disk,'login'),disk);
});


const run=(state,...keys)=>keys.reduce((s,k)=>trainer.press(Object.freeze(s),k),state);
test('Search applies the distinct Main Type, Sub Type and inclusive time range',()=>{
  const log=run(start(),'device-log');
  assert.equal(trainer.fascia,'comelit-ipnvr125a-rack');
  const pending=run(log,'type=exception','sub=video','from=2026-09-12T14:20','to=2026-09-12T14:32');
  assert.equal(trainer.view(pending).rows.length,4);
  const searched=run(pending,'search');
  assert.deepEqual(trainer.view(searched).rows.map(x=>[x.sub,x.channel]),[['Video lost',2]]);
  assert.equal(run(searched,'row=one'),searched);
  const selected=run(searched,'row=four');
  assert.match(trainer.view(selected).current,/Channel 2/);
  assert.equal(run(selected,'search').row,null);
  assert.equal(run(searched,'type=operation').sub,'all');
});

test('empty or reversed ranges do not mutate the sample log',()=>{
  const initial=run(start(),'device-log');
  const wrong=run(initial,'from=2026-09-12T14:30','to=2026-09-12T14:20','search');
  assert.equal(trainer.view(wrong).rows.length,0);
  assert.match(trainer.view(wrong).error,/From must be/);
  const empty=run(initial,'from=2026-09-12T23:00','search');
  assert.equal(trainer.view(empty).error,'');
  assert.equal(trainer.view(empty).rows.length,0);
  assert.equal(run(empty,'from=bad','setup','restart','export','reset'),empty);
  assert.equal(trainer.view(run(wrong,'device-log')).rows.length,4);
});

test('IPNVR125A Administrator adds and deletes only a selected fictional camera',()=>{
  const go=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  assert.equal(go('channels').screen,'overview');
  const draft=go('practice-role:admin','channels','ipc-search','ipc-found-select');
  assert.equal(trainer.view(draft).channelEditor.camera,false);
  const saved=trainer.press(draft,'ipc-save');
  assert.equal(trainer.view(saved).channelEditor.camera,true);
  assert.equal(trainer.press(saved,'ipc-delete'),saved);
  const cleared=['ipc-channel-select','ipc-delete'].reduce(trainer.press,saved);
  assert.equal(trainer.view(cleared).channelEditor.camera,false);
});
