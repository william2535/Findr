import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const css=readFileSync(new URL('../public/app/professional-ui.css',import.meta.url),'utf8');
const pictureRules=css.split('/* Clear picture-library cards, image bays and saved-pack previews.')[1];

test('panel, device and pack cards have clear OLED backgrounds, including picture bays',()=>{
 assert.ok(pictureRules,'Picture-library override must be present');
 for(const selector of ['.panel-card','.device-card','.pack','.panel-image','.device-image','.pack-photos','.panel-info','.pack-body','.field-photo']){
  assert.ok(pictureRules.includes(selector),`Missing transparent surface: ${selector}`);
 }
 assert.match(pictureRules,/background:\\s*transparent\\s*!important;/);
 assert.match(pictureRules,/background-image:\\s*none\\s*!important;/);
});

test('saved pack previews and wiring picture cards are transparent, labels remain legible',()=>{
 for(const selector of ['.home-dashboard .home-pack-card img','.wiring-brand-card','.wiring-family-card','.wiring-pack-preview::before','.wiring-brand-strip']){
  assert.ok(pictureRules.includes(selector),`Missing clear preview: ${selector}`);
 }
 assert.match(pictureRules,/color:\\s*var\\(--pack-accent\\)/);
});
