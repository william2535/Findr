import assert from 'node:assert/strict';
import {test} from 'node:test';
import {trainer} from '../public/app/test-builds/bosch-avenar-panel-8000.mjs';
const run=(...keys)=>keys.reduce(trainer.press,trainer.initialState());

test('both history entrances show identical records and back returns to the right menu',()=>{
 let rows;
 for(const origin of ['diagnostics','maintenance']){
  const faults=run(origin,'history','types','kind-fault','show');
  assert.equal(trainer.view(faults).rows.length,2);
  assert.equal(trainer.view(faults).rows[0].element,'L1 / 016');
  const filter=trainer.press(faults,'back');
  assert.equal(filter.page,'filter');
  const all=trainer.press(filter,'all');
  const current=trainer.view(all).rows;
  assert.equal(current.length,4);
  if(rows)assert.deepEqual(current,rows);
  rows=current;
  assert.equal(trainer.press(filter,'back').page,origin);
 }
});

test('history does not carry a stale filter into the other entrance',()=>{
 const next=run('diagnostics','history','types','kind-fault','show','back','back','back','maintenance','history','types');
 assert.equal(next.page,'types');
 assert.equal(next.active,null);
 assert.equal(trainer.view(next).current,'');
 assert.equal(trainer.press(next,'show'),next);
});

test('panel passport is a read-only report with fictional or omitted identifiers',()=>{
 const passport=run('diagnostics','passport');
 assert.equal(trainer.view(passport).title,'Panel passport');
 const rows=Object.fromEntries(trainer.view(passport).report);
 assert.equal(rows.Device,'AVENAR panel 8000');
 assert.equal(rows['Serial number'],'FINDR-DEMO-8000');
 assert.equal(rows['MAC 0 address host'],'Not shown in practice');
 assert.equal(trainer.press(passport,'back').page,'diagnostics');
 assert.deepEqual(trainer.press(passport,'home'),trainer.initialState());
});

test('modules are ordered by slot and show status for the selected example',()=>{
 const list=run('diagnostics','modules','by-number');
 assert.deepEqual(trainer.view(list).modules.map(m=>m.slot),[1,3]);
 assert.equal(trainer.press(list,'slot-2'),list);
 for(const [slot,state] of [[1,'Responding'],[3,'Not responding']]){
  const menu=trainer.press(list,'slot-'+slot);
  const report=trainer.press(menu,'module-status');
  assert.equal(trainer.view(report).title,'Module status');
  assert.equal(Object.fromEntries(trainer.view(report).report)['Sample communication state'],state);
  assert.equal(trainer.press(report,'back').slot,slot);
  assert.equal(trainer.press(menu,'back').slot,null);
 }
});

test('unsupported keys and commands have no effect',()=>{
 for(const s of [run('diagnostics'),run('diagnostics','modules','by-number','slot-1')]){
  for(const k of ['element-details','reset-counters','activate','network','toString','__proto__'])
   assert.equal(trainer.press(s,k),s);
 }
});
