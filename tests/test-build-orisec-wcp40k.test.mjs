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


test('read-only System Event Logs menu highlights the selected view and returns to it',()=>{
  const initial=trainer.initialState();
  const open=press(initial,'open-menu');
  assert.equal(trainer.fascia,'orisec-wcp40k-keyed');
  assert.equal(view(open).current,'View event log');
  const mandatory=press(open,'down','enter');
  assert.equal(view(mandatory).title,'Tamper 03 Alarm');
  assert.equal(view(press(mandatory,'up')).title,'Intruder Alarm 04');
  const menu=press(mandatory,'back');
  assert.equal(view(menu).current,'View mandatory log');
  const chime=press(menu,'down','down','enter');
  assert.deepEqual(view(chime).display,['','Zone 04','Demo workshop','']);
  assert.equal(view(chime).number,2);
  assert.equal(press(chime,'left','right','enter','inert-omit'),chime);
  assert.equal(view(press(chime,'up')).display[1],'Zone 03');
  assert.equal(view(press(chime,'back')).current,'View chime log');
  assert.deepEqual(press(chime,'back','back'),initial);
  assert.strictEqual(press(initial,'enter','inert-arm'),initial);
});

test('practice roles change the available menu and gate the model-specific walk test',()=>{
  const start=trainer.initialState();
  const user=press(start,'practice-role:user');
  assert.equal(view(user).title,'User menu');
  assert.deepEqual(view(user).lines,['View status']);
  assert.equal(press(user,'open-menu','open-log','demo-zone-1'),user);
  const manager=press(user,'practice-role:manager');
  assert.deepEqual(view(manager).lines,['System Event Logs','System tests']);
  const walk=press(manager,'down','enter','enter');
  assert.equal(view(walk).title,'Walk test zones');
  assert.equal(view(walk).lines[0],'Tested 0 / 2');
  const tested=press(walk,'demo-zone-1','demo-zone-1','demo-zone-2');
  assert.equal(view(tested).lines[0],'Tested 2 / 2');
  const end=press(tested,'back');
  assert.equal(view(end).title,'System tests');
  assert.equal(press(end,'demo-zone-1'),end);
  assert.equal(view(press(end,'enter')).lines[0],'Tested 0 / 2');
  const master=press(tested,'practice-role:master');
  assert.equal(view(master).title,'Master menu');
  assert.deepEqual(master.tested,[]);
  assert.equal(press(master,'practice-role:unknown'),master);
});

test('Engineer wireless practice is separate and requires the documented ID field',()=>{
  const {initialState,press,view,controlAvailable}=trainer;
  const use=(s,...keys)=>keys.reduce(press,s);
  const manager=initialState();
  assert.equal(press(manager,'demo-learn-wireless'),manager);
  const root=use(manager,'practice-role:engineer');
  assert.equal(view(root).current,'Setup Wireless Zones');
  const zone=press(root,'enter');
  assert.equal(zone.learned,false);
  assert.equal(controlAvailable(zone,'demo-learn-wireless'),false);
  const learn=press(zone,'down');
  assert.equal(controlAvailable(learn,'demo-learn-wireless'),true);
  const status=use(learn,'right','right');
  assert.equal(controlAvailable(status,'demo-learn-wireless'),false);
  const learned=press(learn,'demo-learn-wireless');
  assert.equal(learned.learned,true);
  assert.equal(view(learned).display[1],'ID: DEMO-05');
  assert.equal(use(learned,'practice-role:user','practice-role:engineer','enter').learned,true);
  assert.equal(press(learned,'delete-device'),learned);
});
