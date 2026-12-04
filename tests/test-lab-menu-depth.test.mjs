import {test} from 'node:test';
import assert from 'node:assert/strict';
import {trainer as fike} from '../public/app/test-builds/fike-duonet.mjs';
import {trainer as tynetec} from '../public/app/test-builds/tynetec-advent-xt2-manager.mjs';
const run=(t,keys,s=t.initialState())=>keys.reduce((state,k)=>t.press(state,k),s);
const select=n=>['digit-'+n,'enter'];

test('Duonet Supervisor reads current reports, scrolls, and returns to the correct menu item',()=>{
 const logs=run(fike,['report-sample','practice-role:supervisor',...select(3)]);
 for(const [n,title] of [[1,'Current Warnings'],[2,'Current Faults'],[3,'Current Disablements'],[4,'Current Tests']]){
  const page=run(fike,select(n),logs); assert.equal(fike.view(page).title,title);
  if(n!==2){assert.match(fike.view(page).lines[0],/Entry 1 of 2/);assert.match(fike.view(fike.press(page,'down')).lines[0],/Entry 2 of 2/);}
  const back=fike.press(page,'esc'); assert.equal(back.screen,'logs');assert.equal(back.cursor,n-1);
 }
 const normal=run(fike,['practice-role:supervisor',...select(3),...select(4)]);
 assert.match(fike.view(normal).lines[0],/No current tests/);
 assert.equal(run(fike,['practice-role:user',...select(3)]).screen,'user');
});
test('Duonet event types have distinct sample records; Silent Test is still read-only',()=>{
 const filters=run(fike,['practice-role:supervisor',...select(3),...select(5)]);
 const all=run(fike,select(1),filters); assert.equal(fike.view(all).lines[0],'Entry 1 of 5');
 const types=run(fike,select(2),filters);
 const titles=['User Action','Panel Event','Fire Event','Fault Event'];
 for(let i=0;i<titles.length;i++)assert.equal(fike.view(run(fike,select(i+1),types)).title,titles[i]);
 const silent=run(fike,['practice-role:supervisor',...select(6),...select(1)]);
 assert.equal(fike.view(silent).title,'Silent Test reference');
 assert.equal(run(fike,['enter','digit-1'],silent),silent);
});
test('XT2 Settings reports are gated by practice role; no reset or write commands',()=>{
 const user=tynetec.initialState();assert.equal(run(tynetec,['settings','version'],user),user);
 for(const role of ['manager','engineer']){
  const settings=run(tynetec,['practice-role:'+role,'settings']);
  for(const [key,title] of [['version','Version'],['notes','Notes'],['flat-activity','Flat Activity']]){
   const report=run(tynetec,[key],settings);const view=tynetec.view(report);assert.equal(view.title,title);
   if(key==='version'){assert.notEqual(view.versions.display,view.versions.controller);assert.match(view.versions.display,/^DEMO-/);}
   if(key==='flat-activity')assert.deepEqual(view.rows.map(row=>row.tally),[3,1,0]);
   assert.strictEqual(run(tynetec,['restart','reset-counts','save'],report),report);
   assert.equal(run(tynetec,['close-settings'],report).screen,'settings');
   assert.equal(run(tynetec,['practice-role:user'],report).screen,'home');
  }
  assert.equal(run(tynetec,['network-reference'],settings).screen,role==='engineer'?'network-reference':'settings');
 }
});
