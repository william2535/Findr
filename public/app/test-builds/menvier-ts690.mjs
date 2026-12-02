const url = 'https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/MENVIER%20TS690%20User%20Guide.PDF';
// Newest first. Labels apply only to the LCD keypad and the named manual.
const events = [
  { label:'AC RESTORED', time:'10:18.07 12/09' },
  { label:'AC OFF', time:'10:14.29 12/09' },
  { label:'ALARM 05', time:'09:02.11 12/09', circuit:'Demo corridor' },
];
const initialState = () => ({ screen:'idle', index:0, details:false, exitPresses:0 });
const lamps = [{label:'Power',active:true},{label:'Function',active:false}];

export const trainer = {
  id:'menvier-ts690', title:'Menvier TS690', category:'Intruder',
  scope:'TS690 Networker LCD keypad: mains status and an authorised, read-only event-log exercise. The shared keypad image does not identify the connected panel or represent LED/Starburst variants.',
  image:'menvier-ts590-ts690-ts2500-networker.webp', packId:'menvier-security',
  source:{title:'Menvier TS690 & TS690ID Operators Manual · 33:2199:00 Issue 02, July 1998 (archived copy)',url},
  controls:[
    {id:'a',label:'A'}, {id:'b',label:'B'}, {id:'c',label:'C'}, {id:'esc',label:'ESC'},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'power-loss',label:'Simulate mains loss',demo:true},
    {id:'open-log',label:'Open authorised log exercise',demo:true},
  ],
  workflows:[
    {label:'Identify the Networker LCD indicators', description:'The green Power light is steady with mains present. The red Function light can be configured for different purposes and is not interpreted by this trainer.',pdfPage:5},
    {label:'Recognise the AC OFF display', description:'Compare a fictional loss of mains with the normal screen and look for the AC OFF message. The Power light would flash.',pdfPage:40},
    {label:'Browse the fictional event log', description:'Open the authorised simulation at the most recent record. A moves back through the log; C moves forward again.',pdfPage:35},
    {label:'Read circuit text and return', description:'Browse to ALARM 05 and press B to see fictional circuit text. Press ESC three times to return to the open display.',pdfPage:34},
  ],
  initialState,
  press(state,key) {
    if (key==='normal') return initialState();
    if (key==='power-loss') return {...initialState(),screen:'power-loss'};
    if (key==='open-log') return {...initialState(),screen:'log'};
    if (state.screen==='leaving-log' && key==='esc') {
      return state.exitPresses===2 ? initialState() : {...state,exitPresses:2};
    }
    if (state.screen!=='log') return state;
    if (key==='esc') return {...state,screen:'leaving-log',exitPresses:1,details:false};
    if (key==='a'||key==='c') {
      const index=Math.max(0,Math.min(events.length-1,state.index+(key==='a'?1:-1)));
      return {...state,index,details:false};
    }
    if (key==='b' && events[state.index]?.circuit) return {...state,details:true};
    return state;
  },
  view(state) {
    if (state.screen==='power-loss') return {title:'AC OFF',lines:['17:30 01 Jan','Simulated loss of mains supply.'],
      indicators:lamps,note:'Power would flash; FINDR highlights it steadily for recognition. The Function lamp is configuration-dependent.'};
    if (state.screen==='leaving-log') return {title:'Returning to open display',
      lines:[`${3-state.exitPresses} more ESC ${state.exitPresses===2?'press':'presses'} to finish.`],
      indicators:lamps,note:'FINDR return prompt. The intermediate real menus are not simulated.'};
    if (state.screen==='log') {
      const event=events[state.index];
      return {title:state.details?event.circuit:event.label,lines:[event.time],indicators:lamps,
        note:'Fictional event data. A goes to older events, C to newer events, and B shows circuit text where present.'};
    }
    return {title:'SYSTEM OPEN',lines:['17:30 01 Jan'],indicators:lamps,
      note:'Fictional keypad display. The green Power indicator is steady with mains present.'};
  },
};
