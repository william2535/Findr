// The R8 user guide (INS036-5, PDF pp. 3 and 7) links an open
// zone to its numbered light. This test build only models the indications.
// The controls below belong to the fictional FINDR scene, not the keypad.
const zones = Object.freeze(Array.from({length: 8}, (_, index) => index + 1));

const controls = Object.freeze([
  ...zones.map(zone => Object.freeze({
    id: `zone-${zone}`, label: `Toggle demo zone ${zone}`, demo: true,
  })),
  Object.freeze({id: 'clear-zones', label: 'Clear all demo zones', demo: true}),
]);

const initialState = () => ({openMask: 0});

function press(state, key) {
  if (key === 'clear-zones') return initialState();
  const input = typeof key === 'string' ? /^zone-([1-8])$/.exec(key) : null;
  if (!input) return state;
  return {openMask: state.openMask ^ (1 << (Number(input[1]) - 1))};
}

function view(state) {
  const isOpen = zone => Boolean(state.openMask & (1 << (zone - 1)));
  const open = zones.filter(isOpen);
  return {
    title: 'Veritas R8 zone indicators',
    lines: [
      open.length ? `Open demo zones: ${open.join(', ')}` : 'No demo zones open.',
      open.length
        ? 'Each lit number identifies an open zone in this exercise.'
        : 'All eight numbered zone lights are off in this exercise.',
    ],
    indicators: zones.map(zone => ({label: `Zone ${zone}`, active: isOpen(zone)})),
    note: 'FINDR labels are teaching aids, not text shown by the keypad. The photo shows the cabinet; confirm the model on the cabinet label because remote keypads can look alike.',
  };
}

export const trainer = Object.freeze({
  id: 'veritas-r8',
  title: 'Texecom Veritas R8',
  category: 'Intruder',
  scope: 'Eight numbered zone indicators only, in a fictional observation exercise. No real keypad controls, credentials, programming or sound simulation.',
  image: 'texecom-veritas-r8.webp',
  packId: 'texecom-security',
  source: Object.freeze({
    title: 'Texecom Veritas 8 / 8Compact / R8 User Guide (INS036-5)',
    url: 'https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102941/Veritas-Compact_8_R8-User-INS036-5.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Identify one open zone',
      description: 'Toggle demo zone 3 and match it to the lit Zone 3 indicator.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Compare several open zones',
      description: 'Toggle demo zones 2 and 7. Clear one and check that the other numbered indicator stays lit.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Recognise the baseline',
      description: 'Clear all demo zones and check that none of the eight numbered indicators is lit.',
      pdfPage: 7,
    }),
  ]),
  initialState,
  press,
  view,
});
