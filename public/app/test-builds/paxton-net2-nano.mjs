// Paxton Net2 nano control unit ins-30075, PDF page 2.
// These three snapshots represent fictional readings, not controls on a board.
const scenarios = Object.freeze({
  'no-power': {
    label: 'No power shown',
    powered: false,
    wireless: false,
    explanation: 'The green 12V indicator is off in this example. The snapshot does not diagnose why.',
  },
  running: {
    label: 'Software running · no activity shown',
    powered: true,
    wireless: false,
    explanation: 'The green 12V light indicates power. The flashing green OK light indicates the controller software is running. No wireless activity is shown in this snapshot.',
  },
  wireless: {
    label: 'Net2Air activity shown',
    powered: true,
    wireless: true,
    explanation: 'The blue Net2Air light indicates transmit or receive activity. It does not identify the direction or prove a server session.',
  },
});

const controls = Object.freeze(Object.entries(scenarios).map(([id, scenario]) =>
  Object.freeze({id, label: `Show: ${scenario.label}`, demo: true})));

const initialState = () => ({scenario: 'running'});

function press(state, key) {
  return typeof key === 'string' && Object.hasOwn(scenarios, key) && key !== state.scenario
    ? {scenario: key}
    : state;
}

function view(state) {
  const {label, powered, wireless, explanation} = scenarios[state.scenario];
  return {
    title: label,
    lines: [explanation],
    indicators: [
      {label: '12V power', active: powered, color: 'green'},
      {label: 'OK · software running', active: powered, color: 'green', ...(powered ? {pattern: 'flashing'} : {})},
      {label: 'Net2Air · wireless activity', active: wireless, color: 'blue'},
    ],
    note: 'The blue activity light is shown at one instant; a dark light in a single snapshot does not prove a fault. This example uses the pictured Net2 Nano controller and does not connect to any hardware.',
  };
}

export const trainer = Object.freeze({
  id: 'paxton-net2-nano',
  title: 'Paxton Net2 Nano',
  category: 'Access control',
  scope: 'Identify power, software-running and wireless-activity indicators on the Net2 Nano control unit. This is not the wired Net2 Plus and does not operate a door or configure a controller.',
  image: 'paxton-net2-nano.webp',
  packId: 'paxton-access-control',
  source: Object.freeze({
    title: 'Paxton Net2 nano control unit (ins-30075)',
    url: 'https://www.paxton-access.com/wp-content/uploads/2019/03/ins-30075.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Identify the power light',
      description: 'Compare the fictional unpowered and running snapshots to locate the documented green 12V indicator.',
      pdfPage: 2,
    }),
    Object.freeze({
      label: 'Distinguish power from software status',
      description: 'In the running snapshot, compare the steady 12V light with the flashing OK indicator.',
      pdfPage: 2,
    }),
    Object.freeze({
      label: 'Spot wireless activity',
      description: 'Compare the two powered snapshots. The blue light marks Net2Air activity in one; the OK light still represents running software in both.',
      pdfPage: 2,
    }),
  ]),
  initialState,
  press,
  view,
});
