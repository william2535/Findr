// Protec Algo-Tec 6300, not the 6100. Only bounded read-only screens are included.
const url = 'https://www.specifiedby.com/protec-fire-detection-plc/6300-fire-alarm-control-panel/protec-fire-detection-plc_6300-fire-alarm-control-panel_operations_3_cdf519ed-962c-4021-a949-14865e13a0c5.pdf';
const faults = [
  { type: 'Device fault', zone: '03', loop: '01', address: '017', location: 'Training room' },
  { type: 'Device fault', zone: '08', loop: '02', address: '044', location: 'Demo stairwell' },
];
const history = [
  { ...faults[0], active: true, timestamp: '09:38:27 04/12/26' },
  { ...faults[1], active: true, timestamp: '09:30:11 04/12/26' },
  { type: 'Previous fire event', zone: '05', loop: '01', address: '022', location: 'Sample corridor', active: false, timestamp: '14:18:05 02/12/26' },
];
const initialState = () => ({ screen: 'normal', index: 0, location: false });
const displayAddress = entry => 'Zone ' + entry.zone + ' · Loop ' + entry.loop + ' · Address ' + entry.address;
const allowedScreens = new Set(['normal', 'faults', 'log', 'advanced']);
const scroll = (n, key, length) => (n + (key === 'next' ? 1 : length - 1)) % length;

function press(state, key) {
  if (key === 'demo-normal') return initialState();
  if (key === 'demo-faults') return { screen: 'faults', index: 0, location: false };
  if (key === 'demo-log') return { screen: 'log', index: 0, location: false };
  if (key === 'menu' && state.screen !== 'normal') {
    return state.screen === 'log' ? { screen: 'advanced', index: 0, location: false } : initialState();
  }
  if (key === 'select' && state.screen === 'log') return { ...state, location: !state.location };
  if (key === 'next' || key === 'previous') {
    const length = state.screen === 'log' ? history.length : state.screen === 'faults' ? faults.length : 0;
    if (length) return { ...state, index: scroll(state.index, key, length), location: false };
  }
  return state;
}

function view(state) {
  const screen = allowedScreens.has(state?.screen) ? state.screen : 'normal';
  if (screen === 'faults') {
    const entry = faults[state.index] || faults[0];
    return {
      title: 'View faults',
      lines: [entry.type, displayAddress(entry)],
      note: 'FINDR opens the first fictional fault directly. Previous and Next cycle the sample list. Fault text is illustrative.',
    };
  }
  if (screen === 'log') {
    const entry = history[state.index] || history[0];
    const number = String(history.indexOf(entry) + 1).padStart(2, '0');
    return {
      title: 'Display event log',
      lines: ['EVENT ' + number + (entry.active ? '*' : '') + ' of ' + history.length + ' · ' + entry.timestamp,
        state.location ? entry.location : entry.type + ' · ' + displayAddress(entry)],
      note: 'An asterisk marks an event that remains active. This fictional log opens after the counter screen, which is not simulated.',
    };
  }
  if (screen === 'advanced') {
    return { title: 'Advanced options · training exit', lines: ['Event log closed.'], note: 'Only the event viewer is included from this menu.' };
  }
  return { title: 'Normal display', lines: ['SYSTEM NORMAL · 09:00:00 04/12/26', 'FINDR TRAINING SITE'],
    note: 'The LCD illustrates the documented normal screen with fictional date, time and site text.' };
}

export const trainer = {
  id: 'protec-6300',
  title: 'Protec Algo-Tec 6300',
  category: 'Fire',
  scope: '6300 1–4 loop panel, 93-518-18 Issue 3 Rev 6, software 4.54. Read-only LCD recognition and sample history; no commands other than viewing. Photo is the model-specific manual cover illustration.',
  image: 'protec-6300.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6300 Operating Manual · 93-518-18 Issue 3 Rev 6', url },
  controls: [
    { id: 'previous', label: 'Previous' },
    { id: 'select', label: 'Select · menu only' },
    { id: 'next', label: 'Next' },
    { id: 'menu', label: 'Menu · back' },
    { id: 'demo-normal', label: 'Show normal display', demo: true },
    { id: 'demo-faults', label: 'Open sample fault list', demo: true },
    { id: 'demo-log', label: 'Open sample event log', demo: true },
  ],
  workflows: [
    { label: 'Recognise the normal screen', description: 'Identify the panel state, time and date and a fictional site banner.', pdfPage: 6 },
    { label: 'Browse fictional faults', description: 'Open the sample list then compare the two addresses using Next and Previous.', pdfPage: 9 },
    { label: 'Read the event sequence', description: 'Find the most recent event and compare it with older entries. An asterisk identifies a still-active example.', pdfPage: 21 },
    { label: 'Reveal an event’s location', description: 'In the sample log, Select uses the physical key’s menu-only role to switch between an event’s address and location text. Menu closes the viewer.', pdfPage: 21 },
  ],
  initialState, press, view,
};
