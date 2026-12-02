// NOTIFIER ID3000 Series Operating Manual, 997-505-000-3 Issue 3 (October 2007).
// The events, clock readings and matches below are fictional. This model has no I/O.
const fixtures = [
  {number:88, day:'17-Nov', time:'15:02', text:'System normal', location:'Demonstration panel'},
  {number:89, day:'18-Nov', time:'10:05', text:'Point fault', location:'Demo archive room · Zone 2'},
  {number:90, day:'18-Nov', time:'10:26', text:'Point fault cleared', location:'Demo archive room · Zone 2'},
  {number:91, day:'18-Nov', time:'16:12', text:'System normal', location:'Demonstration panel'},
  {number:92, day:'20-Nov', time:'08:12', text:'Point fault', location:'Demo workshop · Zone 4'},
];

// Menu labels and button behaviour: PDF pp. 33–35, 53–54, 59, and 62.
// No printer is fitted in this fictional configuration.
const userMenu = ['Test','Disable/enable','Log/display/print menu','Set clock',
  'View Alarm Count','Enter Level 3 Passcode','Set Language'];
const logMenu = ['Log/display device data','Print device data','Display/print event log'];
const deviceTypes = ['SENSOR','MODULE'];
const zones = ['ALL ZONES','2: Archive room','4: Workshop'];
const devices = [
  {type:0,zone:1,code:'L1 S02',name:'Archive smoke',value:22},
  {type:0,zone:2,code:'L1 S04',name:'Workshop smoke',value:31},
  {type:1,zone:2,code:'L1 M01',name:'Workshop input',value:15},
];
const modes = ['Event number', 'Date', 'Time'];
const grouped = event => event.day + ' ' + event.time.slice(0,2);
const lastIndex = events => events.length - 1;

function step(events, index, direction, mode) {
  if (mode === 0) return Math.max(0, Math.min(lastIndex(events), index + direction));
  const groupBy = mode === 1 ? event => event.day : grouped;
  const current = groupBy(events[index]);
  for (let i = index + direction; i >= 0 && i <= lastIndex(events); i += direction) {
    if (groupBy(events[i]) !== current) return events.findIndex(event => groupBy(event) === groupBy(events[i]));
  }
  return index;
}

function initialState() {
  return {screen:'status', fault:false, index:0, mode:0, menuIndex:0, logMenuIndex:0, source:'status', deviceType:0, zoneIndex:0, deviceIndex:0, detail:false};
}

function eventsFor(state) {
  return state.fault ? fixtures : fixtures.slice(0,-1);
}

const panelLamps = [
  ['Fire','red'], ['Fault','amber'], ['Pre-alarm','amber'], ['System fault','amber'],
  ['Sounder fault/disabled','amber'], ['Fire O/P fault/disabled','amber'], ['Fire O/P active','red'],
  ['Disablement','amber'], ['Test','amber'], ['Power','green'], ['Day mode','amber'],
  ['Delays active','amber'], ['Technical alarm','amber'],
];
const listMenu = {
  user:[userMenu,'menuIndex','User Menu'],
  'log-menu':[logMenu,'logMenuIndex','Log/display/print menu'],
  'device-types':[deviceTypes,'deviceType','Log/display device data'],
  zones:[zones,'zoneIndex','Display device in zone'],
};
const devicesFor = s => devices.filter(d=>d.type===s.deviceType && (!s.zoneIndex || d.zone===s.zoneIndex));
const menus = s => listMenu[s.screen] || (s.screen==='devices'
  ? [devicesFor(s).map(d=>d.code + ': ' + d.name),'deviceIndex','Log/display device data'] : null);
const goLog = (s,source) => ({...s,screen:'log',source,index:lastIndex(eventsFor(s)),mode:0});
const prev = (s,screen) => ({...s,screen,detail:false,reference:false});

function press(state,key) {
  if (key === 'demo-fault') return {...initialState(), fault:true};
  if (key === 'demo-normal') return initialState();
  if (key === 'open-log') return goLog(state,'status');
  const screen = state.screen;
  if (key === 'change-tabs') {
    if (screen==='status') return prev(state,'user');
    if (screen==='user') return prev(state,'status');
    return state;
  }
  if (key === 'back') {
    const parent={user:'status','log-menu':'user',log:state.source,'alarm-count':'user',
      'device-types':'log-menu',zones:'device-types',devices:'zones'}[screen];
    return parent ? prev(state,parent) : state;
  }
  if (screen==='log') {
    if (key==='search-mode') return {...state,mode:(state.mode+1)%modes.length};
    if (key==='older'||key==='newer') return {...state,index:step(eventsFor(state),state.index,key==='older'?-1:1,state.mode)};
    return state;
  }
  const menu=menus(state);
  if (!menu) return state;
  const [rows,field]=menu;
  if (key==='older'||key==='newer') {
    const i=Math.max(0,Math.min(rows.length-1,state[field]+(key==='older'?-1:1)));
    return {...state,[field]:i,detail:false,reference:false};
  }
  if (screen==='devices') {
    if (key==='right'&&rows.length) return {...state,detail:true};
    if (key==='left') return {...state,detail:false};
    return state;
  }
  const n=/^digit-[1-9]$/.test(key)?Number(key.slice(-1)):0;
  const zoneNumber=screen==='zones' ? ({2:1,4:2}[n]) : undefined;
  const i=n?(screen==='zones'?zoneNumber:n-1):state[field];
  if ((!n&&key!=='select'&&key!=='search-mode')||i===undefined||i>=rows.length) return state;
  const s={...state,[field]:i,reference:false};
  if (screen==='user'&&i===2) return {...s,screen:'log-menu',logMenuIndex:0};
  if (screen==='user'&&i===4) return {...s,screen:'alarm-count'};
  if (screen==='log-menu'&&i===2) return goLog(s,'log-menu');
  if (screen==='log-menu'&&i===0) return {...s,screen:'device-types',deviceType:0};
  if (screen==='device-types') return {...s,screen:'zones',zoneIndex:0};
  if (screen==='zones') return {...s,screen:'devices',deviceIndex:0,detail:false};
  return {...s,reference:true}; // no passwords, settings, tests or printing
}

function view(state) {
  const indicators = panelLamps.map(([label,color])=>({label,color,
    active:label==='Power'||(label==='Fault'&&state.fault),
    ...(label==='Fault'&&state.fault?{pattern:'flashing'}:{})}));
  const base={indicators, footer:state.screen==='status'?(state.fault?'Fault':'Status: NORMAL'):'User'};
  const menu=menus(state);
  if (menu) {
    const [rows,field,title]=menu, i=state[field], start=Math.max(0,i-3);
    const labels=rows.map((row,k)=>state.screen==='devices'||state.screen==='zones'?row:(k+1)+': '+row);
    const visible=labels.slice(start,start+4);
    const device=state.screen==='devices'&&devicesFor(state)[i];
    return {...base,title,lines:visible,rows:visible,selectedRow:rows.length?i-start:-1,
      moreAbove:start>0,moreBelow:start+4<rows.length,
      extra:device&&state.detail?deviceTypes[device.type]+' · '+device.value+'% · Demo reading':'',
      note:state.reference?'Recognise this menu label; the operation is not simulated.':
        state.screen==='devices'?'▲/▼ choose a device. ▶ shows its demo type and reading; ◀ returns to its description. No readings are written or logged.':
        '▲/▼ highlight a row. ✓ or * selects it; numbered choices can be opened directly. × goes back.'};
  }
  if (state.screen==='alarm-count') return {...base,title:'Alarm count',lines:['ALARM COUNT = 0000'],
    note:'Fictional count of entries into alarm. This training display stays open until × so you can read it.'};
  if (state.screen !== 'log') {
    return {...base,
      title:state.fault ? 'Fault tab' : 'Panel status',
      lines:state.fault
        ? ['FAULT','Point fault',fixtures[fixtures.length-1].location]
        : ['NOTIFIER', 'by Honeywell'],
      note:state.fault
        ? 'The fictional point fault lights the amber Fault indicator. CHANGE TABS opens the pre-authorised training menu.'
        : 'Press CHANGE TABS to open the pre-authorised User menu. No real access code is used in this trainer.',
    };
  }
  const {number,day,time,text,location} = eventsFor(state)[state.index];
  const fields = [String(number).padStart(5,'0'),day,time];
  const parts = fields.map((value,i)=>i===state.mode?'['+value+']':value);
  return {...base,title:'Event log',fields,selectedField:state.mode,fieldLabel:modes[state.mode],
    lines:[parts.join('   '),text,location],
    note:'▲ shows earlier entries; ▼ shows later entries. * changes search field. × goes back. Printing is not simulated.'};
}

export const trainer = {
  id:'notifier-id3000',
  title:'NOTIFIER ID3000',
  category:'Fire',
  scope:'ID3000 Series · Issue 3 · interactive front panel, device readings and event log',
  fascia:'id3000',
  video:{title:'Real ID3000 fascia in use (Everything Fire Alarms)',url:'https://www.youtube.com/watch?v=nkl9KBMvXbc&t=14s'},
  image:'notifier-id3000.webp',
  packId:'notifier-fire',
  source:{
    title:'NOTIFIER 997-505-000-3 Issue 3 (October 2007)',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Notifier-ID3000-Fire-Control-Panel-User-Manual.pdf',
  },
  controls:[
    {id:'change-tabs',label:'Change tabs'},
    {id:'select',label:'✓ Select'},
    {id:'left',label:'◀ Left'},
    {id:'right',label:'▶ Right'},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
    {id:'older',label:'▲ Older'},
    {id:'newer',label:'▼ Newer'},
    {id:'search-mode',label:'* Search field'},
    {id:'back',label:'× Back'},
    {id:'open-log',label:'Open sample log',demo:true},
    {id:'demo-fault',label:'Simulate point fault',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise status indicators',description:'Compare power and the fault indicator on the selected ID3000 front panel.',pdfPage:9},
    {label:'Read the fault tab',description:'Load the fictional point fault to see its status indication and location.',pdfPage:14},
    {label:'Open the original User menu',description:'Use CHANGE TABS and pick option 3 to open Log/display/print. Unsupported choices are visible but have no action.',pdfPage:34},
    {label:'Browse demo device readings',description:'Pick Log/display device data, Sensor or Module, a zone, then browse. The right arrow previews a fictional value.',pdfPage:54},
    {label:'Scroll historical events',description:'Choose Display/print event log under Log/display/print, or use the sample-log shortcut. ▲ and ▼ browse the entries.',pdfPage:59},
    {label:'View the alarm count',description:'Open View Alarm Count on the User menu. The trainer keeps the fictional count visible until you go back.',pdfPage:62},
    {label:'Search the log by date or time',description:'Press * to change the highlighted search field, then use ▲ or ▼ to skip to the next populated date or hour.',pdfPage:59},
  ],
  initialState, press, view,
};
