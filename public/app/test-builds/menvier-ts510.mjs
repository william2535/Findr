const url = 'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Menvier%20TS510%20%26%20500%20User.pdf';
const indications = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'POWER', 'TAMPER', 'CALL ENGR', 'PA', 'EXIT'];
const records = Object.freeze([
  ['Earlier zone 2 indication', ['POWER','Zone 2']],
  ['Zone 1 indication', ['POWER','Zone 1']],
  ['Zone 4 indication', ['POWER','Zone 4']],
  ['Tamper snapshot', ['POWER','TAMPER']],
  ['Zone 5 indication', ['POWER','Zone 5']],
  ['Zone 1 and 4 indication', ['POWER','Zone 1','Zone 4']],
  ['Monitored-line snapshot', ['POWER','CALL ENGR']],
  ['Recent zone 3 indication', ['POWER','Zone 3']],
].map(([label,lamps])=>Object.freeze({label,lamps:Object.freeze(lamps)})));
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
    flash: ['CALL ENGR'],
    note: 'The ring represents the flashing CALL ENGR light in this example.',
  },
  'zone-tamper': {
    title: 'Simulated zone 3 tamper indication',
    active: ['POWER', 'TAMPER', 'Zone 3'],
    lines: ['TAMPER indication active', 'A zone light can also flash. This fictional example shows zone 3.'],
    flash: ['Zone 3'],
    note: 'The ring marks a flashing zone light. A real tamper indication need not identify a zone.',
  },
};

export const trainer = {
  id: 'menvier-ts510',
  title: 'Menvier TS510',
  category: 'Intruder',
  fascia: 'menvier-ts510-led',
  scope: 'Practise reading the TS510 cabinet’s two rows of lights and compare eight fictional history records. This is the integrated keypad, not the optional remote.',
  image: 'menvier-ts500-ts510.webp',
  packId: 'menvier-security',
  source: { title: 'Menvier TS510 & TS500 Installation & User Guide · 496525 Issue A (archived copy)', url },
  controls: [
    {id:'demo-history', label:'Open sample event history',demo:true},
    ...Array.from({length:9},(_,n)=>({id:'digit-'+n,label:String(n)})),
    { id: 'normal', label: 'Show normal state', demo: true },
    { id: 'mains-loss', label: 'Simulate mains loss', demo: true },
    { id: 'line-trouble', label: 'Simulate monitored line problem', demo: true },
    { id: 'zone-tamper', label: 'Simulate zone 3 tamper', demo: true },
  ],
  workflows: [
    { label: 'Identify the TS510 front-panel indicators', description: 'Compare the five zone lights and five status labels with the assembly drawing. The archive image covers both models; confirm the real panel label separately.', pdfPage: 2 },
    { label: 'Find the newest and oldest record', description: 'Open the sample history. Press 8 for the latest or 1 for the oldest entry. Press 0 to return to the status snapshot.', pdfPage: 8 },
    { label: 'Recognise the mains-loss indication', description: 'Compare the normal state with the fictional mains-loss example and find the POWER light.', pdfPage: 10 },
    { label: 'Recognise the monitored-line indication', description: 'Find CALL ENGR in the fictional monitored-line example, and distinguish it from the other status indicators.', pdfPage: 10 },
    { label: 'Recognise a possible zone tamper indication', description: 'Find TAMPER and the example zone indicator. The manual allows a tamper indication without a zone light.', pdfPage: 10 },
  ],
  initialState: () => ({scenario:'normal',history:false,slot:null}),
  press(state, key) {
    if (key==='demo-history') return {...state,history:true,slot:null};
    if (Object.hasOwn(scenarios,key)) return {scenario:key,history:false,slot:null};
    if (!state.history) return state;
    if (key==='digit-0') return {...state,history:false,slot:null};
    const match=typeof key==='string' && /^digit-([1-8])$/.exec(key);
    return match ? {...state,slot:Number(match[1])} : state;
  },
  view(state) {
    const scenario = Object.hasOwn(scenarios, state?.scenario) ? scenarios[state.scenario] : scenarios.normal;
    if (state.history) {
      const record=state.slot ? records[state.slot-1] : null;
      const order=state.slot===8?' (newest)':state.slot===1?' (oldest)':'';
      return {
        title:record?`Sample record ${state.slot} of 8${order}`:'Choose a sample event',
        lines:record?[record.label]:['Select 1–8, oldest to newest.'],
        current:record?`Record ${state.slot} · ${record.label}`:'1–8: Select sample record',
        indicators:indications.map(label=>({label,active:record?record.lamps.includes(label):label==='POWER'})),
        note:'FINDR shows fictional indicator snapshots. The hardware has no text display. Press 0 to return.',
      };
    }
    return {
      title: scenario.title,
      lines: [...scenario.lines],
      current:state.scenario==='normal'?'':scenario.lines[0],
      indicators: indications.map(label => ({ label, active: scenario.active.includes(label), ...(scenario.flash?.includes(label) ? {pattern:'flashing'} : {}) })),
      note: scenario.note || 'FINDR scenario only. No real panel connection or commands.',
    };
  },
};
