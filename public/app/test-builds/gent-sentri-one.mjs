// SenTRI ONE Operating Instructions, Gent by Honeywell, 4188-978 Issue 1 (04-10).
// Fictional display only. The supported menus view records; they never change them.
const pointFaults = [
  {time:'11:16:20',event:'Device lost',device:'Device 023 · Loop 01',zone:'Zone 4 · Demo workshop'},
  {time:'10:42:01',event:'Device lost',device:'Device 008 · Loop 01',zone:'Zone 2 · Demo lobby'},
];
const archived = [
  {time:'09:52:41',event:'Device fault cleared',device:'Device 014 · Loop 01',zone:'Zone 3 · Demo store'},
  {time:'09:20:31',event:'Device lost',device:'Device 014 · Loop 01',zone:'Zone 3 · Demo store'},
];
const isLog = screen => screen==='historic-log' || screen==='fault-log';
const records = state => state.screen==='fault-log' || state.screen==='status'
  ? (state.fault?pointFaults:[])
  : (state.fault?[...pointFaults,...archived]:archived);
const backTargets = {
  logs:'menu',
  'active-kind':'logs',
  'historic-view':'logs',
  'fault-view':'active-kind',
};

function initialState() {
  return {screen:'status',fault:false,type:'active',active:'fire',cursor:0};
}

function press(state,key) {
  if (key==='demo-normal') return initialState();
  if (key==='demo-fault') return {...initialState(),fault:true};
  if (key==='menu-select') {
    if (state.screen==='status') return {...state,screen:'menu',cursor:0};
    if (state.screen==='menu') return {...state,screen:'logs'};
    if (state.screen==='logs') return {...state,screen:state.type==='historic'?'historic-view':'active-kind'};
    if (state.screen==='active-kind' && state.active==='fault') return {...state,screen:'fault-view'};
    if (state.screen==='historic-view') return {...state,screen:'historic-log',cursor:0};
    if (state.screen==='fault-view') return {...state,screen:'fault-log',cursor:0};
  }
  if (key==='cycle' && state.screen==='logs') {
    return {...state,type:state.type==='active'?'historic':'active'};
  }
  if (key==='cycle' && state.screen==='active-kind') {
    const options=['fire','fault','disablement'];
    return {...state,active:options[(options.indexOf(state.active)+1)%options.length]};
  }
  if (key==='quit') {
    if (isLog(state.screen)) return {...state,screen:'menu',cursor:0};
    const target = backTargets[state.screen];
    if (target) return {...state,screen:target};
    if (state.screen==='menu') return {...state,screen:'status',cursor:0};
  }
  if ((key==='plus' || key==='minus') && (isLog(state.screen) || state.screen==='status')) {
    const range = records(state).length;
    if (range===0) return state;
    const cursor = Math.max(0,Math.min(range-1,state.cursor+(key==='plus'?1:-1)));
    return {...state,cursor};
  }
  return state;
}

function view(state) {
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Common Fault',active:state.fault,color:'amber'},
    {label:'Common Fire',active:false,color:'red'},
  ];
  const legend = state.screen==='status' ? ['Menu',''] : isLog(state.screen) ? ['','Quit'] : ['Select','Back'];
  const frame = (title,lines,note) => {
    const selected = lines.findIndex(line=>line.startsWith('▶ '));
    return {title,lines:lines.map(line=>line.replace(/^▶ /,'')),note,indicators,legend,
      selectedRow:selected<0?null:selected,current:selected<0?'':lines[selected].slice(2)};
  };
  switch (state.screen) {
    case 'menu':
      return frame('Menu',['▶ Logs'],'Press the left soft key (Select). This study build contains the read-only Logs menu only.');
    case 'logs':
      return frame('Logs',[(state.type==='active'?'▶ ':'')+'Active >',(state.type==='historic'?'▶ ':'')+'Historic >'],
        'Use the cycle key to switch between Active and Historic. Select to continue; Back returns to Menu.');
    case 'active-kind':
      return frame('Active',['Fire >','Fault >','Disablement >'].map((label,i)=>
        (['fire','fault','disablement'][i]===state.active?'▶ ':'')+label),
        'Use the circular-arrow key to highlight Fault. Fire and Disablement are for recognition only in this build.');
    case 'historic-view':
    case 'fault-view':
      return frame(state.screen==='historic-view'?'Historic Events':'Active Fault Events',['▶ View'],
        'Select View. No printer is connected to this fictional panel.');
    case 'historic-log':
    case 'fault-log': {
      const entries = records(state);
      const title = (state.screen==='historic-log'?'Event Log':'Fault Log')+' ('+entries.length+')';
      if (entries.length===0) return frame(title,['No active fault events'],'Quit returns to Menu.');
      const line = entries[state.cursor];
      return frame(title,[(state.cursor+1)+':   20-Nov '+line.time,line.event,line.device,line.zone],
        'Use + / − to review the fictional entries. Entry 1 is the most recent in the Historic log. Quit returns to Menu.');
    }
    default: {
      if (!state.fault) return frame('Normal status',['SenTRI Fire Alarm System','Training panel · 20-Nov 11:30'],
        'Power is present and the training panel has no current faults. Press Menu to view sample history.');
      const line = pointFaults[state.cursor];
      return frame('Fault status',['FAULT:2   DISABLE:0   TEST:0',state.cursor===0?'LATEST FAULT':'EARLIER FAULT',
        line.event+' · 20-Nov '+line.time,line.device,line.zone],
        'Two fictional faults are present. Use + / − to see the other one. The buzzer is not reproduced.');
    }
  }
}

export const trainer = {
  id:'gent-sentri-one',title:'Gent SenTRI ONE',category:'Fire',
  scope:'SenTRI ONE control panel with five-key navigation · 4188-978 Issue 1 · read-only status and log review',
  image:'gent-sentri-one.webp',packId:'gent-fire',fascia:'gent-sentri-one',
  video:{title:'SMS SenTRI ONE panel demonstration',url:'https://www.youtube.com/watch?v=g8cF2DxAQus'},
  source:{
    title:'Gent by Honeywell SenTRI ONE Operating Instructions · 4188-978 Issue 1 (04-10)',
    url:'https://www.bacsecurity.com/wp-content/uploads/2020/10/SENTRI-ONE-Fire-Panel-User-Manual.pdf',
  },
  controls:[
    {id:'menu-select',label:'Menu / Select'},
    {id:'minus',label:'−'},
    {id:'cycle',label:'⟳ Next option'},
    {id:'plus',label:'+'},
    {id:'quit',label:'Back / Quit'},
    {id:'demo-fault',label:'Load two device faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Identify the front panel',description:'Compare the reproduced front and the Power, Fire and Fault indicators in the operating instructions.',pdfPage:6},
    {label:'Read active fault status',description:'Load two fictional device faults and use the + / − keys to review their display details.',pdfPage:15},
    {label:'View Historic Events',description:'Open Menu, select Logs, cycle to Historic, and select View. Entry 1 is the newest sample event.',pdfPage:19},
    {label:'View Active Fault Events',description:'In Logs select Active, then Fault, then View. A normal scenario contains no active fault entries.',pdfPage:20},
  ],
  initialState,press,view,
};
