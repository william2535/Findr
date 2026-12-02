// Scantronic 9851 User Guide 496694 Issue 1, PDF pp. 4, 6, 10, 27–29.
// No access, setting or configuration path. Training starts from a demo panel
// or a pre-opened fictional log. Key behaviour is scoped to reading that log.
const startTime = Date.UTC(2026, 11, 2, 9, 0);
const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: '2-digit', month: '2-digit', year: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const event = (message, step) => ({
  message, stamp: format.format(new Date(startTime + step * 120000)).replace(', ', ' '),
});

const controls = Object.freeze([
  Object.freeze({id: 'older', label: '1'}),
  Object.freeze({id: 'newer', label: '3'}),
  Object.freeze({id: 'timestamp', label: '✓'}),
  Object.freeze({id: 'exit-log', label: '✕'}),
  Object.freeze({id: 'demo-open-log', label: 'Open demo event log', demo: true}),
  Object.freeze({id: 'demo-mains-fail', label: 'Show demo mains fault', demo: true}),
  Object.freeze({id: 'demo-mains-restored', label: 'Restore demo mains', demo: true}),
]);

const initialState = () => ({
  mains: 'present', page: 'status', index: 0, showTime: false,
  step: 0, log: [event('System Startup', 0)],
});

function setDemoMains(state, mains, message) {
  if (state.mains === mains) return state;
  const step = state.step + 1;
  return {
    mains, page: 'status', index: 0, showTime: false, step,
    log: [event(message, step), ...state.log].slice(0, 250),
  };
}

function press(state, key) {
  switch (key) {
    case 'demo-open-log':
      return {...state, page: 'log', index: 0, showTime: false};
    case 'demo-mains-fail':
      return setDemoMains(state, 'interrupted', 'AC Fail');
    case 'demo-mains-restored':
      return setDemoMains(state, 'present', 'AC Restore');
  }

  if (state.page !== 'log') return state;
  const max = state.log.length - 1;
  switch (key) {
    case 'older':
      return {...state, index: Math.min(max, state.index + 1)};
    case 'newer':
      return {...state, index: Math.max(0, state.index - 1)};
    case 'timestamp':
      return {...state, showTime: !state.showTime};
    case 'exit-log':
      return {...state, page: 'status', index: 0, showTime: false};
    default:
      return state;
  }
}

function view(state) {
  const faulted = state.mains === 'interrupted';
  const indicators = [
    {label: faulted ? 'Mains indicator (slow flash)' : 'Mains indicator (steady)', active: true},
    {label: 'Service indicator', active: faulted},
  ];
  if (state.page === 'log') {
    const log = state.log;
    const item = log[state.index];
    return {
      title: 'Demo event log',
      lines: [
        state.showTime ? item.stamp : item.message,
        `Event ${state.index + 1} of ${log.length}, newest first.`,
      ],
      indicators,
      note: 'Log messages follow the guide. Dates and times use a simplified fictional display. The demo opens the log for you.',
    };
  }

  return {
    title: 'Demo 9930 display',
    lines: faulted
      ? ['MAINS Fail', 'The service lamp is lit. The mains lamp flashes slowly while this snapshot represents battery operation.']
      : ['Mains present in this scenario.', 'The mains indicator is steady and the service indicator is off.'],
    indicators,
    note: 'This is a training snapshot, not a live LCD. The pictured 9930 keypad is shared with other panels; this exercise uses the 9851 guide only.',
  };
}

export const trainer = Object.freeze({
  id: 'scantronic-9851',
  title: 'Scantronic 9851 / 9930 LCD keypad',
  category: 'Intruder',
  scope: 'Read a mains-fault snapshot and browse a fictional event log. The source image is the 9930 remote keypad, shared with other panels; this build covers the 9851 only.',
  image: 'eaton-scantronic-9651-9751-9752-9851-9930.webp',
  packId: 'eaton-scantronic-security',
  source: Object.freeze({
    title: 'Scantronic 9851 User Guide (496694, Issue 1)',
    url: 'https://securexsecurity.co.uk/wp-content/uploads/2023/06/scantronic-9851-user-guide.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Recognise a mains fault',
      description: 'Show the demo fault and compare the labelled indicators with the steady-mains snapshot.',
      pdfPage: 10,
    }),
    Object.freeze({
      label: 'Read older and newer entries',
      description: 'Open the demo event log, then use the supported keypad keys to move between entries.',
      pdfPage: 28,
    }),
    Object.freeze({
      label: 'Check the event timestamp',
      description: 'In the demo log, switch between the event text and its fictional date and time. Leave the log to return to the same snapshot.',
      pdfPage: 28,
    }),
    Object.freeze({
      label: 'Compare failure and restoration',
      description: 'Show a demo mains fault, restore demo mains, then find both entries in the demo event log.',
      pdfPage: 29,
    }),
  ]),
  initialState,
  press,
  view,
});
