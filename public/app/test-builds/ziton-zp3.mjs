// Ziton ZP3 main panel (not ZP3-RDUB1). Manufacturer user guide
// 503-1160ZE-U-12, operating software 3.12. Read-only fictional examples.
const faults = [
  {zone:'004',place:'Demo west hall',address:'1013',device:'optical',point:'Demo west hall entry',time:'10:02'},
  {zone:'007',place:'Demo meeting rooms',address:'1026',device:'optical',point:'Demo room 3 ceiling',time:'10:08'},
  {zone:'009',place:'Demo east lobby',address:'1041',device:'optical',point:'Demo east lobby entry',time:'10:12'},
];
// All addresses, conditions and dates below are FINDR practice data.
const points=[
  {address:'1013',type:'Optical smoke',zone:'004',sensitivity:'Normal',location:'Demo west hall entry',condition:'Normal'},
  {address:'1026',type:'Optical smoke',zone:'007',sensitivity:'Normal',location:'Demo meeting room 3',condition:'Normal'},
  {address:'1041',type:'Optical smoke',zone:'009',sensitivity:'Normal',location:'Demo east lobby',condition:'Normal'},
  {address:'1052',type:'Manual call point',zone:'010',sensitivity:'Not applicable',location:'Demo loading bay',condition:'Disabled'},
];
const archives=[
  ['10:12','Device fault','Z009 · Point 1041'],
  ['10:08','Device fault','Z007 · Point 1026'],
  ['10:04','Status restored','Z002 · Demo store'],
  ['10:01','Fire event','Z002 · Demo store'],
];
const statusChoices={
  outputs:{title:'OUTPUTS',examples:[['Demo output 01','Normal'],['Demo output 02','Normal']]},
  points:{title:'POINTS',examples:points.map(p=>[p.address+' · '+p.location,p.condition])},
  disabled:{title:'POINTS DISABLED',examples:points.filter(p=>p.condition==='Disabled').map(p=>[p.address+' · '+p.location,p.condition])},
  ecu:{title:"ECU'S",examples:[['Demo ECU 01','Normal']]},
};
const keypadLabel={menu:'Menu',home:'Home',back:'Escape',up:'Display up',down:'Display down',
  'keypad-up':'Keypad up','keypad-down':'Keypad down',fault:'Fault','view-points':'View points',f1:'F1'};
const roles=[{id:'operator',label:'Operator'},{id:'maintenance',label:'Level 2 Maintenance reference'}];
const ordinal = value => String(value+1).padStart(2,'0');
function initialState() {
  return {role:'operator',hasFaults:false,screen:'normal',offset:null};
}
// The guide shows number-key selection, not an arrow-driven menu cursor.
const screens = {
  main:{title:'MAIN MENU',rows:['1. Operator','2. Maintenance','3. Setup menu'],suggest:1},
  operator:{title:'OPERATOR',rows:['1. Time and date','2. Reports to display','3. Reports to printer',
    '4. Lamp test','5. Keypad test'],suggest:2,twoColumns:true},
  reports:{title:'REPORTS TO DISPLAY',rows:['1. Point status','2. Software version','3. Archives','4. System status'],suggest:2},
  system:{title:'SYSTEM STATUS',rows:['1. Outputs','2. Points','3. Points disabled',"4. ECU's"],suggest:1},
};
const resume = state => ({...state,menu:null,reference:false,picked:null,record:0,lastKey:null});
function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return resume({...state,role:role.id});
  if (key==='demo-normal') return {...initialState(),role:state.role};
  if (key==='demo-faults') return {...initialState(),role:state.role,hasFaults:true,screen:'zones'};
  if(state.menu==='keypad-test'){
    const name=keypadLabel[key]||(/^digit-[0-9]$/.test(key)?key.slice(-1):null);
    if(!name)return state;
    return state.lastKey===key?{...state,menu:'operator',picked:5,lastKey:null}:{...state,lastKey:key};
  }
  if (key==='menu') return {...state,menu:'main',picked:null,reference:false};
  if (key==='home') return state.menu ? resume(state) : state;
  if (state.menu) {
    const menu=state.menu,n=/^digit-[1-9]$/.test(key)?+key.slice(-1):0;
    if (key==='back') {
      const parent={peripherals:'version',version:'reports','point-status':'reports',archives:'reports',system:'reports','status-list':'system',reports:'operator',operator:'main',maintenance:'main'}[menu];
      const picked=({version:2,'point-status':1,archives:3,system:4,'status-list':state.statusPick,reports:2,operator:1,maintenance:2})[menu]||null;
      return parent?{...state,menu:parent,picked,reference:false}:resume(state);
    }
    if (menu==='version'&&key==='f1') return {...state,menu:'peripherals'};
    if (menu==='main'&&n===1) return {...state,menu:'operator',picked:null,reference:false};
    if (menu==='main'&&n===2&&state.role==='maintenance') return {...state,menu:'maintenance',picked:null,reference:true};
    if (menu==='operator'&&n===2) return {...state,menu:'reports',picked:null,reference:false};
    if (menu==='operator'&&n===5) return {...state,menu:'keypad-test',lastKey:null,reference:false};
    if (menu==='reports'&&n&&n<=4) return {...state,menu:['point-status','version','archives','system'][n-1],record:0,picked:null,reference:false};
    if (menu==='system'&&n&&n<=4) return {...state,menu:'status-list',statusPick:n,record:0,reference:false};
    const canBrowse=menu==='point-status'||menu==='archives'||menu==='status-list';
    if (canBrowse){
      const next=key==='down'||key==='keypad-down',prev=key==='up'||key==='keypad-up';
      if(!next&&!prev)return state;
      const count=menu==='point-status'?points.length:menu==='archives'?archives.length:
        Object.values(statusChoices)[state.statusPick-1].examples.length;
      const record=Math.max(0,Math.min(count-1,state.record+(next?1:-1)));
      return record===state.record?state:{...state,record};
    }
    if (screens[menu]&&n&&n<=screens[menu].rows.length) return {...state,reference:true,
      picked:n};
    return state;
  }
  if (!state.hasFaults) return state;
  if (key==='fault') return {...state,screen:'zones',offset:null};
  if (key==='view-points') return {...state,screen:'points',offset:0};
  if (key!=='up' && key!=='down') return state;
  const end = state.screen==='zones' ? faults.length-2 : faults.length-1;
  const delta = key==='up' ? -1 : 1;
  const offset = state.offset === null ? (key==='up' ? end : 0)
    : Math.min(end,Math.max(0,state.offset+delta));
  return state.offset===offset ? state : {...state,offset};
}
function view(state) {
  const end = state.screen==='zones' ? faults.length-2 : faults.length-1;
  const moreAbove = state.hasFaults && state.offset !== null && state.offset>0;
  const moreBelow = state.hasFaults && (state.offset===null || state.offset<end);
  const indicators = [
    {label:'Fire',active:false,color:'red'},{label:'Fault',active:state.hasFaults,color:'yellow'},
    {label:'More ↑',active:moreAbove},{label:'More ↓',active:moreBelow},
  ];
  const screen = (title,lines,note) => ({title,lines,note,indicators});
  if (screens[state.menu]) {
    const {title,rows,suggest,twoColumns=false}=screens[state.menu];
    const option=state.picked||suggest, index=option-1;
    return {...screen(title,rows,state.reference?'This function is for recognition only in the trainer.':
      'Press a number on the keypad. The highlighted read-only practice choice is a FINDR guide, not a physical arrow cursor.'),
      selectedRow:index,twoColumns,current:(state.picked?'Last choice: ':'Try ') + rows[index]};
  }
  if (state.menu==='maintenance') return {...screen('MAINTENANCE · REFERENCE',[
    'Test → Walk Test','Menu path confirmed','Start / finish keys not verified',
  ],'This is a FINDR reference card, not a reconstructed LCD sequence. Escape returns to Main Menu.'),selectedRow:0,current:'Walk Test reference'};
  if (state.menu==='version') return {...screen('SOFTWARE VERSION',['Main panel: 3.12','F1: Peripheral software'],
    'The guide models software 3.12. F1 opens the peripheral version display; no live hardware is queried.'),
    selectedRow:0,current:'Main panel software 3.12'};
  if (state.menu==='peripherals') return screen('PERIPHERAL SOFTWARE',['Demo peripheral only','No version asserted'],
    'F1 opens this view on the documented panel. No hardware is configured here; Escape returns.');
  if (state.menu==='point-status'){
    const p=points[state.record];
    const condition=state.hasFaults&&state.record<faults.length?'Fault':p.condition;
    return {...screen('POINT STATUS',[p.address+' · '+p.location,p.type+' · Zone '+p.zone,
      'Sensitivity: '+p.sensitivity,'Condition: '+condition],
      'Use the arrows to review fictional device reports. Escape returns to Reports to display.'),
      selectedRow:0,current:'Point '+p.address};
  }
  if (state.menu==='archives'){
    const [time,event,location]=archives[state.record];
    return {...screen('ARCHIVES',['02/12/2026 · '+time,event,location,'Record '+(state.record+1)+' of '+archives.length],
      'Browse the preselected demo date with the arrows. The physical date-entry screen is not reproduced.'),
      selectedRow:1,current:event+' · '+time};
  }
  if (state.menu==='status-list'){
    const list=Object.values(statusChoices)[state.statusPick-1],entry=list.examples[state.record];
    const isPointReport=state.statusPick===2||state.statusPick===3;
    const condition=isPointReport&&state.hasFaults&&faults.some(p=>entry[0].startsWith(p.address+' '))?'Fault':entry[1];
    return {...screen(list.title,[entry[0],'Condition: '+condition,'Record '+(state.record+1)+' of '+list.examples.length],
      'Fictional status only. No equipment is controlled. Escape returns to System status.'),
      selectedRow:0,current:entry[0]};
  }
  if (state.menu==='keypad-test') return {...screen('KEYPAD TEST',[
    state.lastKey?'Last key: '+(keypadLabel[state.lastKey]||state.lastKey.slice(-1)):'Press a key',
    'Repeat the same key to exit',
  ],'Practise with the active faceplate keys. The live output controls are not simulated.'),
    selectedRow:0,current:state.lastKey?'Key detected':'Awaiting key'};
  if (!state.hasFaults) return screen('ZITON FIRE SYSTEM',['Wed 02/12/2026    10:00'],
    'Choose the fictional three-zone sample to practise reading the fault display.');
  if (state.screen==='points') {
    const entry=faults[state.offset];
    return {...screen('Faults by point',[
      `FAULT (Point) ${entry.address}   ${entry.device}`,entry.point,
      `Z${entry.zone}  ${entry.place}   ${entry.time}`,`FAULT (${ordinal(faults.length-1)})`,
    ],'Arrows scroll point records. FAULT opens the zone display; no panel settings change.'),selectedRow:0,current:'Point '+entry.address};
  }
  const positions = state.offset===null ? [0,faults.length-1] : [state.offset,state.offset+1];
  return {...screen('Fault alarms by zone',[
    `FAULT ALARM (Zones)   Total: ${ordinal(faults.length-1)}`,
    ...positions.map(i=>`${ordinal(i)} Z${faults[i].zone}  ${faults[i].place}   ${faults[i].time}`),
    'FAULT',
  ],state.offset===null
    ? 'The default zone display shows the first and latest sample. The More indicator signals another record.'
    : 'Use the arrows to browse; VIEW POINTS gives device addresses. The training display has no timeout.'),selectedRow:state.offset===null?1:2,current:'Zone '+faults[positions[state.offset===null?0:1]].zone};
}
export const trainer = {
  id:'ziton-zp3',title:'Ziton ZP3 · main panel',category:'Fire',packId:'ziton-fire',
  image:'ziton-zp3.webp',
  fascia:'ziton-zp3',
  video:{title:'ZP3 panel demonstration (Vimeo)',url:'https://vimeo.com/510472508'},
  scope:'ZP3 main panel, source software 3.12. Read-only training for operator reports, keypad test and fault displays; no repeater, buzzer, timeout or system controls are simulated.',
  source:{
    title:'Ziton ZP3 Fire Panel User Guide 503-1160ZE-U-12, Rev 12.0',
    url:'https://rfsystems.co.za/wp-content/uploads/2024/07/ZP3-V3.12-User-Guide.pdf',
  },
  roles,
  controls:[
    {id:'fault',label:'FAULT'},{id:'view-points',label:'VIEW POINTS'},{id:'up',label:'↑'},{id:'down',label:'↓'},
    {id:'menu',label:'Menu'},{id:'back',label:'Escape'},{id:'home',label:'Home'},{id:'f1',label:'F1'},
    {id:'keypad-up',label:'Keypad up'},{id:'keypad-down',label:'Keypad down'},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
    {id:'demo-normal',label:'Normal sample',demo:true},{id:'demo-faults',label:'Three-zone fault sample',demo:true},
  ],
  workflows:[
    {label:'Read a point status report',description:'From Reports to display, select Point status. Browse the demo points and read the device type, sensitivity, zone and condition.',pdfPage:38},
    {label:'Browse archives and system status',description:'Read archived events on the selected demo date, or open System status to browse its four read-only report types.',pdfPage:38},
    {label:'Check the keypad',description:'From Operator, open Keypad test. Each active faceplate key reports its name. Repeat the same key to finish the check.',pdfPage:38},
    {label:'Find the Maintenance walk-test reference',description:'In Level 2 Maintenance practice mode, open Menu and select Maintenance. The reference shows the documented Test menu path without guessing the row number or start and finish buttons.',pdfPage:36},
    {label:'Open the numbered operator menus',description:'Press Menu, then the numbers shown beside Operator and Reports to display. Escape goes back; Home leaves the menu.',pdfPage:36},
    {label:'Read the software version',description:'Select Software version to see main-panel software, or use F1 to open the peripheral version view. No hardware is queried.',pdfPage:38},
    {label:'Read first and latest faults by zone',description:'Start the three-zone sample. Identify the two default rows and follow the More indicator to the additional fault.',pdfPage:26},
    {label:'Read device addresses with View Points',description:'Use VIEW POINTS to read a fictional point address, device type and zone. Scroll the point records and use FAULT to return to the zone display.',pdfPage:28},
  ],
  initialState,press,view,
};
