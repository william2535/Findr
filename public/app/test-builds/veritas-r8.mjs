// Texecom INS036-5, PDF pp. 3, 6 and 7: numbered zone lamps and the seven-record log.
// The exercise opens a fictional log directly; no real access sequence is accepted.
const records = Object.freeze([[3,5,7],[2],[8,4],[6,1,2],[4],[1,5],[7,6]].map(row=>Object.freeze(row)));
const zones = Object.freeze(Array.from({length: 8}, (_, index) => index + 1));

const controls = Object.freeze([
  Object.freeze({id:'demo-log', label:'Open sample alarm history', demo:true}),
  Object.freeze({id:'reset-view', label:'Reset: return to the previous demo view'}),
  Object.freeze({id:'cover', label:'Flip keypad cover'}),
  ...zones.slice(0,7).map(n=>Object.freeze({id:'digit-'+n,label:String(n)})),
  ...zones.map(zone => Object.freeze({
    id: `zone-${zone}`, label: `Toggle demo zone ${zone}`, demo: true,
  })),
  Object.freeze({id: 'clear-zones', label: 'Clear all demo zones', demo: true}),
]);

const initialState = () => ({openMask: 0, phase: 'overview', record: null, coverClosed:false});

function press(state, key) {
  if (key === 'cover') return {...state,coverClosed:!state.coverClosed};
  if (key === 'demo-log') return {...state,phase:'select',record:null,coverClosed:false};
  if (key === 'reset-view' && !state.coverClosed) {
    if (state.phase === 'record') return {...state,phase:'select',record:null};
    if (state.phase === 'select') return {...state,phase:'overview',record:null};
    return state;
  }
  const digit = typeof key === 'string' && /^digit-([1-7])$/.exec(key);
  if (digit && state.phase === 'select' && !state.coverClosed)
    return {...state,phase:'record',record:Number(digit[1])};
  if (key === 'clear-zones') return {...initialState(),coverClosed:state.coverClosed};
  const input = typeof key === 'string' ? /^zone-([1-8])$/.exec(key) : null;
  if (!input) return state;
  return {...state, phase:'overview',record:null,openMask: state.openMask ^ (1 << (Number(input[1]) - 1))};
}

function view(state) {
  if (state.phase === 'select') return {
    title:'Choose a sample alarm record',
    lines:['Select 1–7, newest to oldest.'],
    indicators:zones.map(zone=>({label:'Zone '+zone,active:false})),
    current:'1–7: Select sample record',
    note:'FINDR opens the fictional history directly. There is no LCD or on-panel text menu.',
  };
  if (state.phase === 'record') {
    const [first,...later]=records[state.record-1];
    const order=state.record===1?' (newest)':state.record===7?' (oldest)':'';
    return {
      title:`Sample alarm ${state.record} of 7${order}`,
      lines:[
        `First recorded zone: ${first} (shown with a ring).`,
        later.length?`Subsequently opened zones: ${later.join(', ')} (steady).`:'No other zones opened in this record.',
      ],
      indicators:zones.map(zone=>({label:'Zone '+zone,active:zone===first||later.includes(zone),
        ...(zone===first?{pattern:'flashing'}:{})})),
      current:`Event ${state.record} · First zone ${first}`,
      note:'The ring stands in for a flashing indicator. RESET steps back through the fictional views only.',
    };
  }
  const isOpen = zone => Boolean(state.openMask & (1 << (zone - 1)));
  const open = zones.filter(isOpen);
  return {
    title: 'Veritas R8 zone indicators',
    lines: [
      open.length ? `Open demo zones: ${open.join(', ')}` : 'No demo zones open.',
      open.length
        ? 'Each lit number identifies an open zone in this exercise.'
        : 'All eight numbered zone lights are off in this exercise.',
    ],
    indicators: zones.map(zone => ({label: `Zone ${zone}`, active: isOpen(zone)})),
    current: open.length ? `Open demo zones: ${open.join(', ')}` : '',
    note: 'FINDR labels are teaching aids, not text shown by the keypad. The photo shows the cabinet; confirm the model on the cabinet label because remote keypads can look alike.',
  };
}

export const trainer = Object.freeze({
  id: 'veritas-r8',
  title: 'Texecom Veritas R8',
  category: 'Intruder',
  fascia: 'veritas-r8-led',
  scope: 'Standard Veritas R8 with the separate eight-zone LED remote. Compare open-zone indications and seven sample alarm records. This is not the R8 Plus or an LCD keypad.',
  image: 'texecom-veritas-r8.webp',
  packId: 'texecom-security',
  source: Object.freeze({
    title: 'Texecom Veritas 8 / 8Compact / R8 User Guide (INS036-5)',
    url: 'https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102941/Veritas-Compact_8_R8-User-INS036-5.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Read a recorded alarm',
      description: 'Open the sample history and press 1 for the newest record. Compare the ring on the first zone with the steady lights for later zones.',
      pdfPage: 6,
    }),
    Object.freeze({
      label: 'Identify one open zone',
      description: 'Toggle demo zone 3 and match it to the lit Zone 3 indicator.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Compare several open zones',
      description: 'Toggle demo zones 2 and 7. Clear one and check that the other numbered indicator stays lit.',
      pdfPage: 3,
    }),
    Object.freeze({
      label: 'Recognise the baseline',
      description: 'Clear all demo zones and check that none of the eight numbered indicators is lit.',
      pdfPage: 7,
    }),
  ]),
  initialState,
  press,
  view,
});
