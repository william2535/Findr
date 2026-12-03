// Protec Algo-Tec 6300, not the 6100. Only bounded read-only screens are included.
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
const initialState = () => ({ screen:'normal', index:0, location:false, fault:false });
const address = entry => 'Zone ' + entry.zone + ' · Loop ' + entry.loop + ' · Address ' + entry.address;
const cycle = (n, delta, length) => (n+delta+length)%length;
const pad = n => String(n).padStart(2,'0');
const addresses = [['Training reception','Sample plant lobby','Training room'], ['Demo stairwell','Demo office','West sample corridor']];
const records = state => state.filter ? history.filter(e=>e.type==='Device fault') : history;
const withScreen=(state,screen,index=0)=>({...state,screen,index,location:false});
const navigationKeys = ['next','previous'];

function press(state, key) {
  if (key==='demo-normal') return initialState();
  if (key==='demo-faults') return {...initialState(),screen:'faults',fault:true,direct:true};
  if (key==='demo-log') return {...initialState(),screen:'log',fault:true,direct:true};
  if (!['menu','select',...navigationKeys].includes(key)) return state;
  const {screen,index} = state;
  if(key==='menu'){
    if(screen==='normal') return withScreen(state,'main');
    if(screen==='faults'&&state.direct) return initialState();
    if(screen==='main') return withScreen(state,'normal');
    if(screen==='advanced') return withScreen(state,'main',4);
    if(screen==='faults'||screen==='disablements') return withScreen(state,'main',screen==='faults'?0:1);
    return withScreen(state,'advanced',({log:0,count:0,filter:0,analogue:1,text:2})[screen]||0);
  }
  const step=key==='next'?1:-1;
  if(screen==='main'||screen==='advanced'){
    const options=screen==='main'?main:advanced;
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
    {label:'Fire',color:'red',active:false}];
  const activeFault=faults[screen==='faults'?index:0];
  const base={indicators};
  if(screen==='main'||screen==='advanced'){
    const label=(screen==='main'?main:advanced)[index]+'?';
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
    state.fault?'DEMO DEVICE FAULT':'FINDR TRAINING SITE'],note:'Press Menu to enter the fictional user menu. This trainer never controls hardware.'};
}

export const trainer = {
  id: 'protec-6300',
  title: 'Protec Algo-Tec 6300',
  category: 'Fire',
  scope: '6300 1–4 loop panel, 93-518-18 Issue 3 Rev 6, software 4.54. Open-door fascia and fictional read-only displays; no panel commands.',
  fascia: 'protec-6300-rev6',
  image: 'protec-6300.webp',
  packId: 'protec-fire',
  source: { title: 'Protec Algo-Tec 6300 Operating Manual · 93-518-18 Issue 3 Rev 6', url },
  controls: [
    { id: 'previous', label: 'Previous' },
    { id: 'select', label: 'Select · menu only' },
    { id: 'next', label: 'Next' },
    { id: 'menu', label: 'Menu · back' },
    { id: 'demo-normal', label: 'Show normal display', demo: true },
    { id: 'demo-faults', label: 'Open sample fault list', demo: true },
    { id: 'demo-log', label: 'Open sample event log', demo: true },
  ],
  workflows: [
    { label: 'Recognise the normal screen', description: 'Identify the panel state, time and date and a fictional site banner.', pdfPage: 6 },
    { label: 'Browse fictional faults', description: 'Open the sample list then compare the two addresses using Next and Previous.', pdfPage: 9 },
    { label: 'Read the event sequence', description: 'Find the most recent event and compare it with older entries. An asterisk identifies a still-active example.', pdfPage: 21 },
    { label: 'Read analogue values and address text', description: 'Browse sample loops and values in Advanced Options. Select moves the highlighted field.', pdfPage: 22 },
    { label: 'Reveal an event’s location', description: 'In the sample log, Select uses the physical key’s menu-only role to switch between an event’s address and location text. Menu closes the viewer.', pdfPage: 21 },
  ],
  initialState, press, view,
};
