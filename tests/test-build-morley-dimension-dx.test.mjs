import assert from 'node:assert/strict';
import test from 'node:test';
import {trainer} from '../public/app/test-builds/morley-dimension-dx.mjs';

const run = (...keys) => keys.reduce(trainer.press,trainer.initialState());

test('Dimension DX1e-20S fault display drills down from the zone into point and location',() => {
  const zone=run('demo-fault');
  assert.deepEqual(trainer.view(zone).indicators.map(item=>item.active),[true,false,true,false]);
  assert.match(trainer.view(zone).lines[0],/ZONE 04 1\/2/);
  assert.match(trainer.view(run('demo-fault','down')).lines[0],/ZONE 02 2\/2/);
  assert.match(trainer.view(run('demo-fault','right')).lines[0],/Z04 L1 A019 OPT/);
  const location=run('demo-fault','right','right');
  assert.match(trainer.view(location).lines[1],/DEMO EAST CORRIDOR · DEMO OFFICE DOOR/);
  assert.equal(trainer.view(trainer.press(location,'left')).title,'Point detail');
  assert.equal(trainer.view(trainer.press(location,'back')).title,'Status summary');
});

test('Dimension DX uses the documented numbered View route and a 512-entry capacity label',() => {
  const menu=run('demo-menu','five');
  assert.match(trainer.view(menu).lines[0],/2:Log   3:Faults/);
  assert.match(trainer.view(trainer.press(menu,'down')).lines[0],/6:Alarm Count/);
  const log=run('demo-fault','demo-menu','five','two');
  assert.match(trainer.view(log).lines[0],/LOG 001\/512/);
  assert.match(trainer.view(trainer.press(log,'down')).lines[0],/LOG 002\/512/);
  assert.equal(trainer.view(trainer.press(log,'back')).title,'View Mode');
});

test('Dimension DX View Faults distinguishes empty and active lists and shows labels',() => {
  assert.match(trainer.view(run('demo-menu','five','three')).lines[0],/no faults present/);
  const screen=run('demo-fault','demo-menu','five','three','down');
  assert.match(trainer.view(screen).lines[0],/02\/02   Z02 L1 A012/);
  const detail=trainer.press(screen,'right');
  assert.match(trainer.view(detail).lines[1],/DEMO WEST LOBBY/);
  assert.deepEqual(trainer.press(detail,'left'),screen);
});

test('Dimension DX is read-only, without access inputs or an actuator route',() => {
  const initial=trainer.initialState();
  for (const k of ['reset','mute','configure','disable','silence','commission','enter-pin','one']) {
    assert.equal(trainer.press(initial,k),initial);
  }
  assert.equal(trainer.image,'morley-ias-dimension-dx-series.webp');
  assert.match(trainer.source.title,/996-148-000-5/);
});

test('Dimension 20S shows all eight read-only choices and the one-loop short path',()=>{
  const first=run('demo-menu','five');
  assert.deepEqual(trainer.view(first).options.map(([n])=>n),['1','2','3','4','5']);
  assert.equal(trainer.view(trainer.press(first,'one')).current,'Loop 1 sensor 001');
  assert.equal(trainer.view(run('demo-menu','five','one','down')).current,'Loop 1 sensor 012');
  assert.match(trainer.view(trainer.press(first,'four')).lines[0],/no disablements/i);
  assert.match(trainer.view(trainer.press(first,'five')).lines[0],/Service Due/);
  assert.equal(trainer.press(first,'six'),first);
});

test('Dimension 20S second View page opens and returns to its active menu page',()=>{
  const second=run('demo-menu','five','down');
  assert.deepEqual(trainer.view(second).options.map(([n])=>n),['6','7','8']);
  const count=trainer.press(second,'six');
  assert.match(trainer.view(count).lines[0],/Alarm Count is 03/);
  assert.deepEqual(trainer.press(count,'back'),second);
  assert.match(trainer.view(run('demo-menu','five','down','seven','down')).lines[0],/CHARGER/);
  assert.match(trainer.view(trainer.press(second,'eight')).lines[1],/Apollo/);
  assert.equal(trainer.press(second,'enter'),second);
});

test('Dimension uses its own Set-up Zone Tests and Stop All Zone Tests path',()=>{
  const test=run('practice-role:al2','two','three','one','right','enter','demo-detector');
  assert.match(trainer.view(test).lines[0],/NO SOUNDERS/);
  assert.deepEqual(test.tested,[1]);
  const stop=['back','two','enter'].reduce(trainer.press,test);
  assert.equal(trainer.view(stop).indicators.find(i=>i.label==='Test').active,false);
});

test('Dimension Learn confirms with tick and counts a fictional add or removal',()=>{
  const add=run('practice-role:al3','three','demo-spare','two','enter');
  assert.match(trainer.view(add).lines[0],/Added:001 Removed:000/);
  const remove=['back','demo-spare','two','enter'].reduce(trainer.press,add);
  assert.match(trainer.view(remove).lines[0],/Added:000 Removed:001/);
});

test('Dimension read-only shortcut never changes or borrows a practice role',()=>{
  for(const role of ['al1','al2','al3']){
    const shortcut=run('practice-role:'+role,'demo-menu');
    assert.equal(shortcut.role,role);
    assert.equal(trainer.press(shortcut,'two'),shortcut);
    const count=['five','down','six'].reduce(trainer.press,shortcut);
    assert.match(trainer.view(count).lines[0],/Alarm Count is 03/);
    const back=['back','back'].reduce(trainer.press,count);
    assert.equal(back.screen,'readMenu');
    assert.equal(back.role,role);
    assert.equal(trainer.press(back,'two'),back);
    assert.equal(trainer.press(back,'back').screen,'normal');
  }
});
