// Protec 6500 touchscreen recognition, based on the Protec-authored 6500/6600 user guide.
const url = 'https://www.manualslib.com/manual/1836500/Protec-Algo-Tec-6500.html';
const page = (pdfPage, label, description) => ({ pdfPage, label, description, sourceUrl: url + '?page=' + pdfPage });
const scenario = {
  normal: { title: 'Normal status example', lines: ['FINDR training site', 'No active faults in this fictional sample.'] },
  auxiliary: { title: 'Fault summary', specific: 'Aux Supply Fault', lines: ['1 fault', 'A fictional auxiliary supply fault is present.'] },
};
const events = [
  { kind: 'fault', label: 'Auxiliary supply fault', date: '06/12/26', time: '09:43', where: 'Fictional panel 1' },
  { kind: 'fire', label: 'Historical fire event', date: '04/12/26', time: '15:12', where: 'Demo room · Zone 3' },
  { kind: 'fault', label: 'Prior equipment fault', date: '03/12/26', time: '11:20', where: 'Fictional panel 1' },
];
const logTypes=[['fire','1 Fires'],['non-fire','2 All non fire'],['fault','3 Faults'],['disable','4 Disablements'],['test','5 Tests']];
const initialState=()=>({scenario:'normal',screen:'status',pick:0,from:null,selected:''});
const earlier=event=>event.date.split('/').reverse().join('-').replace(/^26-/,'2026-')+'T'+event.time;
const filtered=(type,from)=>events.filter(event=>(type==='non-fire'?event.kind!=='fire':event.kind===type)&&(!from||earlier(event)>=from));

function press(state,key){
  if(key==='demo-normal')return initialState();
  if(key==='demo-auxiliary')return {...initialState(),scenario:'auxiliary'};
  if(key==='demo-return')return {...state,screen:'status'};
  if(key==='history')return {...state,screen:'history'};
  if(key==='fault-summary'&&state.screen==='status'&&state.scenario==='auxiliary')return {...state,screen:'detail'};
  if(key==='exit'){
    if(state.screen==='filtered')return {...state,screen:'types'};
    if(['types','count','fire-history','other-history'].includes(state.screen))return {...state,screen:'history'};
    return {...state,screen:'status'};
  }
  if(['history','fire-history','other-history'].includes(state.screen)){
    if(key==='all-fires')return {...state,screen:'fire-history',selected:key};
    if(key==='all-non-fires')return {...state,screen:'other-history',selected:key};
    if(key==='types')return {...state,screen:'types',pick:0,from:null,selected:'types'};
    if(key==='count')return {...state,screen:'count',selected:'count'};
  }
  if(state.screen==='count'&&key==='ok')return {...state,screen:'history'};
  if(state.screen==='types'){
    const index=/^type-([0-4])$/.exec(key)?.[1];
    if(index!==undefined)return {...state,pick:+index};
    if(key==='up'||key==='down')return {...state,pick:Math.max(0,Math.min(4,state.pick+(key==='up'?-1:1)))};
    if(key==='today')return {...state,from:'2026-12-06T00:00'};
    if(key==='accept')return {...state,screen:'filtered'};
    if(key.startsWith('from:')){
      const value=key.slice(5);
      if(/^2[0-9]{3}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value))return {...state,from:value};
    }
  }
  return state;
}

function view(state) {
  const example = Object.hasOwn(scenario, state?.scenario) ? scenario[state.scenario] : scenario.normal;
  const indicators = ['General Fault', 'Aux Supply Fault'].map(label => ({
    label, active: Boolean(example.specific),color:'yellow',
    ...(example.specific ? { pattern: 'flashing' } : {}),
  }));
  const note = 'Only selected read-only display features are simulated. Example labels and entries are fictional; no hardware or outputs are connected.';
  if (state?.screen === 'detail' && example.specific) {
    return { title: 'Fault detail', lines: [example.specific, 'Fictional panel 1', 'The summary opens more detail about the reported fault.'],
      indicators, note: 'The unaccepted fault indicators are shown with the documented flashing marker; the trainer cannot act on a fault.' };
  }
  if (state.screen==='history'||state.screen==='count'){
    const menu=[['all-fires','View All Fires'],['all-non-fires','View All Non Fires'],['types','View By Type'],['count','Historic Alarm Count']];
    if(state.screen==='count')return {title:'Historic Alarm Count',lines:['Historic alarm count = 3'],menu,modal:true,indicators,note:'This fictional count is since the last reset. The user cannot clear it here.'};
    return {title:'History',lines:['Historic Log'],menu,selected:state.selected,current:menu.find(x=>x[0]===state.selected)?.[1],indicators,note};
  }
  if(state.screen==='types')return {title:'Select log type',lines:logTypes.map(x=>x[1]),selectedRow:state.pick,current:logTypes[state.pick][1],
    from:state.from,indicators,note:'Date is a FINDR date picker for the same read-only filter. Today means 06/12/26 on the demo clock.'};
  if(state.screen==='filtered'){
    const [type,label]=logTypes[state.pick], list=filtered(type,state.from);
    return {title:'View By Type',lines:list.length?list.map(row=>row.date+' '+row.time+' · '+row.label+' · '+row.where):
      ['No matching events in the sample.'], current:label,indicators,note};
  }
  if (state?.screen === 'fire-history' || state?.screen === 'other-history') {
    const fires = state.screen === 'fire-history';
    return {
      title: fires ? 'View all fires' : 'View all non-fires',
      lines: events.filter(event => (event.kind === 'fire') === fires)
        .map(event => event.date + ' ' + event.time + ' · ' + event.label + ' · ' + event.where),
      indicators, note,
    };
  }
  return { title: example.title, lines: [...example.lines], indicators, note };
}

export const trainer = {
  id: 'protec-6500',
  title: 'Protec Algo-Tec 6500',
  category: 'Fire',
  fascia: 'protec-6500',
  scope: 'Touchscreen 6500 fascia and selected read-only displays, from the shared 6500/6600 user guide RDM0001/3_2. Not the Protec 6000PLUS repeater. FINDR starts in a fictional training context without login or outputs.',
  image: 'protec-6500.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6500/6600 User Manual · RDM0001/3_2 (archived copy)', url },
  controls: [
    { id: 'fault-summary', label: 'Fault summary · view' },
    { id: 'history', label: 'Open History demo', demo: true },
    { id: 'all-fires', label: 'View all fires' },
    { id: 'all-non-fires', label: 'View all non-fires' },
    ...['types','count','exit','ok','today','accept','up','down'].map(id=>({id,label:id})),
    ...logTypes.map((row,i)=>({id:'type-'+i,label:row[1]})),
    { id: 'demo-normal', label: 'Show normal example', demo: true },
    { id: 'demo-auxiliary', label: 'Show sample auxiliary supply fault', demo: true },
    { id: 'demo-return', label: 'Return to sample status', demo: true },
  ],
  workflows: [
    page(13, 'Recognise the paired fault indications', 'Find General Fault and Aux Supply Fault in the fictional auxiliary supply example.'),
    page(27, 'Open individual fault information', 'Open the sample fault summary to read more detail without changing anything.'),
    page(55, 'Filter fire history', 'In History, view the historical fire entry on its own. These are synthetic events.'),
    page(56, 'Filter non-fire history', 'Switch to non-fires and confirm the sample faults appear without the fire event.'),
    page(57, 'Use the log-type filter', 'View By Type highlights the chosen category. Try Faults and Today, then Accept. The Date picker is an adapted training control. Only the five independently confirmed categories are included.'),
    page(58, 'Read the Historic Alarm Count', 'Open the read-only popup, then OK to return to the selected menu option.'),
  ],
  initialState, press, view,
};
