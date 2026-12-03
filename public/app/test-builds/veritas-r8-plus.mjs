// Texecom INS046-8 §§ To Display Log Events, PDF pp. 6–7.
// Read-only LED history from an already-open fictional menu. No acceptance of access codes.
const records = Object.freeze([
  Object.freeze([6, 2, 8]),
  Object.freeze([2]),
  Object.freeze([1, 4]),
  Object.freeze([3, 4, 5]),
  Object.freeze([5]),
  Object.freeze([8, 7]),
  Object.freeze([7, 6, 1]),
]);
const zones = Object.freeze([1, 2, 3, 4, 5, 6, 7, 8]);
const controls = Object.freeze([
  Object.freeze({id:'demo-menu',label:'Open read-only Basic Log menu',demo:true}),
  Object.freeze({id:'reset-view',label:'Reset · leave preview'}),
  ...zones.slice(0,7).map(n=>Object.freeze({id:'digit-'+n,label:String(n)})),
  Object.freeze({id: 'open-log', label: 'Open fictional log', demo: true}),
  ...records.map((_, index) => Object.freeze({
    id: `event-${index + 1}`, label: `Load demo event ${index + 1}`, demo: true, hiddenShortcut:true,
  })),
  Object.freeze({id: 'close-log', label: 'Return to demo overview', demo: true}),
]);

const initialState=()=>({demoEvent:null,phase:'overview'});

function press(state,key){
  if(key==='open-log')return {demoEvent:1,phase:'event'};
  if(key==='demo-menu')return {demoEvent:null,phase:'menu'};
  if(key==='close-log')return initialState();
  if(key==='reset-view'){
    if(state.phase==='event'||state.phase==='select')return {demoEvent:null,phase:'menu'};
    if(state.phase==='menu')return initialState();
    return state;
  }
  if(state.phase==='menu'&&key==='digit-4')return {demoEvent:null,phase:'select'};
  const digit=/^digit-([1-7])$/.exec(key);
  if(state.phase==='select'&&digit)return {demoEvent:Number(digit[1]),phase:'event'};
  const match=/^event-([1-7])$/.exec(key);
  return state.phase==='event'&&match?{demoEvent:Number(match[1]),phase:'event'}:state;
}

function view(state) {
  const note='No codes, actuation or live panel. A ring represents the flashing first zone without animation; subsequent zones remain steady.';
  if(state.demoEvent===null){
    const menu=state.phase==='menu', select=state.phase==='select';
    return {title:menu?'Basic Log menu':select?'Select a sample record':'Fictional event replay',
      lines:[menu?'Choose 4 to open the fictional Basic Log.':select?'Select 1–7, newest to oldest.':'Open the fictional log to compare the zone indicators in seven sample records.'],
      indicators:zones.map(zone=>({label:'Zone '+zone,active:menu||select})),
      current:menu?'4: Basic Log':select?'1–7: Select sample record':'',note};
  }
  const [first, ...later] = records[state.demoEvent - 1];
  const order = state.demoEvent === 1 ? ' (newest)' : state.demoEvent === 7 ? ' (oldest)' : '';
  return {
    title: `Demo event ${state.demoEvent} of 7${order}`,
    lines: [
      `First recorded zone: ${first} (flashing).`,
      later.length ? `Subsequently opened zones: ${later.join(', ')} (steady).` : 'No other zones opened in this record.',
    ],
    indicators: zones.map(zone => ({
      label: zone === first ? `Zone ${zone} (flash)` : later.includes(zone) ? `Zone ${zone} (steady)` : `Zone ${zone}`,
      active: zone === first || later.includes(zone),
    })),
    current:'Event '+state.demoEvent+' · First zone '+first,
    note,
  };
}

export const trainer = Object.freeze({
  id: 'veritas-r8-plus',
  title: 'Texecom Veritas R8 Plus',
  category: 'Intruder',
  scope: 'R8 Plus with the eight-zone LED remote. Read the seven-event Basic Log; not the optional LCD Extended Log.',
  fascia:'veritas-r8-plus-led',
  image: 'texecom-veritas-r8-plus.webp',
  packId: 'texecom-security',
  source: Object.freeze({
    title: 'Texecom Veritas R8 Plus User Guide (INS046-8)',
    url: 'https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102940/INS046-8-Veritas-R8-Plus-User-Guide.pdf',
  }),
  controls,
  workflows: Object.freeze([
    Object.freeze({
      label: 'Identify the first recorded zone',
      description: 'Open the fictional log. Compare the indicator marked flashing with the steady indicators.',
      pdfPage: 6,
    }),
    Object.freeze({
      label: 'Recognise a single-zone event',
      description: 'Load demo event 2 and check that only one numbered light is active.',
      pdfPage: 6,
    }),
    Object.freeze({
      label: 'Compare newest with oldest',
      description: 'Load demo events 1 and 7 and compare their stored indicators. Return to the demo overview when finished.',
      pdfPage: 7,
    }),
  ]),
  initialState,
  press,
  view,
});
