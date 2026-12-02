const manual = 'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/CTEC%20CFP%20UNIVERSAL%20USER%20MNL%20DFU7001020_REV2.pdf';
const indicators = [
  'Supply Present', 'General Fire', 'General Fault', 'Power Supply Fault', 'Sounder Status',
  ...Array.from({ length: 4 }, (_, i) => 'Zone ' + (i + 1) + ' Fire'),
  ...Array.from({ length: 4 }, (_, i) => 'Zone ' + (i + 1) + ' Fault/Disable/Test'),
];

// Lamp examples only. The trainer assumes an otherwise powered CFP704-2.
const scenarios = {
  normal: {
    title: 'Supply available',
    other: [],
    lines: ['The steady green Supply Present lamp shows that the panel has power.'],
  },
  fire: {
    title: 'Fictional fire indication in zone 2',
    other: ['General Fire', 'Zone 2 Fire'],
    lines: ['General Fire and the zone 2 fire lamp are flashing red in this sample.'],
  },
  'zone-fault': {
    title: 'Fictional zone 3 fault',
    other: ['General Fault', 'Zone 3 Fault/Disable/Test'],
    lines: ['General Fault and the zone 3 Fault/Disable/Test lamp are flashing yellow together. The zone lamp alone is not enough to distinguish the condition.'],
  },
  'supply-fault': {
    title: 'Fictional power supply fault',
    other: ['General Fault', 'Power Supply Fault'],
    lines: ['General Fault and Power Supply Fault are flashing yellow. In this example the panel still has power.'],
  },
  'sounder-fault': {
    title: 'Fictional sounder status fault',
    other: ['General Fault', 'Sounder Status'],
    lines: ['General Fault and Sounder Status are flashing yellow in this example of a sounder circuit fault.'],
  },
};

export const trainer = {
  id: 'c-tec-cfp-alarmsense',
  title: 'C-TEC CFP AlarmSense · CFP704-2',
  category: 'Fire',
  scope: 'Four-zone CFP704-2 two-wire variant. Lamp recognition only. C-TEC shares the cabinet picture across its CFP range, so use the part code to distinguish this variant from CFP Standard and Economy.',
  image: 'c-tec-cfp-alarmsense.webp',
  packId: 'c-tec-fire',
  source: { title: 'C-TEC CFP family user guide · DFU7001020 Rev 2 (archived copy)', url: manual },
  controls: [
    { id: 'normal', label: 'Show supply available', demo: true },
    { id: 'fire', label: 'Show fictional zone 2 fire', demo: true },
    { id: 'zone-fault', label: 'Show fictional zone 3 fault', demo: true },
    { id: 'supply-fault', label: 'Show fictional power fault', demo: true },
    { id: 'sounder-fault', label: 'Show fictional sounder status fault', demo: true },
  ],
  workflows: [
    { label: 'Identify the applicable CFP variant', description: 'Use the AlarmSense row in the model chart and the CFP704-2 part code rather than relying on cabinet appearance.', pdfPage: 3 },
    { label: 'Recognise supply and fire indications', description: 'Compare steady green Supply Present with the flashing red general and zonal fire indications.', pdfPage: 7 },
    { label: 'Read shared zone fault indicators', description: 'Find the common warning and the zone lamp that identifies the fictional fault. Do not infer fault from the shared zone lamp alone.', pdfPage: 9 },
    { label: 'Compare equipment fault indications', description: 'Compare the power supply and sounder fault examples; the same General Fault lamp is accompanied by a different indicator.', pdfPage: 9 },
  ],
  initialState: () => ({ scenario: 'normal' }),
  press(state, key) {
    return Object.hasOwn(scenarios, key) ? { scenario: key } : state;
  },
  view(state) {
    const scenario = Object.hasOwn(scenarios, state?.scenario) ? scenarios[state.scenario] : scenarios.normal;
    const active = new Set(['Supply Present', ...scenario.other]);
    return {
      title: scenario.title,
      lines: [...scenario.lines],
      indicators: indicators.map(label => ({ label, active: active.has(label) })),
      note: 'FINDR highlights active lamps steadily and describes their documented colour and flashing in text. These are scenario controls, not physical panel buttons. No hardware connection.',
    };
  },
};
