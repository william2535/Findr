const url = 'https://safeguardfs.co.uk/manuals/euro.pdf';
const colors={Alert:'amber',Alarm:'red',Tamper:'red',Fault:'amber',Unset:'green'};
const initialState=()=>({screen:'idle',index:0,details:false,coverOpen:true});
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
  scope: 'Castle EURO mini with the green LCD remote shown on the Issue 5 cover. Fictional status and read-only Panel Log.',
  fascia:'castle-euro-mini-lcd',
  image: 'pyronix-euro-mini.webp',
  packId: 'pyronix-security',
  source: { title:'Castle Care-Tech EURO mini User Guide · RINS1209 Issue 5 (archived copy)', url },
  controls: [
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
    { label:'Recognise the display and fascia', description:'Compare the catalogue image and display with the user guide’s reference keypad. Other Euro panels can share a similar keypad.', pdfPage:4 },
    { label:'Distinguish Alert from Fault', description:'Compare the two fictional information scenarios. A static ring in FINDR represents the documented flashing Alert indication.', pdfPage:6 },
    { label:'Open and browse Panel Log', description:'Start inside the authorised demo at REVIEW LOG?. Press YES to reach Panel Log and YES again to open it. B and D browse the fictional events.', pdfPage:31 },
    { label:'Show event context and leave', description:'Use C for area and user context, then NO to stop review. FINDR does not simulate the rest of the manager menu.', pdfPage:31 },
  ],
  initialState,
  press(state,key) {
    if (['idle','alert','fault','alarm-info','start-log'].includes(key)) {
      return {...initialState(),screen:key==='start-log'?'review-log':key};
    }
    if(key==='cover') return {...state,coverOpen:!state.coverOpen};
    if(!state.coverOpen) return state;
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
    if (key==='no'&&['review-log','panel-log'].includes(state.screen)) return initialState();
    return state;
  },
  view(state) {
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
