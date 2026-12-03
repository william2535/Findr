// SenTRI ONE Operating Instructions, Gent by Honeywell, 4188-978 Issue 1 (04-10).
// Fictional display and saved zone test fixture only. No hardware or access codes.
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
const roles=[
  {id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Customer'},{id:'al3',label:'Level 3 · Engineer'},{id:'al4',label:'Level 4 · Maintenance'},
];
const options=['Logs','User','Settings','Engineering'];
const userOptions=['System','Zones','Alarms','Loop'];
const activeTest=(s,z)=>s.zoneTests.includes(z);
const controlAvailable=(s,k)=>k==='demo-sentri-detector'?s.screen==='zone-form'&&activeTest(s,s.zone)&&!s.tested.includes(s.zone):true;
const backTargets = {
  user:'menu','zone-form':'user',
  logs:'menu',
  'active-kind':'logs',
  'historic-view':'logs',
  'fault-view':'active-kind',
};

function initialState(role='al2') {
  return {role,zone:1,field:0,testDraft:false,zoneTests:[],tested:[],userOption:0,menuOption:0,screen:'status',fault:false,type:'active',active:'fire',cursor:0};
}

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,screen:role.id==='al2'?'menu':role.id==='al1'?'status':'reference',menuOption:0};
  if (key==='demo-normal'||key==='demo-fault') return {...initialState(state.role),fault:key==='demo-fault',zoneTests:state.zoneTests,tested:state.tested};
  if(!controlAvailable(state,key))return state;
  if(state.screen==='zone-form'&&state.role==='al2'){
    if(key==='demo-sentri-detector')return {...state,tested:[...state.tested,state.zone]};
    if(key==='cycle')return {...state,field:(state.field+1)%3};
    if(key==='plus'||key==='minus'){
      if(state.field===0){
        const zone=3-state.zone;
        return {...state,zone,testDraft:activeTest(state,zone)};
      }
      if(state.field===2)return {...state,testDraft:!state.testDraft};
      return state;
    }
    if(key==='menu-select'){
      const zoneTests=state.testDraft?[...new Set([...state.zoneTests,state.zone])]:state.zoneTests.filter(n=>n!==state.zone);
      const tested=state.testDraft?state.tested:state.tested.filter(n=>n!==state.zone);
      return {...state,zoneTests,tested,screen:'user'};
    }
  }
  if (key==='menu-select') {
    if (state.screen==='status'&&state.role==='al2') return {...state,screen:'menu',cursor:0,menuOption:0};
    if (state.screen==='menu'&&state.role==='al2'){
      if(state.menuOption===0)return {...state,screen:'logs'};
      if(state.menuOption===1)return {...state,screen:'user',userOption:0};
      return state;
    }
    if(state.screen==='user'&&state.role==='al2'&&state.userOption===1)return {...state,screen:'zone-form',field:0,testDraft:activeTest(state,state.zone)};
    if (state.screen==='logs') return {...state,screen:state.type==='historic'?'historic-view':'active-kind'};
    if (state.screen==='active-kind' && state.active==='fault') return {...state,screen:'fault-view'};
    if (state.screen==='historic-view') return {...state,screen:'historic-log',cursor:0};
    if (state.screen==='fault-view') return {...state,screen:'fault-log',cursor:0};
  }
  if(key==='cycle'&&state.screen==='menu')return {...state,menuOption:(state.menuOption+1)%options.length};
  if(key==='cycle'&&state.screen==='user')return {...state,userOption:(state.userOption+1)%userOptions.length};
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
    {label:'Test',active:state.zoneTests.length>0,color:'amber'},
    {label:'Power',active:true,color:'green'},
    {label:'Common Fault',active:state.fault,color:'amber'},
    {label:'Common Fire',active:false,color:'red'},
  ];
  const legend = state.role==='al3'||state.role==='al4'?['','']:state.screen==='status' ? [state.role==='al2'?'Menu':'',''] : state.screen==='zone-form'?['Save','Quit']:isLog(state.screen) ? ['','Quit'] : ['Select','Back'];
  const frame = (title,lines,note) => {
    const selected = lines.findIndex(line=>line.startsWith('▶ '));
    return {title,lines:lines.map(line=>line.replace(/^▶ /,'')),note,indicators,legend,
      selectedRow:selected<0?null:selected,current:selected<0?'':lines[selected].slice(2)};
  };
  if(state.role==='al3'||state.role==='al4')return frame(state.role==='al3'?'Panel in Engineering Mode':'Panel in Maintenance Mode',
    ['Mode identification only.'], 'The exact installer workflows are not included in this manual. Choose Customer mode for fictional walk testing.');
  switch (state.screen) {
    case 'menu':
      return frame('Menu',options.map((label,i)=>(i===state.menuOption?'▶ ':'')+label),'Use the cycle key to highlight Logs or User. Other menu images are for recognition only.');
    case 'user':
      return frame('User',userOptions.map((label,i)=>(i===state.userOption?'▶ ':'')+label),'Highlight Zones and press Select to open the fictional zone form.');
    case 'zone-form': {
      const rows=['Zone: [ '+state.zone+' ]','Status: [ ENABLED ]','Test: [ '+(state.testDraft?'YES':'NO')+' ]'];
      return frame('Zone',rows.map((label,i)=>(i===state.field?'▶ ':'')+label),
        state.tested.includes(state.zone)?'Fictional detector tested. Set Test to NO and Save to clear this exercise.':'Cycle changes the field. − / + chooses a zone or sets Test. Save applies the fictional change; Quit discards edits.');
    }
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
      return frame('Fault status',['FAULT:2   DISABLE:0   TEST:'+state.zoneTests.length,state.cursor===0?'LATEST FAULT':'EARLIER FAULT',
        line.event+' · 20-Nov '+line.time,line.device,line.zone],
        'Two fictional faults are present. Use + / − to see the other one. The buzzer is not reproduced.');
    }
  }
}

export const trainer = {
  id:'gent-sentri-one',title:'Gent SenTRI ONE',category:'Fire',
  scope:'SenTRI ONE control panel with five-key navigation · 4188-978 Issue 1 · Customer zone walk tests and read-only status and log review',
  image:'gent-sentri-one.webp',packId:'gent-fire',fascia:'gent-sentri-one',
  video:{title:'SMS SenTRI ONE panel demonstration',url:'https://www.youtube.com/watch?v=g8cF2DxAQus'},
  source:{
    title:'Gent by Honeywell SenTRI ONE Operating Instructions · 4188-978 Issue 1 (04-10)',
    url:'https://www.bacsecurity.com/wp-content/uploads/2020/10/SENTRI-ONE-Fire-Panel-User-Manual.pdf',
  },
  roles,controlAvailable,
  controls:[
    {id:'demo-sentri-detector',label:'Trigger this fictional test detector',demo:true},
    {id:'menu-select',label:'Menu / Select'},
    {id:'minus',label:'−'},
    {id:'cycle',label:'⟳ Next option'},
    {id:'plus',label:'+'},
    {id:'quit',label:'Back / Quit'},
    {id:'demo-fault',label:'Load two device faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Practise one fictional zone test',description:'Choose Customer mode. Select User then Zones, move to Test and select YES. Save to start. Reopen the same fictional zone and save Test NO to end. The Status field is recognition only.',pdfPage:21},
    {label:'Identify the front panel',description:'Compare the reproduced front and the Power, Fire and Fault indicators in the operating instructions.',pdfPage:6},
    {label:'Read active fault status',description:'Load two fictional device faults and use the + / − keys to review their display details.',pdfPage:15},
    {label:'View Historic Events',description:'Open Menu, select Logs, cycle to Historic, and select View. Entry 1 is the newest sample event.',pdfPage:19},
    {label:'View Active Fault Events',description:'In Logs select Active, then Fault, then View. A normal scenario contains no active fault entries.',pdfPage:20},
  ],
  initialState,press,view,
};
