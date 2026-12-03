// TS690 & TS690ID 33:2199:00 Issue 02: legacy LCD Remote, fictional records only.
const url='https://www.eaglesecuritysolutions.co.uk/user-manual/menvier-ts690-operators-guide.pdf';
const events=[
  {label:'AC RESTORED',time:'10:18.07 12/09'},
  {label:'AC OFF',time:'10:14.29 12/09'},
  {label:'ALARM 05',time:'09:02.11 12/09',circuit:'Demo corridor'},
];
const roles=[{id:'open',label:'Open display'},{id:'standard',label:'Standard user'},{id:'master',label:'Master user'},{id:'engineer',label:'Engineer · recognition'}];
const testCircuits={12:'Office Door',14:'Office Window'};
const controlAvailable=(s,k)=>k==='open-log'||k==='open-menu'?s.role==='master':
  k==='demo-cct-12'||k==='demo-cct-14'?s.screen==='walk'&&s.coverOpen:true;
const initialState=(role='master')=>({role,tested:[],activeCircuit:0,reviewIndex:-1,screen:'idle',index:0,details:false,exitPresses:0,coverOpen:true});
const lamps=[{label:'Power',active:true},{label:'Function',active:false}];
const lossLamps=[{label:'Power',active:true,color:'green',pattern:'flashing'},lamps[1]];
const logView=(title,lines,current,note,indicators=lamps)=>({title,lines,current,note,indicators});

function press(state,key){
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role){
    return {...initialState(role.id),coverOpen:state.coverOpen,
      screen:role.id==='open'?'idle':role.id==='engineer'?'engineer':'menu-one'};
  }
  if(!controlAvailable(state,key))return state;
  if(key==='normal')return {...initialState(state.role),coverOpen:state.coverOpen};
  if(key==='power-loss')return {...initialState(state.role),coverOpen:state.coverOpen,screen:'power-loss'};
  if(key==='open-log')return {...initialState(state.role),coverOpen:state.coverOpen,screen:'log'};
  if(key==='open-menu')return {...initialState(state.role),coverOpen:state.coverOpen,screen:'menu'};
  if(key==='cover')return {...state,coverOpen:!state.coverOpen};
  if(!state.coverOpen)return state;
  if(state.screen==='idle'&&key==='ent'&&['standard','master'].includes(state.role))
    return {...state,screen:'menu-one'};
  if(state.screen==='menu-one'){
    if(key==='two')return {...state,screen:'walk',activeCircuit:0,tested:[],reviewIndex:-1};
    if(key==='ent'&&state.role==='master')return {...state,screen:'menu'};
    if(key==='esc')return {...state,screen:'idle'};
    return state;
  }
  if(state.screen==='walk'){
    if(key==='esc')return {...state,screen:'walk-review',reviewIndex:-1,activeCircuit:0};
    if(key==='demo-cct-12'||key==='demo-cct-14'){
      const n=+key.slice(-2);
      return {...state,activeCircuit:n,tested:[...new Set([...state.tested,n])].sort((a,b)=>a-b)};
    }
    return state;
  }
  if(state.screen==='walk-review'){
    if(key==='esc')return {...state,screen:'menu-one',reviewIndex:-1};
    if(key==='ent'&&state.tested.length)return {...state,reviewIndex:(state.reviewIndex+1)%state.tested.length};
    return state;
  }
  if(state.screen==='menu'){
    if(key==='nine')return {...state,screen:'log'};
    if(key==='esc')return initialState(state.role);
    return state;
  }
  if(state.screen==='leaving-log'&&key==='esc')return state.exitPresses===2?initialState(state.role):{...state,exitPresses:2};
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
  if(state.role==='engineer'&&['idle','engineer'].includes(state.screen))return logView('ENGINEER ON SITE',['Recognition only'],'Engineer on site',
    'The operator guide does not establish a device add/remove procedure for this legacy LCD trainer.');
  if(state.screen==='menu-one')return logView('User menu 1',['Select Option :-'],'2: Walk Test',
    state.role==='master'?'2 opens the fictional circuit test. ENT opens Master’s User Menu 2.':'2 opens the fictional circuit test. User Menu 2 is not available in this role.');
  if(state.screen==='walk')return logView(state.activeCircuit?testCircuits[state.activeCircuit]:'Walk Test',
    [state.activeCircuit?'CCT '+state.activeCircuit+' Active':'Press ESC to end'],state.activeCircuit?'CCT '+state.activeCircuit+' Active':'Walk Test',
    'Use a FINDR circuit button, then ESC ends activation and opens the review. The keypad does not reproduce sound.');
  if(state.screen==='walk-review'){
    const n=state.tested[state.reviewIndex];
    return logView(n?testCircuits[n]:'Tested CCTs were',[n?'CCT '+n+' Healthy':state.tested.length?'Press ESC to end':'No tested circuits'],
      n?'CCT '+n+' Healthy':'Tested circuits', 'ENT browses tested circuits in number order. ESC returns to User Menu 1.');
  }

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
  scope:'TS690 Networker legacy A/B/C/D LCD keypad. Fictional mains indications, Standard/Master circuit test and Master-only sample log.',
  image:'menvier-ts590-ts690-ts2500-networker.webp',packId:'menvier-security',
  source:{title:'Menvier TS690 & TS690ID Operators Manual · 33:2199:00 Issue 02, July 1998 (archived copy)',url},
  roles,controlAvailable,
  controls:[
    {id:'two',label:'2 · Walk Test'},{id:'ent',label:'ENT'},
    {id:'demo-cct-12',label:'Trigger fictional office door (CCT 12)',demo:true},
    {id:'demo-cct-14',label:'Trigger fictional office window (CCT 14)',demo:true},
    {id:'nine',label:'9 · View Log'},{id:'cover',label:'Open or close keypad cover'},
    {id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'},{id:'esc',label:'ESC'},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'power-loss',label:'Simulate mains loss',demo:true},
    {id:'open-log',label:'Open authorised log exercise',demo:true},
    {id:'open-menu',label:'Open read-only User Menu 2',demo:true},
  ],
  workflows:[
    {label:'Test and review fictional circuits',description:'Choose Standard or Master. Key 2 opens Walk Test. Trigger the fictional circuits and press ESC to stop testing. ENT shows the review in number order; ESC closes it.',pdfPage:15},
    {label:'Identify the Networker LCD indicators',description:'The green power light is steady with mains. The red Function indicator has no universal meaning.',pdfPage:5},
    {label:'Recognise the AC OFF display',description:'Compare a fictional loss of mains with the normal screen, and identify the Power light’s flashing marker.',pdfPage:40},
    {label:'Browse the fictional event log',description:'Open User Menu 2 in the simulator, then press 9. A and C browse the fictional history.',pdfPage:35},
    {label:'Read circuit text and return',description:'Browse to ALARM 05 and press B to see fictional circuit text. Press ESC three times to return to the open display.',pdfPage:34},
  ],
  initialState,press,view,
};
