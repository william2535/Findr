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
  assert.deepEqual(trainer.workflows.map(x=>x.pdfPage),[43,33,34,34]);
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
