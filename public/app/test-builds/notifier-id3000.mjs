// NOTIFIER ID3000 Series Operating Manual, 997-505-000-3 Issue 3 (October 2007).
// The events, clock readings and matches below are fictional. This model has no I/O.
const fixtures = [
  {number:88, day:'17-Nov', time:'15:02', text:'System normal', location:'Demonstration panel'},
  {number:89, day:'18-Nov', time:'10:05', text:'Point fault', location:'Demo archive room · Zone 2'},
  {number:90, day:'18-Nov', time:'10:26', text:'Point fault cleared', location:'Demo archive room · Zone 2'},
  {number:91, day:'18-Nov', time:'16:12', text:'System normal', location:'Demonstration panel'},
  {number:92, day:'20-Nov', time:'08:12', text:'Point fault', location:'Demo workshop · Zone 4'},
];

const modes = ['Event number', 'Date', 'Time'];
const grouped = event => event.day + ' ' + event.time.slice(0,2);
const lastIndex = events => events.length - 1;

function step(events, index, direction, mode) {
  if (mode === 0) return Math.max(0, Math.min(lastIndex(events), index + direction));
  const groupBy = mode === 1 ? event => event.day : grouped;
  const current = groupBy(events[index]);
  for (let i = index + direction; i >= 0 && i <= lastIndex(events); i += direction) {
    if (groupBy(events[i]) !== current) return events.findIndex(event => groupBy(event) === groupBy(events[i]));
  }
  return index;
}

function initialState() {
  return {screen:'status', fault:false, index:0, mode:0};
}

function eventsFor(state) {
  return state.fault ? fixtures : fixtures.slice(0,-1);
}

function press(state,key) {
  if (key === 'demo-fault') return {...initialState(), fault:true};
  if (key === 'demo-normal') return initialState();
  if (key === 'open-log') return {...state, screen:'log', index:lastIndex(eventsFor(state)), mode:0};
  if (state.screen !== 'log') return state;
  if (key === 'back') return {...state, screen:'status'};
  if (key === 'search-mode') return {...state, mode:(state.mode+1)%modes.length};
  if (key === 'older' || key === 'newer') {
    return {...state, index:step(eventsFor(state),state.index,key === 'older' ? -1 : 1,state.mode)};
  }
  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true},
    {label:'Fault',active:state.fault},
    {label:'Fire',active:false},
    {label:'Pre-alarm',active:false},
  ];
  if (state.screen !== 'log') {
    return {
      title:state.fault ? 'Fault tab' : 'Panel status',
      indicators,
      lines:state.fault
        ? ['FAULT','Point fault',fixtures[fixtures.length-1].location]
        : ['Status: NORMAL','Fictional training panel'],
      note:state.fault
        ? 'The simulated point fault lights the amber Fault indicator. The real panel also flashes it and sounds its buzzer; this build does not reproduce sound or timing.'
        : 'Power on, no current fault. Use the FINDR scenario buttons to practise reading the status and the event log.',
    };
  }
  const {number,day,time,text,location} = eventsFor(state)[state.index];
  const parts = [String(number).padStart(5,'0'), day, time].map((value,i) => i === state.mode ? '['+value+']' : value);
  return {
    title:'Event log',
    indicators,
    lines:[parts.join('   '),text,location],
    note:modes[state.mode]+' search. ▲ shows earlier entries; ▼ shows later entries. * switches search field. × returns to status. Printing is not simulated.',
  };
}

export const trainer = {
  id:'notifier-id3000',
  title:'NOTIFIER ID3000',
  category:'Fire',
  scope:'ID3000 Series · Issue 3 operating manual · front indicators and read-only event log',
  image:'notifier-id3000.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER 997-505-000-3 Issue 3 (October 2007)',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID3000-Fire-Control-Panel-User-Manual.pdf',
  },
  controls:[
    {id:'older',label:'▲ Older'},
    {id:'newer',label:'▼ Newer'},
    {id:'search-mode',label:'* Search field'},
    {id:'back',label:'× Back'},
    {id:'open-log',label:'Open sample log',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise status indicators',description:'Compare power and the fault indicator on the selected ID3000 front panel.',pdfPage:9},
    {label:'Read the fault tab',description:'Load the fictional point fault to see its status indication and location.',pdfPage:14},
    {label:'Scroll historical events',description:'Open the sample log from the FINDR shortcut, then use ▲ and ▼ to move through the fictional entries.',pdfPage:59},
    {label:'Search the log by date or time',description:'Press * to change the highlighted search field, then use ▲ or ▼ to skip to the next populated date or hour.',pdfPage:59},
  ],
  initialState, press, view,
};
