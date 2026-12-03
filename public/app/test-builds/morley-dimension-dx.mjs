// Morley-IAS Dimension DX1e-20S, 996-148-000-5 Rev 5 (checked against Rev 4). This catalogue model
// is not the DX ConneXion. Read-only fictional fixtures; no panel interface.
const points = [
  {zone:'04',address:'019',type:'OPT',time:'11:18',location:'DEMO EAST CORRIDOR',point:'DEMO OFFICE DOOR'},
  {zone:'02',address:'012',type:'OPT',time:'11:03',location:'DEMO WEST LOBBY',point:'DEMO STORES DOOR'},
];
const archived = [
  {time:'10:32',text:'DEVICE FAULT CLEARED'},
  {time:'09:56',text:'NO REPLY FROM DEVICE'},
];
const log = fault => fault
  ? [...points.map(item=>({time:item.time,text:'NO REPLY FROM DEVICE'})),...archived] : archived;
const padded = (number,width) => String(number).padStart(width,'0');

function initialState() {
  return {screen:'normal',fault:false,index:0};
}
const go = (state,screen,index=0) => ({...state,screen,index});
const status = state => state.fault ? 'summary' : 'normal';
const readScreens=['devices','log','viewFaults','viewFaultText','disabled','service','count','volts','version'];
const moreScreens=['count','volts','version'];
const pageOne=[['1','Devices'],['2','Log'],['3','Faults'],['4','Disabled'],['5','Service Info']];
const pageTwo=[['6','Alarm Count'],['7','Voltages'],['8','Version']];
const deviceSamples=[['001','OPT','029%'],['012','OPT','035%'],['019','OPT','031%']];
const voltageSamples=['BATTERY VOLTS = 25.8','CHARGER = 27.1','SUPPLY = 28.0'];
function press(state,key) {
  const {screen,fault,index} = state;
  if (key==='demo-normal') return initialState();
  if (key==='demo-fault') return {...initialState(),screen:'zone',fault:true};
  if (key==='demo-menu') return go(state,'userMenu');
  if (key==='back') {
    if (readScreens.includes(screen)) return go(state,moreScreens.includes(screen)?'viewMore':'view');
    if (screen==='view' || screen==='viewMore') return go(state,'userMenu');
    if (screen !== 'normal' && screen !== 'summary') return go(state,status(state));
    return state;
  }
  if (screen==='zone' && key==='right') return go(state,'point',index);
  if (screen==='point' && key==='right') return go(state,'location',index);
  if (screen==='location' && key==='left') return go(state,'point',index);
  if (screen==='point' && key==='left') return go(state,'zone',index);
  if (screen==='userMenu' && key==='five') return go(state,'view');
  if (screen==='view' || screen==='viewMore') {
    const next=(screen==='view'?{one:'devices',two:'log',three:'viewFaults',four:'disabled',five:'service'}:{six:'count',seven:'volts',eight:'version'})[key];
    if(next) return go(state,next);
    if (key==='up' || key==='down') return go(state,screen==='view'?'viewMore':'view');
  }
  if (screen==='viewFaults' && fault && key==='right') return go(state,'viewFaultText',index);
  if (screen==='viewFaultText' && key==='left') return go(state,'viewFaults',index);
  if (key!=='up' && key!=='down') return state;
  const length=screen==='devices'?deviceSamples.length:screen==='volts'?voltageSamples.length:screen==='log'?log(fault).length:(fault && (screen==='zone'||screen==='viewFaults'))?points.length:0;
  if (!length) return state;
  return {...state,index:Math.min(length-1,Math.max(0,index+(key==='up'?-1:1)))};
}

function view(state) {
  const {screen,index,fault} = state;
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fire',active:false,color:'red'},
    {label:'Fault',active:fault,color:'yellow'},
  ];
  const display = (title,lines,note,selectedRow=null,current='') => ({title,lines,note,indicators,selectedRow,current});
  if (screen==='normal') return display('Normal display',['Wed 02/12/2026 11:30:00','All devices inside working limits'],
    'Load a fictional zone fault or start the already-authorised read-only menu exercise.');
  if (screen==='summary') return display('Status summary',['FIRES:0   <FAULTS:2>','DISABLED:0   IN TEST:0'],
    'The summary counts describe the demo only. Use the Zone fault sample to revisit the latest device.',0,'Faults: 2');
  if (screen==='userMenu') return {...display('Level 2 menu',['[U0]   5:View Mode'],
    'The exercise opens directly at this menu. No access credentials are accepted.',0,'5:View Mode'),options:[['5','View Mode']]};
  if (screen==='view') return {...display('View Mode',['[U0 View]   1:Devices   2:Log   3:Faults','4:Disabled   5:Service Info  ↓ More'],
    'Use the number keys. Down or Up changes page. X returns to the user menu.',0,'View page 1 of 2'),options:pageOne,page:1};
  if (screen==='viewMore') return {...display('View Mode · more',['[U0 View]   6:Alarm Count','7:Voltages   8:Version'],
    'Press 6, 7 or 8 to view sample data. Up or Down switches back to page one.',0,'View page 2 of 2'),options:pageTwo,page:2};
  if (screen==='devices'){
    const [id,type,level]=deviceSamples[index];
    return display('View Devices',[`[L1 Sensor ${id}] Type ${type}  Level ${level}`,'Fictional analogue value · X:Exit'],
      'This is a one-loop panel, so there is no loop prompt. Up/Down browses sample points.',0,'Loop 1 sensor '+id);
  }
  if(screen==='disabled') return display('View Disablements',['The system has no disablements present','X:Exit'],
    'Status only. No device states can be changed.',0,'No disablements');
  if(screen==='service') return display('Service Info',['Next Service Due: 01/03/27','FINDR DEMO SITE · DEMO SERVICE DESK'],
    'Fictional service information, with no real contact details.',0,'Next service 01/03/27');
  if(screen==='count') return display('Alarm Count',['Current Alarm Count is 03','X:Exit'],
    'Read-only fictional count. X returns to page two.',0,'Alarm count 03');
  if(screen==='volts') return display('Voltages',['[U0 VOLTS] '+voltageSamples[index],'↑ ↓ Browse  X:Exit'],
    'Illustrative readings only. These are not thresholds or diagnostic advice.',0,voltageSamples[index]);
  if(screen==='version') return display('Version',['[U0 VERSION] System: sample 3.00','Loop: sample Apollo 6.02 · X:Exit'],
    'Fictional software example, not a ruling on any installed firmware.',1,'Sample loop software');
  if (screen==='log') {
    const event = log(fault)[index];
    return display('Event Log',[`[LOG ${padded(index+1,3)}/512]   02/12/26 ${event.time}`,event.text],
      'Entry 001 is newest. 512 is the documented log capacity, not the number of events in this fictional exercise. X returns to View.',1,'Event '+padded(index+1,3));
  }
  if (screen==='viewFaults' && !fault) return display('View Faults',['The system has no faults present','X:Exit'],'X returns to View.',0,'No faults');
  const point=points[index];
  if (screen==='zone') return display('Zone fault',[
    `IN FAULT  ZONE ${point.zone} ${index+1}/${points.length}`,point.location,
  ],'↑ or ↓ changes the zone. → reads the point. X returns to the summary.',0,'Zone '+point.zone);
  const viewFault=screen==='viewFaults'||screen==='viewFaultText';
  // A zone drill-down has one fault in that zone. In View Faults the same
  // packet is presented as one item of the panel-wide list.
  const heading = `FAULT  ${viewFault ? padded(index+1,2)+'/02' : '01/01'}   Z${point.zone} L1 A${point.address} ${point.type} ${point.time}`;
  if (screen==='location'||screen==='viewFaultText') return display('Location text',[heading,point.location+' · '+point.point],
    'Location labels are fictional. ← returns to the point details.',1,point.location);
  return display(viewFault?'View Faults':'Point detail',[heading,'NO REPLY FROM DEVICE'],
    viewFault?'↑ and ↓ scroll the list. → reads location text. X returns to View.'
      :'→ reads location text. ← returns to the zone. X returns to the summary.',0,'Address '+point.address);
}

export const trainer = {
  id:'morley-dimension-dx',title:'Morley-IAS Dimension DX · DX1e-20S',category:'Fire',packId:'morley-ias-fire',
  fascia:'morley-dimension-20s',
  image:'morley-ias-dimension-dx-series.webp',
  scope:'Dimension DX1e-20S (20-zone compact model), operator manual software baseline 02.05 onward. Cream 20-zone fascia with green LCD. Read-only training and fictional records; not DX ConneXion.',
  source:{
    title:'Morley-IAS Dimension Series User Manual 996-148-000-5, Rev 5',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Morley-IAS-DX-Series-Fire-Control-Panel-User-Guide.pdf',
  },
  controls:[
    {id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},{id:'right',label:'→'},
    {id:'back',label:'X'},{id:'five',label:'5'},{id:'two',label:'2'},{id:'three',label:'3'},
    ...[['one',1],['four',4],['six',6],['seven',7],['eight',8]].map(([id,label])=>({id,label:String(label)})),
    {id:'demo-normal',label:'Normal sample',demo:true},
    {id:'demo-fault',label:'Zone fault sample',demo:true},
    {id:'demo-menu',label:'Read-only menu exercise',demo:true},
  ],
  workflows:[
    {label:'Read an affected zone and point',description:'Load the Zone fault sample. Read the zone, press → for the point address, and press → again for the location text.',pdfPage:19},
    {label:'Browse the numbered View menu',description:'Start the read-only menu exercise, then choose 5 for View. Use 3 for faults or 2 for the historical event log.',pdfPage:36},
    {label:'Use View page two',description:'Use the arrows to open the second page. Press 6 for alarm count, 7 for voltages or 8 for version.',pdfPage:41},
    {label:'Read newest-first event history',description:'Entry 001 is newest. Use the arrow keys to compare records; X returns to View.',pdfPage:39},
  ],
  initialState,press,view,
};
