const url = 'https://riscogroup.com/en/downloads-material/17607/';
const lamps = [['Power','green'],['Full Set / Alarm','red'],['Part Set','red'],['Ready','green'],['Fault','amber']];
const history = [
  ['AC restored','09/10 10:21'],['AC fault','09/10 10:13'],['System ready','09/10 10:07'],
];
const options = ['Event Log','Current Faults'];
const initialState=()=>({scenario:'ready',screen:'status',choice:0,index:0});
const scenarios = {
  ready: {title:'Ready example',lines:['Power: steady green','Ready: steady green','Fault: off'],active:[0,3]},
  'open-zones': {title:'Open-zone example',lines:['Power: steady green','Ready: off (open zones)','Fault: off'],active:[0]},
  'ac-fault': {title:'AC fault example',lines:['Power: rapid green flash','Fault: rapid orange flash'],active:[0,3,4], flashing:[0,4]},
  'low-battery': {title:'Low battery fault example',lines:['Power: slow green flash','Fault: rapid orange flash'],active:[0,3,4], flashing:[0,4]},
};

export const trainer = {
  id:'risco-agility-4', title:'RISCO Agility 4 (RW132V)', category:'Intruder',
  fascia:'risco-agility-4-panda',
  scope:'UK RW132V cabinet with a separate white wireless Panda keypad. Compare main-panel LED patterns, then use the keypad to browse fictional history and status.',
  image:'risco-agility-4.webp', packId:'risco-security',
  source:{title:'RISCO Agility 4 User Manual · UK 5IN2864, September 2019',url},
  controls:[
    {id:'demo-menu',label:'Open read-only Panda exercise',demo:true},
    {id:'older',label:'Previous item'},{id:'newer',label:'Next item'},
    {id:'enter',label:'OK'},{id:'back',label:'Back'},
    {id:'ready',label:'Show ready indication',demo:true},
    {id:'open-zones',label:'Simulate open zones',demo:true},
    {id:'ac-fault',label:'Simulate an AC fault',demo:true},
    {id:'low-battery',label:'Simulate a low battery fault',demo:true},
  ],
  workflows:[
    {label:'Open the Panda event log',description:'Open the demo menu, highlight Event Log and press OK. The paired scroll keys browse the fictional records.',pdfPage:26},
    {label:'Go back with Panda’s gear key',description:'Use the gear/return key to go back one level. No real codes or actuation are available.',pdfPage:27},
    {label:'Find the ready indication',description:'Compare a steady green Ready light with the other main-panel indicators.',pdfPage:9},
    {label:'Recognise an open-zone display',description:'Compare the Ready light in a normal example and an example with open zones.',pdfPage:9},
    {label:'Recognise the AC fault pattern',description:'Look for the rapid Power flash in the fictional AC fault example.',pdfPage:9},
    {label:'Distinguish a low battery fault',description:'Compare the slow Power flash with the rapid Power flash used for the AC fault.',pdfPage:9},
  ],
  initialState,
  press(state,key) {
    if (Object.hasOwn(scenarios,key)) return {...initialState(),scenario:key};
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
