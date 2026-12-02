// C-TEC CAST ZFP User Manual & Log Book, DFU5030050 Rev 3, 1 May 2022.
// This trainer has no connection to hardware. All events and addresses are fictional.
const sampleFaults = [
  {kind:'Device missing', time:'11:16', zone:'Zone 1 · Demo reception', point:'Panel 1 · Loop 1 · Address 023'},
  {kind:'Device fault', time:'10:42', zone:'Zone 2 · Demo workshop', point:'Panel 1 · Loop 1 · Address 008'},
];
const archived = [
  {kind:'System', time:'10:29', message:'Demo panel powered up'},
  {kind:'Fire', time:'10:17', message:'Past fire entry · Demo store, Zone 3'},
  {kind:'Fault', time:'10:01', message:'Past device fault · Demo lobby, Zone 2'},
  {kind:'Fire', time:'09:20', message:'Past fire entry · Demo office, Zone 4'},
];
const activeEvents = sampleFaults.map(f=>({kind:'Fault',time:f.time,message:f.kind+' · '+f.zone}));
const logEntries = state => state.screen==='alarm-log'
  ? archived.filter(event=>event.kind==='Fire')
  : (state.fault?[...activeEvents,...archived]:archived);
const isLog = screen => screen==='event-log' || screen==='alarm-log';
const upDown = (value,key,length) => Math.max(0, Math.min(length-1,value+(key==='up'?-1:1)));

function initialState() {
  return {screen:'status',fault:false,cursor:0};
}

function press(state,key) {
  if (key==='demo-normal') return initialState();
  if (key==='demo-fault') return {...initialState(),fault:true};
  // FINDR jumps to a simulated read-only screen, not to a real access prompt.
  if (key==='open-log') return {...state,screen:'log-menu',cursor:0};
  if (key==='faults' && state.screen==='status' && state.fault) return {...state,screen:'faults',cursor:0};
  if (key==='fault-detail' && state.screen==='faults') return {...state,screen:'fault-detail'};
  if (key==='event-log' && state.screen==='log-menu') return {...state,screen:'event-log',cursor:0};
  if (key==='alarm-log' && state.screen==='log-menu') return {...state,screen:'alarm-log',cursor:0};
  if (key==='back') {
    if (state.screen==='fault-detail') return {...state,screen:'faults'};
    if (isLog(state.screen)) return {...state,screen:'log-menu',cursor:0};
    if (state.screen==='faults' || state.screen==='log-menu') return {...state,screen:'status',cursor:0};
  }
  if (key==='up' || key==='down') {
    if (state.screen==='faults') return {...state,cursor:upDown(state.cursor,key,sampleFaults.length)};
    if (isLog(state.screen)) return {...state,cursor:upDown(state.cursor,key,logEntries(state).length)};
  }
  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'yellow',pattern:'flashing'},
    {label:'Fire',active:false,color:'red'},
  ];
  const display = (title,lines,note) => ({title,lines,note,indicators});
  if (state.screen==='status') {
    return display(state.fault?'Fault present':'Normal',
      ['CAST ZFP · Training panel',state.fault?'2 Faults':'0 Faults'],
      state.fault
        ? 'The actual Fault lamp flashes yellow and the Faults tab turns yellow. Tap Faults to inspect the two fictional entries. The buzzer is not reproduced.'
        : 'This fictional panel has no active faults or alarms. The Power indicator is steady green.');
  }
  if (state.screen==='faults' || state.screen==='fault-detail') {
    const entry = sampleFaults[state.cursor], count = (state.cursor+1)+' / '+sampleFaults.length;
    if (state.screen==='fault-detail') {
      return display('Fault detail · '+count,[entry.zone,entry.point,entry.kind+' · '+entry.time],
        'The loop and address are fictional. Back returns to the same fault.');
    }
    return display('Faults · '+count,[entry.zone,entry.kind+' · '+entry.time],
      'Use ▲ / ▼ to move through the faults. Tap the fault entry to see the loop and address.');
  }
  if (state.screen==='log-menu') {
    return display('Event Log',['Show Event Log','Show Alarm Log'],
      'Show Event Log includes fire, fault and system entries. Show Alarm Log includes alarm entries only. Printing and clearing are not simulated.');
  }
  const entries = logEntries(state);
  const current = entries[state.cursor];
  const title = state.screen==='alarm-log'?'Alarm Log':'Event Log';
  return display(title+' · '+(state.cursor+1)+' / '+entries.length,
    [current.time+' · '+current.kind,current.message],
    'Newest first. Use ▲ / ▼ to read through the fictional records. Back returns to the log menu.');
}

export const trainer = {
  id:'c-tec-cast-zfp',title:'C-TEC CAST ZFP',category:'Fire',
  scope:'CAST protocol ZFP only · DFU5030050 Rev 3 · touchscreen faults and read-only event logs. Not the Apollo ZFP.',
  image:'c-tec-zfp-cast.webp',packId:'c-tec-fire',
  source:{
    title:'C-TEC CAST ZFP User Manual & Log Book · DFU5030050 Rev 3',
    url:'https://docs.facpmanuals.com/manuals/C-TEC/cast_zfp-user-guide-2022-rev3.pdf',
  },
  controls:[
    {id:'faults',label:'Faults'},
    {id:'fault-detail',label:'Open fault entry'},
    {id:'up',label:'▲ Up'}, {id:'down',label:'▼ Down'},
    {id:'back',label:'↶ Back'},
    {id:'event-log',label:'Show Event Log'},
    {id:'alarm-log',label:'Show Alarm Log'},
    {id:'demo-fault',label:'Load two device faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
    {id:'open-log',label:'Open sample log menu',demo:true},
  ],
  workflows:[
    {label:'Recognise Power and Fault indicators',description:'Compare the steady green Power and flashing yellow Fault indications in fictional states.',pdfPage:8},
    {label:'Review current faults',description:'Open the Faults tab and scroll the sample fault entries.',pdfPage:11},
    {label:'Read device fault details',description:'Tap the displayed fault entry to see its fictional loop and address.',pdfPage:11},
    {label:'Browse the event history',description:'Open the sample log menu and choose Show Event Log to see mixed events, newest first.',pdfPage:18},
    {label:'Compare the alarm-only history',description:'Choose Show Alarm Log to see only historical alarm entries. This does not activate an alarm.',pdfPage:18},
  ],
  initialState,press,view,
};
