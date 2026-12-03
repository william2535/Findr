// Scantronic 9851 User Guide 496694 Issue 1, PDF pp. 4, 6, 10, 27–29.
// Fictional keypad practice only. No codes, arming, installer changes or real outputs.
const startTime = Date.UTC(2026, 11, 2, 9, 0);
const format = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', day: '2-digit', month: '2-digit', year: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const event = (message, step) => ({
  message, stamp: format.format(new Date(startTime + step * 120000)).replace(', ', ' '),
});

const roles=[{id:'status',label:'Unset display'},{id:'user',label:'Authorised user'},{id:'user01',label:'User 01 · main user'},{id:'engineer',label:'Engineer · recognition'}];
const authorised=s=>s.role==='user'||s.role==='user01';
const controlAvailable=(s,k)=>k==='demo-menu'||k==='demo-open-log'?authorised(s):
  k==='demo-scan-zone2'||k==='demo-scan-zone5'?s.page==='walk'&&authorised(s):true;
const controls = Object.freeze([
  {id:'nine',label:'9 · Walk Test'},
  {id:'demo-scan-zone2',label:'Trigger fictional zone 2',demo:true},
  {id:'demo-scan-zone5',label:'Trigger fictional zone 5',demo:true},
  Object.freeze({id: 'five', label: '5 · View log (demo menu)'}),
  Object.freeze({id: 'older', label: '1'}),
  Object.freeze({id: 'newer', label: '3'}),
  Object.freeze({id: 'timestamp', label: '✓'}),
  Object.freeze({id: 'exit-log', label: '✕'}),
  Object.freeze({id: 'demo-menu', label: 'Open read-only log exercise', demo: true}),
  Object.freeze({id: 'demo-open-log', label: 'Open demo event log', demo: true}),
  Object.freeze({id: 'demo-mains-fail', label: 'Show demo mains fault', demo: true}),
  Object.freeze({id: 'demo-mains-restored', label: 'Restore demo mains', demo: true}),
]);

const initialState = (role='user') => ({
  role,testZone:0,tested:[],mains: 'present', page: 'status', index: 0, showTime: false,
  step: 0, log: [event('System Startup', 0)],
});

function setDemoMains(state, mains, message) {
  if (state.mains === mains) return state;
  const step = state.step + 1;
  return {
    ...state,mains, page: 'status', index: 0, showTime: false, step,
    log: [event(message, step), ...state.log].slice(0, 250),
  };
}

function press(state, key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,page:role.id==='engineer'?'engineer':'status',testZone:0,tested:[]};
  if(!controlAvailable(state,key))return state;
  if(state.page==='walk'){
    if(key==='timestamp')return {...state,page:'status',testZone:0,tested:[]};
    if(key==='demo-scan-zone2'||key==='demo-scan-zone5'){
      const testZone=+key.slice(-1);
      return {...state,testZone,tested:[...new Set([...state.tested,testZone])]};
    }
    return state;
  }
  if(key==='nine'&&authorised(state)&&['status','menu'].includes(state.page))return {...state,page:'walk',testZone:0,tested:[]};

  switch (key) {
    case 'demo-menu':
      return {...state, page: 'menu', index: 0, showTime: false};
    case 'demo-open-log':
      return {...state, page: 'log', index: 0, showTime: false};
    case 'demo-mains-fail':
      return setDemoMains(state, 'interrupted', 'AC Fail');
    case 'demo-mains-restored':
      return setDemoMains(state, 'present', 'AC Restore');
  }

  if (state.page==='menu') {
    if(key==='five')return {...state,page:'log',index:0,showTime:false};
    if(key==='exit-log')return {...state,page:'status',index:0,showTime:false};
    return state;
  }
  if (state.page !== 'log') return state;
  const max = state.log.length - 1;
  switch (key) {
    case 'older':
      return {...state, index: Math.min(max, state.index + 1)};
    case 'newer':
      return {...state, index: Math.max(0, state.index - 1)};
    case 'timestamp':
      return {...state, showTime: !state.showTime};
    case 'exit-log':
      return {...state, page: 'status', index: 0, showTime: false};
    default:
      return state;
  }
}

function view(state) {
  const faulted = state.mains === 'interrupted';
  const indicators = [
    {label: faulted ? 'Mains indicator (slow flash)' : 'Mains indicator (steady)', active: true},
    {label: 'Service indicator', active: faulted},
    {label:'Line fault indicator',active:false},
  ];
  if(state.role==='engineer')return {title:'Engineer · recognition',lines:['No installer operation is simulated.'],lcd:'ENGINEER',current:'',indicators,
    note:'Use an authorised User role to practise ordinary fictional detectors.'};
  if(state.page==='walk'){
    const label=state.testZone?'H: Zone '+String(state.testZone).padStart(2,'0'):'Walk Test';
    return {title:'Fictional Walk Test',lines:[label],current:label,lcd:label,indicators,
      note:'Use the training inputs for ordinary fictional detectors. ✓ ends this test at any time.'};
  }
  if(state.page==='menu')return {title:'Read-only log exercise',lines:['5: Read event log'],
    current:'5: Read event log',lcd:'5: Read event log',indicators,note:'FINDR opens this practice menu directly. 5 opens the sample log; 9 opens the fictional walk test. No access code is needed for a practice role.'};
  if (state.page === 'log') {
    const log = state.log;
    const item = log[state.index];
    return {
      title: 'Demo event log',
      lines: [
        state.showTime ? item.stamp : item.message,
        `Event ${state.index + 1} of ${log.length}, newest first.`,
      ],
      indicators,lcd:state.showTime?item.stamp:item.message,
      current:(state.showTime?item.stamp:item.message)+' · Event '+(state.index+1)+' of '+log.length,
      note: 'Newest first. Press 1 for earlier or 3 for later events, ✓ for the timestamp and × to leave. These are fictional records.' ,
    };
  }

  return {
    title: 'Demo 9930 display',
    lines: faulted
      ? ['MAINS Fail', 'The service lamp is lit. The mains lamp flashes slowly while this snapshot represents battery operation.']
      : ['Mains present in this scenario.', 'The mains indicator is steady and the service indicator is off.'],
    indicators,lcd:faulted?'MAINS Fail':format.format(new Date(startTime+state.step*120000)).replace(', ', ' '),
    current:faulted?'MAINS Fail':'',
    note: 'This is a training snapshot, not a live LCD. The pictured 9930 keypad is shared with other panels; this exercise uses the 9851 guide only.',
  };
}

export const trainer = Object.freeze({
  id: 'scantronic-9851',
  title: 'Scantronic 9851 / 9930 LCD keypad',
  category: 'Intruder',
  scope: '9851 controller with legacy 9930 LCD remote. Fictional power, event log and ordinary zone walk test; no operating controls.',
  fascia:'scantronic-9851-9930',
  image: 'eaton-scantronic-9651-9751-9752-9851-9930.webp',
  packId: 'eaton-scantronic-security',
  source: Object.freeze({
    title: 'Scantronic 9851 User Guide (496694, Issue 1)',
    url: 'https://eaglesecuritysolutions.co.uk/user-manual/scantronic-9851-user-guide.pdf',
  }),
  roles,controlAvailable,controls,
  workflows: Object.freeze([
    Object.freeze({label:'Walk-test ordinary fictional zones',description:'Choose an authorised user role and press 9. Trigger one of the fictional detectors; the LCD reports its zone. Press ✓ to stop, including before a detector is triggered.',pdfPage:31}),
    Object.freeze({label:'Identify the 9930 LCD keypad',description:'Locate the grille, the three indicators and the 16-character display.',pdfPage:4}),
    Object.freeze({
      label: 'Recognise a mains fault',
      description: 'Show the demo fault and compare the labelled indicators with the steady-mains snapshot.',
      pdfPage: 10,
    }),
    Object.freeze({
      label: 'Read older and newer entries',
      description: 'Open the demo event log, then use the supported keypad keys to move between entries.',
      pdfPage: 28,
    }),
    Object.freeze({
      label: 'Check the event timestamp',
      description: 'In the demo log, switch between the event text and its fictional date and time. Leave the log to return to the same snapshot.',
      pdfPage: 28,
    }),
    Object.freeze({
      label: 'Compare failure and restoration',
      description: 'Show a demo mains fault, restore demo mains, then find both entries in the demo event log.',
      pdfPage: 29,
    }),
  ]),
  initialState,
  press,
  view,
});
