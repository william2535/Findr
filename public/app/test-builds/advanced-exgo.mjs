// Advanced ExGo Ex-3001, user manual 680-148 Rev 02, PDF pp. 4–5, 11.
// Recognition only: fictional LCD samples, general indicators and read-only
// scroll keys. No connection to equipment; no safety controls are simulated.
const samples = [
  {conditions:[]},
  {conditions:[{zone:'1',status:'OPEN CIRCUIT'}]},
  {conditions:[{zone:'2',status:'OPEN CIRCUIT'},{zone:'3',status:'OPEN CIRCUIT'}]},
];

function initialState() {
  return {sample:0,cursor:0,answer:null};
}

function press(state,key) {
  if (key === 'next-sample') return {sample:(state.sample + 1) % samples.length,cursor:0,answer:null};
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
  return {
    title:'System status',
    lines:fault ? [
      `${state.cursor+1} of ${conditions.length} conditions:`,
      'DETECTION ZONE ' + condition.zone,condition.status,
    ] : ['SYSTEM NORMAL','02 DEC 2026   10:15:00'],
    indicators:[
      {label:'Power',active:true},{label:'General Fault',active:fault},{label:'Fire',active:false},
    ],
    note,
  };
}

export const trainer = {
  id:'advanced-exgo', title:'Advanced ExGo · Ex-3001', category:'Fire', packId:'advanced-fire',
  image:'advanced-exgo.webp',
  scope:'Read-only LCD and general-indicator recognition for Ex-3001. The photographed fascia is for identification only. No extinguishing functions or safety controls are simulated.',
  source:{
    title:'Advanced Electronics Ex-3001 user manual 680-148, Rev 02',
    url:'https://www.alphafirealarms.com/download/advanced-ex-go-680-148-02-ex-3001-user-pdf?wpdmdl=263',
  },
  controls:[
    {id:'up',label:'↑'},{id:'down',label:'↓'},
    {id:'next-sample',label:'Next sample',demo:true},
    {id:'answer-normal',label:'Normal',demo:true},
    {id:'answer-fault',label:'Fault',demo:true},
  ],
  workflows:[
    {label:'Recognise the normal display',description:'Compare the fictional normal display and general indicators. Choose Normal or Fault to check your reading.',pdfPage:5},
    {label:'Read and scroll fault conditions',description:'Use Next sample to reach the multi-fault example, then use the arrows to read its fictional detection-zone messages.',pdfPage:11},
  ],
  initialState,press,view,
};
