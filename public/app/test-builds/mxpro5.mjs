/*
 * FINDR fictional read-only trainer. Based on Advanced 680-166 Rev 04,
 * PDF pages 7–8, 14, 19–20, 24–25. No live panel or access-control interface.
 */
const fixtures = [
  {zone:'0003', location:'TRAINING WORKSHOP', device:'Bench area detector', type:'SMOKE', loop:'1', address:'014', fault:'DEVICE MISSING'},
  {zone:'0012', location:'TRAINING CORRIDOR', device:'East corridor detector', type:'MULTI.SENSOR', loop:'2', address:'031', fault:'DEVICE MISSING'},
];
const history = [
  {entry:104, time:'14:20:11', date:'02/12/26', location:fixtures[0], type:'DEVICE MISSING'},
  {entry:103, time:'13:58:42', date:'02/12/26', location:fixtures[1], type:'DEVICE MISSING'},
  {entry:102, time:'11:14:21', date:'02/12/26', location:fixtures[0], type:'FIRE ALARM'},
  {entry:101, time:'09:04:16', date:'01/12/26', location:fixtures[1], type:'FIRE ALARM'},
];

const menus = {
  view1: [['FIRES','FAULTS','ALARMS'],['DISABLED','INPUTS','OUTPUTS'],[null,'Next Menu',null]],
  view2: [['PANEL','NETWORK','WARNINGS'],['SUPERVISORY','LOG',null],[null,'Next Menu',null]],
  logOptions: [['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
};
const submenuParents = {
  main:'home', view1:'main', view2:'main',
  logOptions:'view2', events:'view2', counter:'view2',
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
    if (screen === 'faultZones') return selectMenu(state,state.faultReturn,0,state.faultReturn === 'view1' ? 1 : 0);
    if (screen === 'events' || screen === 'counter' || screen === 'logOptions') return selectMenu(state,'view2',1,1);
    return submenuParents[screen] ? selectMenu(state,submenuParents[screen]) : state;
  }
  if (screen === 'home') {
    if (key === 'menu') return selectMenu(state,'main');
    if (key === 'right') return {...state,screen:'faultZones',faultReturn:'home',faultIndex:0};
    return state;
  }
  if (screen === 'main') return key === 'enter' ? selectMenu(state,'view1') : state;
  const menu = menus[screen];
  if (menu) {
    if (key !== 'enter') return movePointer(menu,state,key);
    const selected = menu[state.row][state.column];
    if (selected === 'Next Menu') return selectMenu(state,screen === 'view1' ? 'view2' : 'view1');
    if (selected === 'FAULTS') return {...state,screen:'faultZones',faultReturn:'view1',faultIndex:0};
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
  {label:'Fire',active:false}, {label:'Fault',active:true}, {label:'Disable',active:false},
  {label:'Test',active:false}, {label:'Power',active:true},
];
const cursor = (flag,label) => flag ? `[${label}]` : label;

function view(state) {
  const {screen} = state;
  const output = (title,lines,note) => ({title,lines,indicators,note:state.feedback || note});
  const fault = fixtures[state.faultIndex];
  if (screen === 'home') return output('Level 2 · Training display', [
    `ZONE ${fixtures[0].zone}   ${fixtures[0].fault}`,
    fixtures[0].location, fixtures[0].device.toUpperCase(),
    `${fixtures.length} Zones in Fault   More >`,
  ], 'This fictional panel starts at authorised training access. Press Menu or use → for the faults summary.');
  if (screen === 'main') return output('Level 2 Menu', ['[VIEW]'],
    'This read-only build implements the VIEW route only. Use ✓ to open it.');
  if (menus[screen]) {
    const names = {view1:'View Menu 1',view2:'View Menu 2',logOptions:'View Log'};
    const lines = menus[screen].map((row,r) => row.map((label,c) =>
      label ? cursor(r === state.row && c === state.column,label) : '').join('   ').trim());
    const note = screen === 'logOptions' ? 'Choose a log or the counter with ↑ or ↓, then ✓.'
      : 'Use arrows to move the brackets and ✓ to select. FAULTS and LOG are playable; other choices are reference only.';
    return output(names[screen], lines, note);
  }
  if (screen === 'faultZones') return output('Zones in Fault', [
    'ZONE   LOCATION', ...fixtures.map((item,index)=>cursor(index===state.faultIndex,`${item.zone}   ${item.location}`)),
  ], 'Use ↑ or ↓ to highlight a zone, then → to see its point.');
  if (screen === 'faultInputs') return output(`Faults in Zone ${fault.zone}`, [
    'MLD   DEVICE TEXT', `/${fault.address}   ${fault.device}`, 'More >',
  ], 'Press → for point details or ESC to return to the zones list.');
  if (screen === 'faultDetail') return output(`Point detail · Zone ${fault.zone}`, [
    fault.fault, fault.device, fault.type, `LOOP ${fault.loop}   ADDRESS ${fault.address}   NODE 1`,
  ], 'All point labels and readings are simulated. ESC returns to the previous screen.');
  if (screen === 'counter') return output('View Alarm Counter', ['0000000002'],
    'Fictional historical counter. It is not an active fire indication. ESC returns to View Menu 2.');
  const event = listEntries(state)[state.eventIndex];
  return output(state.fireOnly ? 'View Fire Events' : 'View All Events', [
    `ENTRY ${numbered(event.entry)}   ${event.time}`,
    `${event.date}   ${event.type}`,
    `NODE 1  LP:${event.location.loop} ADDR:${event.location.address}  ZONE ${event.location.zone}`,
    event.location.location, event.location.device,
  ], '↑ shows newer events and ↓ older ones. Number entry and timeout behaviour are not simulated. ESC returns to View Menu 2.');
}

export const trainer = {
  id:'mxpro5', title:'Advanced MxPro 5 · MX-5404', category:'Fire', packId:'advanced-fire',
  scope:'UK MxPro 5 5400-series read-only operator training, software 5000-050-04 onward per Rev 04. Family photograph and illustrative LCD; this is not an exact firmware facsimile.',
  image:'advanced-mxpro5.webp',
  source:{
    title:'Advanced Electronics MxPro 5 user manual 680-166, Rev 04',
    url:'https://irp-cdn.multiscreensite.com/cdbd5f30/files/uploaded/Liberty%20Systems_Advanced%20MxPro5%20Fire%20Alarm%20User%20Manual.pdf',
  },
  controls:[
    {id:'menu',label:'MENU'}, {id:'up',label:'↑'}, {id:'down',label:'↓'},
    {id:'left',label:'←'}, {id:'right',label:'→'}, {id:'enter',label:'✓'}, {id:'esc',label:'ESC'},
  ],
  workflows:[
    {label:'View current faults',description:'Open VIEW, choose FAULTS and advance from the zone list to a fictional point.',pdfPage:20},
    {label:'View all events',description:'Open LOG on View Menu 2 and scroll from the newest record to earlier records.',pdfPage:24},
    {label:'View fire events only',description:'Use the fire-only filter on the same fictional event history.',pdfPage:24},
    {label:'Read the alarm counter',description:'View a fictional historical count without changing anything on the panel.',pdfPage:25},
  ],
  initialState, press, view,
};
