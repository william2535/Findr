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
