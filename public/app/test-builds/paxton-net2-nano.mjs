import {net2PracticeRoles,registrationInitial,supportsDoors,pressRegistration,viewRegistration} from './shared/paxton-net2-registration.mjs?findr_release=0.43.100';
import {eventInitial,pressNet2Events,viewNet2Events} from './shared/paxton-net2-events.mjs?findr_release=0.43.172';
// Paxton Net2 nano control unit ins-30075, PDF page 2.
// These three snapshots represent fictional readings, not controls on a board.
const scenarios = Object.freeze({
  'no-power': {
    label: 'No power shown',
    powered: false,
    wireless: false,
    explanation: 'The green 12V indicator is off in this example. The snapshot does not diagnose why.',
  },
  running: {
    label: 'Software running · no activity shown',
    powered: true,
    wireless: false,
    explanation: 'The green 12V light indicates power. The flashing green OK light indicates the controller software is running. No wireless activity is shown in this snapshot.',
  },
  wireless: {
    label: 'Net2Air activity shown',
    powered: true,
    wireless: true,
    explanation: 'The blue Net2Air light indicates transmit or receive activity. It does not identify the direction or prove a server session.',
  },
});

const controls = Object.freeze([
  Object.freeze({id:'events-open',label:'Open sample Net2 Events',demo:true}),
  Object.freeze({id:'doors-open',label:'Open sample Net2 Doors',demo:true}),
  ...Object.entries(scenarios).map(([id,scenario])=>Object.freeze({id,label:`Show: ${scenario.label}`,demo:true})),
]);

const initialState = () => ({scenario:'running',coverClosed:false,...eventInitial(),...registrationInitial()});

function press(state, key) {
  if(key==='cover-view')return {...state,coverClosed:!state.coverClosed};
  const doors=pressRegistration(state,key,true);
  if(doors!==state)return key==='events-open'?pressNet2Events(doors,key):doors;
  const events=pressNet2Events(state,key);
  if(events!==state)return events;
  return typeof key==='string'&&Object.hasOwn(scenarios,key)&&key!==state.scenario ? {...state,scenario:key}:state;
}

function view(state) {
  const {label, powered, wireless, explanation} = scenarios[state.scenario];
  const registration=viewRegistration(state,true);
  return {
    ...(registration?{registration}:{}),
    title:registration?'Net2 Doors':state.eventOpen?'Net2 Events':label,
    ...(state.eventOpen?{events:viewNet2Events(state)}:{}),
    lines: [explanation],
    indicators: [
      {label: '12V power', active: powered, color: 'green'},
      {label: 'OK · software running', active: powered, color: 'green', ...(powered ? {pattern: 'flashing'} : {})},
      {label: 'Net2Air · wireless activity', active: wireless, color: 'blue'},
    ],
    note: 'The blue activity light is shown at one instant; a dark light in a single snapshot does not prove a fault. This example uses the pictured Net2 Nano controller and does not connect to any hardware.',
  };
}

export const trainer = Object.freeze({
  id: 'paxton-net2-nano',
  title: 'Paxton Net2 Nano',
  category: 'Access control',
  fascia:'paxton-net2-nano-cabinet',
  scope:'See the 654-772 plastic cabinet and its yellow Nano controller. Compare its green OK heartbeat with blue Net2Air activity, and practise local Net2 Events and virtual Nano binding.',
  image: 'paxton-net2-nano.webp',
  packId: 'paxton-access-control',
  source: Object.freeze({
    title: 'Paxton Net2 nano control unit (ins-30075)',
    url: 'https://www.paxton-access.com/wp-content/uploads/2019/03/ins-30075.pdf',
  }),
  roles:net2PracticeRoles,controlAvailable:supportsDoors,controls,
  workflows: Object.freeze([
    Object.freeze({label:'Sort the sample events by column',description:'Tap User, Where or another heading to change the order, and tap it again to reverse. Clear restores newest first.',pdfPage:2,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=2'}),
    Object.freeze({label:'Narrow the log by event type',description:'Open Extend View, set Event type to Access denied and press Search. Combine it with the Reception door view, then Clear to return to all events.',pdfPage:3,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=3'}),
    Object.freeze({label:'Bind a fictional Nano to its training bridge',description:'Open the Net2 Doors exercise as Supervisor or System Engineer, then present the built-in demonstration token. Unlike a wired Plus, Nano is not discovered with Detect.',pdfPage:5}),
    Object.freeze({label:'Find the sample workshop events',
      description:'Open sample Net2 Events and set Door to Workshop. Select a highlighted sample record without changing the board state.',
      pdfPage:4,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=4'}),
    Object.freeze({
      label: 'Identify the power light',
      description: 'Compare the fictional unpowered and running snapshots to locate the documented green 12V indicator.',
      pdfPage: 2,
    }),
    Object.freeze({
      label: 'Distinguish power from software status',
      description: 'In the running snapshot, compare the steady 12V light with the flashing OK indicator.',
      pdfPage: 2,
    }),
    Object.freeze({
      label: 'Spot wireless activity',
      description: 'Compare the two powered snapshots. The blue light marks Net2Air activity in one; the OK light still represents running software in both.',
      pdfPage: 2,
    }),
  ]),
  initialState,
  press,
  view,
});
