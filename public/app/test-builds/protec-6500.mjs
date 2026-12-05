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
// One fictional panel and card, with a populated and an empty loop.
const devices=[
  {id:'001',type:'Optical smoke detector',location:'Demo entrance',zone:'01',condition:'Normal'},
  {id:'004',type:'Optical smoke detector',location:'Demo store',zone:'01',condition:'Normal'},
  {id:'007',type:'Manual call point',location:'Demo rear exit',zone:'02',condition:'Normal'},
  {id:'011',type:'Heat detector',location:'Demo workshop',zone:'03',condition:'Normal'},
  {id:'014',type:'Optical smoke detector',location:'Demo office',zone:'03',condition:'Normal'},
  {id:'018',type:'Manual call point',location:'Demo reception',zone:'01',condition:'Normal'},
];
const loops=[{id:'1',devices},{id:'2',devices:[]}];
const systemItems=[['device-detail','Device Detail'],['panel-summary','Panel Summary'],['device-state','Device State']];
const systemBack={'system-view':'status','panel-summary':'system-view','select-card':'system-view','select-loop':'select-card',
  'device-state':'select-loop','device-list':'select-loop','device-help':'device-state'};
const initialState=()=>({scenario:'normal',screen:'status',pick:0,from:null,selected:'',route:null,device:null});
const earlier=event=>event.date.split('/').reverse().join('-').replace(/^26-/,'2026-')+'T'+event.time;
const filtered=(type,from)=>events.filter(event=>(type==='non-fire'?event.kind!=='fire':event.kind===type)&&(!from||earlier(event)>=from));

function press(state,key){
  if(key==='demo-normal')return initialState();
  if(key==='demo-auxiliary')return {...initialState(),scenario:'auxiliary'};
  if(key==='demo-return')return {...state,screen:'status'};
  if(key==='system-view')return {...state,screen:'system-view',route:null,device:null,systemSelected:null};
  if(key==='history')return {...state,screen:'history'};
  if(key==='fault-summary'&&state.screen==='status'&&state.scenario==='auxiliary')return {...state,screen:'detail'};
  if(key==='exit'){
    if(state.screen==='device-detail')return {...state,screen:state.route,device:null};
    if(Object.hasOwn(systemBack,state.screen))return {...state,screen:systemBack[state.screen]};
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
  if(state.screen==='system-view'){
    if(key==='panel-summary')return {...state,screen:key,systemSelected:key};
    if(key==='device-detail'||key==='device-state')return {...state,screen:'select-card',
      systemSelected:key,route:key==='device-state'?'device-state':'device-list'};
  }
  if(state.screen==='select-card'&&key==='card-1')return {...state,screen:'select-loop'};
  if(state.screen==='select-loop'&&key==='loop-1')return {...state,screen:state.route};
  if(state.screen==='device-list'||state.screen==='device-state'){
    if(state.screen==='device-state'&&key==='device-help')return {...state,screen:'device-help'};
    const device=devices.find(entry=>key==='device-'+entry.id);
    if(device)return {...state,screen:'device-detail',device:device.id};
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
  const deviceScreen=(title,lines,menu=[],extra={})=>({title,lines,menu,indicators,note,showLines:true,...extra});
  if(state.screen==='system-view')return deviceScreen('System View',[],systemItems,{selected:state.systemSelected,
    current:systemItems.find(row=>row[0]===state.systemSelected)?.[1]});
  if(state.screen==='panel-summary')return deviceScreen('Panel Summary',['Fictional panel 1 · Loop card 1',
    ...loops.map(loop=>'Loop '+loop.id+' · '+loop.devices.length+' assigned devices')]);
  if(state.screen==='select-card')return deviceScreen('Card Selection',['Fictional panel 1'],[['card-1','Loop Card 1']]);
  if(state.screen==='select-loop')return deviceScreen('Loop Selection',['Fictional panel 1 · Loop card 1'],
    loops.map(loop=>['loop-'+loop.id,'Loop '+loop.id+' · '+loop.devices.length+' devices',!loop.devices.length]));
  if(state.screen==='device-list'||state.screen==='device-state'){
    const grid=state.screen==='device-state';
    const list=devices.slice(0,20).map(d=>['device-'+d.id,grid?d.id+' · '+d.condition:d.id+' · '+d.location]);
    if(grid)list.push(['device-help','Help']);
    return deviceScreen(grid?'Device State':'Device Selection',['Fictional panel 1 · Loop 1'],list,
      {note:grid?'Touch a device tile to open its report. FINDR uses labelled tiles, not the original icon art.':'Only assigned addresses appear in this fictional loop.'});
  }
  if(state.screen==='device-help')return deviceScreen('Device State · Help',[
    'A tile shows a demo address and its current status.','Touch a tile for Device Detail.','This guide revision does not show pre-alarm here.'],
    [],{note:'FINDR help summary, not a reproduction of the hardware help screen.'});
  if(state.screen==='device-detail'){
    const d=devices.find(row=>row.id===state.device);
    if(d)return deviceScreen('Device Detail',['Fictional panel 1 · Loop 1 · Address '+d.id,d.type,
      d.location+' · Zone '+d.zone,'Device state: '+d.condition]);
  }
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
    { id: 'system-view', label: 'Open System View demo', demo: true },
    { id: 'all-fires', label: 'View all fires' },
    { id: 'all-non-fires', label: 'View all non-fires' },
    ...['types','count','exit','ok','today','accept','up','down'].map(id=>({id,label:id})),
    ...logTypes.map((row,i)=>({id:'type-'+i,label:row[1]})),
    { id: 'demo-normal', label: 'Show normal example', demo: true },
    { id: 'demo-auxiliary', label: 'Show sample auxiliary supply fault', demo: true },
    { id: 'demo-return', label: 'Return to sample status', demo: true },
  ],
  workflows: [
    page(36, 'Read the panel summary', 'Open System View and choose Panel Summary to compare assigned devices on both fictional loops. The single-panel scenario skips the panel picker.'),
    page(37, 'Inspect loop devices by state', 'Choose Device State, Loop Card 1 and populated Loop 1. Open a numbered device tile, then Exit to return to the same list.'),
    page(33, 'Find the same device through Device Detail', 'Open Device Detail, choose Loop Card 1 and populated Loop 1, then select an assigned address to read its sample report.'),
    page(13, 'Recognise the paired fault indications', 'Find General Fault and Aux Supply Fault in the fictional auxiliary supply example.'),
    page(27, 'Open individual fault information', 'Open the sample fault summary to read more detail without changing anything.'),
    page(55, 'Filter fire history', 'In History, view the historical fire entry on its own. These are synthetic events.'),
    page(56, 'Filter non-fire history', 'Switch to non-fires and confirm the sample faults appear without the fire event.'),
    page(57, 'Use the log-type filter', 'View By Type highlights the chosen category. Try Faults and Today, then Accept. The Date picker is an adapted training control. Only the five independently confirmed categories are included.'),
    page(58, 'Read the Historic Alarm Count', 'Open the read-only popup, then OK to return to the selected menu option.'),
  ],
  initialState, press, view,
};
