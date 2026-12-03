const manual = 'https://kentec.co.uk/wp-content/uploads/2018/07/Man-1138-SigmaCP-A_ALARMSENSE_08.pdf';
const commonLabels = [
  'Fire (common)', 'Power On', 'Delay On', 'Test Mode On', 'General Disablement',
  'Power Fault', 'Sounder Fault', 'Fault', 'System Fault', 'Alarm/Fault Warning Silenced',
];
const indicators = [
  ...commonLabels,
  ...Array.from({length: 8}, (_, i) => 'Zone ' + (i + 1) + ' Fire'),
  ...Array.from({length: 8}, (_, i) => 'Zone ' + (i + 1) + ' Fault'),
];

// Each scenario is independent and assumes an otherwise powered panel. Man-1138
// pp. 12–13 describes the indications, not the trainer's scenario buttons.
const scenarios = {
  normal: {
    title: 'Normal condition',
    active: ['Power On'],
    lines: ['The green Power On lamp is the only active indication in this example.'],
  },
  'zone-fire': {
    title: 'Simulated fire · zone 2',
    active: ['Power On', 'Fire (common)', 'Zone 2 Fire'],
    lines: ['Common Fire is steady. The zone 2 fire lamp is flashing in the documented priority-alarm example.'],
    note: 'FINDR highlights flashing lamps steadily and describes their pattern in text. Other configurations may indicate fire differently.',
  },
  'zone-fault': {
    title: 'Simulated fault · zone 4',
    active: ['Power On', 'Fault', 'Zone 4 Fault'],
    lines: ['The general Fault lamp and the fault lamp for zone 4 identify a fictional zone fault.'],
  },
  'sounder-fault': {
    title: 'Simulated sounder fault',
    active: ['Power On', 'Fault', 'Sounder Fault'],
    lines: ['The general Fault lamp and Sounder Fault lamp distinguish this example from a zonal fault.'],
  },
  'power-fault': {
    title: 'Simulated power supply fault',
    active: ['Power On', 'Fault', 'Power Fault'],
    lines: ['The general Fault lamp and Power Fault lamp identify a fictional power supply problem.'],
    note: 'This example represents a still-powered panel with a supply fault, not loss of all power.',
  },
};

export const trainer = {
  id: 'kentec-sigma-cpa',
  fascia: 'kentec-sigma-cpa',
  title: 'Kentec Sigma CP-A AlarmSense',
  category: 'Fire',
  scope: 'KA11080M2 eight-zone AlarmSense fascia. Practise identifying indications, running the lamp test and browsing a fictional zone-test preview. This is not the conventional Sigma CP.',
  image: 'kentec-sigma-cp-a-alarmsense.webp',
  packId: 'kentec-fire',
  source: { title: 'Kentec Sigma CP-A AlarmSense · Man-1138 Issue 08', url: manual },
  controls: [
    { id: 'lamp-test', label: 'Lamp Test' },
    { id: 'buzzer-silence', label: 'Alarm/Fault Warning Silence' },
    { id: 'select-zone', label: 'Select (+1)' },
    { id: 'confirm-preview', label: 'Enter' },
    { id: 'preview', label: 'Open zone-test preview', demo: true },
    { id: 'exit-preview', label: 'Close preview / lamp test', demo: true },
    { id: 'normal', label: 'Show normal state', demo: true },
    { id: 'zone-fire', label: 'Show a fictional fire indication', demo: true },
    { id: 'zone-fault', label: 'Simulate zone 4 fault', demo: true },
    { id: 'sounder-fault', label: 'Simulate sounder fault', demo: true },
    { id: 'power-fault', label: 'Simulate power supply fault', demo: true },
  ],
  workflows: [
    { label: 'Identify the AlarmSense fascia', description: 'Compare the common indicators with the separate red and yellow zone groups in the fascia drawing.', pdfPage: 7 },
    { label: 'Recognise the normal display', description: 'Find the green Power On indicator in the normal-state example.', pdfPage: 13 },
    { label: 'Recognise the priority fire indication', description: 'Find the common Fire lamp and the fictional zone 2 fire indicator.', pdfPage: 13 },
    { label: 'Check the indicators', description: 'Press Lamp Test to light the lamps. The trainer holds the result for inspection; close it using the FINDR control.', pdfPage: 13 },
    { label: 'Explore the two-digit display', description: 'Open the FINDR zone-test preview. Select highlights the next zone; Enter previews the selection without putting any zone into test.', pdfPage: 14 },
    { label: 'Distinguish three fault types', description: 'Compare the extra lamps shown in the zone, sounder and power fault scenarios.', pdfPage: 13 },
  ],

  initialState: () => ({ scenario: 'normal', lamps: false, silenced: false, zone: 0, confirmed: false }),
  press(state, key) {
    if (Object.hasOwn(scenarios, key)) return { ...trainer.initialState(), scenario: key };
    if (key === 'lamp-test') return { ...state, lamps: !state.lamps };
    if (key === 'exit-preview') return { ...state, lamps: false, zone: 0, confirmed: false };
    if (key === 'buzzer-silence' && !state.lamps && state.scenario !== 'normal')
      return { ...state, silenced: true };
    if (key === 'preview') return { ...state, lamps: false, zone: 1, confirmed: false };
    if (state.zone && !state.lamps) {
      if (key === 'select-zone') return { ...state, zone: state.zone % 8 + 1, confirmed: false };
      if (key === 'confirm-preview') return { ...state, confirmed: true };
    }
    return state;
  },
  view(state) {
    const scenario = Object.hasOwn(scenarios, state?.scenario) ? scenarios[state.scenario] : scenarios.normal;
    const active = [...scenario.active, ...(state.silenced ? ['Alarm/Fault Warning Silenced'] : [])];
    const lines = state.lamps ? ['All fascia indicators are lit in this sample.']
      : state.zone ? [state.confirmed ? 'Zone ' + state.zone + ' previewed. No zone was put into test.'
        : 'Zone ' + state.zone + ' is selected.', 'Use Select (+1) to browse zones.']
      : [...scenario.lines, ...(state.silenced ? ['The fictional panel buzzer is silenced. Fire and fault indications remain visible.'] : [])];
    return {
      title: state.lamps ? 'Lamp test' : state.zone ? 'Zone-test preview' : scenario.title,
      lines,
      current: !state.lamps && state.zone ? 'Zone ' + state.zone : '',
      mode: !state.lamps && state.zone ? 't' + state.zone : '',
      indicators: indicators.map(label => ({ label,
        color: label === 'Power On' ? 'green' : (label === 'Fire (common)' || label.endsWith(' Fire')) ? 'red' : 'yellow',
        active: state.lamps || active.includes(label),
        ...(!state.lamps && label === 'Zone 2 Fire' && state.scenario === 'zone-fire' ? {pattern:'flashing'} : {}),
      })),
      note: state.lamps ? 'The trainer holds this view for inspection. Press Lamp Test again to return.'
        : state.zone ? 'FINDR opens the preview directly. No controls are enabled and no testing or disablement is applied.'
        : scenario.note || 'Fictional training scenario. No connection to equipment.',
    };
  },
};
