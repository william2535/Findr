// Protec 6500 touchscreen recognition, based on the Protec-authored 6500/6600 user guide.
const url = 'https://www.manualslib.com/manual/1836500/Protec-Algo-Tec-6500.html';
const page = (pdfPage, label, description) => ({ pdfPage, label, description, sourceUrl: url + '?page=' + pdfPage });
const scenario = {
  normal: { title: 'Normal status example', lines: ['FINDR training site', 'No active faults in this fictional sample.'] },
  auxiliary: { title: 'Fault summary', specific: 'Aux Supply Fault', lines: ['1 fault', 'A fictional auxiliary supply fault is present.'] },
};
const events = [
  { kind: 'fault', label: 'Auxiliary supply fault', date: '06/12/26', time: '09:43', where: 'Fictional panel 1' },
  { kind: 'fire', label: 'Historical fire event', date: '04/12/26', time: '15:12', where: 'Demo room · Zone 3' },
  { kind: 'fault', label: 'Prior equipment fault', date: '03/12/26', time: '11:20', where: 'Fictional panel 1' },
];
const initialState = () => ({ scenario: 'normal', screen: 'status' });

function press(state, key) {
  if (key === 'demo-normal') return initialState();
  if (key === 'demo-auxiliary') return { scenario: 'auxiliary', screen: 'status' };
  if (key === 'demo-return') return { ...state, screen: 'status' };
  if (key === 'history') return { ...state, screen: 'history' };
  if (key === 'fault-summary' && state.screen === 'status' && state.scenario === 'auxiliary') return { ...state, screen: 'detail' };
  if (['history', 'fire-history', 'other-history'].includes(state.screen)) {
    if (key === 'all-fires') return { ...state, screen: 'fire-history' };
    if (key === 'all-non-fires') return { ...state, screen: 'other-history' };
  }
  return state;
}

function view(state) {
  const example = Object.hasOwn(scenario, state?.scenario) ? scenario[state.scenario] : scenario.normal;
  const indicators = ['General Fault', 'Aux Supply Fault'].map(label => ({
    label, active: Boolean(example.specific),
    ...(example.specific ? { pattern: 'flashing' } : {}),
  }));
  const note = 'Only selected read-only display features are simulated. Example labels and entries are fictional; no hardware or outputs are connected.';
  if (state?.screen === 'detail' && example.specific) {
    return { title: 'Fault detail', lines: [example.specific, 'Fictional panel 1', 'The summary opens more detail about the reported fault.'],
      indicators, note: 'The unaccepted fault indicators are shown with the documented flashing marker; the trainer cannot act on a fault.' };
  }
  if (state?.screen === 'history') {
    return { title: 'History', lines: ['Choose all fires or all non-fires to filter these sample entries.'], indicators, note };
  }
  if (state?.screen === 'fire-history' || state?.screen === 'other-history') {
    const fires = state.screen === 'fire-history';
    return {
      title: fires ? 'View all fires' : 'View all non-fires',
      lines: events.filter(event => (event.kind === 'fire') === fires)
        .map(event => event.date + ' ' + event.time + ' · ' + event.label + ' · ' + event.where),
      indicators, note,
    };
  }
  return { title: example.title, lines: [...example.lines], indicators, note };
}

export const trainer = {
  id: 'protec-6500',
  title: 'Protec Algo-Tec 6500',
  category: 'Fire',
  scope: 'Touchscreen 6500 fascia and selected read-only displays, from the shared 6500/6600 user guide RDM0001/3_2. Not the Protec 6000PLUS repeater. FINDR starts in a fictional training context without login or outputs.',
  image: 'protec-6500.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6500/6600 User Manual · RDM0001/3_2 (archived copy)', url },
  controls: [
    { id: 'fault-summary', label: 'Fault summary · view' },
    { id: 'history', label: 'History' },
    { id: 'all-fires', label: 'View all fires' },
    { id: 'all-non-fires', label: 'View all non-fires' },
    { id: 'demo-normal', label: 'Show normal example', demo: true },
    { id: 'demo-auxiliary', label: 'Show sample auxiliary supply fault', demo: true },
    { id: 'demo-return', label: 'Return to sample status', demo: true },
  ],
  workflows: [
    page(13, 'Recognise the paired fault indications', 'Find General Fault and Aux Supply Fault in the fictional auxiliary supply example.'),
    page(27, 'Open individual fault information', 'Open the sample fault summary to read more detail without changing anything.'),
    page(55, 'Filter fire history', 'In History, view the historical fire entry on its own. These are synthetic events.'),
    page(56, 'Filter non-fire history', 'Switch to non-fires and confirm the sample faults appear without the fire event.'),
  ],
  initialState, press, view,
};
