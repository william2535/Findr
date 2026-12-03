// TS690 & TS690ID 33:2199:00 Issue 02: legacy LCD Remote, fictional records only.
const url='https://www.eaglesecuritysolutions.co.uk/user-manual/menvier-ts690-operators-guide.pdf';
const events=[
  {label:'AC RESTORED',time:'10:18.07 12/09'},
  {label:'AC OFF',time:'10:14.29 12/09'},
  {label:'ALARM 05',time:'09:02.11 12/09',circuit:'Demo corridor'},
];
const initialState=()=>({screen:'idle',index:0,details:false,exitPresses:0,coverOpen:true});
const lamps=[{label:'Power',active:true},{label:'Function',active:false}];
const lossLamps=[{label:'Power',active:true,color:'green',pattern:'flashing'},lamps[1]];
const logView=(title,lines,current,note,indicators=lamps)=>({title,lines,current,note,indicators});

function press(state,key){
  if(key==='normal')return initialState();
  if(key==='power-loss')return {...initialState(),screen:'power-loss'};
  if(key==='open-log')return {...initialState(),screen:'log'};
  if(key==='open-menu')return {...initialState(),screen:'menu'};
  if(key==='cover')return {...state,coverOpen:!state.coverOpen};
  if(!state.coverOpen)return state;
  if(state.screen==='menu'){
    if(key==='nine')return {...state,screen:'log'};
    if(key==='esc')return initialState();
    return state;
  }
  if(state.screen==='leaving-log'&&key==='esc')return state.exitPresses===2?initialState():{...state,exitPresses:2};
  if(state.screen!=='log')return state;
  if(key==='esc')return {...state,screen:'leaving-log',exitPresses:1,details:false};
  if(key==='a'||key==='c'){
    const index=Math.max(0,Math.min(events.length-1,state.index+(key==='a'?1:-1)));
    return {...state,index,details:false};
  }
  if(key==='b'&&events[state.index]?.circuit)return {...state,details:true};
  return state;
}

function view(state){
  if(state.screen==='menu')return logView('User menu 2',['Select Option :-'],'9: View Log',
    'The simulator opens this view directly. Key 9 opens the sample log; no codes or other user options are accepted.');
  if(state.screen==='power-loss')return logView('AC OFF',['17:30 01 Jan','Simulated loss of mains supply.'],
    'AC OFF · Power would flash','The green Power lamp flashes on the physical keypad; here a static ring indicates the flashing state.',lossLamps);
  if(state.screen==='leaving-log')return logView('Returning to open display',[
      (3-state.exitPresses)+' more ESC '+(state.exitPresses===2?'press':'presses')+' to finish.',
    ],'ESC · '+(3-state.exitPresses)+' remaining','This return prompt is a FINDR aid. The manual specifies three presses; intermediate menus are not copied.');
  if(state.screen==='log'){
    const event=events[state.index], label=state.details?event.circuit:event.label;
    return logView(label,[event.time],label,'A browses older records, C goes newer, and B reveals the sample circuit label where applicable.');
  }
  return logView('SYSTEM OPEN',['17:30 01 Jan'],'','The green Power indicator is steady with mains present. Fictional display only.');
}

export const trainer={
  id:'menvier-ts690',title:'Menvier TS690',category:'Intruder',fascia:'ts690-networker-lcd',
  scope:'TS690 Networker legacy A/B/C/D LCD keypad. Fictional mains status, User Menu 2 and read-only log.',
  image:'menvier-ts590-ts690-ts2500-networker.webp',packId:'menvier-security',
  source:{title:'Menvier TS690 & TS690ID Operators Manual · 33:2199:00 Issue 02, July 1998 (archived copy)',url},
  controls:[
    {id:'nine',label:'9 · View Log'},{id:'cover',label:'Open or close keypad cover'},
    {id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'},{id:'esc',label:'ESC'},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'power-loss',label:'Simulate mains loss',demo:true},
    {id:'open-log',label:'Open authorised log exercise',demo:true},
    {id:'open-menu',label:'Open read-only User Menu 2',demo:true},
  ],
  workflows:[
    {label:'Identify the Networker LCD indicators',description:'The green power light is steady with mains. The red Function indicator has no universal meaning.',pdfPage:5},
    {label:'Recognise the AC OFF display',description:'Compare a fictional loss of mains with the normal screen, and identify the Power light’s flashing marker.',pdfPage:40},
    {label:'Browse the fictional event log',description:'Open User Menu 2 in the simulator, then press 9. A and C browse the fictional history.',pdfPage:35},
    {label:'Read circuit text and return',description:'Browse to ALARM 05 and press B to see fictional circuit text. Press ESC three times to return to the open display.',pdfPage:34},
  ],
  initialState,press,view,
};
