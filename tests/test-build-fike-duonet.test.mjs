import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {trainer} from '../public/app/test-builds/fike-duonet.mjs';

const start=()=>trainer.initialState();
const show=scene=>trainer.view(trainer.press(start(),scene));
const lamp=(scene,name)=>show(scene).indicators.find(x=>x.label===name);
test('Duonet exact manufacturer source and fascia identify the standalone panel',()=>{
  assert.equal(trainer.id,'fike-duonet');
  assert.equal(trainer.image,'fike-duonet.webp');
  assert.ok(existsSync(new URL('../public/app/panels/'+trainer.image,import.meta.url)));
  assert.match(trainer.source.title,/26-0810 Issue 5/);
  assert.deepEqual([...new Set(trainer.workflows.map(w=>w.pdfPage))],[16,8,19,15,14]);
  assert.deepEqual(show('normal').indicators.filter(x=>x.active).map(x=>x.label),['POWER']);
});
test('fictional Duonet lamp states distinguish real documented colour and flash patterns',()=>{
  assert.deepEqual(lamp('zone-fire','Zone 7'),{label:'Zone 7',color:'red',active:true,pattern:'flashing'});
  assert.deepEqual(lamp('loop-fault','LOOP'),{label:'LOOP',color:'yellow',active:true,pattern:'flashing'});
  assert.equal(lamp('mains-fault','POWER FAULT').pattern,'flashing');
  assert.equal(lamp('battery-fault','POWER FAULT').pattern,undefined);
  assert.equal(lamp('battery-fault','POWER FAULT').active,true);
});
test('sample logs are bounded and other physical panel actions have no effect',()=>{
  const first=trainer.press(start(),'event-log');
  assert.equal(trainer.press(first,'up'),first);
  const second=trainer.press(first,'down');
  assert.match(trainer.view(second).lines.join(' '),/Entry 2 of 3.*Fire event/);
  const third=trainer.press(second,'down');
  assert.equal(trainer.press(third,'down'),third);
  assert.equal(trainer.press(third,'reset'),third);
  assert.deepEqual(trainer.press(second,'up'),first);
  assert.equal(first.cursor,0);
});

const seq=(state,...keys)=>keys.reduce(trainer.press,state);
test('Duonet Supervisor demo requires Enter after a number and restores the parent selection',()=>{
  const setup=seq(start(),'loop-fault','supervisor-demo','digit-3');
  assert.equal(trainer.view(setup).title,'Supervisor menu');
  assert.equal(trainer.view(setup).current,'View Logs');
  const logs=seq(setup,'enter','down');
  assert.equal(trainer.view(logs).current,'Current Faults');
  const current=seq(logs,'enter');
  assert.match(trainer.view(current).lines.join(' '),/Training device fault/);
  assert.equal(trainer.view(seq(current,'esc')).current,'Current Faults');
  const parent=seq(current,'esc','esc');
  assert.equal(trainer.view(parent).current,'View Logs');
  const inactive=seq(parent,'digit-4','enter');
  assert.equal(trainer.view(inactive).title,'Supervisor menu');
  assert.match(trainer.view(inactive).note,/recognition only/i);
  assert.equal(trainer.view(seq(inactive,'esc')).title,'Sample loop fault');
});

test('Duonet log filters keep only fictional events of the selected type',()=>{
  const types=seq(start(),'supervisor-demo','digit-3','enter','digit-5','enter','digit-2','enter');
  assert.equal(trainer.view(types).title,'By Event Type');
  assert.match(trainer.view(seq(types,'digit-3','enter')).lines.join(' '),/Entry 1 of 1.*Fire event/);
  const faults=seq(types,'digit-4','enter');
  assert.match(trainer.view(faults).lines.join(' '),/Entry 1 of 2.*Loop fault/);
  assert.match(trainer.view(seq(faults,'down')).lines.join(' '),/Entry 2 of 2.*Power fault/);
  assert.equal(trainer.view(seq(faults,'esc')).current,'Fault Event');
  assert.equal(trainer.press(start(),'digit-3').screen,null);
});

test('separate Supervisor and Engineer test paths end at reference, never start a walk test',()=>{
  const sequence=(...keys)=>keys.reduce(trainer.press,start());
  for(const [role,option] of [['supervisor','digit-6'],['engineer','digit-5']]){
    const s=sequence('practice-role:'+role,option,'enter','digit-1','enter');
    assert.equal(trainer.view(s).title,'Silent Test reference');
    assert.equal(trainer.press(s,'enter'),s);
    assert.equal(trainer.view(trainer.press(s,'esc')).title,'Test Modes');
  }
  const ordinary=sequence('practice-role:user','digit-6','enter');
  assert.equal(trainer.view(ordinary).title,'User menu');
});
