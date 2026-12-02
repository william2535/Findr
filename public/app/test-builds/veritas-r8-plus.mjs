// Texecom INS046-8 §§ To Display Log Events, PDF pp. 6–7.
// Replay of seven fictional records only. Every control below belongs to
// FINDR, not to the hardware keypad; entry and exit sequences are not modelled.
const records = Object.freeze([
  Object.freeze([6, 2, 8]),
  Object.freeze([2]),
  Object.freeze([1, 4]),
  Object.freeze([3, 4, 5]),
  Object.freeze([5]),
  Object.freeze([8, 7]),
  Object.freeze([7, 6, 1]),
]);
const zones = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
const controls = Object.freeze([
  Object.freeze({id: 'open-log', label: 'Open fictional log', demo: true}),
  ...records.map((_, index) => Object.freeze({
    id: `event-${index + 1}`, label: `Load demo event ${index + 1}`, demo: true,
  })),
  Object.freeze({id: 'close-log', label: 'Return to demo overview', demo: true}),
]);

const initialState = () => ({demoEvent: null});

function press(state, key) {
  if (key === 'open-log') return {demoEvent: 1};
  if (key === 'close-log') return initialState();
  const match = typeof key === 'string' ? /^event-([1-7])$/.exec(key) : null;
  return state.demoEvent !== null && match ? {demoEvent: Number(match[1])} : state;
}

function view(state) {
  const note = 'FINDR labels show what would flash or stay steady; there is no animation, sound or live panel. The manufacturer photo shows the cabinet, not a distinct keypad fascia.';
  if (state.demoEvent === null) return {
    title: 'Fictional event replay',
    lines: ['Open the fictional log to compare the zone indicators in seven sample records.'],
    indicators: zones.map(zone => ({label: `Zone ${zone}`, active: false})),
    note,
  };
  const [first, ...later] = records[state.demoEvent - 1];
  const order = state.demoEvent === 1 ? ' (newest)' : state.demoEvent === 7 ? ' (oldest)' : '';
  return {
    title: `Demo event ${state.demoEvent} of 7${order}`,
    lines: [
      `First recorded zone: ${first} (flashing).`,
      later.length ? `Subsequently opened zones: ${later.join(', ')} (steady).` : 'No other zones opened in this record.',
    ],
    indicators: zones.map(zone => ({
      label: zone === first ? `Zone ${zone} (flash)` : later.includes(zone) ? `Zone ${zone} (steady)` : `Zone ${zone}`,
      active: zone === first || later.includes(zone),
    })),
    note,
  };
}

export const trainer = Object.freeze({
  id: 'veritas-r8-plus',
  title: 'Texecom Veritas R8 Plus',
  category: 'Intruder',
  scope: 'Replay seven fictional alarm records to distinguish the first recorded zone from those opened later. The photographed R8 Plus cabinet resembles the R8; confirm the model label rather than relying on appearance.',
  image: 'texecom-veritas-r8-plus.webp',
  packId: 'texecom-security',
  source: Object.freeze({
    title: 'Texecom Veritas R8 Plus User Guide (INS046-8)',
    url: 'https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102940/INS046-8-Veritas-R8-Plus-User-Guide.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Identify the first recorded zone',
      description: 'Open the fictional log. Compare the indicator marked flashing with the steady indicators.',
      pdfPage: 6,
    }),
    Object.freeze({
      label: 'Recognise a single-zone event',
      description: 'Load demo event 2 and check that only one numbered light is active.',
      pdfPage: 6,
    }),
    Object.freeze({
      label: 'Compare newest with oldest',
      description: 'Load demo events 1 and 7 and compare their stored indicators. Return to the demo overview when finished.',
      pdfPage: 7,
    }),
  ]),
  initialState,
  press,
  view,
});
