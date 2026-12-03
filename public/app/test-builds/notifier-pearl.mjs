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
// Operating Manual 997-670-000-2, sections 3.2, 5.2.1 and 5.2.1.2.
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Engineer'}];
const mainMenu=['1: Disable/Enable','2: Start/End Tests','3: Set Clock','4: View Status','5: Commission Tab'];
const testMenu=['1: Zones','2: Auto High Test','3: Alarm Devices','4: LEDs','5: LCD','6: Buzzer'];
const zones=['Demo office','Demo workshop'];
const initialState=(role='al2')=>({role,tests:{},zone:1,testZone:1,choiceMain:0,choiceTest:0,tabReturn:'test-zones',screen:'status',fault:false,cursor:0,choice:0,loop:1,device:'Sensor',digits:'',sample:0,more:false});
const move=(n,k,max)=>Math.max(0,Math.min(max,n+(k==='down'?1:-1)));
function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role) return {...state,role:role.id,screen:role.id==='al2'?'main':role.id==='al3'?'engineer':'status',choiceMain:0};
  if(key==='demo-normal'||key==='demo-fault')return {...initialState(state.role),tests:state.tests,fault:key==='demo-fault'};
  if(state.role!=='al2')return state;
  if(key==='open-view')return {...state,screen:'view',choice:0};
  const screen=state.screen, digit=/^(?:digit-)?([0-9])$/.exec(({one:'1',two:'2',three:'3'})[key]||key)?.[1];
  const entered=key==='select'||key==='refresh';
  const active=Object.keys(state.tests).map(Number);
  if(key==='change-tab'&&active.length){
    return screen==='test-tab'?{...state,screen:state.tabReturn}:{...state,screen:'test-tab',tabReturn:screen,testZone:active.includes(state.zone)?state.zone:active[0]};
  }
  if(screen==='test-tab'){
    if(key==='left'||key==='right')return {...state,testZone:active[(active.indexOf(state.testZone)+active.length+(key==='right'?1:-1))%active.length]};
    if(key==='demo-pearl-detector'&&!state.tests[state.testZone])return {...state,tests:{...state.tests,[state.testZone]:true}};
    return state;
  }
  if(screen==='status'&&entered)return {...state,screen:'main',choiceMain:0};
  if(screen==='main'||screen==='test-menu'){
    const main=screen==='main', slot=main?'choiceMain':'choiceTest', size=main?mainMenu.length:testMenu.length;
    if(key==='up'||key==='down')return {...state,[slot]:(state[slot]+size+(key==='down'?1:-1))%size};
    if(key==='back')return {...state,screen:main?'status':'main'};
    const pick=digit?+digit-1:entered?state[slot]:-1;
    const next=main?({1:'test-menu',3:'view'})[pick]:pick===0?'test-zones':null;
    return pick>=0&&pick<size?{...state,[slot]:pick,...(next?{screen:next,choice:0,choiceTest:0}:{})}:state;
  }
  if(screen==='test-zones'){
    if(key==='back')return {...state,screen:'test-menu'};
    if(key==='up'||key==='down')return {...state,zone:3-state.zone};
    if(digit==='1'||digit==='2')return {...state,zone:+digit};
    if(entered){
      const tests={...state.tests};
      if(state.zone in tests)delete tests[state.zone];
      else tests[state.zone]=false;
      return {...state,tests};
    }
    return state;
  }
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
  const active=Object.keys(state.tests).map(Number);
  const tab=state.screen==='test-tab'?'TEST':'MENU';
  const indicators = [
    {label:'Test',active:active.length>0,color:'yellow'},
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'yellow',pattern:'flashing'},
    {label:'Fire',active:false,color:'red'},
    {label:'Pre-alarm',active:false},
  ];
  const screen=state.screen;
  if(screen==='engineer'||(screen==='status'&&state.role==='al3'))return {title:'Level 3 · Engineer',indicators,lines:['Commissioning not reproduced.'],note:'Exact Pearl device add/remove screens are not verified. Choose User mode to practise zone testing.'};
  if(screen==='main'||screen==='test-menu'){
    const main=screen==='main', menu=main?mainMenu:testMenu, pick=main?state.choiceMain:state.choiceTest;
    return {title:main?'Main Menu':'Test Menu',indicators,lines:menu,selectedRow:pick,current:menu[pick],tab,activeTest:active.length>0,
      note:main?'2 · Start/End Tests, or 4 · View Status. Other choices are shown for recognition only.':'1 · Zones is playable. All other tests are recognition only.'};
  }
  if(screen==='test-zones'){
    const lines=zones.map((name,i)=>`${i+1}: ${name} · ${i+1 in state.tests?'IN TEST':'NORMAL'}`);
    return {title:'Test Zone',indicators,lines,selectedRow:state.zone-1,current:lines[state.zone-1],tab,activeTest:active.length>0,
      note:'Choose a fictional zone and press ✓ to start or end its test. Use Change Tabs to view simulated device results.'};
  }
  if(screen==='test-tab'){
    const zone=state.testZone, tested=state.tests[zone];
    return {title:`Zone ${zone} (${active.indexOf(zone)+1} of ${active.length})`,indicators,
      lines:[`Tested: ${tested?1:0} / Not Tested: ${tested?0:1}`,`Demo detector · ${tested?'TESTED':'NOT TESTED'}`],selectedRow:1,tab,activeTest:true,
      note:'Use Left/Right for other zones. Change Tabs returns to MENU, where each zone test is ended separately.'};
  }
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
  scope:'Pearl 2-loop · operating manual 997-670-000-2 · Level 2 fictional zone walk tests, fault summary and read-only reports',
  image:'notifier-pearl.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER Pearl Operating Manual 997-670-000-2',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-Pearl-Fire-Control-Panel-User-Manual.pdf',
  },
  roles,
  controlAvailable:(s,key)=>key==='demo-pearl-detector'?s.screen==='test-tab'&&!s.tests[s.testZone]:key==='change-tab'?s.role==='al2'&&Object.keys(s.tests).length>0:key==='open-view'?s.role==='al2':true,
  controls:[
    {id:'change-tab',label:'Change Tabs'},
    {id:'demo-pearl-detector',label:'Trigger this fictional detector',demo:true},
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
    {label:'Start, review and end a fictional zone walk test',description:'Choose User mode. Select 2 Start/End Tests, then 1 Zones. Choose a demo zone, press ✓ and use Change Tabs to see TEST. Return to MENU and press ✓ on the same zone to end it. Repeat separately for any other active zone.',pdfPage:23},
    {label:'Recognise the normal display',description:'Compare the normal status LCD and the front-panel indicators.',pdfPage:6},
    {label:'Read the fault summary',description:'Load a fictional point fault and compare the general Fault lamp with the affected zone shown on the LCD.',pdfPage:7},
    {label:'Browse the historic log',description:'Open the sample View Status Menu, then use 1 or ✓ and scroll through the records.',pdfPage:30},
    {label:'Read a sample device',description:'View Status → 2 Device Status. Choose Loop 2, Sensors, address 20. Press * to refresh or Down for more details. Loop 1, Module 52 demonstrates CLIP.',pdfPage:31},
    {label:'Read the installed alarm count',description:'View Status → 3 Alarm Count shows the fictional installation total. No clearing is simulated.',pdfPage:33},
    {label:'Read a historic entry',description:'Select an event to see its time, type and location. Return to the same highlighted entry.',pdfPage:30},
  ],
  initialState,press,view,
};
