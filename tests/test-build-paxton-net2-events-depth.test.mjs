import test from 'node:test';
import assert from 'node:assert/strict';
import {trainer as plus} from '../public/app/test-builds/paxton-net2-plus.mjs';
import {trainer as nano} from '../public/app/test-builds/paxton-net2-nano.mjs';
for(const t of [plus,nano]){
  const run=(s,...keys)=>keys.reduce(t.press,s);
  const open=()=>run(t.initialState(),'events-open');
  test(t.title+' reversible sorting preserves selected record, filters and controller state',()=>{
    const events=run(open(),'event-door=workshop','event-row=4');
    const byTime=run(events,'event-sort=time');
    assert.deepEqual(t.view(byTime).events.rows.map(r=>r.id),['1','3','4']);
    assert.equal(byTime.selected,'4');
    const reversed=run(byTime,'event-sort=time');
    assert.deepEqual(t.view(reversed).events.rows.map(r=>r.id),['4','3','1']);
    assert.equal(t.press(reversed,'event-sort=__proto__'),reversed);
    assert.deepEqual(t.view(reversed).indicators,t.view(t.initialState()).indicators);
    const fromDoors=run(byTime,'practice-role:supervisor','events-open');
    assert.equal(t.view(fromDoors).events.order,'Newest first');
    assert.equal(t.view(fromDoors).events.rows.length,5);
  });
  test(t.title+' combines Advanced Search with door and keyword, then clears cleanly',()=>{
    const opening=open();
    assert.equal(t.press(opening,'event-type=Access denied'),opening);
    const draft=run(opening,'events-extend','event-type=Access denied');
    assert.equal(t.view(draft).events.rows.length,5);
    const match=run(draft,'event-door=reception','event-keyword=visitor','events-search');
    assert.deepEqual(t.view(match).events.rows.map(r=>r.id),['2']);
    const empty=run(match,'event-door=workshop');
    assert.equal(t.view(empty).events.rows.length,0);
    assert.equal(t.view(empty).events.filtered,true);
    const clear=run(empty,'events-clear');
    assert.deepEqual(t.view(clear).events,t.view(opening).events);
    for(const k of ['unlock','relay','export','acknowledge-alarm'])assert.equal(t.press(clear,k),clear);
  });
}
