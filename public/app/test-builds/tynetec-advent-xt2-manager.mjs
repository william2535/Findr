// Tynetec Advent XT2 Manager’s Display Panel, not the XT or the XT2 controller.
// All listed entries are fictional; no resident, monitoring, or call state is created.
const url = 'https://www.tynetec.co.uk/wp-content/uploads/2026/01/FM0817-6-Managers-Panel-User-Manual.pdf';
const events = [
  { date: '05/12/26', time: '09:34', flat: 'Demo Flat A', text: 'Activity stop' },
  { date: '05/12/26', time: '09:18', flat: 'Demo Flat B', text: 'Smoke alarm' },
  { date: '05/12/26', time: '08:52', flat: 'Demo Flat A', text: 'Activity start' },
];
const demoVersions = {display:'DEMO-DISPLAY 3.x',controller:'DEMO-XT2 2.x'};
const demoNotes = 'FINDR practice site. Compare the display and controller version labels before reporting a sample issue.';
const demoActivity = [{flat:'Demo Flat A',tally:3},{flat:'Demo Flat B',tally:1},{flat:'Demo Flat C',tally:0}];
const filters = () => ({ from:'', to:'', sensor:'', extra:'' });
const eventMeta=[['2026-12-05','', 'Activity'],['2026-12-05','Smoke alarm',''],['2026-12-05','','Activity']];
const callRows=[
  {flat:'Demo Flat A',text:'Intercom alarm',time:'09:34:08',status:'New event'},
  {flat:'Demo Flat B',text:'Smoke alarm',time:'09:30:02',status:'Accepted'},
];
const flatNames=['Demo Flat A','Demo Flat B','Demo Flat C','Demo Flat D','Demo Flat E','Demo Flat F','Demo Flat G','Demo Flat H'];
const statusNames=['Normal','I’m OK acknowledged','No activity','Away','Intruder mode','Normal','I’m OK acknowledged','Normal'];
const flatStatus=(state,i)=>state.range?statusNames[(i+3)%statusNames.length]:statusNames[i];
const makeFlats=state=>flatNames.map((name,i)=>({id:state.range*8+i+1,name:state.range?'Demo Flat '+(state.range*8+i+1):i===0?state.demoLabel:name,
  status:flatStatus(state,i),tone:({Normal:'grey','I’m OK acknowledged':'green','No activity':'red',Away:'yellow','Intruder mode':'blue'})[flatStatus(state,i)]}));
const roles=[{id:'user',label:'User'},{id:'manager',label:'Manager'},{id:'engineer',label:'Engineer'}];
const canEdit=s=>s.role==='manager'||s.role==='engineer';
const createSample=(s,screen='home')=>({...initialState(s.role),demoLabel:s.demoLabel,screen});
const initialState = (role='user') => ({role,demoLabel:'Demo Flat A',draftLabel:'',editing:false,screen: 'home', example: 'normal', draftFlat: null, appliedFlat: null, draft:filters(), applied:filters(), range:0, flat:null, selectedCall:null });

function press(state, key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...createSample(state),role:role.id,example:state.example};
  if (key==='demo-normal') return createSample(state);
  if (key==='demo-offline') return {...createSample(state),example:'offline'};
  if (key==='demo-calls') return {...createSample(state),example:'calls'};
  if (key==='home') return {...state,screen:state.screen==='flat-detail'?'flats':'home',flat:null};
  if (state.example==='offline') return state;
  if(state.screen==='home'&&key==='settings'&&canEdit(state))return {...state,screen:'settings',editing:false};
  if(state.screen==='settings'&&canEdit(state)){
    if(['version','notes','flat-activity'].includes(key))return {...state,screen:key};
    if(key==='configure-flats')return {...state,screen:'configure',editing:false};
    if(key==='network-reference'&&state.role==='engineer')return {...state,screen:'network-reference'};
    return state;
  }
  if(state.screen==='configure'&&canEdit(state)){
    if(key==='edit-flat-label')return {...state,editing:true,draftLabel:state.demoLabel};
    if(key==='label-demo-lobby'&&state.editing)return {...state,draftLabel:'Demo Lobby'};
    if(key==='label-demo-flat'&&state.editing)return {...state,draftLabel:'Demo Flat A'};
    if(key==='save-flat-label'&&state.editing)return {...state,demoLabel:state.draftLabel,editing:false};
    if(key==='close-settings')return {...state,screen:'settings',editing:false};
    return state;
  }
  if(['network-reference','version','notes','flat-activity'].includes(state.screen)&&key==='close-settings')return {...state,screen:'settings'};

  if (state.screen==='home') {
    if(key==='event-log') return {...createSample(state,'events'),example:state.example};
    if(key==='alarm-status') return {...state,screen:'calls',selectedCall:null};
    if(key==='flat-status') return {...state,screen:'flats',range:0,flat:null};
    return state;
  }
  if(state.screen==='calls'&&/^call-[01]$/.test(key)&&state.example==='calls'){
    return {...state,selectedCall:Number(key.at(-1))};
  }
  if(state.screen==='flats'&&/^range-[01]$/.test(key)){
    return {...state,range:Number(key.at(-1)),flat:null};
  }
  if(state.screen==='flats'&&/^flat-[0-7]$/.test(key)){
    return {...state,screen:'flat-detail',flat:Number(key.at(-1))};
  }
  if (state.screen!=='events') return state;
  if (key==='demo-flat-a') return {...state,draftFlat:'Demo Flat A'};
  if (key==='refresh') return {...state,appliedFlat:state.draftFlat,applied:{...state.draft}};
  if (key==='clear-filter') return {...state,draftFlat:null,appliedFlat:null,draft:filters(),applied:filters()};
  const [_,field,value]=/^(from|to|sensor|extra|flat)=(.*)$/.exec(key)||[];
  if(field==='flat'&&['',...flatNames.slice(0,2)].includes(value)) return {...state,draftFlat:value||null};
  const dateOk=typeof value==='string'&&(!value||/^2026-12-(0[1-9]|[12]\d|3[01])$/.test(value));
  if(((field==='from'||field==='to')&&dateOk)||(field==='sensor'&&['','Smoke alarm'].includes(value))||(field==='extra'&&['','Activity'].includes(value))){
    return {...state,draft:{...state.draft,[field]:value}};
  }
  return state;
}

function view(state) {
  const note='Fictional offline training. No resident records, actual calls or system controls.';
  if(state.example==='offline'){
    return {title:'Homepage · offline example',lines:['Offline','Display not connected'],note,current:'Offline'};
  }
  if(state.screen==='version')return {title:'Version',lines:[],versions:demoVersions,note:note+' Training values are not firmware recommendations. Commands are not simulated.'};
  if(state.screen==='notes')return {title:'Notes',lines:[demoNotes],note:note+' Read-only training note.'};
  if(state.screen==='flat-activity')return {title:'Flat Activity',lines:[],rows:demoActivity,note:note+' Sample totals only; Reset Counts is not simulated.'};
  if(['settings','configure','network-reference'].includes(state.screen)){
    const label=state.screen==='settings'?'Settings':state.screen==='configure'?'Configure Flats':'Network · Engineer reference';
    return {title:label,lines:state.screen==='configure'?[state.demoLabel]:state.screen==='network-reference'?['Engineer-only screen · no IP fields are editable']:[],
      current:state.screen==='configure'?state.demoLabel:label,note:note+' Only a supplied fictional label can be edited. No network, call-routing or resident data can change.'};
  }
  if(state.screen==='events'){
    const {from,to,sensor,extra}=state.applied;
    const rows=events.filter((event,i)=>{
      const [date,sensorType,eventType]=eventMeta[i];
      return (!state.appliedFlat||state.appliedFlat===event.flat)&&(!from||from<=date)&&(!to||to>=date)&&(!sensor||sensor===sensorType)&&(!extra||extra===eventType);
    });
    const pending=state.draftFlat!==state.appliedFlat||Object.keys(state.draft).some(k=>state.draft[k]!==state.applied[k]);
    return {title:'Event Log · fictional activity',rows,filters:state.draft,draftFlat:state.draftFlat,pending,
      lines:['Flat ID: '+(state.draftFlat||'All demo flats')+(pending?' · not yet refreshed':''),
        ...rows.map(row=>row.date+' '+row.time+' · '+row.flat+' · '+row.text)],
      current:pending?'Filters not yet applied':rows.length+' sample events',note:note+' Refresh applies the draft; Clear Filter restores the full list.'};
  }
  if(state.screen==='calls'){
    const rows=state.example==='calls'?callRows:[];
    const selected=rows[state.selectedCall];
    return {title:'Alarm Status',rows,selectedCall:state.selectedCall,lines:rows.length?rows.map(r=>r.flat+' · '+r.status):['No calls in progress'],
      current:selected?selected.flat+' · '+selected.status:'Alarm Status',note:note+' Red is a new event; yellow is an already accepted example. These rows never answer or end a call.'};
  }
  if(state.screen==='flats'||state.screen==='flat-detail'){
    const flats=makeFlats(state);
    const selected=flats[state.flat];
    return {title:selected?'Flat details':'Flat Status',flats,selected,range:state.range,lines:selected?[selected.name,selected.status]:flats.map(f=>f.name+' · '+f.status),
      current:selected?selected.name+' · '+selected.status:'Flats '+(state.range*8+1)+'–'+(state.range*8+8),
      note:note+' House colours are repeated in text. Red range borders mark a sample flat with no activity.'};
  }
  const calls=state.example==='calls';
  return {title:calls?'Homepage · sample calls':'Homepage · normal example',lines:[calls?'Call Exists':'No Calls','System OK'],note,
    indicators:[{label:calls?'Call Exists':'No Calls',active:true,color:calls?'red':'green'},{label:'System OK',active:true,color:'green'}]};
}

export const trainer = {
  id: 'tynetec-advent-xt2-manager',
  title: 'Tynetec Advent XT2 Manager’s Display Panel',
  category: 'Warden call',
  scope: 'XT2 touchscreen Manager’s Display Panel matched to FM0817-6, not the earlier XT or the XT2 controller. Fictional Alarm Status, Event Log, Flat Status with Manager/Engineer display labels, software version readouts, Notes and Flat Activity. No care system connection.',
  fascia:'tynetec-xt2-display',
  image: 'tynetec-xt2-manager.webp',
  packId: 'tynetec-warden-call',
  source: { title: 'Legrand Care/Tynetec Manager’s Display Panel User Manual · FM0817-6', url },
  roles,
  controls: [
    {id:'settings',label:'Settings'},
    {id:'version',label:'Version'},
    {id:'notes',label:'Notes'},
    {id:'flat-activity',label:'Flat Activity'},
    {id:'configure-flats',label:'Configure Flats'},
    {id:'network-reference',label:'Network · read-only reference'},
    { id: 'alarm-status', label: 'Alarm Status' },
    { id: 'flat-status', label: 'Flat Status' },
    { id: 'event-log', label: 'Event Log' },
    { id: 'refresh', label: 'Refresh' },
    { id: 'clear-filter', label: 'Clear Filter' },
    { id: 'home', label: 'Back to Homepage' },
    { id: 'demo-calls', label: 'Show sample calls', demo: true },
    { id: 'demo-normal', label: 'Show normal homepage', demo: true },
    { id: 'demo-offline', label: 'Show offline homepage', demo: true },
    { id: 'demo-flat-a', label: 'Select demo Flat A', demo: true },
  ],
  workflows: [
    {label:'Compare the two software versions',description:'Select Manager or Engineer in FINDR. Open Settings → Version to compare the fictional Manager’s Panel and XT2 System readouts. Close returns to Settings.',pdfPage:16},
    {label:'Read Notes and Flat Activity',description:'In Manager or Engineer mode, open Settings → Notes or Flat Activity. Review the fictional site note or compare three sample tally counts; neither screen changes a record.',pdfPage:17},
    {label:'Change a fictional display label',description:'In Manager mode open Settings and Configure Flats. Select the built-in sample row, choose a demo label and save. Compare the Flat Status display. This does not enrol or remove devices.',pdfPage:14},
    { label: 'Recognise normal status', description: 'Find the No Calls and System OK labels shown on the touchscreen homepage.', pdfPage: 5 },
    { label: 'Recognise disconnected status', description: 'Compare the illustrative Offline label with the normal example.', pdfPage: 5 },
    { label: 'Read alarm and flat status', description: 'Compare new and accepted sample calls, then browse two groups of fictional flats.', pdfPage: 7 },
    { label: 'Browse a fictional event list', description: 'Open Event Log and compare the date, time, Flat ID and description fields before returning home.', pdfPage: 6 },
    { label: 'Try a sample Flat ID filter', description: 'Choose demo Flat A, refresh the list to apply it, then clear the filter to restore the full sample.', pdfPage: 6 },
  ],
  initialState, press, view,
};
