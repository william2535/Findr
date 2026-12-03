const url = 'https://riscogroup.com/en/downloads-material/17607/';
const lamps = [['Power','green'],['Full Set / Alarm','red'],['Part Set','red'],['Ready','green'],['Fault','amber']];
const history = [
  ['AC restored','09/10 10:21'],['AC fault','09/10 10:13'],['System ready','09/10 10:07'],
];
const options = ['Event Log','Current Faults'];
const roles=[{id:'unset',label:'No menu access'},{id:'user',label:'User'},{id:'grand',label:'Grand Master'}];
const initialState=(role='user')=>({role,scenario:'ready',screen:'status',choice:0,index:0,triggered:false});
const available=(s,k)=>k==='demo-ag4-activity'||k==='demo-menu'?s.role!=='unset':
  k==='demo-ag4-trigger'?s.screen==='walk-demo'&&!s.triggered:
  k==='demo-ag4-stop'?s.screen==='walk-demo':true;
const scenarios = {
  ready: {title:'Ready example',lines:['Power: steady green','Ready: steady green','Fault: off'],active:[0,3]},
  'open-zones': {title:'Open-zone example',lines:['Power: steady green','Ready: off (open zones)','Fault: off'],active:[0]},
  'ac-fault': {title:'AC fault example',lines:['Power: rapid green flash','Fault: rapid orange flash'],active:[0,3,4], flashing:[0,4]},
  'low-battery': {title:'Low battery fault example',lines:['Power: slow green flash','Fault: rapid orange flash'],active:[0,3,4], flashing:[0,4]},
};

export const trainer = {
  id:'risco-agility-4', title:'RISCO Agility 4 (RW132V)', category:'Intruder',
  fascia:'risco-agility-4-panda',
  scope:'UK RW132V cabinet with a separate white wireless Panda keypad. Compare main-panel LED patterns, then use the keypad to browse fictional history and status. Includes a Walk Test start walkthrough; finish is trainer-only.',
  image:'risco-agility-4.webp', packId:'risco-security',
  source:{title:'RISCO Agility 4 User Manual · UK 5IN2864, September 2019',url},
  roles,controlAvailable:available,
  controls:[
    {id:'demo-ag4-activity',label:'Open sample Activities menu',demo:true},
    {id:'demo-ag4-trigger',label:'Trigger fictional Workshop detector',demo:true},
    {id:'demo-ag4-stop',label:'End FINDR exercise (not a panel key)',demo:true},
    {id:'demo-menu',label:'Open read-only Panda exercise',demo:true},
    {id:'older',label:'Previous item'},{id:'newer',label:'Next item'},
    {id:'enter',label:'OK'},{id:'back',label:'Back'},
    {id:'ready',label:'Show ready indication',demo:true},
    {id:'open-zones',label:'Simulate open zones',demo:true},
    {id:'ac-fault',label:'Simulate an AC fault',demo:true},
    {id:'low-battery',label:'Simulate a low battery fault',demo:true},
  ],
  workflows:[
    {label:'Practise starting Walk Test',description:'Open the sample Activities menu, pick Walk Test and confirm Start on the Panda keypad. Trigger only the fictional detector. End FINDR exercise is a training control; the exact physical-panel finish has not been verified.',pdfPage:32},
    {label:'Open the Panda event log',description:'Open the demo menu, highlight Event Log and press OK. The paired scroll keys browse the fictional records.',pdfPage:26},
    {label:'Go back with Panda’s gear key',description:'Use the gear/return key to go back one level. No real codes or actuation are available.',pdfPage:27},
    {label:'Find the ready indication',description:'Compare a steady green Ready light with the other main-panel indicators.',pdfPage:9},
    {label:'Recognise an open-zone display',description:'Compare the Ready light in a normal example and an example with open zones.',pdfPage:9},
    {label:'Recognise the AC fault pattern',description:'Look for the rapid Power flash in the fictional AC fault example.',pdfPage:9},
    {label:'Distinguish a low battery fault',description:'Compare the slow Power flash with the rapid Power flash used for the AC fault.',pdfPage:9},
  ],
  initialState,
  press(state,key) {
    const role=roles.find(r=>key==='practice-role:'+r.id);
    if(role&&role.id!==state.role)return {...initialState(role.id),scenario:state.scenario};
    if(!available(state,key))return state;
    if (Object.hasOwn(scenarios,key)) return {...initialState(state.role),scenario:key};
    if (state.screen==='walk-demo'){
      if(key==='demo-ag4-trigger')return {...state,triggered:true};
      if(key==='demo-ag4-stop')return {...initialState(state.role),scenario:state.scenario};
      return state;
    }
    if (key==='demo-ag4-activity') return {...state,screen:'sample-activities',choice:0,triggered:false};
    if (state.screen==='sample-activities'){
      if(key==='enter')return {...state,screen:'walk-start'};
      if(key==='back')return {...state,screen:'status'};
      return state;
    }
    if (state.screen==='walk-start'){
      if(key==='enter')return {...state,screen:'walk-demo'};
      if(key==='back')return {...state,screen:'sample-activities'};
      return state;
    }
    if (key==='demo-menu') return {...state,screen:'menu',choice:0,index:0};
    if (key==='back') return state.screen==='status'?state : {...state,screen:state.screen==='menu'?'status':'menu',index:0};
    if (state.screen==='menu') {
      if (key==='enter') return {...state,screen:state.choice?'faults':'log',index:0};
      if (key==='older'||key==='newer') return {...state,choice:key==='older'?0:1};
    }
    if (state.screen==='log'&&(key==='older'||key==='newer'))
      return {...state,index:Math.max(0,Math.min(history.length-1,state.index+(key==='older'?1:-1)))};
    return state;
  },
  view(state) {
    const s = Object.hasOwn(scenarios,state?.scenario) ? scenarios[state.scenario] : scenarios.ready;
    const indicators=lamps.map(([label,color],i)=>({label,color,active:s.active.includes(i),
      ...(s.flashing?.includes(i) ? {pattern:'flashing'} : {})}));
    const note='FINDR highlights flash patterns without flashing. The cabinet LEDs are separate from the Panda LCD.';
    if(state.screen==='sample-activities')
      return {title:'Activities',lines:['Walk Test'],display:['Activities','Walk Test'],row:1,current:'Walk Test',indicators,
        note:'This practice shortcut opens the documented Activities screen without collecting a code. Unrelated options are not reproduced.'};
    if(state.screen==='walk-start')
      return {title:'Walk Test',lines:['Start Walk Test'],display:['Walk Test','Start Walk Test'],row:1,current:'Start Walk Test',indicators,
        note:'Start is documented in UK 5IN2864 p.32. The trainer has no connection to a real panel.'};
    if(state.screen==='walk-demo'){
      const result=state.triggered?'Workshop detected':'Waiting for sample';
      return {title:'Walk Test practice',lines:[result],display:['Walk Test',result],row:1,current:result,indicators,
        note:'Illustrative training feedback. Use End FINDR exercise to leave. No exact physical-panel end key or timeout is claimed.'};
    }
    if (state.screen==='menu') return {
      title:'Read-only Panda menu',lines:[...options],display:['READ-ONLY SAMPLE',...options],row:state.choice+1,
      current:options[state.choice],indicators,note,
    };
    if (state.screen==='log') {
      const [event,date]=history[state.index];
      return {title:'Event Log',lines:[event,date],display:[event,date,`Event ${state.index+1} of ${history.length}`],row:0,
        current:`Event ${state.index+1}: ${event}`,indicators,note:'Fictional records and illustrative display text. The gear key returns to the demo menu.'};
    }
    if (state.screen==='faults') {
      const fault={'ac-fault':'AC fault','low-battery':'Low battery'}[state.scenario]||'No sample faults';
      return {title:'Current Faults',lines:[fault],display:['Current Faults',fault],row:1,current:fault,indicators,note};
    }
    return {title:s.title,lines:[...s.lines],display:['RISCO GROUP',state.scenario==='ready'?'System ready':state.scenario==='open-zones'?'Open zones':'Fault indication'],
      indicators, rate:state.scenario==='ac-fault'?'rapid':state.scenario==='low-battery'?'slow':'',note};
  },
};
