// Only explicit model/edition matches can graduate a pack to "working".
// These IDs refer to the catalogue and not to every model in the same pack.
export const fireEmulatorCatalogue = {
  'gent-nano': ['gent-nano', '#nano', 'GENT Nano'],
  'gent-vigilon': ['gent-vigilon-4-6-loop', '#gent', 'GENT Vigilon'],
  'c-tec-cfp-standard': ['c-tec-cfp-standard', '#fire-panel/c-tec-cfp-standard', 'C-TEC CFP Standard'],
  'kentec-sigma-cp': ['kentec-sigma-cp', '#fire-panel/kentec-sigma-cp', 'Kentec Sigma CP'],
  xfp: ['c-tec-xfp-32-zone', '#xfp', 'C-TEC XFP'],
  twinflex: ['fike-twinflexpro2', '#twinflex', 'Fike TWINFLEXpro²'],
  minerva: ['tyco-minerva-mx2', '#minerva', 'Tyco Minerva MX / MX2'],
};

const interactiveModes = new Set(['choice','number','text','flags','zones','omit','log','walk','walk-results','outputs','action','status']);
export function interactiveKeypadCount(model) {
  // Don't inflate the number with aliases, menu folders, reference pages,
  // or the individual values offered by a single choice.
  return new Set(model.reachable.map(id => model.nodes[id]).filter(node =>
    interactiveModes.has(node.mode) && node.action !== 'unsupported' && node.kind !== 'reference' && node.sourceRefs?.length
  ).map(node => node.behaviorId || node.id)).size;
}
export function interactiveFireCount(map) {
  return map.nodes.filter(node => node.simulationStatus === 'implemented' &&
    ['setting','command','status'].includes(node.kind) && node.sourceRefs?.length).length;
}
export function compareTrainerCoverage(a,b) {
  return b.count - a.count || a.title.localeCompare(b.title, 'en-GB') || a.id.localeCompare(b.id);
}
