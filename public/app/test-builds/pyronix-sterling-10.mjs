// Pyronix Sterling 10 LCD user guide RINS211-4, PDF p. 2.
// Demonstration snapshots only: the switches below belong to FINDR,
// not to the panel. The keypad's command sequences are not modelled.
const faults = Object.freeze({
  bell: Object.freeze({name: 'Bell fuse failure', teaching: 'The recorded fault refers to the bell circuit fuse.'}),
  auxiliary: Object.freeze({name: 'Auxiliary fuse failure', teaching: 'This is separate from the bell circuit fuse fault.'}),
  telephone: Object.freeze({name: 'Telephone line failure', teaching: 'This recorded fault refers to a telephone line issue, not mains supply.'}),
  mains: Object.freeze({name: 'Mains (AC) failure', teaching: 'The documented mains-loss indication is Power Fail. This snapshot represents standby battery operation.'}),
});
// The physical arrows browse this fictional list in the documented direction.
const history = Object.freeze([
  {title: 'SYSTEM DISARMED', detail: 'UNSET     USER 1'},
  {title: 'INTRUDER ALARM', detail: 'ZONE 3'},
  {title: 'TAMPER ALARM', detail: 'ZONE 2'},
]);
const faultLCD = Object.freeze({
  bell: ['BELL FUSE', 'FAILURE'], auxiliary: ['AUXILIARY FUSE', 'FAILURE'],
  telephone: ['TELEPHONE LINE', 'FAILURE'], mains: ['MAINS (AC)', 'FAILURE'],
});
const controls = Object.freeze([
  Object.freeze({id: 'open-log', label: 'Open read-only event log exercise', demo: true}),
  Object.freeze({id: 'up', label: 'Up: older entry'}),
  Object.freeze({id: 'down', label: 'Down: newer entry'}),
  Object.freeze({id: 'func', label: 'FUNC / ENTER: close event log'}),
  Object.freeze({id: 'cover', label: 'Keypad cover'}),
  ...Object.entries(faults).map(([id, fault]) => Object.freeze({
    id: `show-${id}`, label: `Demo: ${fault.name}`, demo: true,
  })),
  Object.freeze({id: 'view-fault', label: 'View fictional fault record', demo: true}),
  Object.freeze({id: 'back', label: 'Back to fictional status', demo: true}),
  Object.freeze({id: 'clear', label: 'Clear demo scenario', demo: true}),
]);

const initialState = () => ({fault: null, screen: 'status', index: 0, covered: false});

function press(state, key) {
  if (key === 'cover') return {...state, covered: !state.covered};
  if (key === 'open-log') return {...state, screen: 'log', index: 0, covered: false};
  if (state.screen === 'log' && !state.covered) {
    if (key === 'func') return {...state, screen: 'status'};
    if (key === 'up' || key === 'down') {
      const index = Math.max(0, Math.min(history.length - 1, state.index + (key === 'up' ? 1 : -1)));
      return index === state.index ? state : {...state, index};
    }
  }
  if (key === 'clear') return initialState();
  if (key === 'back') return {...state, screen: 'status'};
  if (key === 'view-fault') return {...state, screen: 'record'};
  const id = typeof key === 'string' && key.startsWith('show-') ? key.slice(5) : '';
  return Object.hasOwn(faults, id) ? {...state, fault: id, screen: 'status'} : state;
}

function view(state) {
  const fault = state.fault && faults[state.fault];
  const note = 'Text and context represent an LCD training snapshot, not a live connection. This model is the LCD version, not the separate ICON keypad. No fault tone is played.';
  if (state.screen === 'log') {
    const entry = history[state.index];
    return {
      title: 'Read-only event log',
      lines: [entry.title, entry.detail],
      display: [entry.title, entry.detail],
      current: `Entry ${state.index + 1} of ${history.length}: ${entry.title}, ${entry.detail.replace(/ +/g, ' ')}`,
      note: 'Fictional history. Up is older; Down is newer. FUNC / ENTER returns to status.',
    };
  }
  if (state.screen === 'record') return {
    title: 'Fictional fault record',
    display: fault ? faultLCD[state.fault] : ['NO ACTIVE FAULT'],
    current: fault?.name || 'No active fault',
    lines: fault ? [fault.name, fault.teaching] : ['No active fault in this exercise.'],
    note: fault ? fault.teaching + ' Fictional record only.' : note,
  };
  if (state.fault === 'mains') return {
    title: 'Demo LCD status',
    display: ['Power Fail'], current: 'Power Fail',
    lines: ['Power Fail', 'Mains is interrupted in this scenario; the panel is represented as relying on its standby battery.'],
    note,
  };
  return {
    title: 'Demo LCD status',
    display: [fault ? 'SYSTEM FAULT' : 'SYSTEM DISARMED'],
    lines: [fault ? 'The LCD indicates a simulated fault. Open the fictional fault record to identify it.' : 'No fault has been selected in this exercise.'],
    note,
  };
}

export const trainer = Object.freeze({
  id: 'pyronix-sterling-10',
  title: 'Pyronix Sterling 10 LCD',
  category: 'Intruder',
  fascia: 'sterling-10-legacy-lcd',
  scope: 'Practise reading event history and fault snapshots on the older, flip-cover LCD keypad. This is not the ICON version or a connection to a real panel.',
  image: 'pyronix-sterling-10.webp',
  packId: 'pyronix-security',
  source: Object.freeze({
    title: 'Pyronix Sterling 10 LCD User Guide (RINS211-4)',
    url: 'https://www.britishsecuritytechnologies.com/wp-content/uploads/manuals/pyronix-user-guide/Sterling%2010%20LCD%20User%20Manual.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Read the latest event and scroll back',
      description: 'Open the practice log. Up selects the previous entry; Down moves toward the latest entry. FUNC / ENTER leaves the exercise.',
      pdfPage: 4,
    }),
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
