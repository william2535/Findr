// Ziton ZP3 main panel (not ZP3-RDUB1). Manufacturer user guide
// 503-1160ZE-U-12, operating software 3.12. Read-only fictional examples.
const faults = [
  {zone:'004',place:'Demo west hall',address:'1013',device:'optical',point:'Demo west hall entry',time:'10:02'},
  {zone:'007',place:'Demo meeting rooms',address:'1026',device:'optical',point:'Demo room 3 ceiling',time:'10:08'},
  {zone:'009',place:'Demo east lobby',address:'1041',device:'optical',point:'Demo east lobby entry',time:'10:12'},
];
const ordinal = value => String(value+1).padStart(2,'0');
function initialState() {
  return {hasFaults:false,screen:'normal',offset:null};
}
function press(state,key) {
  if (key==='demo-normal') return initialState();
  if (key==='demo-faults') return {hasFaults:true,screen:'zones',offset:null};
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
  if (!state.hasFaults) return screen('ZITON FIRE SYSTEM',['Wed 02/12/2026    10:00'],
    'Choose the fictional three-zone sample to practise reading the fault display.');
  if (state.screen==='points') {
    const entry=faults[state.offset];
    return screen('Faults by point',[
      `FAULT (Point) ${entry.address}   ${entry.device}`,entry.point,
      `Z${entry.zone}  ${entry.place}   ${entry.time}`,`FAULT (${ordinal(faults.length-1)})`,
    ],'Arrows scroll point records. FAULT opens the zone display; no panel settings change.');
  }
  const positions = state.offset===null ? [0,faults.length-1] : [state.offset,state.offset+1];
  return screen('Fault alarms by zone',[
    `FAULT ALARM (Zones)   Total: ${ordinal(faults.length-1)}`,
    ...positions.map(i=>`${ordinal(i)} Z${faults[i].zone}  ${faults[i].place}   ${faults[i].time}`),
    'FAULT',
  ],state.offset===null
    ? 'The default zone display shows the first and latest sample. The More indicator signals another record.'
    : 'Use the arrows to browse; VIEW POINTS gives device addresses. The training display has no timeout.');
}
export const trainer = {
  id:'ziton-zp3',title:'Ziton ZP3 · main panel',category:'Fire',packId:'ziton-fire',
  image:'ziton-zp3.webp',
  scope:'ZP3 main panel, source software 3.12. Read-only training for fault displays and point recognition; no repeater, buzzer, timeout or system controls are simulated.',
  source:{
    title:'Ziton ZP3 Fire Panel User Guide 503-1160ZE-U-12, Rev 12.0',
    url:'https://rfsystems.co.za/wp-content/uploads/2024/07/ZP3-V3.12-User-Guide.pdf',
  },
  controls:[
    {id:'fault',label:'FAULT'},{id:'view-points',label:'VIEW POINTS'},{id:'up',label:'↑'},{id:'down',label:'↓'},
    {id:'demo-normal',label:'Normal sample',demo:true},{id:'demo-faults',label:'Three-zone fault sample',demo:true},
  ],
  workflows:[
    {label:'Read first and latest faults by zone',description:'Start the three-zone sample. Identify the two default rows and follow the More indicator to the additional fault.',pdfPage:26},
    {label:'Read device addresses with View Points',description:'Use VIEW POINTS to read a fictional point address, device type and zone. Scroll the point records and use FAULT to return to the zone display.',pdfPage:28},
  ],
  initialState,press,view,
};
