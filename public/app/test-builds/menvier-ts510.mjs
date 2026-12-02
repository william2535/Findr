const url = 'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Menvier%20TS510%20%26%20500%20User.pdf';
const indications = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'POWER', 'TAMPER', 'CALL ENGR', 'PA', 'EXIT'];
const scenarios = {
  normal: {
    title: 'Normal indications',
    active: ['POWER'],
    lines: ['Power indicator lit', 'No fault indications in this example.'],
  },
  'mains-loss': {
    title: 'Simulated mains loss',
    active: [],
    lines: ['POWER light out', 'The guide associates this with loss of the mains supply.'],
  },
  'line-trouble': {
    title: 'Simulated monitored line problem',
    active: ['POWER', 'CALL ENGR'],
    lines: ['CALL ENGR flashing in this example', 'The guide associates this with a telephone-line problem where monitoring is connected.'],
    note: 'The trainer lights the indicator steadily as a visual marker; the text describes the panel’s flashing state.',
  },
  'zone-tamper': {
    title: 'Simulated zone 3 tamper indication',
    active: ['POWER', 'TAMPER', 'Zone 3'],
    lines: ['TAMPER indication active', 'A zone light can also flash. This fictional example shows zone 3.'],
    note: 'The zone light is highlighted steadily here. The guide describes steady or flashing tamper indications and does not guarantee a zone indication every time.',
  },
};

export const trainer = {
  id: 'menvier-ts510',
  title: 'Menvier TS510',
  category: 'Intruder',
  scope: 'TS510 front-panel LED recognition only; based on the shared TS510/TS500 Issue A guide. The remote keypad is not simulated.',
  image: 'menvier-ts500-ts510.webp',
  packId: 'menvier-security',
  source: { title: 'Menvier TS510 & TS500 Installation & User Guide · 496525 Issue A (archived copy)', url },
  controls: [
    { id: 'normal', label: 'Show normal state', demo: true },
    { id: 'mains-loss', label: 'Simulate mains loss', demo: true },
    { id: 'line-trouble', label: 'Simulate monitored line problem', demo: true },
    { id: 'zone-tamper', label: 'Simulate zone 3 tamper', demo: true },
  ],
  workflows: [
    { label: 'Identify the TS510 front-panel indicators', description: 'Compare the five zone lights and five status labels with the assembly drawing. The archive image covers both models; confirm the real panel label separately.', pdfPage: 2 },
    { label: 'Recognise the mains-loss indication', description: 'Compare the normal state with the fictional mains-loss example and find the POWER light.', pdfPage: 10 },
    { label: 'Recognise the monitored-line indication', description: 'Find CALL ENGR in the fictional monitored-line example, and distinguish it from the other status indicators.', pdfPage: 10 },
    { label: 'Recognise a possible zone tamper indication', description: 'Find TAMPER and the example zone indicator. The manual allows a tamper indication without a zone light.', pdfPage: 10 },
  ],
  initialState: () => ({ scenario: 'normal' }),
  press(state, key) {
    return Object.hasOwn(scenarios, key) ? { scenario: key } : state;
  },
  view(state) {
    const scenario = Object.hasOwn(scenarios, state?.scenario) ? scenarios[state.scenario] : scenarios.normal;
    return {
      title: scenario.title,
      lines: [...scenario.lines],
      indicators: indications.map(label => ({ label, active: scenario.active.includes(label) })),
      note: scenario.note || 'FINDR demo input only. No physical keypad keys or live panel connection.',
    };
  },
};
