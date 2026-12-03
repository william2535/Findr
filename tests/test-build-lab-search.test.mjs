import assert from 'node:assert/strict';
import { test } from 'node:test';
import { trainers } from '../public/app/test-builds/registry.mjs';
import { trainerSearchIndex, matchesTrainer } from '../public/app/test-builds/lib/trainer-search.mjs';

const results = q => trainers.filter(t => matchesTrainer(trainerSearchIndex(t), q)).map(t => t.id);

test('Lab search finds exact equipment identifiers even when key punctuation is omitted or changed', () => {
  for (const [id, terms] of [
    ['zeta-smartconnect-smart10-64', ['SMART10/64', 'smart1064']],
    ['cygnus-smartnet-sn-cie20-a', ['SN.CIE20.A', 'sncie20a']],
    ['tunstall-careassist', ['68100/01', '6810001']],
    ['siemens-fc361-za', ['FC361-ZA']],
    ['fermax-duox-veo-xs-9448', ['9448']],
  ]) for (const term of terms) assert.deepEqual(results(term), [id], term);
});
test('Lab search preserves title and category matching without indexing excluded model mentions', () => {
  assert.deepEqual(results('   '), trainers.map(t => t.id));
  assert.ok(results('Vanderbilt intruder').includes('acre-vanderbilt-spc-comfort-keypad'));
  assert.deepEqual(results('SPCK420'), []);
  assert.deepEqual(results('SPCK421'), []);
});
