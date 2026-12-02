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
  assert.deepEqual([...new Set(trainer.workflows.map(w=>w.pdfPage))],[8,19,15]);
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
