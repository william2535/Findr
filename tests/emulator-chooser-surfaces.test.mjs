import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=readFileSync(new URL('../public/app/emulator.mjs',import.meta.url),'utf8');
const styles=readFileSync(new URL('../public/app/professional-ui.css',import.meta.url),'utf8');

test('emulator chooser has transparent card, image and copy surfaces',()=>{
 assert.match(styles,/\.emulator-landing \.emulator-profile-card,/);
 assert.match(styles,/\.emulator-landing \.emulator-profile-card:hover,/);
 assert.match(styles,/\.emulator-landing \.emulator-profile-card \.practice-profile-body,/);
 assert.match(styles,/\.emulator-landing \.emulator-profile-card \.practice-profile-visual,/);
 assert.match(styles,/background: transparent;\s*background-image: none;/);
});

test('emulator chooser removes redundant image-foot captions without removing accessible links',()=>{
 assert.doesNotMatch(source,/Tap to use this (?:panel|keypad)/);
 assert.match(source,/aria-label="Open \$\{esc\(panel.title\)\} emulator"/);
 assert.match(source,/class="practice-profile-photo"/);
});
