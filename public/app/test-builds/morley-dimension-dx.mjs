// Morley-IAS Dimension DX1e-20S, 996-148-000-4 Rev 4. This catalogue model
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
const logScreens = ['log','viewFaults','viewFaultText'];
function press(state,key) {
  const {screen,fault,index} = state;
  if (key==='demo-normal') return initialState();
  if (key==='demo-fault') return {...initialState(),screen:'zone',fault:true};
  if (key==='demo-menu') return go(state,'userMenu');
  if (key==='back') {
    if (logScreens.includes(screen)) return go(state,'view');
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
    if (screen==='view' && key==='two') return go(state,'log');
    if (screen==='view' && key==='three') return go(state,'viewFaults');
    if (key==='up' || key==='down') return go(state,screen==='view'?'viewMore':'view');
  }
  if (screen==='viewFaults' && fault && key==='right') return go(state,'viewFaultText',index);
  if (screen==='viewFaultText' && key==='left') return go(state,'viewFaults',index);
  if (key!=='up' && key!=='down') return state;
  const length=screen==='log'?log(fault).length:(fault && (screen==='zone'||screen==='viewFaults'))?points.length:0;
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
  const display = (title,lines,note) => ({title,lines,note,indicators});
  if (screen==='normal') return display('Normal display',['Wed 02/12/2026 11:30:00','All devices inside working limits'],
    'Load a fictional zone fault or start the already-authorised read-only menu exercise.');
  if (screen==='summary') return display('Status summary',['FIRES:0   <FAULTS:2>','DISABLED:0   IN TEST:0'],
    'The summary counts describe the demo only. Use the Zone fault sample to revisit the latest device.');
  if (screen==='userMenu') return display('Level 2 menu',['[U0]   5:View Mode'],
    'This demo starts with simulated permission to view. Press 5. Other functions are outside this build.');
  if (screen==='view') return display('View Mode',['[U0 View]   2:Log   3:Faults','↓ More'],
    'Only the read-only Log and Faults choices are playable.');
  if (screen==='viewMore') return display('View Mode · more',['[U0 View]   6:Alarm Count','7:Voltages   8:Version'],
    'This second page is shown for recognition only. ↑ or ↓ returns to page one.');
  if (screen==='log') {
    const event = log(fault)[index];
    return display('Event Log',[`[LOG ${padded(index+1,3)}/512]   02/12/26 ${event.time}`,event.text],
      'Entry 001 is newest. 512 is the documented log capacity, not the number of events in this fictional exercise. X returns to View.');
  }
  if (screen==='viewFaults' && !fault) return display('View Faults',['The system has no faults present','X:Exit'],'X returns to View.');
  const point=points[index];
  if (screen==='zone') return display('Zone fault',[
    `IN FAULT  ZONE ${point.zone} ${index+1}/${points.length}`,point.location,
  ],'↑ or ↓ changes the zone. → reads the point. X returns to the summary.');
  const viewFault=screen==='viewFaults'||screen==='viewFaultText';
  // A zone drill-down has one fault in that zone. In View Faults the same
  // packet is presented as one item of the panel-wide list.
  const heading = `FAULT  ${viewFault ? padded(index+1,2)+'/02' : '01/01'}   Z${point.zone} L1 A${point.address} ${point.type} ${point.time}`;
  if (screen==='location'||screen==='viewFaultText') return display('Location text',[heading,point.location+' · '+point.point],
    'Location labels are fictional. ← returns to the point details.');
  return display(viewFault?'View Faults':'Point detail',[heading,'NO REPLY FROM DEVICE'],
    viewFault?'↑ and ↓ scroll the list. → reads location text. X returns to View.'
      :'→ reads location text. ← returns to the zone. X returns to the summary.');
}

export const trainer = {
  id:'morley-dimension-dx',title:'Morley-IAS Dimension DX · DX1e-20S',category:'Fire',packId:'morley-ias-fire',
  image:'morley-ias-dimension-dx-series.webp',
  scope:'Dimension DX1e-20S (20-zone compact model), operator manual software baseline 02.05 onward. Illustrative two-line LCD. Read-only training and fictional records; not DX ConneXion.',
  source:{
    title:'Morley-IAS Dimension Series User Manual 996-148-000-4, Rev 4',
    url:'https://bw-tech.co.uk/guides/morley-ias-dx-user-guide.pdf',
  },
  controls:[
    {id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},{id:'right',label:'→'},
    {id:'back',label:'X'},{id:'five',label:'5'},{id:'two',label:'2'},{id:'three',label:'3'},
    {id:'demo-normal',label:'Normal sample',demo:true},
    {id:'demo-fault',label:'Zone fault sample',demo:true},
    {id:'demo-menu',label:'Read-only menu exercise',demo:true},
  ],
  workflows:[
    {label:'Read an affected zone and point',description:'Load the Zone fault sample. Read the zone, press → for the point address, and press → again for the location text.',pdfPage:18},
    {label:'Browse the numbered View menu',description:'Start the read-only menu exercise, then choose 5 for View. Use 3 for faults or 2 for the historical event log.',pdfPage:35},
    {label:'Read newest-first event history',description:'Entry 001 is newest. Use the arrow keys to compare records; X returns to View.',pdfPage:38},
  ],
  initialState,press,view,
};
