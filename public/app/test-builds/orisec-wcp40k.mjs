const url='https://arrowesecurity.co.uk/wp-content/uploads/2024/08/ORISEC-W-CP-40E-W-CP-40K-W-CP-40T-User-Guide.pdf';
const filters=['All Events','Alarms','Tampers','Faults','Open & Close','Tests','Restore','Custom'];
const records=[
  {title:'Zone 02 Fault Restore', name:'Demo storeroom', date:'Area A · 12 Sep 10:28', type:'Restore', number:4},
  {title:'Zone 02 Fault Alarm', name:'Demo storeroom', date:'Area A · 12 Sep 10:24', type:'Faults', number:3},
  {title:'Tamper 03 Alarm', name:'Demo corridor', date:'Area A · 12 Sep 10:18', type:'Tampers', number:2},
  {title:'Intruder Alarm 04', name:'Demo workshop', date:'Area B · 12 Sep 10:09', type:'Alarms', number:1},
];
const status = {
  normal: {title:'Normal status example', lines:['All zones healthy.'], color:'blue'},
  ready: {title:'User-menu status example', lines:['The authorised user menu is selected and the system is ready.'], color:'green'},
  active: {title:'Active-zone status example', lines:['One or more fictional zones are active.'], color:'yellow'},
};
const initialState=()=>({screen:'normal',filter:0,index:0});
const entries = filter=>filter===0 ? records : records.filter(event=>event.type===filters[filter]);
const limit = (n,max)=>Math.max(0,Math.min(max,n));

export const trainer = {
  id:'orisec-wcp40k', title:'Orisec W-CP-40K', category:'Intruder',
  scope:'Physical-key W-CP-40K only: recognise status colours and browse an authorised, fictional event log. The catalogue photo shows the K/T/E family; see page 7 for the exact keyed model.',
  image:'orisec-w-cp-40k-w-cp-40t-w-cp-40e.webp',packId:'orisec-security',
  source:{title:'Orisec W-CP-40E, W-CP-40K & W-CP-40T User Guide · INS092 (2018, archived copy)',url},
  controls:[
    {id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},{id:'right',label:'→'},{id:'back',label:'Back'},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'ready',label:'Show authorised ready example',demo:true},
    {id:'active',label:'Simulate an active-zone indication',demo:true},
    {id:'open-log',label:'Open authorised event log',demo:true},
  ],
  workflows:[
    {label:'Recognise the W-CP-40K fascia',description:'Use the manual to identify the LCD, directional keys and single status LED. Do not identify the model by the family photo alone.',pdfPage:7},
    {label:'Distinguish the status colours',description:'Compare blue normal status, green authorised ready status and yellow for an active-zone example.',pdfPage:10},
    {label:'Browse read-only records',description:'Open the authorised demo log and use Up and Down to browse fictional event records.',pdfPage:26},
    {label:'Filter the event display',description:'Use Left and Right to change the filter. Filters with no fictional sample records are shown empty.',pdfPage:26},
  ],
  initialState,
  press(state,key) {
    if (Object.hasOwn(status,key)) return {...initialState(),screen:key};
    if (key==='open-log') return {...initialState(),screen:'log'};
    if (state.screen!=='log') return state;
    if (key==='back') return initialState();
    if (key==='left'||key==='right') return {...state,filter:limit(state.filter+(key==='right'?1:-1),filters.length-1),index:0};
    if (key==='up'||key==='down') return {...state,index:limit(state.index+(key==='up'?1:-1),entries(state.filter).length-1)};
    return state;
  },
  view(state) {
    if (state.screen==='log') {
      const name=filters[state.filter], entry=entries(state.filter)[state.index];
      return {title:entry?.title || 'No sample records',
        lines:entry ? [entry.name,entry.date,`${name} · Event ${entry.number}`] : [name],
        note:'FINDR log fixture. Up moves back, Down forward; Left and Right change the filter. No actions modify the log.'};
    }
    const example = Object.hasOwn(status,state.screen) ? status[state.screen] : status.normal;
    return {title:example.title,lines:[...example.lines],indicators:[{label:`Status (${example.color})`,active:true,color:example.color}],
      note:'FINDR teaching overlay. The real model uses a single multi-colour LED; these headings are not keypad messages.'};
  },
};
