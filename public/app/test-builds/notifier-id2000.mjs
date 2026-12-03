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

const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Engineer'}];
const controlAvailable=(s,key)=>key==='demo-detector'?s.screen==='walk-active'&&s.walkZone>0:s.role==='al1'?!['open-menu','open-log'].includes(key):true;
const choices = {
  test:[['0','Zone'],['1','Output'],['2','Lamps']],
  menu:[['0','Test'],['1','Dis/Enable'],['2','Log/Display'],['3','Set Clock'],['4','Configure'],['5','Alarm Count'],['6','Time of Day Override'],['7','Language']],
  display:[['0','Devices'],['1','Events'],['2','Printer Control']],
  devices:[['0','Display'],['1','Full Printer Dump']],
  type:[['0','Sensor'],['1','Module']],
};
const samples = {
  Sensor:[{id:3,zone:1,type:'Smoke',location:'Demo reception',value:24},{id:12,zone:2,type:'Heat',location:'Demo office',value:31}],
  Module:[{id:8,zone:2,type:'Monitor',location:'Demo office',value:19},{id:21,zone:4,type:'Monitor',location:'Demo workshop',value:23}],
};
const points = state => samples[state.kind].filter(p=>!state.zone || p.zone===state.zone);
function initialState(role='al2') {
  return {role,walkZone:0,walkPick:0,walkTested:false,screen:'status',fault:false,cursor:0,day:today,hour:hourNow};
}

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,screen:role.id==='al1'?'status':role.id==='al2'?'menu':'service-ref',pick:role.id==='al2'?0:2};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-normal'||key==='demo-fault')return {...initialState(state.role),fault:key==='demo-fault',walkZone:state.walkZone,walkTested:state.walkTested};
  if (key === 'open-menu') return {...state,screen:'menu',pick:2};
  const digit = /^digit-([0-9])$/.exec(key)?.[1];
  if(state.screen==='status'&&state.role==='al1')return state;
  if(state.screen==='service-ref'&&key==='back')return {...state,role:'al2',screen:'menu',pick:2};
  if(state.screen==='walk-entry'){
    if(digit)return {...state,input:(state.input+digit).slice(0,2)};
    if(key==='back')return {...state,screen:'test',pick:0};
    if(key==='select'&&[1,2,3,4].includes(Number(state.input)))return {...state,screen:'walk-confirm',walkPick:Number(state.input)};
    return state;
  }
  if(state.screen==='walk-confirm'){
    if(key==='back')return {...state,screen:'walk-entry'};
    if(key==='select')return {...state,screen:'walk-active',walkZone:state.walkPick,walkTested:false};
  }
  if(state.screen==='walk-active'){
    if(key==='back')return {...state,screen:'menu',pick:0};
    if(key==='demo-detector')return {...state,walkTested:true};
    return state;
  }
  if(state.screen==='walk-cancel'){
    if(key==='back')return {...state,screen:'walk-active'};
    if(key==='select')return {...state,screen:'status',walkZone:0,walkTested:false};
  }
  const options=choices[state.screen];
  if (options) {
    if(key==='up'||key==='down') return {...state,pick:cap((state.pick||0)+(key==='up'?-1:1),options.length-1)};
    const selected=digit ?? (key==='select'?options[state.pick||0][0]:null);
    if(key==='back') return {...state,screen:({menu:'status',test:'menu',display:'menu',devices:'display',type:'devices'})[state.screen],pick:({display:2})[state.screen]||0};
    const next=({menu:{0:'test',2:'display',5:'counter'},test:{0:state.walkZone?'walk-cancel':'walk-entry'},display:{0:'devices',1:'log'},devices:{0:'type'},type:{0:'zone',1:'zone'}})[state.screen][selected];
    if(next) return {...state,screen:next,pick:0,cursor:next==='log'?log(state).length-1:0,input:'',
      kind:state.screen==='type'?(selected==='0'?'Sensor':'Module'):state.kind};
    const index=options.findIndex(([id])=>id===selected);
    return index<0?state:{...state,pick:index};
  }
  if(state.screen==='status'&&digit==='2') return {...state,screen:'display',pick:0};
  if(state.screen==='status'&&digit==='5') return {...state,screen:'counter'};
  if(state.screen==='status'&&(key==='select'||key==='back')) return {...state,screen:'menu',pick:2};
  if(state.screen==='counter') return key==='back'||key==='select'?{...state,screen:'status'}:state;
  if(state.screen==='zone'){
    if(digit) return {...state,input:(state.input+digit).slice(0,2)};
    if(key==='back') return {...state,screen:'type',pick:0};
    if(key==='select') return {...state,screen:'point',zone:Number(state.input),cursor:-1,input:''};
    return state;
  }
  if(['point','location','reading'].includes(state.screen)){
    const list=points(state);
    if(key==='back') return {...state,screen:'status'};
    if(!list.length) return state;
    if(state.screen==='point'&&digit) return {...state,input:(state.input+digit).slice(0,3)};
    if(key==='up'||key==='down') return {...state,screen:state.screen==='reading'?'reading':'point',input:'',
      cursor:state.cursor<0?0:cap(state.cursor+(key==='up'?1:-1),list.length-1)};
    if(key==='select'&&state.screen==='point'&&state.input){
      const n=Number(state.input);
      const closest=list.reduce((best,item,i)=>Math.abs(item.id-n)<Math.abs(list[best].id-n)?i:best,0);
      return {...state,cursor:closest,input:''};
    }
    if(key==='select'&&state.screen==='point') return {...state,screen:'location',cursor:Math.max(0,state.cursor)};
    if(key==='select'&&state.screen==='location') return {...state,screen:'reading'};
    return state;
  }
  // FINDR can also open the sample log directly. No credential entry is simulated.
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
    {label:'Power',active:true,color:'green'},
    {label:'Fault',active:state.fault,color:'amber'},
    {label:'Zone 4 fault / disable / test',active:state.fault||state.walkZone===4,color:'amber'},
    ...Array.from({length:3},(_,i)=>({label:'Zone '+(i+1)+' fault / disable / test',active:state.walkZone===i+1,color:'amber'})),
    {label:'Fire',active:false},
    {label:'Test',active:state.walkZone>0,color:'amber'},
  ];

  const walkViews={
    'service-ref':['Engineer access',['Configuration is recognition only. Choose User to practise the walk test.']],
    'walk-entry':['TEST MODE',['Enter ZONE no.: '+state.input,'✓ to select']],
    'walk-confirm':['TEST ZONE '+state.walkPick,['Confirm (✓/X)?']],
    'walk-active':['ZONE '+state.walkZone+' IN TEST',[state.walkTested?'Demo detector tested.':'Trigger a fictional detector.','× opens top-level menu']],
    'walk-cancel':['CANCEL TEST MODE',['Confirm (✓/X)?']],
  };
  if(walkViews[state.screen]){const [title,lines]=walkViews[state.screen];return {title,lines:[title,lines.join(" · ")],indicators,selectedRow:1,current:lines[0],
    note:state.screen==='walk-active'?'To end: ×, 0 Test, 0 Zone, ✓ confirm. This is an offline, silent exercise.':'Demo only. No safety outputs or equipment are operated.'};}
  if(choices[state.screen]){
    const group=choices[state.screen];
    const selected=group[state.pick||0];
    return {title:({menu:'Top-level key list',test:'TEST',display:'Log/Display',devices:'Devices',type:'Display device type'})[state.screen],
      indicators,choices:group,pick:state.pick||0,current:selected.join(' = '),
      lines:group.map(pair=>pair.join('=')),note:'Number keys open the documented read-only choices. Arrows and the highlight are FINDR training aids. Other options are recognition only.'};
  }
  if(state.screen==='counter') return {title:'Alarm Count',indicators,lines:['ALARM COUNT','3 · fictional installation'],selectedRow:1,current:'Fictional alarm count: 3',note:'Read-only count. No reset or changes are available.'};
  if(state.screen==='zone') return {title:'Choose zone',indicators,lines:['Choose from ZONE no. (0 = ALL)?',state.input||'0'],selectedRow:1,current:'Zone '+(state.input||'0 (all)'),note:'Enter a fictional zone or press ✓ for all zones.'};
  if(['point','location','reading'].includes(state.screen)){
    const list=points(state);
    const p=list[state.cursor];
    const head=p?(state.kind==='Sensor'?'Sens.':'Mod.')+' '+p.id+' Zone '+p.zone+' '+p.type:'LOG/DISPLAY Device: Please select';
    const detail=!list.length?'No sample devices in this zone':state.input?state.kind+' no. '+state.input:
      state.screen==='reading'?'NOT LOGGED ...present value '+p.value+'%':p?p.location:'Use ↑ ↓ to step up/down, ✓ to select';
    return {title:'Device display',indicators,lines:[state.input?'LOG/DISPLAY Device: Please select':head,detail],
      selectedRow:1,current:detail,note:'Fictional values only. Use arrows or enter a sample device number. ✓ selects then opens its reading. Logging and LED pulsing are not simulated.'};
  }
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
      field:state.screen,day,time,current:(state.screen==='date'?'Date '+day:'Time '+time),
      note:state.screen === 'date'
        ? '▲ or ▼ changes the date in one-day steps. ✓ moves to the time field; × cancels.'
        : '▲ or ▼ changes the hour. ✓ shows the first event after that time; × cancels.',
    };
  }

  const event = log(state)[state.cursor];
  return {
    title:'Event log',indicators, selectedRow:1,current:event?event.description+' · '+event.location:'No matching sample event',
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
  scope:'ID2000 Series · Issue 4 operating manual · UK fascia · read-only reports and authorised fictional zone walk test',
  fascia:'id2000',
  image:'notifier-id2000.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER 997-434-000-4 Issue 4 (May 2010)',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID2000-Fire-Control-Panel-User-Manual.pdf',
  },
  roles,controlAvailable,
  controls:[
    {id:'demo-detector',label:'Trigger fictional detector',demo:true},
    {id:'up',label:'▲ Up'},
    {id:'down',label:'▼ Down'},
    {id:'select',label:'✓ Confirm'},
    {id:'back',label:'× Back'},
    {id:'open-log',label:'Open sample log',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
    {id:'open-menu',label:'Open top-level demo',demo:true},
  ],
  workflows:[
    {label:'Recognise status indicators',description:'Compare power and fault indicators on an ID2000 panel.',pdfPage:6},
    {label:'Read the fault display',description:'Load a fictional fault and compare the panel and zone indicators with the text display.',pdfPage:9},
    {label:'Scroll historical events',description:'Open the fictional event log via the FINDR shortcut, then step through events with the panel arrows.',pdfPage:39},
    {label:'Browse sensor and module values',description:'Press 2 → 0 → 0 on the panel, then choose the device type and a sample zone.',pdfPage:33},
    {label:'Read the alarm count',description:'Press 5 from the top-level screen to read the fictional installation total.',pdfPage:11},
    {label:'Start and end a fictional zone walk test',description:'In User mode, select 0 Test then 0 Zone, enter a demo zone and confirm. To end, press × then 0 Test, 0 Zone and confirm CANCEL TEST MODE.',pdfPage:21},
    {label:'Find a point in time',description:'Use ✓ to enter date search, choose the date and hour, and find the first sample event after that time.',pdfPage:39},
  ],
  initialState,press,view,
};
