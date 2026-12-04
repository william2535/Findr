import {net2PracticeRoles,registrationInitial,supportsDoors,pressRegistration,viewRegistration} from './shared/paxton-net2-registration.mjs?findr_release=0.43.100';
import {eventInitial,pressNet2Events,viewNet2Events} from './shared/paxton-net2-events.mjs?findr_release=0.43.172';
// Paxton Net2 Plus instructions INS-30080, PDF p. 3.
// These are passive indicator snapshots only. No controls interact with an ACU.
const scenarios = Object.freeze({
  standby: {label: 'Running, no server shown', line: 'The green OK heartbeat indicates the controller software is running. This snapshot shows no server connection.'},
  boot: {label: 'Power-up self-check', line: 'The OK light flashes quickly during the documented power-up check, before changing to the slower heartbeat.'},
  'server-100': {label: 'Server connected · 100 Mbit/s', line: 'Server Connected is steady green. The separate green Server Link light represents 100 Mbit/s.', speed: '100'},
  'server-10': {label: 'Server connected · 10 Mbit/s', line: 'Server Connected is steady green. The separate orange Server Link light represents 10 Mbit/s.', speed: '10'},
  receive: {label: 'Receiving data', line: 'The Rx light represents incoming data. This snapshot shows reception without a reply.', rx: true},
  response: {label: 'Responding to data', line: 'The Tx light represents a response by this controller. The image freezes a transmit moment, not the whole exchange.', tx: true},
});
const controls = Object.freeze([
  Object.freeze({id:'events-open',label:'Open sample Net2 Events',demo:true}),
  Object.freeze({id:'doors-open',label:'Open sample Net2 Doors',demo:true}),
  ...Object.entries(scenarios).map(([key,scene])=>Object.freeze({id:key,label:scene.label,demo:true})),
]);

const initialState = () => ({scene:'standby',...eventInitial(),...registrationInitial()});

function press(state, key) {
  const doors=pressRegistration(state,key,false);
  if(doors!==state)return key==='events-open'?pressNet2Events(doors,key):doors;
  const events=pressNet2Events(state,key);
  if(events!==state)return events;
  return typeof key==='string'&&Object.hasOwn(scenarios,key)&&key!==state.scene
    ? {...state,scene:key} : state;
}

function view(state) {
  const scene = scenarios[state.scene];
  const speed = scene.speed;
  const registration=viewRegistration(state,false);
  return {
    ...(registration?{registration}:{}),
    title:registration?'Net2 Doors':state.eventOpen?'Net2 Events':scene.label,
    ...(state.eventOpen?{events:viewNet2Events(state)}:{}),
    rate:state.scene==='boot'?'rapid':'slow',
    lines: [scene.line],
    indicators: [
      {label: '12/24V power', active: true, color: 'green'},
      {label: state.scene === 'boot' ? 'OK · fast self-check' : 'OK · slow heartbeat', active: true, color: 'green', pattern: 'flashing'},
      {label: 'Server Connected', active: Boolean(speed), color: 'green'},
      {label: speed === '10' ? 'Server Link · orange / 10 Mbit/s' : speed === '100' ? 'Server Link · green / 100 Mbit/s' : 'Server Link', active: Boolean(speed), color: speed === '10' ? 'amber' : 'green'},
      {label: 'Rx · receive', active: Boolean(scene.rx), color: 'red', ...(scene.rx ? {pattern: 'flashing'} : {})},
      {label: 'Tx · response', active: Boolean(scene.tx), color: 'green', ...(scene.tx ? {pattern: 'flashing'} : {})},
    ],
    note: 'FINDR uses rings to mark indicator flashes. The Net2 Events view contains fictional records only. No controller or door is connected.',
  };
}

export const trainer = Object.freeze({
  id: 'paxton-net2-plus',
  title: 'Paxton Net2 Plus',
  category: 'Access control',
  fascia:'paxton-net2-plus-yellow',
  scope: 'Recognise the yellow Net2 Plus 682-493 board and its indicators. Open the sample Net2 Events or discover a virtual wired controller in Net2 Doors.',
  image: 'paxton-net2-plus.webp',
  packId: 'paxton-access-control',
  source: Object.freeze({
    title: 'Paxton Net2 plus installation instructions (INS-30080)',
    url: 'https://www.paxton-access.com/wp-content/uploads/2019/03/ins-30080.pdf',
  }),
  roles:net2PracticeRoles,controlAvailable:supportsDoors,controls,
  workflows: Object.freeze([
    Object.freeze({label:'Sort the sample events by column',description:'Tap User, Where or another heading to change the order, and tap it again to reverse. Clear restores newest first.',pdfPage:2,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=2'}),
    Object.freeze({label:'Narrow the log by event type',description:'Open Extend View, set Event type to Access denied and press Search. Combine it with the Reception door view, then Clear to return to all events.',pdfPage:3,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=3'}),
    Object.freeze({label:'Detect a fictional wired controller',description:'In sample Net2 Doors, use Detect to add the wired demonstration unit. The System Engineer alone can remove its sample desktop record.',pdfPage:1,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1037.pdf#page=1'}),
    Object.freeze({label:'Search the fictional desktop event list',
      description:'Open sample Net2 Events and search Workshop. Select a row, then use Clear to restore the newest-first list.',
      pdfPage:3,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=3'}),
    Object.freeze({label:'View a single demo door',
      description:'Select Workshop or Reception from the Door filter. No door operation is available.',
      pdfPage:4,sourceUrl:'https://www.paxton-access.com/wp-content/uploads/2019/03/AN1058.pdf#page=4'}),
    Object.freeze({
      label: 'Compare self-check and heartbeat',
      description: 'Switch between the two demo snapshots and compare the fast and slow OK indications.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Distinguish server connection from OK',
      description: 'Compare the running snapshot with a connected snapshot. Each shows the OK heartbeat, but only one shows Server Connected.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Recognise the two link-speed colours',
      description: 'Compare the two connected snapshots. Server Link changes colour while Server Connected stays green.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Tell receipt from response',
      description: 'Compare the fictional Rx and Tx snapshots using their indicator labels and colours.',
      pdfPage: 3,
    }),
  ]),
  initialState,
  press,
  view,
});
