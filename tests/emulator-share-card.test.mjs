import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../public/emulators/index.html',import.meta.url),'utf8');
const image=readFileSync(new URL('../public/share/findr-emulators-use-now-wide-20261202.jpg',import.meta.url));
const imageURL='https://william2535.github.io/Findr/share/findr-emulators-use-now-wide-20261202.jpg';

test('FINDR emulators share link serves a high-resolution wide advert for link preview',()=>{
 assert.ok(image.length>100_000, 'Share image must be high resolution, not a tiny thumbnail');
 assert.equal(image[0],0xff);
 assert.equal(image[1],0xd8);
 assert.ok(html.includes('<meta property="og:image" content="'+imageURL+'">'));
 assert.ok(html.includes('<meta property="og:image:secure_url" content="'+imageURL+'">'));
 assert.ok(html.includes('<meta property="og:image:width" content="1600">'));
 assert.ok(html.includes('<meta property="og:image:height" content="840">'));
 assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
 assert.ok(html.includes('<meta name="twitter:image" content="'+imageURL+'">'));
});

test('Clicking the link preview opens the actual emulator library, not the poster image',()=>{
 assert.ok(html.includes('window.location.replace(\'../app/#emulator\')'));
 assert.ok(html.includes('href="../app/#emulator"'));
 assert.ok(!html.includes('#emulators'), 'FINDR uses the singular emulator hash route');
});
