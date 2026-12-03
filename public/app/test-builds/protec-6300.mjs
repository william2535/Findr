// Protec Algo-Tec 6300, not the 6100. Fictional, offline practice only.
const url = 'https://www.firequeen.co.uk/wp-content/uploads/2021/10/Protec-6300-User-Manual.pdf';
const faults = [
  { type: 'Device fault', zone: '03', loop: '01', address: '017', location: 'Training room' },
  { type: 'Device fault', zone: '08', loop: '02', address: '044', location: 'Demo stairwell' },
];
const history = [
  { ...faults[0], active: true, timestamp: '09:38:27 04/12/26' },
  { ...faults[1], active: true, timestamp: '09:30:11 04/12/26' },
  { type: 'Previous fire event', zone: '05', loop: '01', address: '022', location: 'Sample corridor', active: false, timestamp: '14:18:05 02/12/26' },
];
const main=['View Faults','View Disablements','Set Up Time','Clear System Fault / Change','Advanced Options','Isolation Menus'];
const advanced=['Display Event Log','Read Analogue Data','View Text','Exchange Devices','RVAV','Disable Outputs','Lamp Test','Enter High Security'];
const roles=[{id:'normal',label:'Normal · Display only'},{id:'user',label:'User'},{id:'high',label:'High security · Engineer'}];
const optionsFor=s=>s.walkSetup?[...advanced.slice(0,-1),'Walk Test',advanced.at(-1)]:advanced;
const initialState = (role='user') => ({role,walkSetup:true,walkZone:0,walkPick:0,walkTested:false,screen:'normal', index:0, location:false, fault:false });
const address = entry => 'Zone ' + entry.zone + ' · Loop ' + entry.loop + ' · Address ' + entry.address;
const cycle = (n, delta, length) => (n+delta+length)%length;
const pad = n => String(n).padStart(2,'0');
const addresses = [['Training reception','Sample plant lobby','Training room'], ['Demo stairwell','Demo office','West sample corridor']];
const records = state => state.filter ? history.filter(e=>e.type==='Device fault') : history;
const withScreen=(state,screen,index=0)=>({...state,screen,index,location:false});
const navigationKeys = ['next','previous'];

const controlsAllowed=(s,key)=>key==='demo-protec63-detector'?Boolean(s.walkZone&&!s.walkTested):key==='demo-protec63-setup'?s.role==='user'&&!s.walkZone:key==='demo-log'?s.role==='user':true;
function press(state, key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...withScreen(state,role.id==='user'?'main':role.id==='high'?'high':'normal'),role:role.id};
  if(key==='demo-protec63-detector')return controlsAllowed(state,key)?{...state,walkTested:true}:state;
  if(key==='demo-protec63-setup'&&controlsAllowed(state,key))return {...withScreen(state,'normal'),walkSetup:!state.walkSetup};
  const resetScenario=()=>({...initialState(state.role),walkSetup:state.walkSetup,walkZone:state.walkZone,walkTested:state.walkTested});
  if (key==='demo-normal') return resetScenario();
  if (key==='demo-faults') return {...resetScenario(),screen:'faults',fault:true,direct:true};
  if (state.role!=='user') return state;
  if (key==='demo-log') return {...resetScenario(),screen:'log',fault:true,direct:true};
  if (!['menu','select',...navigationKeys].includes(key)) return state;
  const {screen,index} = state;
  if(key==='menu'){
    if(screen==='normal') return withScreen(state,'main');
    if(screen==='faults'&&state.direct) return resetScenario();
    if(screen==='main') return withScreen(state,'normal');
    if(screen==='advanced') return withScreen(state,'main',4);
    if(screen==='walk')return withScreen(state,'advanced',optionsFor(state).indexOf('Walk Test'));
    if(screen==='faults'||screen==='disablements') return withScreen(state,'main',screen==='faults'?0:1);
    return withScreen(state,'advanced',({log:0,count:0,filter:0,analogue:1,text:2})[screen]||0);
  }
  const step=key==='next'?1:-1;
  if(screen==='walk'){
    if(key!=='select')return {...state,walkPick:cycle(state.walkPick,step,3)};
    if(state.walkPick===0)return {...withScreen(state,'advanced',optionsFor(state).indexOf('Walk Test')),walkZone:0,walkTested:false};
    return state.walkZone?state:{...state,walkZone:state.walkPick,walkTested:false};
  }
  if(screen==='main'||screen==='advanced'){
    const options=screen==='main'?main:optionsFor(state);
    if(screen==='advanced'&&options[index]==='Walk Test'&&key==='select')return {...withScreen(state,'walk'),walkPick:state.walkZone};
    if(key!=='select') return withScreen(state,screen,cycle(index,step,options.length));
    const next=(screen==='main'?{0:'faults',1:'disablements',4:'advanced'}:{0:'count',1:'analogue',2:'text'})[index];
    return next?{...withScreen(state,next),direct:false,filter:false,field:0,loop:0,block:0,channel:0,average:0,point:0}:state;
  }
  if(screen==='count') return key==='select'?withScreen(state,'filter'):state;
  if(screen==='filter'){
    if(key==='select') return withScreen(state,'log');
    return state.fault?{...state,filter:!state.filter}:state;
  }
  if(screen==='log'){
    if(key==='select') return {...state,location:!state.location};
    return withScreen(state,'log',cycle(index,step,records(state).length));
  }
  if(screen==='faults'&&state.fault&&key!=='select') return withScreen(state,screen,cycle(index,step,faults.length));
  if(screen==='analogue'||screen==='text'){
    const fields=screen==='analogue'?['loop','block','channel','average']:['loop','point'];
    if(key==='select') return {...state,field:cycle(state.field,1,fields.length)};
    const name=fields[state.field];
    return {...state,[name]:cycle(state[name],step,({loop:2,block:2,channel:2,average:5,point:3})[name])};
  }
  return state;
}

function view(state) {
  const {screen,index}=state;
  const indicators=[{label:'Power On',color:'green',active:true},{label:'Fault',color:'amber',active:state.fault},
    {label:'Fire',color:'red',active:false},{label:'Test',color:'amber',active:Boolean(state.walkZone)}];
  const activeFault=faults[screen==='faults'?index:0];
  const base={indicators};
  if(state.role==='high')return {...base,title:'High security',lines:['EXCHANGE DEVICES · reference only','Not an add/remove menu.'],note:'The 6300 documents same-type exchange. This practice build does not reproduce commissioning, access codes, or live devices.'};
  if(screen==='walk'){
    const row='WALK TEST: '+(state.walkPick?'ZONE '+pad(state.walkPick):'OFF');
    const status=state.walkZone&&state.walkPick===state.walkZone?'NOW IN WALK TEST':!state.walkPick&&state.walkZone?'OFF clears the active demo':state.walkZone?'A different zone is in test':'USE ACCEPT TO START';
    return {...base,title:'Walk Test',lines:[row,status],current:row,selectedRow:0,note:state.walkTested?'Fictional detector tested. Choose OFF to end the exercise.':'Next/Previous sets the choice. The centre key selects it. Menu returns without ending the practice test.'};
  }
  if(screen==='main'||screen==='advanced'){
    const label=(screen==='main'?main:optionsFor(state))[index]+'?';
    return {...base,title:screen==='main'?'User menu':'Advanced options',lines:[label,'Next / Previous · select with centre key'],
      selectedRow:0,current:label,note:'The centre Silence Alarms key selects only the supported demo screens. Other items are recognition only.'};
  }
  if(screen==='faults'){
    const entry=state.fault?activeFault:null;
    return {...base,title:'View faults',lines:entry?['FAULT '+pad(index+1)+' of '+pad(faults.length),entry.type+' · '+address(entry)]:['VIEW FAULTS','No faults in this scenario'],
      selectedRow:1,current:entry?address(entry):'No faults',note:'Next and Previous browse the fictional fault list.'};
  }
  if(screen==='disablements') return {...base,title:'View disablements',lines:['VIEW DISABLEMENTS','No disablements in this scenario'],selectedRow:1,current:'No disablements',note:'Read-only recognition. Nothing can be isolated here.'};
  if(screen==='count'||screen==='filter'){
    const label=screen==='count'?'RESET EVENT COUNTS? NO':state.filter?'FAULTS ONLY':'ALL EVENTS';
    return {...base,title:'Event log counters',lines:['01 FIRE EVENTS      02 FAULT EVENTS',label],selectedRow:1,current:label,
      note:screen==='count'?'The counter reset stays at No. Select to continue safely.':'Select to open the log. Faults Only is available when the demo fault is active.'};
  }
  if(screen==='log'){
    const list=records(state), entry=list[index];
    return {...base,title:'Display event log',lines:['EVENT '+pad(index+1)+(entry.active&&state.fault?'*':'')+' of '+pad(list.length)+' · '+entry.timestamp,
        state.location?entry.location:entry.type+' · '+address(entry)],selectedRow:1,current:state.location?entry.location:'Event '+pad(index+1)+' · '+entry.type,
      note:'Event 01 is newest. An asterisk marks an active record. Select toggles address and location; Menu returns to Advanced Options.'};
  }
  if(screen==='analogue'){
    const start=state.block*8;
    const fields=['LP'+(state.loop+1),'ADD','Ch'+(state.channel+1),'T'+pad(state.average)];
    const numbers=Array.from({length:8},(_,i)=>pad(start+i+1));
    const values=numbers.map((_,i)=>String(48+((i*7+start+state.loop*11+state.channel*13+state.average*3)%15)));
    const displayRows=[[{text:fields[0],id:0},{text:fields[1],id:1},...numbers.map(text=>({text}))],
      [{text:fields[2],id:2},{text:fields[3],id:3},...values.map(text=>({text}))]];
    return {...base,title:'Read analogue data',lines:displayRows.map(row=>row.map(c=>c.text).join(' ')),displayRows,field:state.field,
      current:['Loop '+(state.loop+1),'Addresses '+numbers[0]+' to '+numbers.at(-1),'Channel '+(state.channel+1),'Time average '+fields[3]][state.field],
      note:'Select moves Loop → address block → channel → time average. Readings are fictional, not diagnostic values.'};
  }
  if(screen==='text'){
    const entry=addresses[state.loop][state.point];
    const displayRows=[[{text:'LOOP '+pad(state.loop+1),id:0},{text:'ADDRESS '+pad(state.point+1),id:1},{text:'SMOKE'}],[{text:entry}]];
    return {...base,title:'View text',lines:displayRows.map(row=>row.map(c=>c.text).join(' ')),displayRows,field:state.field,
      current:state.field?'Address '+pad(state.point+1):'Loop '+pad(state.loop+1),note:'Select alternates between loop and address. Next and Previous change the highlighted field.'};
  }
  return {...base,title:'Normal display',lines:[state.fault?'FAULT · 09:00:00 04/12/26':'SYSTEM NORMAL · 09:00:00 04/12/26',
    state.fault?'DEMO DEVICE FAULT':'FINDR TRAINING SITE'],note:state.role==='normal'?'Status only. Choose User mode for practice menus.':state.walkSetup?'Press Menu to enter the fictional user menu. Walk Test is configured in this demo.':'This fictional site does not show Walk Test; use the FINDR scenario control to switch fixture.'};
}

export const trainer = {
  id: 'protec-6300',
  title: 'Protec Algo-Tec 6300',
  category: 'Fire',
  scope: '6300 1–4 loop panel, 93-518-18 Issue 3 Rev 6, software 4.54. Open-door fascia and a configurable fictional user walk-test scenario; no panel commands.',
  fascia: 'protec-6300-rev6',
  image: 'protec-6300.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6300 Operating Manual · 93-518-18 Issue 3 Rev 6', url },
  roles,controlAvailable:controlsAllowed,
  controls: [
    {id:'demo-protec63-detector',label:'Trigger a fictional detector in the test zone',demo:true},
    {id:'demo-protec63-setup',label:'Switch demo site: Walk Test available / hidden',demo:true},
    { id: 'previous', label: 'Previous' },
    { id: 'select', label: 'Select · menu only' },
    { id: 'next', label: 'Next' },
    { id: 'menu', label: 'Menu · back' },
    { id: 'demo-normal', label: 'Show normal display', demo: true },
    { id: 'demo-faults', label: 'Open sample fault list', demo: true },
    { id: 'demo-log', label: 'Open sample event log', demo: true },
  ],
  workflows: [
    {label:'Practise a walk test on a configured fictional site',description:'In User mode, find Walk Test in Advanced Options. Use Next and Previous to choose a demo zone and use the centre Silence Alarms key as menu select. Select OFF to leave the test. Some site configurations hide this menu.',pdfPage:23},

    { label: 'Recognise the normal screen', description: 'Identify the panel state, time and date and a fictional site banner.', pdfPage: 6 },
    { label: 'Browse fictional faults', description: 'Open the sample list then compare the two addresses using Next and Previous.', pdfPage: 9 },
    { label: 'Read the event sequence', description: 'Find the most recent event and compare it with older entries. An asterisk identifies a still-active example.', pdfPage: 21 },
    { label: 'Read analogue values and address text', description: 'Browse sample loops and values in Advanced Options. Select moves the highlighted field.', pdfPage: 22 },
    { label: 'Reveal an event’s location', description: 'In the sample log, Select uses the physical key’s menu-only role to switch between an event’s address and location text. Menu closes the viewer.', pdfPage: 21 },
  ],
  initialState, press, view,
};
