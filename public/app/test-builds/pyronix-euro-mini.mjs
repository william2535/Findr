const url = 'https://safeguardfs.co.uk/manuals/euro.pdf';
const colors={Alert:'amber',Alarm:'red',Tamper:'red',Fault:'amber',Unset:'green'};
const roles=[{id:'idle',label:'Unset display'},{id:'standard',label:'Standard user'},{id:'manager',label:'Manager'},{id:'engineer',label:'Engineer · recognition'}];
const fixtures={a:['Front Door','Hall PIR'],b:['Workshop Door','Workshop PIR'],c:['Office Door','Office PIR'],d:['Stores Door','Stores PIR']};
const authorised=s=>s.role==='manager'||s.role==='standard';
const controlAvailable=(s,k)=>k==='start-log'?authorised(s):
  typeof k==='string'&&k.startsWith('demo-euro-')?s.screen==='walk-live'&&s.pending.includes(k.slice(10)):true;
const initialState=(role='manager')=>({role,areas:[],pending:[],screen:'idle',index:0,details:false,coverOpen:true});
const lamps = ['Alert', 'Alarm', 'Tamper', 'Fault', 'Unset'];
// All log content, timestamps and metadata in this fixture are fictional.
const records = [
  { time: '12 Sep 09:10', event: 'Technical fault', area: 'Area: Demo office', user: 'User: not applicable' },
  { time: '12 Sep 09:35', event: 'Supply restored', area: 'Area: Demo office', user: 'User: not applicable' },
  { time: '12 Sep 10:20', event: 'User activity', area: 'Area: Demo workshop', user: 'User: Demo user 1' },
];
const screens = {
  idle: { title:'EURO mini', lines:['Time: 15:02'], active:[], note:'FINDR starts with a fictional idle display. Keypad variants may look different; the shared fascia alone does not identify the main panel.' },
  alert: { title:'Information waiting', lines:['Alert would flash to indicate that information is waiting to be viewed.'], active:['Alert'], note:'A static ring represents the orange Alert lamp flashing. No access credentials are simulated.' },
  'alarm-info': {title:'Alarm information',lines:['Demo office'],active:['Alarm'],note:'Fictional read-only indicator. The static ring represents the red Alarm light flashing.'},
  fault: { title:'MAINS FAIL', lines:['Fictional technical fault shown in an already-authorised information view.'], active:['Fault'], note:'The guide shows the Fault indicator after authorised viewing. This example cannot acknowledge or change a real panel.' },
  'review-log': { title:'REVIEW LOG?', lines:['YES opens Panel Log. NO leaves this read-only exercise.'], active:[] },
  'panel-log': { title:'Panel Log?', lines:['YES opens the fictional event list.'], active:[] },
};

export const trainer = {
  id: 'pyronix-euro-mini',
  title: 'Pyronix / Castle EURO mini',
  category: 'Intruder',
  scope: 'Castle EURO mini with the green LCD remote shown on the Issue 5 cover. Fictional status, read-only Panel Log and area walk tests.',
  fascia:'castle-euro-mini-lcd',
  image: 'pyronix-euro-mini.webp',
  packId: 'pyronix-security',
  source: { title:'Castle Care-Tech EURO mini User Guide · RINS1209 Issue 5 (archived copy)', url },
  roles,controlAvailable,
  controls: [
    {id:'a',label:'A'},
    ...Object.entries(fixtures).flatMap(([area,names])=>names.map((name,i)=>({id:'demo-euro-'+area+i,label:'Trigger fictional '+name,demo:true}))),
    { id:'cover', label:'Open or close keypad cover' },
    { id:'yes', label:'YES' }, { id:'no', label:'NO' }, { id:'b', label:'B' },
    { id:'c', label:'C' }, { id:'d', label:'D' },
    { id:'idle', label:'Show idle display', demo:true },
    { id:'alert', label:'Show information waiting', demo:true },
    { id:'fault', label:'Show sample mains fault', demo:true },
    { id:'alarm-info', label:'Show sample alarm information', demo:true },
    { id:'start-log', label:'Open authorised log exercise', demo:true },
  ],
  workflows: [
    {label:'Walk-test fictional areas',description:'Choose Standard or Manager, open WALK TEST?, select one or more of A–D and press YES. Trigger the selected area’s fictional detectors. The panel reports completion when none remain.',pdfPage:29},
    { label:'Recognise the display and fascia', description:'Compare the catalogue image and display with the user guide’s reference keypad. Other Euro panels can share a similar keypad.', pdfPage:4 },
    { label:'Distinguish Alert from Fault', description:'Compare the two fictional information scenarios. A static ring in FINDR represents the documented flashing Alert indication.', pdfPage:6 },
    { label:'Open and browse Panel Log', description:'Start inside the authorised demo at REVIEW LOG?. Press YES to reach Panel Log and YES again to open it. B and D browse the fictional events.', pdfPage:31 },
    { label:'Show event context and leave', description:'Use C for area and user context, then NO to stop review. FINDR does not simulate the rest of the manager menu.', pdfPage:31 },
  ],
  initialState,
  press(state,key) {
    const role=roles.find(r=>key==='practice-role:'+r.id);
    if(role&&role.id!==state.role)return {...initialState(role.id),coverOpen:state.coverOpen,
       screen:role.id==='manager'?'manager-menu':role.id==='standard'?'change-code':role.id==='engineer'?'engineer':'idle'};
    if(!controlAvailable(state,key))return state;
    if(typeof key==='string'&&key.startsWith('demo-euro-')){
      const pending=state.pending.filter(id=>id!==key.slice(10));
      return {...state,pending,screen:pending.length?'walk-live':'walk-complete'};
    }

    if (['idle','alert','fault','alarm-info','start-log'].includes(key)) {
      return {...initialState(state.role),screen:key==='start-log'?'review-log':key};
    }
    if(key==='cover') return {...state,coverOpen:!state.coverOpen};
    if(!state.coverOpen) return state;
    if(state.screen==='manager-menu'||state.screen==='change-code'){
      if(key==='no')return {...state,screen:state.screen==='manager-menu'?'change-code':'review-log'};
      return state;
    }
    if(state.screen==='review-log'&&key==='no'&&authorised(state))return {...state,screen:'walk-menu'};
    if(state.screen==='walk-menu'&&key==='yes')return {...state,screen:'walk-areas',areas:[]};
    if(state.screen==='walk-menu'&&key==='no')return {...state,screen:'idle'};
    if(state.screen==='walk-areas'){
      if(key==='no')return {...state,screen:'walk-menu'};
      if(Object.hasOwn(fixtures,key))return {...state,areas:state.areas.includes(key)?state.areas.filter(x=>x!==key):[...state.areas,key]};
      if(key==='yes'&&state.areas.length)return {...state,screen:'walk-live',pending:state.areas.flatMap(a=>fixtures[a].map((_,i)=>a+i))};
      return state;
    }
    if(state.screen==='walk-complete'&&key==='no')return {...state,screen:'walk-menu'};
    if (state.screen==='review-log' && key==='yes') return { ...state, screen:'panel-log' };
    if (state.screen==='panel-log' && key==='yes') return { ...state, screen:'events', index:0, details:false };
    if (state.screen==='events') {
      if (key==='no') return { ...state, screen:'panel-log', details:false };
      if (key==='c') return { ...state, details:true };
      if (key==='b'||key==='d') {
        const index = Math.max(0, Math.min(records.length-1, state.index + (key==='d'?1:-1)));
        return { ...state, index, details:false };
      }
    }
    if (key==='no'&&['review-log','panel-log'].includes(state.screen)) return initialState(state.role);
    return state;
  },
  view(state) {
    const next=state.pending[0];
    const special={
      'manager-menu':['SET DATE & TIME?','Recognition only · NO next'],
      'change-code':['CHANGE CODE(S)?','Recognition only · NO next'],
      'engineer':['Engineer · recognition','Installer setup not available in this exercise.'],
      'walk-menu':['WALK TEST?','YES Select · NO Skip'],
      'walk-areas':['Choose Area(s)',state.areas.length?'Areas: '+state.areas.join(' ').toUpperCase():'A–D: demo areas'],
      'walk-live':['Walk Test Zone',next?fixtures[next[0]][Number(next[1])]:''],
      'walk-complete':['Walk Test','Completed'],
    }[state.screen];
    if(special)return {title:special[0],display:special,lines:special,current:special[1],selectedRow:1,
      indicators:lamps.map(label=>({label,active:false,color:colors[label]})),
      note:state.screen==='walk-live'?'Trigger the selected area’s two fictional detectors. The test finishes automatically. Reset Demo closes only this local exercise.':'All areas and devices shown here are fictional.'};
    const record = records[state.index] || records[0];
    const view = state.screen==='events'
      ? { title:state.details?'Event context':'Panel Log', lines:state.details?[record.area,record.user]:[record.time,record.event], active:[],
        note:'Fictional entries. B moves back, D moves forward, C shows context and NO stops review.' }
      : Object.hasOwn(screens,state.screen)?screens[state.screen]:screens.idle;
    return {
      title:view.title, lines:[...view.lines],
      indicators:lamps.map(label=>({label,active:view.active.includes(label),color:colors[label],
        ...(view.active.includes(label)&&['Alert','Alarm'].includes(label)?{pattern:'flashing'}:{})})),
      current:state.screen==='idle'?'':state.screen==='events'?(state.details?record.area+' · '+record.user:record.event):view.title,
      display:state.screen==='events'?[...view.lines]:[view.title,state.screen==='idle'?view.lines[0]:state.screen==='alarm-info'?'Demo office':''],
      selectedRow:state.screen==='idle'?-1:state.screen==='events'&&!state.details?1:0,
      note:view.note || 'Authorised offline demo only. No live panel or access credentials.',
    };
  },
};
