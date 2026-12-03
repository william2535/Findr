import test from 'node:test';
import assert from 'node:assert/strict';
import { trainer } from '../public/app/test-builds/tynetec-advent-xt2-manager.mjs';

test('XT2 exact manager’s panel is paired with the corresponding manufacturer manual', () => {
  assert.equal(trainer.image, 'tynetec-xt2-manager.webp');
  assert.equal(trainer.packId, 'tynetec-warden-call');
  assert.equal(trainer.category, 'Warden call');
  assert.match(trainer.source.title, /FM0817-6/);
  const home = trainer.initialState();
  assert.deepEqual(trainer.view(home).lines, ['No Calls', 'System OK']);
  const offline = trainer.press(home, 'demo-offline');
  assert.match(trainer.view(offline).lines[0], /^Offline$/);
  assert.strictEqual(trainer.press(offline, 'event-log'), offline);
  assert.deepEqual(trainer.press(offline, 'demo-normal'), home);
});

test('XT2 fictional event filter stays pending until refresh, then resets', () => {
  const home = trainer.initialState();
  const all = trainer.press(home, 'event-log');
  assert.equal(trainer.view(all).lines.length, 4);
  const draft = trainer.press(all, 'demo-flat-a');
  assert.equal(trainer.view(draft).lines.length, 4);
  assert.match(trainer.view(draft).lines[0], /not yet refreshed/);
  const applied = trainer.press(draft, 'refresh');
  assert.equal(trainer.view(applied).lines.length, 3);
  assert.ok(trainer.view(applied).lines.slice(1).every(line => /Demo Flat A/.test(line)));
  assert.deepEqual(trainer.press(applied, 'clear-filter'), all);
  assert.equal(trainer.press(applied, 'home').screen, 'home');
  assert.strictEqual(trainer.press(applied, 'settings'), applied);
  assert.strictEqual(trainer.press(applied, 'clear-call'), applied);
});

const run = (...keys) => keys.reduce(trainer.press,trainer.initialState());

test('XT2 filters apply as a batch, support empty results, and never change source records',()=>{
  const draft=run('event-log','flat=Demo Flat B','sensor=Smoke alarm','from=2026-12-05','to=2026-12-05');
  assert.equal(trainer.view(draft).rows.length,3);
  assert.equal(trainer.view(draft).pending,true);
  const applied=trainer.press(draft,'refresh');
  assert.equal(trainer.view(applied).pending,false);
  assert.deepEqual(trainer.view(applied).rows.map(r=>r.flat),['Demo Flat B']);
  const empty=run('event-log','from=2026-12-06','refresh');
  assert.equal(trainer.view(empty).rows.length,0);
  assert.deepEqual(trainer.press(empty,'clear-filter'),run('event-log'));
});

test('XT2 alarm list and range detail remain fictional and non-operative',()=>{
  const calls=run('demo-calls','alarm-status');
  assert.deepEqual(trainer.view(calls).rows.map(r=>r.status),['New event','Accepted']);
  const selected=trainer.press(calls,'call-1');
  assert.equal(trainer.view(selected).current,'Demo Flat B · Accepted');
  assert.equal(trainer.press(selected,'clear-call'),selected);
  assert.equal(trainer.press(selected,'answer'),selected);
  assert.equal(trainer.view(run('alarm-status')).rows.length,0);
  const range=run('flat-status','range-1');
  assert.equal(trainer.view(range).flats.length,8);
  assert.equal(trainer.view(range).current,'Flats 9–16');
  const details=trainer.press(range,'flat-1');
  assert.equal(trainer.view(details).selected.id,10);
  assert.equal(trainer.press(details,'home').screen,'flats');
  assert.equal(trainer.press(details,'home').range,1);
});

test('XT2 Manager can save one display label; only Engineer can see Network reference',()=>{
  assert.equal(run('settings').screen,'home');
  const manager=run('practice-role:manager','settings');
  assert.equal(trainer.press(manager,'network-reference'),manager);
  const draft=['configure-flats','edit-flat-label','label-demo-lobby'].reduce(trainer.press,manager);
  assert.equal(draft.demoLabel,'Demo Flat A');
  const saved=['save-flat-label','home','flat-status'].reduce(trainer.press,draft);
  assert.equal(trainer.view(saved).flats[0].name,'Demo Lobby');
  const engineer=['practice-role:engineer','settings','network-reference'].reduce(trainer.press,saved);
  assert.match(trainer.view(engineer).title,/Engineer reference/);
});
