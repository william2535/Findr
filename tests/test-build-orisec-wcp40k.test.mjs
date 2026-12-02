import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/orisec-wcp40k.mjs';
const press=(state,...keys)=>keys.reduce((current,key)=>trainer.press(current,key),state);
const view=state=>trainer.view(state);

test('Orisec W-CP-40K uses one manual-backed colour indicator per illustrative condition',()=>{
  const idle=trainer.initialState();
  assert.deepEqual(view(idle).indicators,[{label:'Status (blue)',active:true,color:'blue'}]);
  assert.equal(view(press(idle,'ready')).indicators[0].color,'green');
  assert.equal(view(press(idle,'active')).indicators[0].color,'yellow');
  assert.strictEqual(press(idle,'1','enter','constructor'),idle);
  assert.ok(trainer.workflows.some(x=>x.pdfPage===7));
  assert.ok(trainer.workflows.some(x=>x.pdfPage===10));
});
test('W-CP-40K authorised read-only log uses arrows to browse and filter fixture records',()=>{
  const idle=trainer.initialState(), log=press(idle,'open-log');
  assert.equal(view(log).title,'Zone 02 Fault Restore');
  const older=press(log,'up');
  assert.equal(view(older).title,'Zone 02 Fault Alarm');
  assert.equal(view(press(older,'down')).title,view(log).title);
  const faults=press(log,'right','right','right');
  assert.equal(view(faults).title,'Zone 02 Fault Alarm');
  assert.match(view(faults).lines.at(-1),/^Faults/);
  assert.equal(view(press(faults,'up')).title,view(faults).title);
  const empty=press(faults,'right');
  assert.equal(view(empty).title,'No sample records');
  assert.equal(view(press(empty,'left')).title,view(faults).title);
  assert.deepEqual(press(empty,'back'),idle);
  assert.ok(trainer.workflows.some(x=>x.pdfPage===26));
});
