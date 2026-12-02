// Morley-IAS DX ConneXion User Manual 996-202-600-3, Rev. 03 (November 2015).
// Displays and inputs are fictional. No live access or configuration is modeled.
const demoFaults = [
  {time:'10:42', zone:'1', location:'Demo east lobby', device:'OPT · L1 A008'},
  {time:'11:16', zone:'3', location:'Demo workshop', device:'MLT · L1 A021'},
];
const archivedEvents = [
  {time:'09:52',name:'Device level fault cleared',location:'Demo store · Zone 2'},
  {time:'09:20',name:'Device level fault',location:'Demo store · Zone 2'},
];
const eventLog = state => state.fault ? [
  ...[...demoFaults].reverse().map(fault=>({...fault,name:'Device level fault'})),
  ...archivedEvents,
] : archivedEvents;

function initialState() {
  return {screen:'status',fault:false,cursor:0,choice:0};
}

function press(state,key) {
  if (key === 'demo-normal') return initialState();
  if (key === 'demo-fault') return {...initialState(),fault:true,cursor:demoFaults.length-1};
  if (key === 'open-view') return {...state,screen:'view',choice:0};
  if (key === 'back') {
    if (state.screen==='log' || state.screen==='faults') return {...state,screen:'view'};
    if (state.screen==='view') return {...state,screen:'status',cursor:state.fault?demoFaults.length-1:0};
    return state;
  }
  if (state.screen === 'view') {
    if (key === 'two' || (key === 'select' && state.choice === 0)) return {...state,screen:'log',cursor:0,choice:0};
    if (key === 'three' || (key === 'select' && state.choice === 1)) return {...state,screen:'faults',cursor:0,choice:1};
    if (key === 'up') return {...state,choice:0};
    if (key === 'down') return {...state,choice:1};
    return state;
  }
  if (key !== 'up' && key !== 'down') return state;
  const length = state.screen === 'log' ? eventLog(state).length : state.fault ? demoFaults.length : 0;
  if (length === 0) return state;
  const cursor = Math.max(0,Math.min(length-1,state.cursor+(key==='up'?-1:1)));
  return {...state,cursor};
}

function view(state) {
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'yellow'},
  ];
  if (state.screen === 'view') {
    return {
      title:'View Menu',indicators,
      lines:[(state.choice===0?'▶ ':'')+'2: Log',(state.choice===1?'▶ ':'')+'3: Faults'],
      note:'Open 2: Log or 3: Faults directly, or highlight one with ▲/▼ and press OK. Other View options are not simulated.',
    };
  }
  if (state.screen === 'log') {
    const list = eventLog(state), entry = list[state.cursor];
    return {
      title:'Event Log',indicators,
      lines:[String(state.cursor+1).padStart(3,'0')+'/'+list.length+'   20-Nov '+entry.time,entry.name,entry.location],
      note:'Entry 001 is the newest. ▲/▼ review the sample entries. Back returns to the View menu.',
    };
  }
  if (!state.fault) {
    if (state.screen === 'faults') return {
      title:'View Faults',indicators,
      lines:['No faults present'],
      note:'Back returns to the View menu.',
    };
    return {
      title:'Status Normal',indicators,
      lines:['Morley-IAS · DX ConneXion','Training panel   20-Nov 11:30'],
      note:'Power is on and no faults are present. The date and time are fictional.',
    };
  }
  const fault = demoFaults[state.cursor];
  return {
    title:state.screen==='faults'?'View Faults':'Fault summary',indicators,
    lines:['Fault '+(state.cursor+1)+'/'+demoFaults.length+'  at '+fault.time,
      'Zone '+fault.zone+' · '+fault.location,fault.device+' · Device level fault'],
    note:state.screen==='faults'
      ? 'View Faults starts at the first active fault. ▲/▼ review the sample list; Back returns to View.'
      : 'The panel status display initially shows the latest active fault. Use ▲/▼ to inspect the other sample fault.',
  };
}

export const trainer = {
  id:'morley-dx-connexion',title:'Morley-IAS DX ConneXion',category:'Fire',
  scope:'DXc series · manual Rev. 03, software v1.18 or later · read-only faults and event history',
  image:'morley-ias-dx-connexion.webp',packId:'morley-ias-fire',
  source:{
    title:'Morley-IAS DX ConneXion User Manual · 996-202-600-3 Rev. 03',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Morley-IAS-DX-ConneXion-Fire-Control-Panel-User-Guide.pdf',
  },
  controls:[
    {id:'up',label:'▲ Up'}, {id:'down',label:'▼ Down'}, {id:'select',label:'OK'},
    {id:'two',label:'2'}, {id:'three',label:'3'}, {id:'back',label:'↵ Back'},
    {id:'open-view',label:'Open sample View menu',demo:true},
    {id:'demo-fault',label:'Load two sample faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise Power and Fault indicators',description:'Compare the green Power lamp and yellow Fault lamp in fictional states.',pdfPage:7},
    {label:'Read the latest fault',description:'Load two sample faults. The latest appears first on the status display; use the arrows to review the other fault.',pdfPage:13},
    {label:'Browse the Event Log',description:'Open the sample View menu and select 2: Log. Entry 001 is the most recent event.',pdfPage:26},
    {label:'Review active faults',description:'Select 3: Faults in the sample View menu. Review current faults or see that no faults are present in the normal scenario.',pdfPage:26},
  ],
  initialState,press,view,
};
