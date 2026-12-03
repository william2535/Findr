import test from 'node:test';
import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import {trainer} from '../public/app/test-builds/scantronic-9851.mjs';

const act = (state, ...keys) => keys.reduce((s, key) => trainer.press(Object.freeze(s), key), state);
const show = state => trainer.view(state).lines[0];

test('the 9851 trainer uses the manufacturer-guide 9930 keypad and cites the bounded exercise pages', async () => {
  assert.equal(trainer.id, 'scantronic-9851');
  assert.match(trainer.source.title, /496694, Issue 1/);
  assert.equal(new URL(trainer.source.url).protocol, 'https:');
  assert.deepEqual(trainer.workflows.map(workflow => workflow.pdfPage), [31, 4, 10, 28, 28, 29]);
  assert.equal(trainer.controls.filter(control => control.demo).length, 6);
  assert.deepEqual(trainer.controls.filter(control => !control.demo).map(c => c.label), ['9 · Walk Test', '5 · View log (demo menu)', '1', '3', '✓', '✕']);
  const app = new URL('../public/app/', import.meta.url);
  const panels = JSON.parse(await readFile(new URL('data/panels.json', app)));
  const panel = panels.find(item => item.image === trainer.image);
  assert.equal(panel.image_subject, 'remote-keypad');
  assert.ok(panel.aliases.includes('9851'));
  const packs = JSON.parse(await readFile(new URL('data/packs.json', app)));
  assert.ok(packs.find(pack => pack.id === trainer.packId).panel_ids.includes(panel.id));
  await access(new URL(`panels/${trainer.image}`, app));
});

test('the mains demonstration updates only the fictional status, not through keypad keys', () => {
  const base = trainer.initialState();
  assert.equal(show(base), 'Mains present in this scenario.');
  for (const key of ['older', 'newer', 'timestamp', 'exit-log', 'other', 'demo-mains-restored']) {
    assert.equal(act(base, key), base);
  }
  const faulted = act(base, 'demo-mains-fail');
  assert.equal(show(faulted), 'MAINS Fail');
  assert.deepEqual(trainer.view(faulted).indicators, [
    {label: 'Mains indicator (slow flash)', active: true},
    {label: 'Service indicator', active: true},
    {label:'Line fault indicator',active:false},
  ]);
  assert.equal(show(act(faulted, 'demo-mains-restored')), show(base));
  assert.equal(base.mains, 'present');
});

test('the log opens newest first, clamps navigation, toggles time and returns to the same status', () => {
  const base = trainer.initialState();
  const faultedLog = act(base, 'demo-mains-fail', 'demo-open-log');
  assert.equal(show(faultedLog), 'AC Fail');
  assert.equal(show(act(faultedLog, 'exit-log')), 'MAINS Fail');
  const log = act(base, 'demo-mains-fail', 'demo-mains-restored', 'demo-open-log');
  assert.equal(show(log), 'AC Restore');
  assert.equal(show(act(log, 'newer')), 'AC Restore');
  const older = act(log, 'older');
  assert.equal(show(older), 'AC Fail');
  assert.equal(show(act(older, 'timestamp')), '02/12/26 09:02');
  assert.equal(show(act(older, 'timestamp', 'timestamp')), 'AC Fail');
  assert.equal(show(act(older, 'older', 'older')), 'System Startup');
  assert.equal(show(act(older, 'newer')), 'AC Restore');
  assert.equal(show(act(log, 'exit-log')), show(base));
  assert.equal(show(act(log, 'exit-log', 'demo-open-log')), 'AC Restore');
});

test('repeated scenario changes preserve earlier events without recording duplicate states', () => {
  const faulted = act(trainer.initialState(), 'demo-mains-fail');
  assert.equal(act(faulted, 'demo-mains-fail'), faulted);
  const log = act(faulted, 'demo-mains-restored', 'demo-mains-fail', 'demo-open-log');
  assert.deepEqual(log.log.map(item => item.message), [
    'AC Fail', 'AC Restore', 'AC Fail', 'System Startup',
  ]);
  assert.equal(show(act(log, 'timestamp')), '02/12/26 09:06');
});

test('9851 keypad key 5 is only recognised inside the clearly gated training menu',()=>{
  const idle=trainer.initialState();
  assert.equal(act(idle,'five'),idle);
  const demo=act(idle,'demo-mains-fail','demo-menu');
  assert.equal(trainer.view(demo).current,'5: Read event log');
  assert.equal(act(demo,'inert-a','inert-4','inert-2'),demo);
  const log=act(demo,'five');
  assert.equal(trainer.view(log).lcd,'AC Fail');
  assert.equal(trainer.view(act(log,'timestamp')).current,'02/12/26 09:02 · Event 1 of 2');
  assert.equal(trainer.view(act(log,'exit-log')).lcd,'MAINS Fail');
});

test('9851/9930 uses key 9 to test ordinary dummy zones and tick to finish or abandon',()=>{
  const go=(...keys)=>keys.reduce(trainer.press,trainer.initialState());
  const test=go('nine','demo-scan-zone2','demo-scan-zone5');
  assert.deepEqual(test.tested,[2,5]);
  assert.equal(trainer.view(test).lcd,'H: Zone 05');
  assert.equal(trainer.press(test,'timestamp').page,'status');
  assert.equal(go('nine','timestamp').page,'status');
  assert.equal(go('practice-role:engineer','nine').page,'engineer');
});
