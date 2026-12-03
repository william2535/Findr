const url = 'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Menvier%20TS510%20%26%20500%20User.pdf';
const indications = ['Zone 1', 'Zone 2', 'Zone 3', 'Zone 4', 'Zone 5', 'POWER', 'TAMPER', 'CALL ENGR', 'PA', 'EXIT', 'UNSET'];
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

const roles=[{id:'open',label:'Unset display'},{id:'user1',label:'User 1'},{id:'user2',label:'User 2'},{id:'engineer',label:'Engineer · recognition'}];
const initial=(role='user1')=>({role,scenario:'normal',history:false,slot:null,walk:false,detector:0,completed:false});
const controlAvailable=(s,k)=>k==='demo-history'?s.role==='user1':/^demo-ts510-z[1-5]$/.test(k)?s.walk&&s.role==='user1':true;

export const trainer = {
  id: 'menvier-ts510',
  title: 'Menvier TS510',
  category: 'Intruder',
  fascia: 'menvier-ts510-led',
  scope: 'Practise the TS510 User 1 test, LED indications and eight fictional history records. This is the integrated keypad, not the optional remote.',
  image: 'menvier-ts500-ts510.webp',
  packId: 'menvier-security',
  source: { title: 'Menvier TS510 & TS500 Installation & User Guide · 496525 Issue A (archived copy)', url },
  roles,controlAvailable,
  controls: [
    {id:'demo-ts510-z2',label:'Trigger fictional zone 2',demo:true},
    {id:'demo-ts510-z4',label:'Trigger fictional zone 4',demo:true},
    {id:'demo-history', label:'Open sample event history',demo:true},
    ...Array.from({length:9},(_,n)=>({id:'digit-'+n,label:String(n)})),
    { id: 'normal', label: 'Show normal state', demo: true },
    { id: 'mains-loss', label: 'Simulate mains loss', demo: true },
    { id: 'line-trouble', label: 'Simulate monitored line problem', demo: true },
    { id: 'zone-tamper', label: 'Simulate zone 3 tamper', demo: true },
  ],
  workflows: [
    {label:'Walk-test a fictional zone',description:'Choose User 1. Press 2 for Walk Test, trigger a fictional zone and watch its indicator. Press 0 (End) to return to Unset.',pdfPage:9},
    { label: 'Identify the TS510 front-panel indicators', description: 'Compare the five zone lights and five status labels with the assembly drawing. The archive image covers both models; confirm the real panel label separately.', pdfPage: 2 },
    { label: 'Find the newest and oldest record', description: 'Open the sample history. Press 8 for the latest or 1 for the oldest entry. Press 0 to return to the status snapshot.', pdfPage: 8 },
    { label: 'Recognise the mains-loss indication', description: 'Compare the normal state with the fictional mains-loss example and find the POWER light.', pdfPage: 10 },
    { label: 'Recognise the monitored-line indication', description: 'Find CALL ENGR in the fictional monitored-line example, and distinguish it from the other status indicators.', pdfPage: 10 },
    { label: 'Recognise a possible zone tamper indication', description: 'Find TAMPER and the example zone indicator. The manual allows a tamper indication without a zone light.', pdfPage: 10 },
  ],
  initialState: initial,
  press(state, key) {
    const role=roles.find(r=>key==='practice-role:'+r.id);
    if(role&&role.id!==state.role)return initial(role.id);
    if(!controlAvailable(state,key))return state;
    if(state.walk){
      if(key==='digit-0')return {...initial(state.role),completed:true};
      if(/^demo-ts510-z[1-5]$/.test(key))return {...state,detector:+key.slice(-1)};
      return state;
    }
    if(!state.history&&state.role==='user1'&&key==='digit-2')return {...state,walk:true,detector:0,completed:false};

    if (key==='demo-history') return {...state,history:true,slot:null};
    if (Object.hasOwn(scenarios,key)) return {...initial(state.role),scenario:key};
    if (!state.history) return state;
    if (key==='digit-0') return {...state,history:false,slot:null};
    const match=typeof key==='string' && /^digit-([1-8])$/.exec(key);
    return match ? {...state,slot:Number(match[1])} : state;
  },
  view(state) {
    if(state.role==='engineer'&&state.scenario==='normal')return {title:'Engineer · recognition',lines:['CALL ENGR in documented Engineer mode'],current:'Engineer status only',
      indicators:indications.map(label=>({label,active:label==='POWER'||label==='CALL ENGR'})),note:'Fictional indicator recognition only; no panel configuration is accessible.'};
    if(state.walk||state.completed)return {title:state.walk?'FINDR · Walk Test':'FINDR · Unset',
      lines:[state.detector?'Zone '+state.detector+' lit after the fictional trigger':state.walk?'Choose a fictional trigger; press 0 (End) to clear.':'Walk test completed. UNSET lit.'],
      current:state.detector?'Zone '+state.detector:state.walk?'Walk Test':'UNSET',
      indicators:indications.map(label=>({label,active:label==='POWER'||(state.walk&&label==='Zone '+state.detector)||(state.completed&&label==='UNSET')})),
      note:'FINDR explanation only; the real keypad has LEDs, not an LCD. No sound or alarm output is simulated.'};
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
