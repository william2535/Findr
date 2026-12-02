// NOTIFIER Pearl 2-loop fire control panel, Operating Manual 997-670-000-2.
// The simulated facility, events and clock have no link to any real equipment.
const sampleEvents = [
  {stamp:'16-Nov 09:15', name:'Normal status', zone:'—', location:'Training panel'},
  {stamp:'17-Nov 14:21', name:'Point fault', zone:'2', location:'Demo office'},
  {stamp:'17-Nov 14:37', name:'Point fault cleared', zone:'2', location:'Demo office'},
  {stamp:'18-Nov 11:20', name:'Normal status', zone:'—', location:'Training panel'},
  {stamp:'20-Nov 10:16', name:'Point fault', zone:'4', location:'Demo workshop'},
];
const eventsFor = state => state.fault ? sampleEvents : sampleEvents.slice(0,-1);

function initialState() {
  return {screen:'status',fault:false,cursor:0};
}

function press(state,key) {
  if (key === 'demo-normal') return initialState();
  if (key === 'demo-fault') return {...initialState(),fault:true};
  // A FINDR shortcut, not a claimed physical button or a live-access flow.
  if (key === 'open-view') return {...state,screen:'view'};
  if (key === 'back') {
    if (state.screen === 'detail') return {...state,screen:'log'};
    if (state.screen === 'log') return {...state,screen:'view'};
    if (state.screen === 'view') return {...state,screen:'status'};
    return state;
  }
  if (state.screen === 'view' && (key === 'select' || key === 'one')) {
    return {...state,screen:'log',cursor:eventsFor(state).length-1};
  }
  if (state.screen === 'log' && key === 'select') return {...state,screen:'detail'};
  if (state.screen === 'log' && (key === 'up' || key === 'down')) {
    const cursor = Math.max(0,Math.min(eventsFor(state).length-1,state.cursor+(key === 'up' ? -1 : 1)));
    return {...state,cursor};
  }
  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true},
    {label:'Fault',active:state.fault},
    {label:'Fire',active:false},
    {label:'Pre-alarm',active:false},
  ];
  if (state.screen === 'view') {
    return {
      title:'View Status Menu', indicators,
      lines:['▶ 1: Historic Log'],
      note:'✓ or 1 opens the sample Historic Log. Other View Status options are not included. × returns to panel status.',
    };
  }
  const events = eventsFor(state), event = events[state.cursor];
  const counter = '('+(state.cursor+1)+' of '+events.length+')';
  if (state.screen === 'log') {
    const offset = Math.max(0,Math.min(events.length-3,state.cursor-1));
    return {
      title:'View Historic Log '+counter, indicators,
      lines:events.slice(offset,offset+3).map((entry,i) =>
        (offset+i===state.cursor?'▶ ':'  ')+entry.stamp+' · '+entry.name),
      note:'▲ and ▼ highlight an entry. ✓ shows its details; × returns to the View Status Menu.',
    };
  }
  if (state.screen === 'detail') {
    return {
      title:'View Entry Detail '+counter, indicators,
      lines:[event.stamp,event.name,event.zone==='—'?event.location:'Zone '+event.zone+' · '+event.location],
      note:'This record is fictional. × returns to the list at the same entry.',
    };
  }
  return {
    title:state.fault?'Fault summary':'Status Normal', indicators,
    lines:state.fault
      ? ['1 fault · 1 zone affected · 0 wiring loops in fault','Point fault','Zone 4 · Demo workshop']
      : ['NOTIFIER Pearl','Training panel · 20-Nov 11:00'],
    note:state.fault
      ? 'The affected zone appears on the LCD. Pearl has no individual zone fault LEDs. The general Fault indicator’s pulse and the buzzer are not reproduced.'
      : 'Compare the normal and fault screens using FINDR’s separate scenario buttons.',
  };
}

export const trainer = {
  id:'notifier-pearl',
  title:'NOTIFIER Pearl',
  category:'Fire',
  scope:'Pearl 2-loop · operating manual 997-670-000-2 · fault summary and read-only historic log',
  image:'notifier-pearl.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER Pearl Operating Manual 997-670-000-2',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-Pearl-Fire-Control-Panel-User-Manual.pdf',
  },
  controls:[
    {id:'up',label:'▲ Up'},
    {id:'down',label:'▼ Down'},
    {id:'select',label:'✓ Select'},
    {id:'back',label:'× Back'},
    {id:'one',label:'1'},
    {id:'open-view',label:'Open sample View Status menu',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise the normal display',description:'Compare the normal status LCD and the front-panel indicators.',pdfPage:6},
    {label:'Read the fault summary',description:'Load a fictional point fault and compare the general Fault lamp with the affected zone shown on the LCD.',pdfPage:7},
    {label:'Browse the historic log',description:'Open the sample View Status Menu, then use 1 or ✓ and scroll through the records.',pdfPage:30},
    {label:'Read a historic entry',description:'Select an event to see its time, type and location. Return to the same highlighted entry.',pdfPage:30},
  ],
  initialState,press,view,
};
