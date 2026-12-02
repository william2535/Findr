// Tynetec Advent XT2 Manager’s Display Panel, not the XT or the XT2 controller.
// All listed entries are fictional; no resident, monitoring, or call state is created.
const url = 'https://www.tynetec.co.uk/wp-content/uploads/2026/01/FM0817-6-Managers-Panel-User-Manual.pdf';
const events = [
  { date: '05/12/26', time: '09:34', flat: 'Demo Flat A', text: 'Activity stop' },
  { date: '05/12/26', time: '09:18', flat: 'Demo Flat B', text: 'Activity start' },
  { date: '05/12/26', time: '08:52', flat: 'Demo Flat A', text: 'Activity start' },
];
const initialState = () => ({ screen: 'home', example: 'normal', draftFlat: null, appliedFlat: null });

function press(state, key) {
  if (key === 'demo-normal') return initialState();
  if (key === 'demo-offline') return { ...initialState(), example: 'offline' };
  if (key === 'home') return { ...state, screen: 'home' };
  if (state.example !== 'normal') return state;
  if (key === 'event-log' && state.screen === 'home') return { ...state, screen: 'events', draftFlat: null, appliedFlat: null };
  if (state.screen !== 'events') return state;
  if (key === 'demo-flat-a') return { ...state, draftFlat: 'Demo Flat A' };
  if (key === 'refresh') return { ...state, appliedFlat: state.draftFlat };
  if (key === 'clear-filter') return { ...state, draftFlat: null, appliedFlat: null };
  return state;
}

function view(state) {
  const note = 'Offline recognition exercise. No connection to a care system, no personal records, and no calling, monitoring, or configuration controls.';
  if (state?.example === 'offline') {
    return { title: 'Homepage · offline example', lines: ['Offline', 'The real home screen uses a grey Offline label when the display panel is not connected.'], note };
  }
  if (state?.screen === 'events') {
    const visible = events.filter(record => !state.appliedFlat || state.appliedFlat === record.flat);
    return {
      title: 'Event Log · fictional activity',
      lines: [
        'Flat ID: ' + (state.draftFlat || 'All demo flats') + (state.draftFlat !== state.appliedFlat ? ' · not yet refreshed' : ''),
        ...visible.map(row => row.date + ' ' + row.time + ' · ' + row.flat + ' · ' + row.text),
      ],
      note: note + ' FINDR offers one sample Flat ID instead of a dropdown. Use Refresh to apply the draft filter.',
    };
  }
  return {
    title: 'Homepage · normal example',
    lines: ['No Calls', 'System OK'],
    indicators: [
      { label: 'No Calls', active: true, color: 'green' },
      { label: 'System OK', active: true, color: 'green' },
    ],
    note,
  };
}

export const trainer = {
  id: 'tynetec-advent-xt2-manager',
  title: 'Tynetec Advent XT2 Manager’s Display Panel',
  category: 'Warden call',
  scope: 'XT2 touchscreen Manager’s Display Panel matched to FM0817-6, not the earlier XT or the XT2 controller. Fictional home status and event browsing only.',
  image: 'tynetec-xt2-manager.webp',
  packId: 'tynetec-warden-call',
  source: { title: 'Legrand Care/Tynetec Manager’s Display Panel User Manual · FM0817-6', url },
  controls: [
    { id: 'event-log', label: 'Event Log' },
    { id: 'refresh', label: 'Refresh' },
    { id: 'clear-filter', label: 'Clear Filter' },
    { id: 'home', label: 'Back to Homepage' },
    { id: 'demo-normal', label: 'Show normal homepage', demo: true },
    { id: 'demo-offline', label: 'Show offline homepage', demo: true },
    { id: 'demo-flat-a', label: 'Select demo Flat A', demo: true },
  ],
  workflows: [
    { label: 'Recognise normal status', description: 'Find the No Calls and System OK labels shown on the touchscreen homepage.', pdfPage: 5 },
    { label: 'Recognise disconnected status', description: 'Compare the illustrative Offline label with the normal example.', pdfPage: 5 },
    { label: 'Browse a fictional event list', description: 'Open Event Log and compare the date, time, Flat ID and description fields before returning home.', pdfPage: 6 },
    { label: 'Try a sample Flat ID filter', description: 'Choose demo Flat A, refresh the list to apply it, then clear the filter to restore the full sample.', pdfPage: 6 },
  ],
  initialState, press, view,
};
