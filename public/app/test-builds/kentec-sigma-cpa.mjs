const manual = 'https://kentec.co.uk/wp-content/uploads/2018/07/Man-1138-SigmaCP-A_ALARMSENSE_08.pdf';
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const initialState=(role='al1')=>({role,scenario:'normal',lamps:false,silenced:false,zone:0,confirmed:false,operatingTest:false,onTest:[],tested:[]});
const controlAvailable=(s,key)=>key==='demo-zone-detector'?s.role==='al2'&&s.operatingTest&&s.onTest.includes(s.zone):true;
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
  scope: 'KA11080M2 eight-zone AlarmSense fascia. Practise identifying indications, running the lamp test, and toggling a fictional Level 2 zone test. This is not the conventional Sigma CP.',
  image: 'kentec-sigma-cp-a-alarmsense.webp',
  packId: 'kentec-fire',
  source: { title: 'Kentec Sigma CP-A AlarmSense · Man-1138 Issue 08', url: manual },
  roles,controlAvailable,
  controls: [
    {id:'mode',label:'Mode (+10)'},
    {id:'demo-zone-detector',label:'Trigger the selected demo detector',demo:true},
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
    { label: 'Start or end a fictional zone test', description: 'Choose Level 2, use Mode to open the t display, select the demo zone and press Enter. Repeat to finish.', pdfPage: 14 },
    { label: 'Distinguish three fault types', description: 'Compare the extra lamps shown in the zone, sounder and power fault scenarios.', pdfPage: 13 },
  ],

  initialState,
  press(state, key) {
    const role=roles.find(r=>key==='practice-role:'+r.id);
    if(role)return role.id===state.role?state:{...initialState(role.id),scenario:state.scenario,onTest:state.onTest,tested:state.tested};
    if(!controlAvailable(state,key))return state;
    if (Object.hasOwn(scenarios,key)) return {...initialState(state.role),scenario:key,onTest:state.onTest,tested:state.tested};
    if(key==='mode'&&state.role==='al2'&&!state.lamps)return {...state,operatingTest:true,zone:1,confirmed:false};
    if(key==='demo-zone-detector')return state.tested.includes(state.zone)?state:{...state,tested:[...state.tested,state.zone]};
    if (key === 'lamp-test') return { ...state, lamps: !state.lamps };
    if (key === 'exit-preview') return { ...state, lamps: false, zone: 0, confirmed: false,operatingTest:false };
    if (key === 'buzzer-silence' && !state.lamps && state.scenario !== 'normal')
      return { ...state, silenced: true };
    if (key === 'preview') return { ...state, lamps: false, zone: 1, confirmed: false,operatingTest:false };
    if (state.zone && !state.lamps) {
      if (key === 'select-zone') return { ...state, zone: state.zone % 8 + 1, confirmed: false };
      if (key === 'confirm-preview'){
        if(state.role!=='al2'||!state.operatingTest)return {...state,confirmed:true};
        const enabled=state.onTest.includes(state.zone);
        return {...state,confirmed:true,
          onTest:enabled?state.onTest.filter(z=>z!==state.zone):[...state.onTest,state.zone],
          tested:state.tested.filter(z=>z!==state.zone)};
      }
    }
    return state;
  },
  view(state) {
    const scenario = Object.hasOwn(scenarios, state?.scenario) ? scenarios[state.scenario] : scenarios.normal;
    const active = [...scenario.active, ...(state.silenced ? ['Alarm/Fault Warning Silenced'] : []),
      ...(state.onTest.length?['Test Mode On',...state.onTest.map(z=>'Zone '+z+' Fault')]:[])];
    const lines = state.lamps ? ['All fascia indicators are lit in this sample.']
      : state.operatingTest ? ['Zone '+state.zone+(state.onTest.includes(state.zone)?' is in test.':' is not in test.'),
        ...(state.tested.includes(state.zone)?['Demo detector activated and automatically reset.']:[])]
      : state.zone ? [state.confirmed ? 'Zone ' + state.zone + ' previewed. No zone was put into test.'
        : 'Zone ' + state.zone + ' is selected.', 'Use Select (+1) to browse zones.']
      : [...scenario.lines, ...(state.silenced ? ['The fictional panel buzzer is silenced. Fire and fault indications remain visible.'] : [])];
    return {
      title: state.lamps ? 'Lamp test' : state.operatingTest?'Level 2 · Zone test':state.zone?'Zone-test preview':state.role==='al3'?'Level 3 · Configuration recognition':scenario.title,
      lines,
      current: !state.lamps && state.zone ? 'Zone ' + state.zone : '',
      mode: !state.lamps && state.zone ? 't' + state.zone : '',
      indicators: indicators.map(label => ({ label,
        color: label === 'Power On' ? 'green' : (label === 'Fire (common)' || label.endsWith(' Fire')) ? 'red' : 'yellow',
        active: state.lamps || active.includes(label),
        ...(!state.lamps && label === 'Zone 2 Fire' && state.scenario === 'zone-fire' ? {pattern:'flashing'} : {}),
      })),
      note: state.lamps ? 'The trainer holds this view for inspection. Press Lamp Test again to return.'
        : state.operatingTest?'Select a fictional zone. Enter toggles test on or off. No addressable device enrolment on this conventional panel.'
        : state.role==='al3'?'Configuration is recognition only. Use Level 2 for the fictional zone test.'
        : state.zone ? 'FINDR opens the preview directly. No controls are enabled and no testing or disablement is applied.'
        : scenario.note || 'Fictional training scenario. No connection to equipment.',
    };
  },
};
