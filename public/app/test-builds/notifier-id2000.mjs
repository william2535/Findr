// NOTIFIER ID2000 Series Operating Manual, 997-434-000-4 Issue 4 (May 2010).
// All timestamps and event/location descriptions belong to a fictional training site.
const demoDays = ['16-Nov','17-Nov','18-Nov','19-Nov','20-Nov'];
const events = [
  {day:0, hour:8, minute:10, description:'System normal', location:'Demo panel'},
  {day:0, hour:14, minute:20, description:'Point fault', location:'Demo office · Zone 2'},
  {day:2, hour:10, minute:47, description:'Point fault cleared', location:'Demo office · Zone 2'},
  {day:2, hour:11, minute:5, description:'System normal', location:'Demo panel'},
  {day:4, hour:9, minute:12, description:'Point fault', location:'Demo workshop · Zone 4'},
];

const today = demoDays.length - 1;
const hourNow = 12;
const cap = (value, high) => Math.min(high,Math.max(0,value));
const hh = n => String(n).padStart(2,'0');
const eventTime = event => event.day*24*60+event.hour*60+event.minute;
const log = state => state.fault ? events : events.slice(0,-1);

function initialState() {
  return {screen:'status',fault:false,cursor:0,day:today,hour:hourNow};
}

function press(state,key) {
  if (key === 'demo-normal') return initialState();
  if (key === 'demo-fault') return {...initialState(), fault:true};
  // FINDR enters directly at the sample log; access codes and non-log options are omitted.
  if (key === 'open-log') return {...state,screen:'log',cursor:log(state).length-1};
  if (state.screen === 'status') return state;

  if (key === 'back') {
    return {...state,screen:state.screen === 'log' ? 'status' : 'log'};
  }

  if (key === 'select') {
    if (state.screen === 'log') return {...state,screen:'date',day:today,hour:hourNow};
    if (state.screen === 'date') return {...state,screen:'time'};
    if (state.screen === 'time') {
      const cursor = log(state).findIndex(event=>eventTime(event) > (state.day*24+state.hour)*60);
      return {...state,screen:'log',cursor};
    }
  }

  if (key !== 'up' && key !== 'down') return state;
  const delta = key === 'up' ? 1 : -1;
  if (state.screen === 'date') return {...state,day:cap(state.day+delta,today)};
  if (state.screen === 'time') return {...state,hour:cap(state.hour+delta,state.day===today?hourNow:23)};
  if (state.screen === 'log') {
    const last = log(state).length-1;
    return {...state,cursor:state.cursor === -1
      ? (delta < 0 ? last : -1)
      : cap(state.cursor+delta,last)};
  }

  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true},
    {label:'Fault',active:state.fault},
    {label:'Zone 4 fault / disable / test',active:state.fault},
    {label:'Fire',active:false},
  ];

  if (state.screen === 'status') {
    return {
      title:'Panel status', indicators,
      lines:state.fault
        ? ['STATUS: FAULT   20-Nov 12:00','Point fault · Demo workshop']
        : ['STATUS: NORMAL   20-Nov 12:00','NOTIFIER ID2000 · Demo panel'],
      note:state.fault
        ? 'The sample shows the amber fault and affected zone indications. The simulator does not reproduce flashing or buzzer timing.'
        : 'Compare the Power and Fault indicators using the separate FINDR scenario buttons.',
    };
  }

  if (state.screen === 'date' || state.screen === 'time') {
    const day = demoDays[state.day];
    const time = hh(state.hour) + ':00';
    const selection = state.screen === 'date' ? '['+day+']   '+time : day+'   ['+time+']';
    return {
      title:'Event log search',indicators,
      lines:['DATE & TIME from which to review?',selection],
      note:state.screen === 'date'
        ? '▲ or ▼ changes the date in one-day steps. ✓ moves to the time field; × cancels.'
        : '▲ or ▼ changes the hour. ✓ shows the first event after that time; × cancels.',
    };
  }

  const event = log(state)[state.cursor];
  return {
    title:'Event log',indicators,
    lines:event
      ? [demoDays[event.day]+'   '+hh(event.hour)+':'+hh(event.minute),event.description,event.location]
      : ['No sample events after this time','Press ▼ to return to the newest event.'],
    note:'▲ shows later entries; ▼ shows earlier entries. ✓ searches by date and time; × returns to status. Printing is not simulated.',
  };
}

export const trainer = {
  id:'notifier-id2000',
  title:'NOTIFIER ID2000',
  category:'Fire',
  scope:'ID2000 Series · Issue 4 operating manual · two-line LCD, status indicators and read-only event log',
  image:'notifier-id2000.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER 997-434-000-4 Issue 4 (May 2010)',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID2000-Fire-Control-Panel-User-Manual.pdf',
  },
  controls:[
    {id:'up',label:'▲ Up'},
    {id:'down',label:'▼ Down'},
    {id:'select',label:'✓ Confirm'},
    {id:'back',label:'× Back'},
    {id:'open-log',label:'Open sample log',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise status indicators',description:'Compare power and fault indicators on an ID2000 panel.',pdfPage:6},
    {label:'Read the fault display',description:'Load a fictional fault and compare the panel and zone indicators with the text display.',pdfPage:9},
    {label:'Scroll historical events',description:'Open the fictional event log via the FINDR shortcut, then step through events with the panel arrows.',pdfPage:39},
    {label:'Find a point in time',description:'Use ✓ to enter date search, choose the date and hour, and find the first sample event after that time.',pdfPage:39},
  ],
  initialState,press,view,
};
