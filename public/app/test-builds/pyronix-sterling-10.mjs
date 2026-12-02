// Pyronix Sterling 10 LCD user guide RINS211-4, PDF p. 2.
// Demonstration snapshots only: the switches below belong to FINDR,
// not to the panel. The keypad's command sequences are not modelled.
const faults = Object.freeze({
  bell: Object.freeze({name: 'Bell fuse failure', teaching: 'The recorded fault refers to the bell circuit fuse.'}),
  auxiliary: Object.freeze({name: 'Auxiliary fuse failure', teaching: 'This is separate from the bell circuit fuse fault.'}),
  telephone: Object.freeze({name: 'Telephone line failure', teaching: 'This recorded fault refers to a telephone line issue, not mains supply.'}),
  mains: Object.freeze({name: 'Mains (AC) failure', teaching: 'The documented mains-loss indication is Power Fail. This snapshot represents standby battery operation.'}),
});
const controls = Object.freeze([
  ...Object.entries(faults).map(([id, fault]) => Object.freeze({
    id: `show-${id}`, label: `Demo: ${fault.name}`, demo: true,
  })),
  Object.freeze({id: 'view-fault', label: 'View fictional fault record', demo: true}),
  Object.freeze({id: 'back', label: 'Back to fictional status', demo: true}),
  Object.freeze({id: 'clear', label: 'Clear demo scenario', demo: true}),
]);

const initialState = () => ({fault: null, screen: 'status'});

function press(state, key) {
  if (key === 'clear') return initialState();
  if (key === 'back') return {...state, screen: 'status'};
  if (key === 'view-fault') return {...state, screen: 'record'};
  const id = typeof key === 'string' && key.startsWith('show-') ? key.slice(5) : '';
  return Object.hasOwn(faults, id) ? {fault: id, screen: 'status'} : state;
}

function view(state) {
  const fault = state.fault && faults[state.fault];
  const note = 'Text and context represent an LCD training snapshot, not a live connection. This model is the LCD version, not the separate ICON keypad. No fault tone is played.';
  if (state.screen === 'record') return {
    title: 'Fictional fault record',
    lines: fault ? [fault.name, fault.teaching] : ['No active fault in this exercise.'],
    note,
  };
  if (state.fault === 'mains') return {
    title: 'Demo LCD status',
    lines: ['Power Fail', 'Mains is interrupted in this scenario; the panel is represented as relying on its standby battery.'],
    note,
  };
  return {
    title: 'Demo LCD status',
    lines: [fault ? 'The LCD indicates a simulated fault. Open the fictional fault record to identify it.' : 'No fault has been selected in this exercise.'],
    note,
  };
}

export const trainer = Object.freeze({
  id: 'pyronix-sterling-10',
  title: 'Pyronix Sterling 10 LCD',
  category: 'Intruder',
  scope: 'Recognise the LCD mains-loss display and compare four fictional fault records. The catalogue image shows the cabinet and remote LCD keypad; confirm the model from its cabinet label.',
  image: 'pyronix-sterling-10.webp',
  packId: 'pyronix-security',
  source: Object.freeze({
    title: 'Pyronix Sterling 10 LCD User Guide (RINS211-4)',
    url: 'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Pyronix%20Sterling%2010%20user%20guide.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Recognise the Power Fail display',
      description: 'Choose the mains failure scenario and compare its LCD snapshot with the normal demo status.',
      pdfPage: 2,
    }),
    Object.freeze({
      label: 'Compare the two fuse fault labels',
      description: 'Load each fuse fault and open the fictional fault record to see how it is identified.',
      pdfPage: 2,
    }),
    Object.freeze({
      label: 'Distinguish telephone and supply faults',
      description: 'Compare the telephone and mains records without changing any settings.',
      pdfPage: 2,
    }),
  ]),
  initialState,
  press,
  view,
});
