import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const motion=readFileSync(new URL('../public/app/motion.mjs',import.meta.url),'utf8');
const home=readFileSync(new URL('../public/app/app.mjs',import.meta.url),'utf8');
const homeStyles=readFileSync(new URL('../public/app/home-view.css',import.meta.url),'utf8');
const motionStyles=readFileSync(new URL('../public/app/motion.css',import.meta.url),'utf8');

test('the six Home shortcuts share the exact Ready for the job title animation',()=>{
 assert.match(motion,/const TITLES = '[^']*\.home-intro h1,[^']*\.home-dashboard \.home-action-grid \.home-action-copy > strong/);
 assert.match(motion,/if\(node\.matches\(TITLES\)\)node\.classList\.add\('motion-title'\)/);
 assert.match(home,/class="home-action-grid"\>\$\{shortcuts\.map/);
 for(const label of ['Panel Pals','Panel Lab','Emulators','Menu maps','Panel downloads','Quizzes'])
  assert.ok(home.includes("'"+label+"'"),label+' shortcut missing');
 assert.match(homeStyles,/body\[data-interface-motion='on'\] \.home-dashboard \.motion-title\{background-image:linear-gradient\(105deg,var\(--accent\)/);
});
test('the reused animation respects visibility, pause and print settings',()=>{
 assert.match(motionStyles,/animation: findr-title 5s linear infinite; animation-play-state: paused;/);
 assert.match(motionStyles,/\.motion-title\.motion-visible \{ animation-play-state: running;/);
 assert.match(motionStyles,/\.motion-title \{ background: none !important; color: inherit !important; animation: none !important;/);
});
