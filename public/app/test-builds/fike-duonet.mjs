// Duonet original control panel only. No hardware control, configuration or credential simulation.
const url='https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/DN_UserGuide_V2V3_26-0810-5.pdf';
const sceneKeys=new Set(['report-sample','normal','zone-fire','loop-fault','mains-fault','battery-fault','event-log']);
const events=[
  ['18 Nov 2026 · 14:36','Loop fault · Sample loop 1'],
  ['17 Nov 2026 · 10:15','Fire event · Zone 7 · Sample office'],
  ['16 Nov 2026 · 09:12','Power fault · Sample mains supply'],
];
const demoReports={
  warnings:[['Loop 1 · Device 9','Sample detector service warning'],['Loop 2 · Device 3','Sample maintenance warning']],
  disabled:[['Zone 4','Sample disabled detection zone'],['Loop 1 · Device 2','Sample disabled input']],
  tests:[['Zone 7','Sample silent test already in progress'],['Zone 9','Sample test already in progress']],
};
const sampleEvents={
  'user-actions':[['15 Nov 2026 · 08:20','Sample user menu activity']],
  'panel-events':[['14 Nov 2026 · 07:45','Sample normal state restored']],
};
const emptyReports={warnings:'No current warnings',active:'No current faults',disabled:'No current disablements',tests:'No current tests'};
const lamps=[['FIRE','red'],['FAULT','yellow'],['DISABLED','yellow'],['TEST','yellow'],['POWER','green'],['Zone 7','red'],['LOOP','yellow'],['POWER FAULT','yellow']];
// Issue 5, pp. 9, 14–15: V3 Supervisor menu; no simulation of gaining access.
const roles=[{id:'normal',label:'Level 1 Normal'},{id:'user',label:'Level 2A User'},
  {id:'supervisor',label:'Level 2B Supervisor'},{id:'engineer',label:'Level 3 Engineer reference'}];
const menus={
  user:['Delay Override','Test Display'],
  engineer:['View Logs','Test Display','Disable / Enable','Set Time & Date','Test Modes','Day / Night Mode','Engineer Controls'],
  'supervisor-tests':['Silent Test','Local Audible Test','System Test'],
  'engineer-tests':['Silent Test','Local Audible Test','System Test'],
  supervisor:['Delay On / Off','Test Display','View Logs','Disable / Enable','Set Time & Date','Test Modes','Day / Night Mode','Find Device'],
  logs:['Current Warnings','Current Faults','Current Disablements','Current Tests','Event Logs'],
  filters:['All Events','By Event Type','By Device Type','By Loop No – Device No','By Date','Network Events'],
  types:['User Action','Panel Event','Fire Event','Fault Event'],
};
const parents={'supervisor-tests':['supervisor',5],'engineer-tests':['engineer',4],
  'silent-supervisor':['supervisor-tests',0],'silent-engineer':['engineer-tests',0],logs:['supervisor',2],filters:['logs',4],types:['filters',1],warnings:['logs',0],active:['logs',1],disabled:['logs',2],tests:['logs',3],
  all:['filters',0],'user-actions':['types',0],'panel-events':['types',1],fires:['types',2],faults:['types',3]};
const activeFaults={
  'loop-fault':[['Loop 1','Training device fault']],
  'mains-fault':[['Panel 01','Mains supply failed']],
  'battery-fault':[['Panel 01','Standby supply fault']],
};
const initialState=()=>({role:'normal',scene:'normal',cursor:0,screen:null,feedback:''});
const records=state=>Object.hasOwn(demoReports,state.screen)?(state.scene==='report-sample'?demoReports[state.screen]:[]):
  Object.hasOwn(sampleEvents,state.screen)?sampleEvents[state.screen]:state.screen==='active'?(activeFaults[state.scene]||[]):state.screen==='fires'?[events[1]]:
  state.screen==='faults'?[events[0],events[2]]:state.screen==='all'?[...events,...sampleEvents['user-actions'],...sampleEvents['panel-events']]:events;
function press(state,key){
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role)return {...state,role:role.id,cursor:0,screen:role.id==='normal'?null:role.id,feedback:''};
  if(sceneKeys.has(key))return {...initialState(),scene:key};
  if(key==='supervisor-demo')return {...state,scene:state.scene==='event-log'?'normal':state.scene,role:'supervisor',screen:'supervisor',cursor:0,feedback:''};
  const screen=state.screen, menu=menus[screen];
  if(key==='esc'&&(screen||state.scene==='event-log')){
    const [parent,cursor]=parents[screen]||[null,0];
    return {...state,role:parent?state.role:'normal',screen:parent,cursor,scene:state.scene==='event-log'?'normal':state.scene,feedback:''};
  }
  if(screen?.startsWith('silent-'))return state;
  if(menu){
    const digit=/^digit-([1-9])$/.exec(key);
    if(digit && +digit[1]<=menu.length)return {...state,cursor:+digit[1]-1,feedback:''};
    if(key==='enter'){
      const destinations={
        supervisor:{2:'logs',5:'supervisor-tests'}, engineer:{4:'engineer-tests'}, 'supervisor-tests':{0:'silent-supervisor'}, 'engineer-tests':{0:'silent-engineer'}, logs:{0:'warnings',1:'active',2:'disabled',3:'tests',4:'filters'},
        filters:{0:'all',1:'types'}, types:{0:'user-actions',1:'panel-events',2:'fires',3:'faults'},
      };
      const next=destinations[screen]?.[state.cursor];
      return next?{...state,screen:next,cursor:0,feedback:''}:{...state,feedback:'This option is shown for recognition only.'};
    }
    if(key!=='up'&&key!=='down')return state;
  }else if(!(screen||state.scene==='event-log')||!['up','down'].includes(key))return state;
  const count=menu?.length??records(state).length;
  const cursor=Math.max(0,Math.min(count-1,state.cursor+(key==='down'?1:-1)));
  return cursor===state.cursor?state:{...state,cursor,feedback:''};
}
function status(title,lines,active,flashing=[]){
  return {
    title,lines,
    indicators:lamps.map(([label,color])=>({label,color,active:active.includes(label),...(flashing.includes(label)?{pattern:'flashing'}:{})})),
    note:'Illustrative screen and fictional sample data. A flashing label describes the documented lamp state; the training display is not the physical panel.',
  };
}
function scenario(state){
  switch(state?.scene){
    case 'report-sample':
      return status('Sample reports available',['Warnings, disablements and tests are preloaded example records.','Use Supervisor → View Logs to inspect them.'],['POWER','DISABLED','TEST']);
    case 'zone-fire':
      return status('Sample fire indication',['Zone 7 · Sample office','FIRE is steady red. Zone 7 flashes red in this example.'],['POWER','FIRE','Zone 7'],['Zone 7']);
    case 'loop-fault':
      return status('Sample loop fault',['Loop 1 · Training device fault','FAULT is steady yellow. LOOP flashes yellow.'],['POWER','FAULT','LOOP'],['LOOP']);
    case 'mains-fault':
      return status('Sample mains failure',['Mains supply failed. Standby supply present.','POWER FAULT flashes yellow. POWER stays green while the panel is still supplied.'],['POWER','FAULT','POWER FAULT'],['POWER FAULT']);
    case 'battery-fault':
      return status('Sample standby supply fault',['Battery supply or charger fault. Mains supply present.','POWER FAULT is steady yellow in this example.'],['POWER','FAULT','POWER FAULT']);
    case 'event-log': {
      const cursor=Number.isInteger(state.cursor)&&events[state.cursor]?state.cursor:0;
      return {title:'Sample event log',lines:['Entry '+(cursor+1)+' of '+events.length,...events[cursor]],
        note:'FINDR opens the sample list directly. Use the documented Up and Down controls to scroll the fictional records. It does not simulate the full panel menu or connect to equipment.'};
    }
    default:
      return status('Normal indications',['POWER steady green.','This shows panel power is present from mains or standby batteries.'],['POWER']);
  }
}
function view(state){
  const base=scenario(state), menu=menus[state.screen];
  if(!state.screen) return base;
  const indicators=[...(base.indicators||[]),{label:'CONTROLS ENABLED',active:true,color:'yellow',...(state.role==='user'?{}:{pattern:'flashing'})}];
  const accessLabel={user:'USER',supervisor:'SUPR',engineer:'ENG'}[state.role]||'NORM';
  const titles={user:'User menu',engineer:'Engineer menu reference','supervisor-tests':'Test Modes','engineer-tests':'Test Modes',supervisor:'Supervisor menu',logs:'View Logs',filters:'Event Logs',types:'By Event Type',
    warnings:'Current Warnings',active:'Current Faults',disabled:'Current Disablements',tests:'Current Tests',all:'All Events',
    'user-actions':'User Action','panel-events':'Panel Event',fires:'Fire Event',faults:'Fault Event'};
  if(state.screen.startsWith('silent-'))return {title:'Silent Test reference',lines:['Detection-zone walk test','Zone picker and finish not verified'],
    indicators,accessLabel,note:'Menu recognition only. No test starts and no change to the panel is simulated.'};
  if(menu){
    return {title:titles[state.screen],lines:menu.map((label,i)=>(i+1)+'. '+label),selectedRow:state.cursor,
      current:menu[state.cursor],indicators,accessLabel,note:state.feedback||
        'Use ↑ / ↓ or the option number to highlight a choice, then Enter. Esc returns.'};
  }
  const entries=records(state);
  return {title:titles[state.screen],lines:entries.length?['Entry '+(state.cursor+1)+' of '+entries.length,...entries[state.cursor]]:
    [(emptyReports[state.screen]||'No matching records')+' in this sample.'],indicators,accessLabel,
    note:'Use ↑ / ↓ to browse fictional records. Esc returns to the selected menu option.'};
}
export const trainer={
  id:'fike-duonet',title:'Fike Duonet',category:'Fire',
  scope:'Fike Duonet V3 main-panel trainer (26-0810 Issue 5). Manual-based front and read-only Supervisor logs, using fictional data. Not a Quadnet or repeater.',
  fascia:'fike-duonet',
  image:'fike-duonet.webp',packId:'fike-fire',
  source:{title:'Fike Duonet Control Panel User Guide · 26-0810 Issue 5',url},
  controls:[
    {id:'up',label:'↑ Up'}, {id:'down',label:'↓ Down'}, {id:'enter',label:'Enter'}, {id:'esc',label:'Esc'},
    ...Array.from({length:9},(_,i)=>({id:'digit-'+(i+1),label:String(i+1)})),
    {id:'supervisor-demo',label:'Open Supervisor demo',demo:true},
    {id:'report-sample',label:'Load sample status reports',demo:true},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'zone-fire',label:'Show zone fire indication',demo:true},
    {id:'loop-fault',label:'Show loop fault',demo:true},
    {id:'mains-fault',label:'Show mains failure',demo:true},
    {id:'battery-fault',label:'Show battery or charger fault',demo:true},
    {id:'event-log',label:'Open sample event log',demo:true},
  ],
  workflows:[
    {label:'Browse all four current logs',description:'Load the sample reports and open Supervisor → View Logs. Warnings, Faults, Disablements and Tests each have their own read-only list. The Tests list reports an existing sample only and never starts a test.',pdfPage:15},
    {label:'Recognise the Silent Test menu',description:'Switch between Supervisor and Engineer and find Test Modes → Silent Test. The zone-selection and finish screens are not yet verified, so this does not start a test.',pdfPage:16},
    {label:'Identify the Duonet front panel',description:'Find the display, general and numbered zone indications, and direction controls on the Duonet fascia.',pdfPage:8},
    {label:'Read a sample zone fire indication',description:'Compare the steady general fire lamp and the flashing numbered red zone lamp.',pdfPage:19},
    {label:'Recognise a sample loop or device fault',description:'Find the blinking loop indicator alongside general fault.',pdfPage:19},
    {label:'Compare mains and standby supply faults',description:'Notice the flashing or steady yellow Power Fault state in the two fictional examples.',pdfPage:19},
        {label:'View Current Faults',description:'Load a sample fault, open Supervisor demo, then choose View Logs → Current Faults.',pdfPage:15},
    {label:'Browse and filter Event Logs',description:'Open Supervisor demo → View Logs → Event Logs. Choose All Events or filter by User Action, Panel Event, Fire Event or Fault Event; browse with ↑ / ↓.',pdfPage:14},
  ],
  roles,initialState,press,view,
};
