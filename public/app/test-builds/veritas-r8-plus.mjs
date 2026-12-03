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
const roles=[{id:'unset',label:'Unset display'},{id:'user',label:'Authorised user'},{id:'engineer',label:'Engineer · recognition'}];
const isWalk=s=>['testReady','testProg','testPrefix','walk','testEnd'].includes(s.phase);
const allowed=(s,k)=>k==='walk-ready'?s.role==='user'&&!isWalk(s):
  /^walk-zone-[1-8]$/.test(k)?s.role==='user'&&s.phase==='walk':
  /^(demo-log|open-log|demo-menu|close-log|event-[1-7])$/.test(k)?s.role==='user'&&!isWalk(s):
  /^(zone-[1-8]|clear-zones)$/.test(k)?s.role!=='engineer'&&!isWalk(s):true;
const controls = Object.freeze([
  {id:'walk-ready',label:'Open authorised walk-test exercise',demo:true},
  {id:'prog-test',label:'PROG'},
  {id:'digit-0',label:'0'},
  ...zones.map(zone=>({id:'walk-zone-'+zone,label:'Trigger fictional zone '+zone,demo:true})),
  Object.freeze({id:'demo-menu',label:'Open read-only Basic Log menu',demo:true}),
  Object.freeze({id:'reset-view',label:'Reset · leave preview'}),
  ...zones.slice(0,7).map(n=>Object.freeze({id:'digit-'+n,label:String(n)})),
  Object.freeze({id: 'open-log', label: 'Open fictional log', demo: true}),
  ...records.map((_, index) => Object.freeze({
    id: `event-${index + 1}`, label: `Load demo event ${index + 1}`, demo: true, hiddenShortcut:true,
  })),
  Object.freeze({id: 'close-log', label: 'Return to demo overview', demo: true}),
]);

const initialState=(role='user')=>({role,walkMask:0,demoEvent:null,phase:'overview'});

function press(state,key){
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...initialState(role.id),coverClosed:Boolean(state.coverClosed)};
  if(!allowed(state,key))return state;
  if(key==='walk-ready')return {...state,phase:'testReady',walkMask:0,coverClosed:false};
  if(isWalk(state)){
    if(key==='cover')return {...state,coverClosed:!state.coverClosed};
    if(state.coverClosed)return state;
    if(state.phase==='testReady'&&key==='prog-test')return {...state,phase:'testProg'};
    if(state.phase==='testProg'&&key==='digit-0')return {...state,phase:'testPrefix'};
    if(state.phase==='testPrefix'&&key==='digit-6')return {...state,phase:'walk'};
    if(state.phase==='walk'&&/^walk-zone-[1-8]$/.test(key))return {...state,walkMask:state.walkMask^(1<<(Number(key.slice(-1))-1))};
    if(key==='reset-view'&&state.phase==='walk')return {...state,phase:'testEnd',walkMask:0};
    if(key==='reset-view'&&['testReady','testProg','testPrefix','testEnd'].includes(state.phase))return initialState(state.role);
    return state;
  }

  if(key==='open-log')return {...state,demoEvent:1,phase:'event'};
  if(key==='demo-menu')return {...state,demoEvent:null,phase:'menu'};
  if(key==='close-log')return initialState(state.role);
  if(key==='reset-view'){
    if(state.phase==='event'||state.phase==='select')return {...state,demoEvent:null,phase:'menu'};
    if(state.phase==='menu')return initialState(state.role);
    return state;
  }
  if(state.phase==='menu'&&key==='digit-4')return {...state,demoEvent:null,phase:'select'};
  const digit=/^digit-([1-7])$/.exec(key);
  if(state.phase==='select'&&digit)return {...state,demoEvent:Number(digit[1]),phase:'event'};
  const match=/^event-([1-7])$/.exec(key);
  return state.phase==='event'&&match?{...state,demoEvent:Number(match[1]),phase:'event'}:state;
}

function view(state) {
  if(state.role==='engineer')return {title:'Engineer · recognition',lines:['Wired system. No installer changes are simulated.'],
    indicators:zones.map(n=>({label:'Zone '+n,active:false})),current:'',note:'Choose Authorised User for the fictional walk test.'};
  if(isWalk(state)){
    const live=state.phase==='walk';
    const all=['testProg','testPrefix','testEnd'].includes(state.phase);
    const open=zones.filter(n=>state.walkMask&(1<<(n-1)));
    const title=({testReady:'Authorised · training only',testProg:'Programming menu',testPrefix:'Programming menu · 0',walk:'Walk Test',testEnd:'Programming menu · test ended'})[state.phase];
    const instruction=({testReady:'Press PROG to open the fictional test menu.',testProg:'Select 06 for the fictional walk test.',testPrefix:'Press 6.',walk:open.length?'Open demo zones: '+open.join(', '):'No demo zones open.',testEnd:'Press RESET again to return to Unset.'})[state.phase];
    return {title,lines:[instruction],current:instruction,
      indicators:zones.map(n=>({label:'Zone '+n,active:all||(live&&open.includes(n))})),
      note:'FINDR explanation only. The physical remote gives LED and sound indications, not text. No real alarms or outputs are simulated.'};
  }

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
  scope: 'R8 Plus with the eight-zone LED remote. Read the seven-event Basic Log and practise the fictional LED walk test; not the optional LCD Extended Log.',
  fascia:'veritas-r8-plus-led',
  image: 'texecom-veritas-r8-plus.webp',
  packId: 'texecom-security',
  source: Object.freeze({
    title: 'Texecom Veritas R8 Plus User Guide (INS046-8)',
    url: 'https://texecom-live.s3.eu-west-2.amazonaws.com/wp-content/uploads/2022/02/01102940/INS046-8-Veritas-R8-Plus-User-Guide.pdf',
  }),
  roles,controlAvailable:allowed,controls,
  workflows: Object.freeze([
    Object.freeze({label:'Start and clear a fictional LED walk test',description:'Open the authorised practice scenario. Press PROG and 06. Toggle a fictional zone to light its indicator. Press RESET twice to stop and return to Unset.',pdfPage:7}),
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
