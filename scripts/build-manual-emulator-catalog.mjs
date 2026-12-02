import { readFileSync, writeFileSync } from 'node:fs';
import { buildEmulatorModel } from '../public/app/emulator-engine.mjs';
import { prepareMenuMap } from '../public/app/menu-map-engine.mjs';
import { compareTrainerCoverage, fireEmulatorCatalogue, interactiveFireCount, interactiveKeypadCount }
  from '../public/app/manual-emulator-catalog.mjs';

const file = name => new URL(`../public/app/data/${name}.json`, import.meta.url);
const read = name => JSON.parse(readFileSync(file(name), 'utf8'));
export function buildManualEmulatorCatalogue() {
  const panels = new Map(read('panels').map(panel => [panel.id,panel]));
  const packs = read('packs');
  const imageOf = id => panels.get(id)?.image || '';
  const packIdsFor = ids => packs.filter(pack => ids.some(id => pack.panel_ids.includes(id))).map(pack => pack.id);
  const trainers = read('practice').profiles.map(profile => {
    const ids = profile.id === 'menvier-mseries' ? ['menvier-m750-m800-m800id'] : profile.panelIds;
    const map = prepareMenuMap(read('menu-maps/' + profile.id));
    const title = profile.title.toLowerCase().includes(profile.brand.toLowerCase()) || profile.id === 'galaxy-dimension'
      ? profile.title : profile.brand + ' ' + profile.title;
    const modelImage = profile.id === 'texecom-premier-elite' ? imageOf('texecom-premier-elite-48') : '';
    return { id:profile.id, title, kind:'Intruder', route:'#emulator/' + profile.id,
      image:modelImage || ids.map(imageOf).find(Boolean) || '', packIds:packIdsFor(ids),
      count:interactiveKeypadCount(buildEmulatorModel(map,profile)) };
  });
  for (const [id,[model,route,title]] of Object.entries(fireEmulatorCatalogue)) {
    const map = read('menu-maps/' + id);
    trainers.push({id,title,kind:'Fire',route,image:imageOf(model),packIds:packIdsFor([model]),count:interactiveFireCount(map)});
  }
  if (trainers.some(t => t.count <= 0 || !t.packIds.length)) throw Error('A listed trainer has no measured coverage or linked pack');
  const packIndex = packs.map(pack => ({
    id: pack.id, title: pack.title, brand:pack.brand, category:pack.category,
    image:pack.panel_ids.map(imageOf).find(Boolean) || '',
    manualCount:pack.record_ids.length, modelCount:pack.panel_ids.length,
    trainerCount:trainers.filter(t => t.packIds.includes(pack.id)).length,
  })).sort((a,b)=>b.trainerCount-a.trainerCount || a.title.localeCompare(b.title,'en-GB'));
  return {trainers:trainers.sort(compareTrainerCoverage), packs:packIndex};
}
export const catalogueText = () => JSON.stringify(buildManualEmulatorCatalogue(),null,2)+'\n';
if (process.argv[1] && new URL('file://' + process.argv[1]).href === import.meta.url) {
  const expected = catalogueText();
  if (process.argv.includes('--check')) {
    if (readFileSync(file('manual-emulator-catalog'),'utf8') !== expected) {
      console.error('Manual emulator catalogue is out of date. Run node scripts/build-manual-emulator-catalog.mjs');
      process.exitCode = 1;
    }
  } else writeFileSync(file('manual-emulator-catalog'),expected);
}
