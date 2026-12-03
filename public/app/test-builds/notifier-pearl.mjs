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

const viewMenu=['1: Historic Log','2: Device Status','3: Alarm Count'];
const initialState=()=>({screen:'status',fault:false,cursor:0,choice:0,loop:1,device:'Sensor',digits:'',sample:0,more:false});
const move=(n,k,max)=>Math.max(0,Math.min(max,n+(k==='down'?1:-1)));
function press(state,key) {
  if(key==='demo-normal')return initialState();
  if(key==='demo-fault')return {...initialState(),fault:true};
  if(key==='open-view')return {...state,screen:'view',choice:0};
  const screen=state.screen, digit=/^(?:digit-)?([0-9])$/.exec(({one:'1',two:'2',three:'3'})[key]||key)?.[1];
  if(key==='back'){
    const targets={view:'status',log:'view',detail:'log',loop:'view',type:'loop',address:'type',device:'address',count:'view'};
    return targets[screen]?{...state,screen:targets[screen]}:state;
  }
  if(screen==='view'){
    if(key==='up'||key==='down')return {...state,choice:move(state.choice,key,2)};
    if(key==='select'||(digit&&'123'.includes(digit))){
      const choice=digit?+digit-1:state.choice;
      return {...state,choice,screen:['log','loop','count'][choice],cursor:eventsFor(state).length-1};
    }
  }
  if(screen==='log'){
    if(key==='select')return {...state,screen:'detail'};
    if(key==='up'||key==='down')return {...state,cursor:move(state.cursor,key,eventsFor(state).length-1)};
  }
  if(screen==='loop'&&(digit==='1'||digit==='2'))return {...state,screen:'type',loop:+digit};
  if(screen==='type'&&(digit==='1'||digit==='2'))return {...state,screen:'address',device:digit==='1'?'Sensor':'Module',digits:''};
  if(screen==='address'){
    if(digit&&state.digits.length<3)return {...state,digits:state.digits+digit};
    if(key==='clear')return {...state,digits:''};
    if(key==='select'&&+state.digits>0)return {...state,screen:'device',sample:0,more:false};
  }
  if(screen==='device'){
    if(key==='refresh')return {...state,sample:(state.sample+1)%3};
    if(key==='down'||key==='up')return {...state,more:key==='down'};
    if(key==='left'||key==='right'){
      const n=Math.max(1,Math.min(999,+state.digits+(key==='left'?-1:1)));
      return {...state,digits:String(n),sample:0,more:false};
    }
  }
  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'yellow',pattern:'flashing'},
    {label:'Fire',active:false,color:'red'},
    {label:'Pre-alarm',active:false},
  ];
  const screen=state.screen;
  if(screen==='view')return {title:'View Status Menu',indicators,lines:viewMenu,selectedRow:state.choice,current:viewMenu[state.choice],
    note:'Press 1, 2 or 3, or use Up/Down and ✓. × returns to panel status.'};
  if(screen==='count')return {title:'Alarm Count',indicators,lines:['Total alarm entries: 0003'],
    note:'Fictional total since installation. No counter changes are simulated.'};
  if(screen==='loop')return {title:'Select Loop',indicators,lines:['1: Loop 1','2: Loop 2'],note:'Use the number keys to choose loop 1 or 2.'};
  if(screen==='type')return {title:'Select device type',indicators,lines:['Loop '+state.loop,'1: Sensors','2: Modules'],note:'Use the number keys to choose a type.'};
  if(screen==='address')return {title:'Enter device address',indicators,lines:[`Loop ${state.loop} ${state.device}: ${state.digits||'___'}`],
    note:'Try Loop 2, Sensor 20 or Loop 1, Module 52. C clears the address and ✓ accepts it.'};
  if(screen==='device'){
    const opal=state.loop===2&&state.device==='Sensor'&&+state.digits===20;
    const clip=state.loop===1&&state.device==='Module'&&+state.digits===52;
    const lines=opal?(state.more?['OPAL OPT (Photo)','Sample firmware: 1.1','Demo serial: FINDR-020','No readings from real equipment.']:
      ['OPAL OPT (Photo)',`Processed: ${49+state.sample} · Raw Photo: ${26+state.sample}`,'Isolator: closed','*: Refresh · ↓: Details']):
      clip?['CLIP MMX (Monitor)',`PW1: 266 · PW2: 297 · PW3: ${297+state.sample}`,'PW4: 1113 · PW5: 311','*: Refresh · ‹›: Adjacent']:
      ['Not configured','PW1–PW5: 000','‹›: Adjacent address'];
    return {title:`Loop ${state.loop} ${state.device} ${+state.digits}`,indicators,lines,
      note:'Fictional values only. * refreshes sample values; × returns to address selection.'};
  }
  const events = eventsFor(state), event = events[state.cursor];
  const counter = '('+(state.cursor+1)+' of '+events.length+')';
  if (state.screen === 'log') {
    const offset = Math.max(0,Math.min(events.length-3,state.cursor-1));
    return {
      title:'View Historic Log '+counter, indicators,
      lines:events.slice(offset,offset+3).map((entry,i) =>
        (offset+i===state.cursor?'▶ ':'  ')+entry.stamp+' · '+entry.name),
      selectedRow:state.cursor-offset,current:event.stamp+' · '+event.name,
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
      ? 'The affected zone appears on the LCD. Pearl has no individual zone fault LEDs. The general Fault indicator’s pulse is marked by a ring; the buzzer is not reproduced.'
      : 'Compare the normal and fault screens using FINDR’s separate scenario buttons.',
  };
}

export const trainer = {
  id:'notifier-pearl',
  title:'NOTIFIER Pearl',
  category:'Fire',
  fascia:'pearl-2loop',
  scope:'Pearl 2-loop · operating manual 997-670-000-2 · fault summary and read-only Historic Log, Device Status and Alarm Count',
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
    {id:'one',label:'1'}, {id:'two',label:'2'}, {id:'three',label:'3'},
    ...[0,4,5,6,7,8,9].map(n=>({id:'digit-'+n,label:String(n)})),
    ...['left','right','refresh','clear'].map(id=>({id,label:id})),
    {id:'open-view',label:'Open sample View Status menu',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise the normal display',description:'Compare the normal status LCD and the front-panel indicators.',pdfPage:6},
    {label:'Read the fault summary',description:'Load a fictional point fault and compare the general Fault lamp with the affected zone shown on the LCD.',pdfPage:7},
    {label:'Browse the historic log',description:'Open the sample View Status Menu, then use 1 or ✓ and scroll through the records.',pdfPage:30},
    {label:'Read a sample device',description:'View Status → 2 Device Status. Choose Loop 2, Sensors, address 20. Press * to refresh or Down for more details. Loop 1, Module 52 demonstrates CLIP.',pdfPage:31},
    {label:'Read the installed alarm count',description:'View Status → 3 Alarm Count shows the fictional installation total. No clearing is simulated.',pdfPage:33},
    {label:'Read a historic entry',description:'Select an event to see its time, type and location. Return to the same highlighted entry.',pdfPage:30},
  ],
  initialState,press,view,
};
