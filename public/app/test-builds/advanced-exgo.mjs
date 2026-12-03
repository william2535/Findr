// Advanced ExGo Ex-3001, user manual 680-148 Rev 02, PDF pp. 4–5, 11.
// Recognition only: fictional LCD samples, general indicators and read-only
// scroll keys. No connection to equipment; no safety controls are simulated.
const samples = [
  {conditions:[]},
  {conditions:[{zone:'1',status:'OPEN CIRCUIT'}]},
  {conditions:[{zone:'2',status:'OPEN CIRCUIT'},{zone:'3',status:'OPEN CIRCUIT'}]},
];

const history = Object.freeze([
  ['02 DEC 26 10:19','CONTROL PANEL','DETECTION ZONE 3','OPEN CIRCUIT'],
  ['02 DEC 26 10:17','CONTROL PANEL','DETECTION ZONE 2','OPEN CIRCUIT'],
  ['02 DEC 26 10:15','CONTROL PANEL','GENERAL STATUS','SYSTEM NORMAL'],
].map(Object.freeze));
function initialState() {
  return {sample:0,cursor:0,answer:null,history:null};
}

function press(state,key) {
  if (key === 'next-sample') return {...initialState(),sample:(state.sample+1)%samples.length};
  if (key === 'history-open') return {...state,history:0};
  if (state.history!==null) {
    if (key==='history-back') return {...state,history:null};
    if (key==='up'||key==='down') {
      const historyIndex=Math.max(0,Math.min(history.length-1,state.history+(key==='up'?1:-1)));
      return historyIndex===state.history?state:{...state,history:historyIndex};
    }
    return state;
  }
  const conditions = samples[state.sample].conditions;
  if (key === 'up' || key === 'down') {
    if (conditions.length < 2) return state;
    const offset = key === 'up' ? -1 : 1;
    const cursor = Math.min(conditions.length - 1,Math.max(0,state.cursor + offset));
    return cursor === state.cursor ? state : {...state,cursor};
  }
  if (key === 'answer-normal' || key === 'answer-fault') return {...state,answer:key.slice(7)};
  return state;
}

function view(state) {
  const {conditions} = samples[state.sample];
  const fault = conditions.length > 0;
  const classification = fault ? 'fault' : 'normal';
  const condition = conditions[state.cursor];
  let note = 'Compare the display with the general indicators, then classify this fictional sample.';
  if (state.answer !== null) note = state.answer === classification
    ? (fault ? 'Correct. The display identifies a fault and the general Fault indicator is lit.'
      : 'Correct. The display shows normal operation and the general Fault indicator is off.')
    : 'Look again at the display and the general Fault indicator. This does not send anything to a real panel.';
  const indicators=[
    {label:'Power',active:true},{label:'General Fault',active:fault},{label:'Fire',active:false},
  ];
  if(state.history!==null){
    const [date,device,location,detail]=history[state.history];
    const number=`EVENT: ${history.length-state.history}/${history.length}`;
    return {title:'Sample fault history',lines:[number,date,device,location,detail],
      display:['EVENT LOG VIEWER',number,date,device,location,detail],row:5,
      current:`${number} · ${location} · ${detail}`,indicators,
      note:'Fictional records only. Use Up for older and Down for newer. Cabinet indicators still show the selected status example.'};
  }
  return {
    title:'System status',
    lines:fault ? [
      `${state.cursor+1} of ${conditions.length} conditions:`,
      'DETECTION ZONE ' + condition.zone,condition.status,
    ] : ['SYSTEM NORMAL','02 DEC 2026   10:15:00'],
    current:fault?`Condition ${state.cursor+1} of ${conditions.length}: detection zone ${condition.zone}, ${condition.status}`:'',
    indicators,
    note,
  };
}

export const trainer = {
  id:'advanced-exgo', title:'Advanced ExGo · Ex-3001', category:'Fire', packId:'advanced-fire',
  image:'advanced-exgo.webp',
  fascia:'advanced-exgo-readonly',
  scope:'Recognise the Ex-3001 cabinet and read sample LCD faults or a fictional fault history. Only the two navigation arrows work. No extinguishing functions or safety controls are simulated.',
  source:{
    title:'Advanced Electronics Ex-3001 user manual 680-148, Rev 02',
    url:'https://www.alphafirealarms.com/download/advanced-ex-go-680-148-02-ex-3001-user-pdf?wpdmdl=263',
  },
  controls:[
    {id:'up',label:'↑'},{id:'down',label:'↓'},
    {id:'next-sample',label:'Next sample',demo:true},
    {id:'answer-normal',label:'Normal',demo:true},
    {id:'answer-fault',label:'Fault',demo:true},
    {id:'history-open',label:'Open sample fault history',demo:true},
    {id:'history-back',label:'Return to the sample status',demo:true},
  ],
  workflows:[
    {label:'Recognise the normal display',description:'Compare the fictional normal display and general indicators. Choose Normal or Fault to check your reading.',pdfPage:5},
    {label:'Read and scroll fault conditions',description:'Use Next sample to reach the multi-fault example, then use the arrows to read its fictional detection-zone messages.',pdfPage:11},
    {label:'Recognise a dated event record',description:'Open the sample fault history and compare the time, location and fault detail. Up shows an earlier sample and Down returns toward the newest.',pdfPage:14},
  ],
  initialState,press,view,
};
