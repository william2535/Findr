/*
 * FINDR fictional read-only trainer. Based on Advanced MxPro 4 user manual 680-015-10A,
 * PDF pages 7–8, 14, 18–19 and 22. No live panel or access-control interface.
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

const menus = {
  // Level 2 panel screen, manual pp. 17–18. Non-training branches are recognition only.
  main: [['VIEW','DISABLE','ENABLE'],['TEST','PRINT','COMMISSION'],[null,'STATUS',null]],
  // The MxPro 4's entire VIEW menu fits on one two-row screen (PDF p. 19).
  viewMenu: [['FIRES','FAULTS','ALARMS','DISABLED','LOG'],['INPUTS','OUTPUTS','PANEL','NETWORK','LOGIC']],
  logOptions: [['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
};
const submenuParents = {
  main:'home', viewMenu:'main',
};
const selectMenu = (state, screen, row = 0, column = 0) => ({...state, screen, row, column});
const listEntries = state => state.fireOnly ? history.filter(item => item.type === 'FIRE ALARM') : history;
const scrollKeys = ['up','down'];
const bound = (value, max) => Math.max(0, Math.min(value, max));
const numbered = value => String(value).padStart(4,'0');

function initialState() {
  return {screen:'home',row:0,column:0,faultIndex:0,faultReturn:'home',eventIndex:0,fireOnly:false,feedback:''};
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
  if (key === 'esc') {
    if (screen === 'faultDetail') return {...state,screen:'faultInputs'};
    if (screen === 'faultInputs') return {...state,screen:'faultZones'};
    if (screen === 'faultZones') return selectMenu(state,state.faultReturn,0,state.faultReturn === 'viewMenu' ? 1 : 0);
    if (screen === 'events' || screen === 'counter' || screen === 'logOptions') return selectMenu(state,'viewMenu',0,4);
    return submenuParents[screen] ? selectMenu(state,submenuParents[screen]) : state;
  }
  if (screen === 'home') {
    if (key === 'menu') return selectMenu(state,'main');
    if (key === 'right') return {...state,screen:'faultZones',faultReturn:'home',faultIndex:0};
    return state;
  }
  const menu = menus[screen];
  if (menu) {
    if (key !== 'enter') return movePointer(menu,state,key);
    const selected = menu[state.row][state.column];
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
  const output = (title,lines,note) => ({title,lines,indicators,note:state.feedback || note});
  const fault = fixtures[state.faultIndex];
  if (screen === 'home') return {...output('Level 2 · Training display', [
    `ZONE ${fixtures[0].zone}   ${fixtures[0].fault}`,
    fixtures[0].location, fixtures[0].device.toUpperCase(),
    `[${fixtures.length} Zones in Fault   More >]`,
  ], 'This fictional panel starts at authorised training access. Press Menu or use → for the faults summary.'),current:fixtures.length+' zones in fault · More'};
  if (menus[screen]) {
    const names = {main:'Level 2 Menu',viewMenu:'View Menu',logOptions:'View Log'};
    const lines = menus[screen].map((row,r) => row.map((label,c) =>
      label ? cursor(r === state.row && c === state.column,label) : '').join('   ').trim());
    const note = screen === 'logOptions' ? 'Choose a log or the counter with ↑ or ↓, then ✓.'
      : screen === 'main' ? 'Use the arrows to highlight a choice and ✓ to open VIEW. Other main menu labels are for recognition only.'
      : 'Use the arrows to move the highlight and ✓ to select. FAULTS and LOG are playable; other choices are reference only.';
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
  scope:'Interactive Mx-4200 front, matched to the demo panel and manual 680-015-10A (Mx4200-023 onward). Read-only fault and history training. No system controls, codes or live equipment.',
  fascia:'mxpro4',
  video:{title:'MX4200 panel overview by FireSafetyTech17',url:'https://www.youtube.com/watch?v=HQ_GsZN_ByQ&t=16s'},
  image:'advanced-mxpro-4.webp',
  source:{
    title:'Advanced Electronics MxPro 4 user manual 680-015-10A',
    url:'https://vitalsystemservices.co.uk/wp-content/uploads/2023/06/MxPro4-User-Manual.pdf',
  },
  controls:[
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
