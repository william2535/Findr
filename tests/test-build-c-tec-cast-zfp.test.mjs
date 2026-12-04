import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer} from '../public/app/test-builds/c-tec-cast-zfp.mjs';

const {initialState,press,view} = trainer;
const use = (state,...keys) => keys.reduce(press,state);

test('CAST ZFP is linked to the exact CAST manual and catalogue face, not the Apollo edition',()=>{
  assert.equal(trainer.image,'c-tec-zfp-cast.webp');
  assert.equal(trainer.packId,'c-tec-fire');
  assert.match(trainer.source.title,/DFU5030050 Rev 3/);
  assert.deepEqual(trainer.controls.filter(control=>control.demo).map(control=>control.id),
    ['demo-fault','demo-normal','demo-fire','demo-disable','demo-test','open-al2','exit-al2']);
});

test('CAST ZFP shows the documented Power and Fault indicator colours and pattern',()=>{
  const normal = Object.freeze(initialState());
  const fault = press(normal,'demo-fault');
  assert.equal(view(normal).title,'Normal');
  assert.deepEqual(view(normal).indicators.filter(i=>i.active),[{label:'Power',active:true,color:'green'}]);
  assert.deepEqual(view(fault).indicators.find(i=>i.label==='Fault'),
    {label:'Fault',active:true,color:'yellow',pattern:'flashing'});
  assert.deepEqual(press(fault,'demo-normal'),normal);
  assert.equal(press(normal,'faults'),normal);
});

test('CAST ZFP Faults tab is read-only and retains the selected fault on return from details',()=>{
  const list = use(initialState(),'demo-fault','faults');
  assert.equal(view(list).title,'Faults · 1 / 2');
  assert.match(view(list).lines[0],/Zone 1/);
  const selected = use(list,'down','down');
  assert.match(view(selected).lines[0],/Zone 2/);
  const detail = press(selected,'fault-detail');
  assert.match(view(detail).lines[1],/Loop 1 · Address 008/);
  assert.deepEqual(press(detail,'back'),selected);
  assert.equal(press(detail,'reset'),detail);
});

test('CAST ZFP shows newest events first and separates alarm-only history without changing status',()=>{
  const menu = use(initialState(),'demo-fault','open-al2','display-log');
  const full = press(menu,'event-log');
  assert.match(view(full).title,/Event Log · 1 \/ 6/);
  assert.match(view(full).lines[0],/11:16 · Fault/);
  const filtered = use(full,'back','alarm-log');
  assert.match(view(filtered).title,/Alarm Log · 1 \/ 2/);
  assert.match(view(filtered).lines[0],/10:17 · Fire/);
  assert.match(view(press(filtered,'down')).lines[0],/09:20 · Fire/);
  assert.equal(view(filtered).indicators.find(i=>i.label==='Fire').active,false);
  assert.equal(press(filtered,'clear-log'),filtered);
  assert.equal(press(filtered,'print'),filtered);
});


test('General user Lamps Test lights only simulated lamps and shows version placeholders',()=>{
  const menu=use(initialState(),'menu');
  assert.deepEqual(view(menu).lines,['Access Level 2','Access Level 3','Lamps Test','View Alarm Counter','Clean the Display']);
  const test=press(menu,'lamp-test');
  assert.equal(view(test).title,'Firmware versions');
  assert.ok(view(test).indicators.every(i=>i.active));
  const expired=press(test,'lamp-expired');
  assert.equal(view(expired).title,'Firmware versions');
  assert.equal(view(expired).indicators.filter(i=>i.active).length,1);
  assert.equal(view(press(expired,'back')).current,'Lamps Test');
  const counters=use(expired,'back','counter');
  assert.match(view(counters).lines[0],/Alarms since/);
  assert.match(view(counters).lines[1],/Total Alarms/);
  assert.equal(press(counters,'clear-counter'),counters);
});

test('each active tab shows the correct indications without changing a real panel setting',()=>{
  const alarm=use(initialState(),'demo-fire','alarm');
  assert.match(view(alarm).lines[0],/Zone 1/);
  assert.match(view(press(alarm,'fire-detail')).lines[1],/Address 017/);
  assert.equal(view(alarm).indicators.find(i=>i.label==='Fire').pattern,'flashing');
  for(const [demo,tab,label] of [['demo-disable','disables','Disablement'],['demo-test','tests','Test']]){
    const s=use(initialState(),demo,tab);
    assert.ok(view(s).indicators.find(i=>i.label===label).active);
    assert.equal(press(s,'cancel'),s);
  }
});

test('AL2 reference actions are inert, and returning from the log restores the selected filter',()=>{
  const authorised=use(initialState(),'open-al2');
  const ref=press(authorised,'reference-disable');
  assert.equal(view(ref).title,'Access Level 2');
  assert.match(view(ref).note,/reference only/);
  assert.equal(press(ref,'disable-zone'),ref);
  const logs=use(authorised,'display-log','alarm-log','back');
  assert.equal(view(logs).current,'Show Alarm Log');
  assert.equal(view(press(logs,'back')).current,'Display Event Log');
  assert.equal(view(press(logs,'exit-al2')).level,1);
});

test('practice access dropdown selects real, distinct ZFP menu roots',()=>{
  const general=use(initialState(),'menu');
  assert.equal(press(general,'engineering'),general);
  const authorised=press(general,'practice-role:al2');
  assert.equal(view(authorised).title,'Access Level 2');
  assert.ok(view(authorised).lines.includes('Display Event Log'));
  assert.equal(press(authorised,'walk-test'),authorised);
  const engineer=press(authorised,'practice-role:al3');
  assert.equal(view(engineer).title,'Access Level 3');
  assert.ok(view(engineer).lines.includes('Engineering Functions'));
  assert.equal(press(engineer,'display-log'),engineer);
  assert.equal(press(engineer,'practice-role:invalid'),engineer);
});

test('ZFP engineering walk test tracks only fictional active zones and ends cleanly',()=>{
  const root=use(initialState(),'practice-role:al3','engineering');
  assert.equal(press(root,'clear-tests'),root);
  const setup=press(root,'walk-test');
  assert.equal(press(setup,'fixture-1'),setup);
  const started=use(setup,'zone-1','zone-2','fixture-1','fixture-1');
  assert.deepEqual(started.tested,[1]);
  assert.equal(view(started).activeTestCount,2);
  assert.ok(view(started).indicators.find(i=>i.label==='Test').active);
  const results=press(started,'tests');
  assert.equal(view(results).title,'Tests');
  assert.equal(view(results).lines.length,3);
  assert.match(view(results).lines[2],/call point · still to test/);
  const removed=use(results,'back','zone-1');
  assert.deepEqual(removed.tested,[]);
  assert.equal(view(removed).activeTestCount,1);
  const settled=use(removed,'back','clear-tests');
  assert.equal(view(settled).activeTestCount,0);
  assert.equal(view(settled).indicators.find(i=>i.label==='Test').active,false);
  assert.equal(view(use(started,'practice-role:al1')).activeTestCount,0);
});

test('only the engineer can find a fictional spare, and it takes two confirmations',()=>{
  const base=use(initialState(),'practice-role:al2','commissioning','auto-address','find-yes');
  assert.equal(base.hasSpare,false);
  const setup=use(base,'practice-role:al3','commissioning','auto-address');
  assert.equal(press(setup,'confirm-find'),setup);
  const first=use(setup,'find-new','pick-loop','confirm-find','find-yes');
  assert.equal(first.hasSpare,false);
  const stored=use(first,'find-yes','show-loop');
  assert.deepEqual(view(stored).menu.map(x=>x.id),['address-1','address-2','address-3','empty-address']);
  const test=use(stored,'menu','engineering','walk-test','zone-1','fixture-3');
  assert.deepEqual(test.tested,[3]);
  assert.equal(use(test,'zone-1').tested.length,0);
  const roleRoundTrip=use(stored,'practice-role:al1','practice-role:al3','engineering','device-manager','show-loop');
  assert.equal(roleRoundTrip.hasSpare,true);
  const noDuplicate=use(roleRoundTrip,'menu','commissioning','auto-address','find-new','pick-loop');
  assert.equal(press(noDuplicate,'confirm-find'),noDuplicate);
});

test('removing the spare updates the loop list without touching starter records',()=>{
  const prep=use(initialState(),'practice-role:al3','commissioning','auto-address','find-new','pick-loop','confirm-find','find-yes','find-yes','show-loop');
  const fixed=use(prep,'address-1');
  assert.equal(press(fixed,'edit-delete'),fixed);
  const pending=use(prep,'address-3','edit-delete','delete-spare');
  assert.equal(use(pending,'back','back').hasSpare,true);
  const removed=press(pending,'delete-yes');
  assert.equal(removed.hasSpare,false);
  assert.deepEqual(view(removed).menu.map(x=>x.id),['address-1','address-2','empty-address']);
});

test('Switching status examples preserves the spare; Reset demo clears it',()=>{
  const stored=use(initialState(),'practice-role:al3','commissioning','auto-address','find-new','pick-loop','confirm-find','find-yes','find-yes');
  const normal=use(stored,'demo-normal','menu','engineering','device-manager','show-loop');
  const fault=use(normal,'demo-fault','menu','engineering','device-manager','show-loop');
  for(const state of [normal,fault])assert.deepEqual(view(state).menu.map(o=>o.id),['address-1','address-2','address-3','empty-address']);
  const reset=use(initialState(),'practice-role:al3','engineering','device-manager','show-loop');
  assert.deepEqual(view(reset).menu.map(o=>o.id),['address-1','address-2','empty-address']);
});

test('Engineer Event Log Functions browses both logs and returns to the right menu',()=>{
  const start=use(initialState(),'demo-fault','practice-role:al3');
  const logMenu=press(start,'engineering-event');
  assert.equal(view(logMenu).title,'Event Log Functions');
  assert.match(view(press(logMenu,'event-log')).lines[0],/11:16 · Fault/);
  const alarm=use(logMenu,'alarm-log','down');
  assert.match(view(alarm).lines[0],/09:20 · Fire/);
  assert.equal(press(alarm,'clear-log'),alarm);
  assert.equal(press(alarm,'print'),alarm);
  assert.equal(view(press(alarm,'back')).current,'Show Alarm Log');
  assert.equal(view(use(alarm,'back','back')).current,'Event Log Functions');
  const l2=use(initialState(),'practice-role:al2');
  assert.equal(press(l2,'engineering-event'),l2);
});
test('Device Manager distinguishes fitted detector data from empty positions',()=>{
  const list=use(initialState(),'practice-role:al3','engineering','device-manager','show-loop');
  assert.equal(view(list).menu.find(o=>o.id==='empty-address').disabled,true);
  assert.equal(press(list,'empty-address'),list);
  const device=press(list,'address-1');
  assert.ok(view(device).lines.includes('Loop 1 · Detection zone 1'));
  assert.ok(view(device).lines.includes('Optical smoke detector'));
  for(const key of ['read-live-data','intensive-poll','device-outputs','disable','reset'])assert.equal(press(device,key),device);
  assert.equal(view(press(device,'back')).current,view(list).menu[0].label);
});
