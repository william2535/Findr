const manual = 'https://c-tec.com/download?wpdmdl=12076';
const walkNote='https://c-tec.com/download?wpdmdl=12352';
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const initialState=(role='al1')=>({role,scenario:'normal',accessed:role==='al2',testing:false,muted:false,programming:false,zone:0,onTest:[],tested:[]});
const walkControls=['practice-test-menu','practice-next','practice-toggle-test','practice-exit','practice-detector'];
const controlAvailable=(s,key)=>!walkControls.includes(key)||
  (s.role==='al3'&&(key==='practice-test-menu'?!s.programming:key==='practice-detector'?s.onTest.includes(s.zone):s.programming));
const indicators = [
  'Supply Present', 'General Fire', 'General Fault', 'Power Supply Fault', 'Sounder Status',
  'Remote Output', 'Test', 'Accessed', 'General Disablement', 'Fault Output Status',
  'Remote Output Status', 'System Fault', 'Repeater Fault', 'Auxiliary Output Status', 'Output Delays',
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
  fascia: 'cfp704',
  scope: 'Four-zone CFP704-2 two-wire variant. Practise reading zone and common lamps, muting the fictional internal sounder, testing the indicators, and running a fictional zone test. C-TEC shares the cabinet picture across its CFP range; only zones 1–4 are simulated here.',
  image: 'c-tec-cfp-alarmsense.webp',
  packId: 'c-tec-fire',
  source: { title: 'C-TEC CFP family user guide · DFU7001020 Rev 2', url: manual },
  product: { title: 'C-TEC CFP704-2 product reference', url: 'https://c-tec.com/product/two-wire-fire-systems/cfp-2-8-zone-alarmsense-panels/cfp-alarmsense-4-zone-two-wire-fire-alarm-panel/' },
  video: { title: 'Acorn: CFP704-2 product video', url: 'https://www.youtube.com/watch?v=ppT3xDYdad8' },
  roles,controlAvailable,
  sources:[{title:'C-TEC CFP walk test application note · DFU0000702 Rev 1',url:walkNote}],
  controls: [
    {id:'practice-test-menu',label:'Open simulated AL3 test controls',demo:true},
    {id:'practice-next',label:'Next Option',demo:true},
    {id:'practice-toggle-test',label:'Toggle selected zone test',demo:true},
    {id:'practice-exit',label:'Escape Access',demo:true},
    {id:'practice-detector',label:'Trigger selected demo detector',demo:true},
    { id: 'mute-internal', label: 'Silence Internal Sounder' },
    { id: 'lamp-test', label: 'Lamp Test' },
    { id: 'open-lamp-demo', label: 'Open lamp-test demo', demo: true },
    { id: 'close-lamp-demo', label: 'Close lamp-test demo', demo: true },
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
    { label: 'Distinguish internal and external sounders', description: 'Load a sample fault and mute the panel’s fictional internal sounder. The fault lamps stay on.', pdfPage: 9 },
    { label: 'Test the indicator lamps', description: 'Open FINDR’s lamp-test demo, then press Lamp Test. Press again to end the held display. No access credentials or alarm controls are simulated.', pdfPage: 7 },
    { label: 'Compare equipment fault indications', description: 'Compare the power supply and sounder fault examples; the same General Fault lamp is accompanied by a different indicator.', pdfPage: 9 },
  ],

  initialState,
  press(state, key) {
    const role=roles.find(r=>key==='practice-role:'+r.id);
    if(role)return role.id===state.role?state:{...initialState(role.id),scenario:state.scenario,onTest:state.onTest,tested:state.tested};
    if(!controlAvailable(state,key))return state;
    if (Object.hasOwn(scenarios, key)) return { ...initialState(state.role), scenario:key,onTest:state.onTest,tested:state.tested };
    if(key==='practice-test-menu')return {...state,programming:true,zone:0,testing:false};
    if(key==='practice-next')return {...state,zone:state.zone%4+1};
    if(key==='practice-toggle-test'&&state.zone)return {...state,onTest:state.onTest.includes(state.zone)
      ?state.onTest.filter(z=>z!==state.zone):[...state.onTest,state.zone],tested:state.tested.filter(z=>z!==state.zone)};
    if(key==='practice-exit')return {...state,programming:false};
    if(key==='practice-detector'&&!state.tested.includes(state.zone))return {...state,tested:[...state.tested,state.zone]};
    if (key === 'open-lamp-demo') return { ...state, accessed: true, testing: false };
    if (key === 'close-lamp-demo') return { ...state, accessed: false, testing: false };
    if (key === 'lamp-test' && state.accessed) return { ...state, testing: !state.testing };
    if (key === 'mute-internal' && state.scenario !== 'normal' && !state.testing && !state.muted)
      return { ...state, muted: true };
    return state;
  },
  view(state) {
    const scenario = scenarios[state.scenario];
    const active = new Set(['Supply Present', ...scenario.other, ...(state.accessed||state.role==='al3'?['Accessed']:[]),
      ...(state.onTest.length||state.programming?['Test']:[]),...state.onTest.map(z=>'Zone '+z+' Fault/Disable/Test')]);
    return {
      title: state.testing?'Indicator lamp test':state.programming?'Level 3 · Zone test':state.onTest.length?'Zone test active':scenario.title,
      lines: state.testing ? ['The fascia indicators are lit for inspection.', 'The real panel also checks its internal beeper; this demo is silent.']
        : state.programming?[state.zone?'Zone '+state.zone+(state.onTest.includes(state.zone)?' in test':' not in test'):'Select a fictional zone with Next Option.',
          ...(state.tested.includes(state.zone)?['Demo detector tested.']:[])]
        : state.onTest.length?['Zones in test: '+state.onTest.join(', '),...(state.tested.includes(state.zone)?['Demo detector tested.']:[])]
        : [...scenario.lines, ...(state.muted ? ['Internal sounder: muted. The warning lamps are unchanged.'] : [])],
      accessed: state.accessed, demoSelection: state.accessed ? 'open-lamp-demo' : state.scenario,
      indicators: indicators.map(label => ({ label,
        color: label === 'Supply Present' ? 'green' : (label === 'General Fire' || label === 'Remote Output' || label.endsWith(' Fire')) ? 'red' : 'yellow',
        active: state.testing || active.has(label),
        ...(!state.testing&&(scenario.other.includes(label)||(label==='Test'&&(state.programming||state.onTest.length))||state.onTest.some(z=>label==='Zone '+z+' Fault/Disable/Test'))?{pattern:'flashing'}:{}),
      })),
      note: state.testing ? 'Press Lamp Test again, or close the demo, to restore your previous display.'
        : state.programming?'Only fictional zone-test controls are simulated. Select the same zone and toggle again to clear it. Escape Access leaves the programming view.'
        : state.onTest.length?'Reopen the Level 3 demo and reverse the zone test to clear it.'
        : state.accessed ? 'FINDR opens a fictional accessed state directly, for Lamp Test only.'
        : 'Fictional training only. Sounder control, resetting, disablement and access keys are shown for recognition only.',
    };
  },
};
