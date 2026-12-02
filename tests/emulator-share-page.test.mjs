import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=readFileSync(new URL('../public/emulators/index.html',import.meta.url),'utf8');
const image=readFileSync(new URL('../public/share/findr-emulators-use-now.jpg',import.meta.url));
const builder=readFileSync(new URL('../scripts/build-github-pages.py',import.meta.url),'utf8');
test('shared emulator link exposes the original advert as an image-backed clickable preview',()=>{
 assert.match(page,/property="og:url" content="https:\/\/william2535\.github\.io\/Findr\/emulators\/"/);
 assert.match(page,/property="og:image" content="https:\/\/william2535\.github\.io\/Findr\/share\/findr-emulators-use-now\.jpg"/);
 assert.match(page,/property="og:image:width" content="640"/);
 assert.match(page,/property="og:image:height" content="336"/);
 assert.match(page,/name="twitter:card" content="summary_large_image"/);
 assert.match(page,/window\.location\.replace\('\.\.\/app\/#emulator'\)/);
 assert.match(page,/href="\.\.\/app\/#emulator"/);
 assert.equal(image[0],0xff);assert.equal(image[1],0xd8);
 assert.match(builder,/['"]emulators['"]/);
});
