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
const controls = Object.freeze(Object.entries(scenarios).map(([key, scene]) =>
  Object.freeze({id: key, label: scene.label, demo: true})));

const initialState = () => ({scene: 'standby'});

function press(state, key) {
  return typeof key === 'string' && Object.hasOwn(scenarios, key) && key !== state.scene
    ? {scene: key} : state;
}

function view(state) {
  const scene = scenarios[state.scene];
  const speed = scene.speed;
  return {
    title: scene.label,
    lines: [scene.line],
    indicators: [
      {label: '12/24V power', active: true, color: 'green'},
      {label: state.scene === 'boot' ? 'OK · fast self-check' : 'OK · slow heartbeat', active: true, color: 'green', pattern: 'flashing'},
      {label: 'Server Connected', active: Boolean(speed), color: 'green'},
      {label: speed === '10' ? 'Server Link · orange / 10 Mbit/s' : speed === '100' ? 'Server Link · green / 100 Mbit/s' : 'Server Link', active: Boolean(speed), color: speed === '10' ? 'amber' : 'green'},
      {label: 'Rx · receive', active: Boolean(scene.rx), color: 'red', ...(scene.rx ? {pattern: 'flashing'} : {})},
      {label: 'Tx · response', active: Boolean(scene.tx), color: 'green', ...(scene.tx ? {pattern: 'flashing'} : {})},
    ],
    note: 'Static FINDR snapshots show the documented indicator patterns as labels. Nothing is connected to a real controller. The image is the yellow-labelled Net2 Plus board, not Net2 Classic.',
  };
}

export const trainer = Object.freeze({
  id: 'paxton-net2-plus',
  title: 'Paxton Net2 Plus',
  category: 'Access control',
  scope: 'Recognise the one-door Net2 Plus controller’s OK heartbeat, server connection, link-speed indicator and receive/respond activity. No door operation or hardware configuration.',
  image: 'paxton-net2-plus.webp',
  packId: 'paxton-access-control',
  source: Object.freeze({
    title: 'Paxton Net2 plus installation instructions (INS-30080)',
    url: 'https://www.paxton-access.com/wp-content/uploads/2019/03/ins-30080.pdf',
  }),
  controls,
  workflows: Object.freeze([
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
