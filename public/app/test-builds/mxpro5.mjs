/*
 * FINDR offline fictional trainer. Based on Advanced 680-166 Rev 04,
 * PDF pages 7–8, 10–11, 14, 19–20, 24–25, 33–34 and Advanced 680-165 pp. 38–46. No live equipment interface.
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

const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const root=s=>s.role==='al1'?'level1':s.role==='al3'?'commission1':'main';
const testZones=fixtures.map(f=>[f.zone,f.location,f.device]);
const menus = {
  level1:[['ENABLE CONTROLS','VIEW'],['LED-TEST','STATUS']],
  commission1:[['LOOPS','ZONES','EXIT'],['VIEW','DISABLE','ENABLE'],[null,'Next Menu',null]],
  commission2:[['TIME/DATE','PC-CONFIG','PASSWORDS'],['EN54-13','SETUP','DISPLAY'],[null,'Next Menu',null]],
  commission3:[['OUTPUT-GROUPS','TEST','PANEL'],[null,'Next Menu',null]],
  loopSelect:[['1st-Loop','2nd-Loop','3rd-Loop','4th-Loop']],
  loopMenu:[['VIEW/EDIT','AUTO LEARN','CALIBRATE'],['HISTORY','METER','SCOPE']],
  learnNew:[['ACCEPT NEW DEVICE'],['REJECT NEW DEVICE'],['ACCEPT ALL NEW DEVICES'],['REJECT ALL NEW DEVICES']],
  learnMissing:[['KEEP THIS DEVICE'],['DELETE THIS DEVICE'],['KEEP ALL MISSING'],['DELETE ALL MISSING']],
  testMenu:[['ZONES','DISPLAY','BUZZER','PRINTER'],['OUTPUTS']],
  testSounders:[['WITHOUT SOUNDERS'],['WITH SOUNDERS']],
  testExit:[['FINISHED TEST'],['KEEP ZONES IN TEST']],
  main: [['VIEW','DISABLE','ENABLE'],['TEST','DELAY','TOOLS'],[null,'STATUS',null]],
  view1: [['FIRES','FAULTS','ALARMS'],['DISABLED','INPUTS','OUTPUTS'],[null,'Next Menu',null]],
  view2: [['PANEL','NETWORK','WARNINGS'],['SUPERVISORY','LOG',null],[null,'Next Menu',null]],
  logOptions: [['ALL EVENTS'],['FIRE EVENTS ONLY'],['ALARM COUNTER']],
  panelInfo: [['LOCAL-HARDWARE','SOFTWARE'],['NETWORK-HARDWARE',null]],
  software: [['PANEL','DISPLAY','LOOP CARDS'],['NETWORK','PSU','PERIPHERAL'],[null,'PRINTER',null]],
};
const submenuParents = {
  main:'home',level1:'home',commission1:'home',commission2:'commission1',commission3:'commission2',loopSelect:'commission1',loopMenu:'loopSelect',loopList:'loopMenu',learnNew:'loopMenu',learnMissing:'loopMenu',learnSummary:'loopMenu', view1:'main', view2:'main',
  logOptions:'view2', events:'view2', counter:'view2',
  panelInfo:'view2', software:'panelInfo', softwareDetails:'software',
  localHardware:'view2', networkHardware:'panelInfo', networkCircuits:'networkHardware',
  network:'view2', networkMore:'network',
};
const selectMenu = (state, screen, row = 0, column = 0) => ({...state, screen, row, column});
const listEntries = state => state.fireOnly ? history.filter(item => item.type === 'FIRE ALARM') : history;
const scrollKeys = ['up','down'];
const viewNames = {level1:'Controls Disabled · Level 1',commission1:'Commission Menu 1',commission2:'Commission Menu 2',commission3:'Commission Menu 3',loopSelect:'Select Loop',loopMenu:'Loop 1',learnNew:'Address 015 · New device',learnMissing:'Address 015 · Device missing',
  testMenu:'Test Menu',testSounders:'Test Zones',testExit:'End zone test',main:'Level 2 Menu',view1:'View Menu 1',view2:'View Menu 2',logOptions:'View Log',panelInfo:'Panel Information',software:'Software'};
const listViews = {
  INPUTS: {title:'Inputs',page:21,rows:[
    ['0003','Enabled','TRAINING WORKSHOP','Bench area detector','SMOKE'],
    ['0012','Enabled','TRAINING CORRIDOR','East corridor detector','MULTI.SENSOR'],
    ['0020','Enabled','TRAINING LOBBY','Lobby detector','SMOKE'],
  ]},
  OUTPUTS:{title:'Outputs',page:21,rows:[
    ['0003','Enabled','TRAINING WORKSHOP','Workshop sounder','SOUNDER'],
    ['0012','Enabled','TRAINING CORRIDOR','Corridor sounder','SOUNDER'],
  ]},
  WARNINGS:{title:'Warnings',page:25,rows:[
    ['0020','Warning','TRAINING LOBBY','Lobby detector','DRIFT WARNING'],
  ]},
};
const localCircuits = [
  ['Sounder A','5.6 V'],['Sounder B','5.6 V'],['Sounder C','5.6 V'],['Sounder D','5.6 V'],
  ['Battery','27.5 V'],['Charger','27.9 V'],['System Volts','28.0 V'],['Aux Load','32 mA'],
  ...Array.from({length:4},(_,i)=>[[`Loop ${i+1} Load`,[`41 mA`,`37 mA`,`42 mA`,`39 mA`][i]],
    [`Loop ${i+1} V.Out`,`28.2 V`],[`Loop ${i+1} V.In`,`28.0 V`]]).flat(),
];
const networkNodes=[['1700','WORKSHOP PANEL'],['1701','RECEPTION PANEL']];
const statusSignals = {
  FIRES:'No active fire events in this scenario.',
  ALARMS:'No active alarm or pre-alarm in this scenario.',
  DISABLED:'No disabled inputs or outputs in this scenario.',
  SUPERVISORY:'No active supervisory events in this scenario.',
};
const bound = (value, max) => Math.max(0, Math.min(value, max));
const numbered = value => String(value).padStart(4,'0');

function initialState(role='al2') {
  return {role,onTest:[],struck:[],testParent:'main',wireSpare:false,storedSpare:false,screen:'home',row:0,column:0,faultIndex:0,faultReturn:'home',eventIndex:0,fireOnly:false, entry:'', feedback:''};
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
    return {...state,wireSpare:!state.wireSpare,feedback:state.wireSpare?'Fictional spare removed from the simulated loop.':'Fictional spare placed on the simulated loop.'};
  if(screen==='testZones'&&state.role!=='al1'){
    if(key==='esc')return selectMenu(state,state.onTest.length?'testExit':'testMenu');
    if(scrollKeys.includes(key))return {...state,testRow:bound(state.testRow+(key==='up'?-1:1),testZones.length-1)};
    if(key==='enter'){
      const active=state.onTest.includes(state.testRow);
      return {...state,onTest:active?state.onTest.filter(i=>i!==state.testRow):[...state.onTest,state.testRow],
        struck:state.struck.filter(i=>i!==state.testRow)};
    }
    if(key==='sample-detector'&&state.onTest.includes(state.testRow)&&!state.struck.includes(state.testRow))
      return {...state,struck:[...state.struck,state.testRow]};
    return state;
  }
  if (key === 'esc') {
    if (screen==='testExit')return {...state,screen:'testZones'};
    if (screen==='testSounders')return selectMenu(state,'testMenu');
    if (screen==='testMenu')return state.testParent==='main'?selectMenu(state,'main',1,0):selectMenu(state,state.testParent);
    if (screen==='view1'||screen==='view2')return selectMenu(state,root(state));
    if (state.entry) return {...state,entry:''};
    if (screen === 'browseDetail') return {...state,screen:state.browse==='OUTPUTS'?'browsePoint':'browseZones'};
    if (screen === 'browsePoint') return {...state,screen:'browseZones'};
    if (screen === 'browseZones') return selectMenu(state,state.browse==='WARNINGS'?'view2':'view1',state.browse==='WARNINGS'?0:1,state.browse==='WARNINGS'?2:state.browse==='OUTPUTS'?2:1);
    if (screen === 'faultDetail') return {...state,screen:'faultInputs'};
    if (screen === 'faultInputs') return {...state,screen:'faultZones'};
    if (screen === 'faultZones') return selectMenu(state,state.faultReturn,0,state.faultReturn === 'view1' ? 1 : 0);
    if (screen === 'events' || screen === 'counter' || screen === 'logOptions') return selectMenu(state,'view2',1,1);
    if (screen === 'softwareDetails') {
      const row = menus.software.findIndex(choices=>choices.includes(state.softwareCard));
      return row<0 ? selectMenu(state,'software') : selectMenu(state,'software',row,menus.software[row].indexOf(state.softwareCard));
    }
    if (screen === 'software') return selectMenu(state,'panelInfo',0,1);
    if (screen === 'networkHardware') return selectMenu(state,'panelInfo',1,0);
    if (screen === 'network') return selectMenu(state,'view2',0,1);
    return submenuParents[screen] ? selectMenu(state,submenuParents[screen]) : state;
  }
  if (screen === 'home') {
    if (key === 'menu') return selectMenu(state,root(state));
    if (key === 'right') return {...state,screen:'faultZones',faultReturn:'home',faultIndex:0};
    return state;
  }
  const digit = /^digit-([0-9])$/.exec(key)?.[1];
  if (digit !== undefined && ['faultZones','browseZones','events'].includes(screen))
    return {...state,entry:(state.entry+digit).slice(0,4)};
  if (state.entry && key==='enter') {
    const entries = screen === 'events' ? listEntries(state).map(event=>event.entry)
      : screen === 'faultZones' ? fixtures.map(f=>Number(f.zone)) : listViews[state.browse].rows.map(r=>Number(r[0]));
    const index=entries.indexOf(Number(state.entry));
    const key = screen==='events'?'eventIndex':screen==='faultZones'?'faultIndex':'index';
    return index<0 ? {...state,entry:'',feedback:'That number is not in this fictional list.'} : {...state,entry:'',[key]:index};
  }
  if (state.entry) return state;
  const menu = menus[screen];
  if (menu) {
    if (key !== 'enter') return movePointer(menu,state,key);
    const selected = menu[state.row][state.column];
    if(selected==='STATUS')return selectMenu(state,'home');
    if(selected==='EXIT'&&screen==='commission1')return selectMenu({...initialState('al2'),wireSpare:state.wireSpare,storedSpare:state.storedSpare},'main');
    if(selected==='ENABLE CONTROLS'&&screen==='level1')return {...state,feedback:'Choose an authorised practice role above to change access. No code entry.'};
    if((screen==='main'||screen==='commission3')&&selected==='TEST')return selectMenu({...state,testParent:screen},'testMenu');
    if(screen==='testMenu'&&selected==='ZONES')return selectMenu(state,'testSounders');
    if(screen==='testSounders'&&selected==='WITHOUT SOUNDERS')return {...state,screen:'testZones',testRow:0};
    if(screen==='testExit'&&selected==='FINISHED TEST')return selectMenu({...state,onTest:[],struck:[]},'testMenu');
    if(screen==='testExit'&&selected==='KEEP ZONES IN TEST')return {...state,feedback:'For this practice exercise select FINISHED TEST to clear the demo test.'};
    if(screen==='commission1'&&selected==='Next Menu')return selectMenu(state,'commission2');
    if(screen==='commission2'&&selected==='Next Menu')return selectMenu(state,'commission3');
    if(screen==='commission3'&&selected==='Next Menu')return selectMenu(state,'commission1');
    if(screen==='commission1'&&selected==='LOOPS')return selectMenu(state,'loopSelect');
    if(screen==='loopSelect'&&selected==='1st-Loop')return selectMenu(state,'loopMenu');
    if(screen==='loopMenu'&&selected==='VIEW/EDIT')return {...state,screen:'loopList'};
    if(screen==='loopMenu'&&selected==='AUTO LEARN')return selectMenu(state,state.wireSpare===state.storedSpare?'learnSummary':state.wireSpare?'learnNew':'learnMissing');
    if(screen==='learnNew'&&['ACCEPT NEW DEVICE','REJECT NEW DEVICE'].includes(selected))
      return {...state,screen:'learnSummary',storedSpare:selected==='ACCEPT NEW DEVICE'};
    if(screen==='learnMissing'&&['KEEP THIS DEVICE','DELETE THIS DEVICE'].includes(selected))
      return {...state,screen:'learnSummary',storedSpare:selected==='KEEP THIS DEVICE'};
    if (['main','level1','commission1'].includes(screen) && selected==='VIEW') return selectMenu(state,'view1');
    if (screen==='view2' && selected==='PANEL') return selectMenu(state,'panelInfo');
    if (screen==='view2' && selected==='NETWORK') return {...state,screen:'network',index:0};
    if (screen==='panelInfo' && selected==='SOFTWARE') return selectMenu(state,'software');
    if (screen==='panelInfo' && selected==='LOCAL-HARDWARE') return {...state,screen:'localHardware',index:0};
    if (screen==='panelInfo' && selected==='NETWORK-HARDWARE') return {...state,screen:'networkHardware',index:0};
    if (screen==='software') return {...state,screen:'softwareDetails',softwareCard:selected,index:0};
    if (Object.hasOwn(listViews,selected)) return {...state,screen:'browseZones',browse:selected,index:0};
    if (Object.hasOwn(statusSignals,selected)) return {...state,feedback:statusSignals[selected]};
    if (selected === 'Next Menu') return selectMenu(state,screen === 'view1' ? 'view2' : 'view1');
    if (selected === 'FAULTS') return {...state,screen:'faultZones',faultReturn:'view1',faultIndex:0};
    if (selected === 'LOG') return selectMenu(state,'logOptions');
    if (selected === 'ALARM COUNTER') return {...state,screen:'counter'};
    if (selected === 'ALL EVENTS' || selected === 'FIRE EVENTS ONLY') {
      return {...state,screen:'events',eventIndex:0,fireOnly:selected === 'FIRE EVENTS ONLY'};
    }
    return {...state,feedback:'Reference only: this trainer does not change the state of a fire panel.'};
  }
  if (screen === 'browseZones') {
    if (key==='right' && state.browse!=='WARNINGS') return {...state,screen:'browsePoint'};
    if (scrollKeys.includes(key)) return {...state,index:bound(state.index+(key==='up'?-1:1),listViews[state.browse].rows.length-1)};
  }
  if (screen === 'browsePoint') {
    if (key==='right' && state.browse!=='INPUTS') return {...state,screen:'browseDetail'};
    if (key==='left') return {...state,screen:'browseZones'};
  }
  if (screen === 'browseDetail' && key==='left') return {...state,screen:'browsePoint'};
  if (['localHardware','networkHardware','networkCircuits','network'].includes(screen)) {
    if (scrollKeys.includes(key)) {
      const length = ['localHardware','networkCircuits'].includes(screen) ? localCircuits.length : networkNodes.length;
      return {...state,index:bound(state.index+(key==='up'?-1:1),length-1)};
    }
    if (key==='right' && screen==='networkHardware') return {...state,screen:'networkCircuits',nodeIndex:state.index,index:0};
    if (key==='right' && screen==='network') return {...state,feedback:'Further diagnostics require the Ad-Net manual and are not implemented.'};
    if (key==='left' && screen==='networkCircuits') return {...state,screen:'networkHardware',index:state.nodeIndex};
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
  {label:'Fire',active:false,color:'red'}, {label:'Fault',active:true,color:'yellow'}, {label:'Disable',active:false,color:'yellow'},
  {label:'Test',active:false,color:'yellow'}, {label:'Power',active:true,color:'green'},
];
const cursor = (flag,label) => flag ? `[${label}]` : label;

function view(state) {
  const {screen} = state;
  const output = (title,lines,note,extra={}) => ({title,lines,indicators:indicators.map(i=>i.label==='Test'?{...i,active:state.onTest.length>0}:i),note:state.feedback || note,...extra});
  const fault = fixtures[state.faultIndex];
  if (screen === 'home') return output('Level '+state.role.slice(2)+' · Training display', [
    `ZONE ${fixtures[0].zone}   ${fixtures[0].fault}`,
    fixtures[0].location, fixtures[0].device.toUpperCase(),
    `${fixtures.length} Zones in Fault   More >`,
  ], 'Fictional panel. Press Menu for the current role or → for the faults summary.');
  if(screen==='testZones')return output(state.onTest.length+' Zones in Test',[
    'ZONE    TEST STATE    LOCATION',...testZones.map(([zone,name],i)=>cursor(i===state.testRow,
      zone+'  '+(state.onTest.includes(i)?'IN TEST':'—')+(state.struck.includes(i)?' !':'')+'   '+name)),
    ...(state.struck.includes(state.testRow)?['Fixture detected: '+testZones[state.testRow][2]]:[]),
  ],'Use ↑/↓ and ✓ to toggle a fictional zone on test. Trigger its demo detector below, then ESC → FINISHED TEST.');
  if(screen==='loopList')return output('Loop 1 Devices',[
    '[014.0 SMOKE]','Bench area detector',...(state.storedSpare?['015.0 HEAT · Demo spare',state.wireSpare?'Present':'Missing']:[]),
  ],'Read-only fictional inventory. ESC returns.');
  if(screen==='learnSummary')return output('Auto Learn Loop 1',[
    'Devices recorded = '+(state.storedSpare?2:1),
    state.storedSpare?'015 · Demo spare '+(state.wireSpare?'present':'missing'):'015 · No demo record',
  ],'Fictional training loop only. ESC returns to the loop menu.');
  if (menus[screen]) {
    const matrix=menus[screen];
    const lines = matrix.map((row,r) => row.map((label,c) =>
      label ? cursor(r === state.row && c === state.column,label) : '').join('   ').trim());
    return output(viewNames[screen],lines,screen==='main'?'Use the arrows and ✓. VIEW and TEST → ZONES are interactive. Other branches are reference only.'
      :'Use the arrow pad to move the highlight and ✓ to select. ESC returns.',{matrix,selected:[state.row,state.column]});
  }
  if (screen==='browseZones' || screen==='browsePoint' || screen==='browseDetail') {
    const mode=listViews[state.browse], [zone,status,location,point,type]=mode.rows[state.index];
    if(screen==='browseZones')return output(mode.title,[
      'ZONE    MODE       LOCATION', ...mode.rows.map((row,i)=>cursor(i===state.index,row.slice(0,3).join('  '))),
      ...(state.entry?['# '+state.entry]:[]),
    ],state.browse==='WARNINGS'?'Fictional warning summary; deeper field screens are not inferred.':'Use ↑ or ↓, or type a zone number then ✓. → shows points.');
    if(screen==='browsePoint')return output(`${mode.title} in Zone ${zone}`,[
      'MLD   MODE      DEVICE TEXT', `/1   ${status}   ${point}`,
    ],state.browse==='INPUTS'?'Use ← or ESC to return to zones.':'Use → for point information.');
    return output(`${mode.title} in Zone ${zone}`,[point,type,state.browse==='OUTPUTS'?'STATE: OFF':'Sample device warning'], 'This is a read-only display. ← or ESC returns.');
  }
  if(screen==='localHardware'||screen==='networkCircuits') {
    const first=Math.min(state.index,localCircuits.length-4);
    return output(screen==='localHardware'?'Panel Circuits':'Network Panel Circuits',[
      'DESCRIPTION       VALUE    STATE',...localCircuits.slice(first,first+4).map(([name,value],i)=>
        cursor(first+i===state.index,`${name.padEnd(16)} ${value.padEnd(7)} Normal`)),
    ],'Numbers are simulated. Scroll with ↑ and ↓.');
  }
  if(screen==='networkHardware')return output('Hardware',networkNodes.map(([zone,name],i)=>cursor(i===state.index,`${zone}  ${name}`)),
    'Select a fictional node with ↑ or ↓. → shows its circuits.');
  if(screen==='network')return output('Network',['NODE    STATUS',cursor(state.index===0,'1       LOCAL'),cursor(state.index===1,'2       LEVEL 2'),'More >'],
    'This is a fictional status list. → opens its reference. Clear is not available in this trainer.');
  if(screen==='softwareDetails')return output('Software',state.softwareCard==='PANEL'?['PROGRAM ID     MX5000-050-04','CHECKSUM       TRAINING EXAMPLE']:
    state.softwareCard==='DISPLAY'?['ADRS  CARD TYPE     VERSION  BUILD','1     Display card  SAMPLE   00']:
    state.softwareCard==='LOOP CARDS'?['ADRS  CARD TYPE     VERSION','1–4   Loop card     SAMPLE']:['ADRS  CARD TYPE     VERSION','NO DEVICES'], 'Software identification format only; values and fitted options are illustrative.');
  if (screen === 'faultZones') return output('Zones in Fault', [
    'ZONE   LOCATION', ...fixtures.map((item,index)=>cursor(index===state.faultIndex,`${item.zone}   ${item.location}`)), ...(state.entry?['# '+state.entry]:[]),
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
    event.location.location, event.location.device, ...(state.entry?['# '+state.entry]:[]),
  ], '↑ shows newer events and ↓ older ones. Type an entry number then ✓ to jump; timeouts are not simulated. ESC returns to View Menu 2.');
}

export const trainer = {
  id:'mxpro5', title:'Advanced MxPro 5 · MX-5404', category:'Fire', packId:'advanced-fire',
  scope:'UK MX-5404 fascia, access Levels 1–3, read-only reports, and fictional zone tests and loop records. No live equipment or controls.',
  fascia:'mxpro5',
  roles,controlAvailable:(s,key)=>key==='sample-detector'?(s.screen==='testZones'&&s.onTest.includes(s.testRow)):key==='demo-loop-spare'?s.role==='al3'&&s.screen==='loopMenu':true,
  image:'advanced-mxpro5.webp',
  source:{
    title:'Advanced Electronics MxPro 5 user manual 680-166, Rev 04',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2020/06/Advanced-MxPro5-User-Manual.pdf',
  },
  sources:[
    {title:'Advanced Electronics MxPro 5 product manual · 680-165, §§3.1–3.3.3',url:'https://www.safelincs.co.uk/templates_safelincs/files/datasheets/3444_MxPro5_MX-5000_Technical-Manual.pdf'},
    {title:'Advanced manufacturer showcase · Smart Walk Test',url:'https://www.advancedco.com/exploreadvancedlive/smart-walk-test/'},
  ],
  controls:[
    {id:'menu',label:'MENU'}, {id:'up',label:'↑'}, {id:'down',label:'↓'},
    {id:'left',label:'←'}, {id:'right',label:'→'}, {id:'enter',label:'✓'}, {id:'esc',label:'ESC'},
    {id:'demo-loop-spare',label:'Toggle fictional spare on demo loop',demo:true},
    {id:'sample-detector',label:'Trigger selected demo detector',demo:true},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
  ],
  workflows:[
    {label:'View current faults',description:'Open VIEW, choose FAULTS and advance from the zone list to a fictional point.',pdfPage:20},
    {label:'View all events',description:'Open LOG on View Menu 2 and scroll from the newest record to earlier records.',pdfPage:24},
    {label:'View fire events only',description:'Use the fire-only filter on the same fictional event history.',pdfPage:24},
    {label:'Find a zone by number',description:'In VIEW → INPUTS, type a fictional zone such as 0020 and press ✓. Press → to read its point.',pdfPage:19},
    {label:'Browse input and output status',description:'Scroll the zones and use → to view points. OUTPUTS has a further type and state view. Nothing is operated.',pdfPage:21},
    {label:'View panel and software information',description:'Open PANEL on View Menu 2 to read LOCAL-HARDWARE, NETWORK-HARDWARE or SOFTWARE.',pdfPage:22},
    {label:'Browse warning and network status',description:'Use View Menu 2 to inspect a fictional drift warning or the synthetic node list.',pdfPage:25},
    {label:'Start and finish a fictional zone test',description:'Choose Level 2, then TEST → ZONES → WITHOUT SOUNDERS. Highlight a demo zone and press ✓, trigger a fixture, then press ESC and choose FINISHED TEST.',pdfPage:33},
    {label:'Read the alarm counter',description:'View a fictional historical count without changing anything on the panel.',pdfPage:25},
  ],
  initialState, press, view,
};
