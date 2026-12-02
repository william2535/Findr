const url = 'https://www.specifiedby.com/protec-fire-detection-plc/6100-single-loop-fire-alarm-panel/protec-fire-detection-plc_6100-single-loop-fire-alarm-panel_operations_7_e513ed53-3447-47ca-a80f-6d287acf6f45.pdf';
const logs = {
  'fire-log':[
    ['Device in alarm','12/11/26 15:42:00','Address 018'],
    ['Device in alarm','10/11/26 10:14:03','Address 004'],
  ],
  'general-log':[
    ['Device fault','12/11/26 09:14:08','Address 022'],
    ['Device fault','09/11/26 13:32:00','Address 011'],
  ],
};
const initialState=()=>({screen:'normal',cursor:0});
const scenarios=new Set(['normal','fire','zone-fault',...Object.keys(logs)]);
function press(state,key) {
  if(scenarios.has(key)) return {screen:key,cursor:0};
  if(!Object.hasOwn(logs,state?.screen))return state;
  if(key==='enter')return initialState(); // FINDR exit to overview, not the full physical menu.
  if(key!=='left'&&key!=='right')return state;
  const last=logs[state.screen].length-1;
  const index=Math.max(0,Math.min(last,state.cursor+(key==='left'?1:-1)));
  return index===state.cursor?state:{...state,cursor:index};
}

function view(state) {
  const screen=state?.screen;
  if(Object.hasOwn(logs,screen)) {
    const event=logs[screen][state.cursor]||logs[screen][0];
    return {title:screen==='fire-log'?'View fire event log':'View general event log',
      lines:['Event '+String(logs[screen].indexOf(event)+1).padStart(3,'0'),...event],
      note:'Both sample logs open newest-first. Use left/right to browse. Enter leaves the sample log; this restricted demo returns to its overview, not the physical user menu.'};
  }
  const activeFire=screen==='fire', activeFault=screen==='zone-fault';
  const indicators=[
    {label:'Power',active:true},
    {label:'General Fire',active:activeFire},
    {label:'General Fault',active:activeFault},
    ...Array.from({length:16},(_,i)=>{
      const n=i+1;
      const inFire=activeFire&&(n===2||n===7), inFault=activeFault&&n===4;
      return {label:'Zone '+n,active:inFire||inFault,
        ...(inFire?{color:'red',pattern:'flashing'}:inFault?{color:'yellow',pattern:'flashing'}:{})};
    }),
  ];
  let title='SYSTEM NORMAL', lines=['12/11/26 16:00','FINDR demonstration site'];
  if(activeFire) {
    title='Fire condition';
    lines=['First fire zone 2','Latest fire zone 7','Fire in 2 zones','Zones 2 and 7 flash red.'];
  } else if(activeFault) {
    title='Zone fault';
    lines=['Example point fault · Address 022','Zone 4 · Sample Store','Zone 4 flashes yellow.'];
  }
  return {title,lines,indicators,
    note:'Fictional display and sample records. The labelled lamps distinguish the documented zone flash colours; no panel control actions or buzzer are simulated.'};
}

export const trainer={
  id:'protec-6100',title:'Protec Algo-Tec 6100',category:'Fire',
  scope:'6100 single-loop only, N93-571-87 Issue 4. Recognise indications and read fictional logs. No equipment control, access-code or configuration simulation.',
  image:'protec-6100.webp',packId:'protec-fire',
  source:{title:'Protec 6100 User Manual · N93-571-87 Issue 4 (2015)',url},
  controls:[
    {id:'left',label:'← Previous event'}, {id:'right',label:'→ Next event'}, {id:'enter',label:'Enter · Exit log'},
    {id:'normal',label:'Show normal display',demo:true},
    {id:'fire',label:'Show two-zone fire',demo:true},
    {id:'zone-fault',label:'Show zone fault',demo:true},
    {id:'fire-log',label:'Open sample fire log',demo:true},
    {id:'general-log',label:'Open sample general log',demo:true},
  ],
  workflows:[
    {label:'Identify the 6100 fascia',description:'Locate the LCD, general indicators and the first sixteen numbered zone indicators on the 6100 illustration.',pdfPage:9},
    {label:'Read the normal and fire displays',description:'Contrast the normal display with first and latest fire zones and the total zone count.',pdfPage:15},
    {label:'Distinguish a zone fault from a fire',description:'Compare the separate general indicator and numbered zone colours in the two fictional conditions.',pdfPage:10},
    {label:'Browse the fictional fire log',description:'Open from the FINDR shortcut. The latest fire is shown first; compare the address and timestamp when scrolling.',pdfPage:21},
    {label:'Browse the fictional general log',description:'Open from the FINDR shortcut and compare the non-fire records, without changing or clearing anything.',pdfPage:22},
  ],
  initialState,press,view,
};
