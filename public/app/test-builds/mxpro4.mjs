/*
 * FINDR offline fictional trainer. Based on Advanced MxPro 4 user manual 680-015-10A,
 * PDF pages 7–10, 14, 18–19, 22 and 31–32; 680-014-13 pp. 28–37. No live panel or access-control interface.
 */
const fixtures = [
  {zone:'0008', location:'TRAINING ANNEX', device:'Practice office detector', type:'SMOKE', loop:'1', address:'012', fault:'DEVICE MISSING'},
  {zone:'0021', location:'TRAINING LANDING', device:'Upper landing detector', type:'HEAT', loop:'2', address:'026', fault:'DEVICE MISSING'},
];
const history = [
  {entry:44, time:'15:20:11', date:'02/12/26', location:fixtures[0], type:'DEVICE MISSING'},
  {entry:43, time:'14:58:42', date:'02/12/26', location:fixtures[1], type:'DEVICE MISSING'},
  {entry:42, time:'12:14:21', date:'02/12/26', location:fixtures[0], type:'FIRE ALARM'},
  {entry:41, time:'10:04:16', date:'01/12/26', location:fixtures[1], type:'FIRE ALARM'},
];

const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const root=s=>s.role==='al1'?'level1':s.role==='al3'?'commission1':'main';
const menus = {
  level1:[['ENABLE CONTROLS','VIEW'],['LED TEST','STATUS']],
  commission1:[['LOOPS','ZONES','EXIT'],['OUTPUTS','TIME/DATE','VIEW'],[null,'Next Menu',null]],
  commission2:[['PASSWORDS','PANEL','PC-LINK'],['SETUP',null,null],[null,'Next Menu',null]],
  loopSelect:[['1st-Loop','2nd-Loop']],
  loopMenu:[['VIEW/EDIT','AUTO LEARN','CALIBRATE'],[null,'DRIVER',null]],
  learnNew:[['ACCEPT NEW DEVICE'],['REJECT NEW DEVICE'],['ACCEPT ALL NEW DEVICES'],['REJECT ALL NEW DEVICES']],
  learnMissing:[['KEEP THIS DEVICE'],['DELETE THIS DEVICE'],['KEEP ALL MISSING'],['DELETE ALL MISSING']],
  testMenu:[['ZONES','DISPLAY','BUZZER','PRINTER'],['OUTPUTS']],
  testSounders:[['WITHOUT SOUNDERS'],['WITH SOUNDERS']],
  testExit:[['FINISHED TEST'],['KEEP ZONES IN TEST']],
  // Level 2 panel screen, manual pp. 17–18. Non-training branches are recognition only.
  main: [['VIEW','DISABLE','ENABLE'],['TEST','PRINT','COMMISSION'],[null,'STATUS',null]],
  // The MxPro 4's entire VIEW menu fits on one two-row screen (PDF p. 19).
  viewMenu: [['FIRES','FAULTS','ALARMS','DISABLED','LOG'],['INPUTS','OUTPUTS','PANEL','NETWORK','LOGIC']],
  logOptions: [['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
};
const submenuParents = {
  main:'home',level1:'home',commission1:'home',commission2:'commission1',loopSelect:'commission1',loopMenu:'loopSelect',loopList:'loopMenu',learnNew:'loopMenu',learnMissing:'loopMenu',learnSummary:'loopMenu',
};
const selectMenu = (state, screen, row = 0, column = 0) => ({...state, screen, row, column});
const listEntries = state => state.fireOnly ? history.filter(item => item.type === 'FIRE ALARM') : history;
const scrollKeys = ['up','down'];
const bound = (value, max) => Math.max(0, Math.min(value, max));
const numbered = value => String(value).padStart(4,'0');

function initialState(role='al2') {
  return {role,onTest:[],tested:[],testParent:'main',wireSpare:false,storedSpare:false,screen:'home',row:0,column:0,faultIndex:0,faultReturn:'home',eventIndex:0,fireOnly:false,feedback:''};
}

function movePointer(grid, state, key) {
  const {row,column} = state;
  const delta = key === 'up' || key === 'left' ? -1 : 1;
  if (key === 'up' || key === 'down') {
    const next = row + delta;
    if (!grid[next]) return state;
    const validColumns = grid[next].map((label,index) => label !== null ? index : -1).filter(index => index >= 0);
    const closest = validColumns.reduce((best,index) => Math.abs(index-column) < Math.abs(best-column) ? index : best, validColumns[0]);
    return {...state,row:next,column:closest};
  }
  if (!['left','right'].includes(key) || !grid[row]?.[column+delta]) return state;
  return {...state,column:column+delta};
}

function press(previous, key) {
  const state = previous.feedback ? {...previous,feedback:''} : previous;
  const {screen} = state;
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return role.id===state.role?state:selectMenu({...initialState(role.id),wireSpare:state.wireSpare,storedSpare:state.storedSpare},root({role:role.id}));
  if(key==='demo-loop-spare'&&state.role==='al3'&&screen==='loopMenu')
    return {...state,wireSpare:!state.wireSpare,feedback:state.wireSpare?'Fictional spare removed from demo loop.':'Fictional spare placed on demo loop.'};
  if(screen==='testZones'&&state.role!=='al1'){
    if(key==='esc')return selectMenu(state,state.onTest.length?'testExit':'testMenu');
    if(scrollKeys.includes(key))return {...state,testRow:bound(state.testRow+(key==='up'?-1:1),fixtures.length-1)};
    if(key==='enter')return {...state,onTest:state.onTest.includes(state.testRow)?state.onTest.filter(x=>x!==state.testRow):[...state.onTest,state.testRow],tested:state.tested.filter(x=>x!==state.testRow)};
    if(key==='sample-detector'&&state.onTest.includes(state.testRow)&&!state.tested.includes(state.testRow))return {...state,tested:[...state.tested,state.testRow]};
    return state;
  }
  if (key === 'esc') {
    if(screen==='testExit')return {...state,screen:'testZones'};
    if(screen==='testSounders')return selectMenu(state,'testMenu');
    if(screen==='testMenu')return selectMenu(state,state.testParent,1,state.testParent==='main'?0:1);
    if(screen==='viewMenu')return selectMenu(state,root(state),state.role==='al3'?1:0,state.role==='al3'?2:state.role==='al1'?1:0);
    if (screen === 'faultDetail') return {...state,screen:'faultInputs'};
    if (screen === 'faultInputs') return {...state,screen:'faultZones'};
    if (screen === 'faultZones') return selectMenu(state,state.faultReturn,0,state.faultReturn === 'viewMenu' ? 1 : 0);
    if (screen === 'events' || screen === 'counter' || screen === 'logOptions') return selectMenu(state,'viewMenu',0,4);
    return submenuParents[screen] ? selectMenu(state,submenuParents[screen]) : state;
  }
  if (screen === 'home') {
    if (key === 'menu') return selectMenu(state,root(state));
    if (key === 'right') return {...state,screen:'faultZones',faultReturn:'home',faultIndex:0};
    return state;
  }
  const menu = menus[screen];
  if (menu) {
    if (key !== 'enter') return movePointer(menu,state,key);
    const selected = menu[state.row][state.column];
    if(selected==='ENABLE CONTROLS'&&screen==='level1')return {...state,feedback:'Use the practice-role selector. No access code requested.'};
    if(selected==='STATUS')return selectMenu(state,'home');
    if(selected==='EXIT'&&screen==='commission1')return selectMenu({...initialState(),wireSpare:state.wireSpare,storedSpare:state.storedSpare},'main');
    if(screen==='commission1'&&selected==='Next Menu')return selectMenu(state,'commission2');
    if(screen==='commission2'&&selected==='Next Menu')return selectMenu(state,'commission1');
    if(screen==='commission1'&&selected==='LOOPS')return selectMenu(state,'loopSelect');
    if(screen==='loopSelect'&&selected==='1st-Loop')return selectMenu(state,'loopMenu');
    if(screen==='loopMenu'&&selected==='VIEW/EDIT')return {...state,screen:'loopList'};
    if(screen==='loopMenu'&&selected==='AUTO LEARN')return selectMenu(state,state.wireSpare===state.storedSpare?'learnSummary':state.wireSpare?'learnNew':'learnMissing');
    if(screen==='learnNew'&&['ACCEPT NEW DEVICE','REJECT NEW DEVICE'].includes(selected))
      return {...state,screen:'learnSummary',storedSpare:selected==='ACCEPT NEW DEVICE'};
    if(screen==='learnMissing'&&['KEEP THIS DEVICE','DELETE THIS DEVICE'].includes(selected))
      return {...state,screen:'learnSummary',storedSpare:selected==='KEEP THIS DEVICE'};
    if(screen==='main'&&selected==='TEST')return selectMenu({...state,testParent:screen},'testMenu');
    if(screen==='testMenu'&&selected==='ZONES')return selectMenu(state,'testSounders');
    if(screen==='testSounders'&&selected==='WITHOUT SOUNDERS')return {...state,screen:'testZones',testRow:0};
    if(screen==='testExit'&&selected==='FINISHED TEST')return selectMenu({...state,onTest:[],tested:[]},'testMenu');
    if (selected === 'VIEW') return selectMenu(state,'viewMenu');
    if (selected === 'FAULTS') return {...state,screen:'faultZones',faultReturn:'viewMenu',faultIndex:0};
    if (selected === 'LOG') return selectMenu(state,'logOptions');
    if (selected === 'ALARM COUNTER') return {...state,screen:'counter'};
    if (selected === 'ALL EVENTS' || selected === 'FIRE EVENTS ONLY') {
      return {...state,screen:'events',eventIndex:0,fireOnly:selected === 'FIRE EVENTS ONLY'};
    }
    return {...state,feedback:'This menu is reference only in the test build.'};
  }
  if (screen === 'faultZones') {
    if (key === 'right') return {...state,screen:'faultInputs'};
    if (scrollKeys.includes(key)) return {...state,faultIndex:bound(state.faultIndex + (key === 'up' ? -1 : 1),fixtures.length-1)};
  }
  if (screen === 'faultInputs' && key === 'right') return {...state,screen:'faultDetail'};
  if (screen === 'events' && scrollKeys.includes(key)) {
    return {...state,eventIndex:bound(state.eventIndex + (key === 'up' ? -1 : 1),listEntries(state).length-1)};
  }
  return state;
}

const indicators = [
  {label:'Fire',active:false,color:'red'}, {label:'Fault',active:true,color:'amber',pattern:'flashing'}, {label:'Disable',active:false,color:'amber'},
  {label:'Test',active:false,color:'amber'}, {label:'Power',active:true,color:'green'},
  ...['Sounder silenced','Sounder fault','Sounder disabled','System fault','Delayed'].map(label=>({label,active:false,color:'amber'})),
];
const cursor = (flag,label) => flag ? `[${label}]` : label;

function view(state) {
  const {screen} = state;
  const output = (title,lines,note) => ({title,lines,indicators:indicators.map(i=>i.label==='Test'?{...i,active:state.onTest.length>0}:i),note:state.feedback || note});
  const fault = fixtures[state.faultIndex];
  if (screen === 'home') return {...output('Level '+state.role.slice(2)+' · Training display', [
    `ZONE ${fixtures[0].zone}   ${fixtures[0].fault}`,
    fixtures[0].location, fixtures[0].device.toUpperCase(),
    `[${fixtures.length} Zones in Fault   More >]`,
  ], 'This is a fictional panel. Press Menu for the selected role or use → for the faults summary.'),current:fixtures.length+' zones in fault · More'};
  if(screen==='testZones')return {...output(state.onTest.length+' Zones in Test',[
    'ZONE  TEST STATE  LOCATION',...fixtures.map((f,i)=>cursor(i===state.testRow,f.zone+'  '+(state.onTest.includes(i)?'IN TEST':'—')+(state.tested.includes(i)?' !':'')+'  '+f.location)),
  ],'Highlight a fictional zone and use ✓ to toggle. Trigger the demo detector, then ESC → FINISHED TEST.'),current:'Zone '+fixtures[state.testRow].zone};
  if(screen==='loopList')return output('Loop 1 Devices',[
    '[012.0 SMOKE]','Practice office detector',...(state.storedSpare?['013.0 HEAT · Demo spare',state.wireSpare?'Present':'Missing']:[]),
  ],'Read-only demo inventory. ESC returns.');
  if(screen==='learnSummary')return output('Auto Learn Loop 1',[
    'Devices recorded = '+(state.storedSpare?2:1),state.storedSpare?'013 · Demo spare '+(state.wireSpare?'present':'missing'):'013 · No demo record',
  ],'Only this guide’s fictional spare slot can change. ESC returns.');
  if (menus[screen]) {
    const names = {main:'Level 2 Menu',viewMenu:'View Menu',logOptions:'View Log',level1:'Controls Disabled · Level 1',
      commission1:'Commission Menu 1',commission2:'Commission Menu 2',loopSelect:'Select Loop',loopMenu:'Loop 1',
      learnNew:'Address 013 · New device',learnMissing:'Address 013 · Device missing',testMenu:'Test Menu',testSounders:'Test Zones',testExit:'End zone test'};
    const lines = menus[screen].map((row,r) => row.map((label,c) =>
      label ? cursor(r === state.row && c === state.column,label) : '').join('   ').trim());
    const note = screen === 'logOptions' ? 'Choose a log or the counter with ↑ or ↓, then ✓.'
      : screen === 'main' ? 'Use the arrows and ✓. VIEW and TEST → ZONES are playable; other branches are for recognition.'
      : 'Use the arrow pad to choose and ✓ to confirm a playable practice path. Other choices are reference only.';
    return {...output(names[screen],lines,note),matrix:menus[screen],selected:[state.row,state.column],
      current:menus[screen][state.row][state.column],meta:screen==='logOptions'?'':'User 1 Node 1'};
  }
  if (screen === 'faultZones') return {...output('Zones in Fault', [
    'ZONE   LOCATION', ...fixtures.map((item,index)=>cursor(index===state.faultIndex,`${item.zone}   ${item.location}`)),
  ], 'Use ↑ or ↓ to highlight a zone, then → to see its point.'), current:'Zone '+fault.zone};
  if (screen === 'faultInputs') return {...output(`Faults in Zone ${fault.zone}`, [
    'LP   ADRS   STATE', `[${fault.loop}   ${fault.address}.0   ${fault.fault}]`, 'More >',
  ], 'Press → for point details or ESC to return to the zones list.'),current:'Loop '+fault.loop+' · address '+fault.address};
  if (screen === 'faultDetail') return output(`Point detail · Zone ${fault.zone}`, [
    fault.fault, fault.device, fault.type, `LOOP ${fault.loop}   ADDRESS ${fault.address}   NODE 1`,
  ], 'All point labels and readings are simulated. ESC returns to the previous screen.');
  if (screen === 'counter') return output('View Alarm Counter', ['0000000002'],
    'Fictional historical counter. It is not an active fire indication. ESC returns to View Menu.');
  const event = listEntries(state)[state.eventIndex];
  return output(state.fireOnly ? 'View Fire Events' : 'View All Events', [
    `ENTRY ${numbered(event.entry)}   ${event.time}`,
    `${event.date}   ${event.type}`,
    `NODE 1  LP:${event.location.loop} ADDR:${event.location.address}  ZONE ${event.location.zone}`,
    event.location.location, event.location.device,
  ], '↑ shows newer events and ↓ older ones. Number entry and timeout behaviour are not simulated. ESC returns to View Menu.');
}

export const trainer = {
  id:'mxpro4', title:'Advanced MxPro 4 · Mx-4200', category:'Fire', packId:'advanced-fire',
  scope:'Interactive Mx-4200 front, matched to the demo panel and manual 680-015-10A (Mx4200-023 onward). Offline roles, read-only faults and history, fictional spare records, and a silent simulated walk test. No system controls, codes or live equipment.',
  fascia:'mxpro4',
  video:{title:'MX4200 panel overview by FireSafetyTech17',url:'https://www.youtube.com/watch?v=HQ_GsZN_ByQ&t=16s'},
  image:'advanced-mxpro-4.webp',
  source:{
    title:'Advanced Electronics MxPro 4 user manual 680-015-10A',
    url:'https://vitalsystemservices.co.uk/wp-content/uploads/2023/06/MxPro4-User-Manual.pdf',
  },
  roles,controlAvailable:(s,key)=>key==='demo-loop-spare'?s.role==='al3'&&s.screen==='loopMenu':
    key==='sample-detector'?s.screen==='testZones'&&s.onTest.includes(s.testRow):true,
  sources:[{title:'Advanced MxPro 4 commissioning manual · 680-014-13',url:'https://resources.prairieskyconsulting.com/dorm-03/doc/subFIRE/680-014-13%20MxPro4%20Installation.pdf'}],
  controls:[
    {id:'demo-loop-spare',label:'Toggle fictional spare on demo loop',demo:true},
    {id:'sample-detector',label:'Trigger selected demo detector',demo:true},
    {id:'menu',label:'MENU'}, {id:'up',label:'↑'}, {id:'down',label:'↓'},
    {id:'left',label:'←'}, {id:'right',label:'→'}, {id:'enter',label:'✓'}, {id:'esc',label:'ESC'},
  ],
  workflows:[
    {label:'Find your way round the panel',description:'Open Menu and use the navigation arrows. The highlighted choice is shown on the display and named below it.',pdfPage:18},
    {label:'View current faults',description:'Open VIEW, choose FAULTS and advance from the zone list to a fictional point.',pdfPage:19},
    {label:'View all events',description:'Open LOG on the single View Menu and scroll from the newest record to earlier records.',pdfPage:22},
    {label:'View fire events only',description:'Use the fire-only filter on the same fictional event history.',pdfPage:22},
    {label:'Read the alarm counter',description:'View a fictional historical count without changing anything on the panel.',pdfPage:22},
  ],
  initialState, press, view,
};
