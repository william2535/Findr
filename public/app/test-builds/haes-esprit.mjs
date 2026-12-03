// Fictional reporting and silent test practice only. No equipment or credentials.
const manual = 'https://haes-tech.com/app/uploads/2022/08/UI-EAP-01-Iss-1_2-ESPRIT-Apollo-Addressable.pdf';
const supply = 'Supply Healthy';
const fire = 'General Fire';
const fault = 'General Fault';
const powerFault = 'Power Supply Fault';
const zones = Array.from({length:18},(_,i)=>'Zone '+(i+1));
const lamps = [supply,fire,fault,powerFault,'Delay Status','Disablement','Sounder Status','Test Mode','System Fault',...zones];
const faults = ['Loop 1 · Loading Bay · Sample point missing','Sample mains supply fault · Standby supply present'];
const scenarios = new Set(['normal','one-zone','two-zones','faults','power']);
const delta = {left:-1,up:-1,right:1,down:1};
const commonNote = 'Fictional display text and indicator highlighting. The text describes whether active lamps are steady or pulsing; no hardware commands are sent.';

// UI-EAP-01 Issue 1.2: main icon order p.35; Report descriptions pp.67–79.
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const menus={
  main:['User','Config','Report','Eng'],
  report:['Events','Status','Versions','History','Counter'],
  events:['Alarm','Fault','Disable','Test','Other'],
  user:['Disable','Test','Delay','Scan','Time & Date','Lamp Test','Contrast','Buzzer'],
  test:['On/Off','Settings'],
  testOn:['Off','With Sounders','Without Sounders'],
  testSettings:['Zones','Include All Zones','Exclude All Zones'],
  engineer:['Panel','Devices','Network','PSU'],
  configPanel:['Learn','Tones','Zones','Options','Default','Password'],
  configDevices:['Devices','Sounders','Relay'],
};
const records=[
  {label:'0042 : PANEL RESET',time:'03-DEC-26 09:16:03'},
  {label:'0041 : BATTERY MISSING',time:'03-DEC-26 09:12:48'},
  {label:'0040 : MAINS FAIL',time:'03-DEC-26 09:10:12'},
];
const initialState=(role='al1')=>({role,enrolledTests:[],tested:[],walkOn:false,walkZone:1,scenario:'normal',cursor:0,page:null,selected:0,feedback:''});
const show=(state,page,selected=0)=>({...state,page,selected,feedback:''});
const controlsAllowed=(s,k)=>k==='demo-haes-detector'?s.role==='al2'&&s.walkOn&&s.enrolledTests.includes(s.walkZone)&&!s.tested.includes(s.walkZone):true;
function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...show(state,role.id==='al2'?'main':role.id==='al3'?'engineer':null),role:role.id,reportOnly:false};
  if (scenarios.has(key)) return {...initialState(state.role),scenario:key,enrolledTests:state.enrolledTests,walkOn:state.walkOn,tested:state.tested,walkZone:state.walkZone};
  if (!state.page&&key==='enter'&&state.role==='al3')return show(state,'engineer');
  if (key==='open-report') return {...show(state,'main'),reportOnly:true};
  if (key==='demo-haes-detector'&&controlsAllowed(state,key))return {...state,tested:[...state.tested,state.walkZone],feedback:'Fictional Zone '+state.walkZone+' detector tested.'};
  const menu=menus[state.page], testAccess=state.role==='al2'&&!state.reportOnly;
  if (!state.page&&key==='enter'&&state.role==='al2') return {...show(state,'main'),reportOnly:false};
  if (state.page&&key==='return'){
    const parent={report:['main',2],events:['report',0],reportFault:['main',2],history:['report',3],
      stamp:['report',3],counter:['report',4],versions:['report',2],user:['main',0],test:['user',1],
      testOn:['test',0],testSettings:['test',1],testZones:['test',1],configPanel:['engineer',0],configDevices:['engineer',1],learnRef:['configPanel',0]};
    return show(state,...(parent[state.page]||[null]));
  }
  if(state.page==='testZones'&&testAccess){
    if(key==='up'||key==='down')return {...state,walkZone:state.walkZone===1?2:1};
    if(key==='enter')return state.enrolledTests.includes(state.walkZone)
      ?{...state,enrolledTests:state.enrolledTests.filter(n=>n!==state.walkZone),tested:state.tested.filter(n=>n!==state.walkZone)}
      :{...state,enrolledTests:[...state.enrolledTests,state.walkZone]};
  }
  if(state.page==='testOn'&&testAccess&&key==='enter'){
    if(state.selected===0)return {...state,walkOn:false,tested:[],feedback:'Silent practice ended. Test Mode lamp off.'};
    if(state.selected===2&&state.enrolledTests.length)return {...state,walkOn:true,walkZone:state.enrolledTests.includes(state.walkZone)?state.walkZone:state.enrolledTests[0],feedback:'Silent fictional test active.'};
    return {...state,feedback:state.selected===1?'Sounder tests are recognition only.':'Select a demo zone under Settings first.'};
  }
  if (menu){
    const move=key==='left'?-1:key==='right'?1:['main','user','test','testOn'].includes(state.page)?0:key==='up'?-1:key==='down'?1:0;
    if(move) return show(state,state.page,Math.min(menu.length-1,Math.max(0,state.selected+move)));
    if(key==='enter'){
      const next={main:{2:'report',...(testAccess?{0:'user'}:{})},report:{0:'events',2:'versions',3:'history',4:'counter'},
        events:{1:'reportFault'},engineer:state.role==='al3'?{0:'configPanel',1:'configDevices'}:{},configPanel:state.role==='al3'?{0:'learnRef'}:{},configDevices:{},user:testAccess?{1:'test'}:{},test:testAccess?{0:'testOn',1:'testSettings'}:{},testSettings:testAccess?{0:'testZones'}:{}};
      const target=next[state.page][state.selected];
      return target?show(state,target):{...state,feedback:'Shown for recognition only in this training mode.'};
    }
    return state;
  }
  if(state.page==='history'){
    if(key==='enter')return show(state,'stamp',state.selected);
    if(key==='down'||key==='up')return show(state,'history',Math.max(0,Math.min(records.length-1,state.selected+(key==='down'?1:-1))));
  }
  if(key==='enter'&&['stamp','reportFault','versions'].includes(state.page))return press(state,'return');
  if(state.page||state.scenario!=='faults'||!Object.hasOwn(delta,key))return state;
  const next=Math.min(faults.length-1,Math.max(0,state.cursor+delta[key]));
  return state.cursor===next?state:{...state,cursor:next};
}

function indicatorView(title,lines,active) {
  return {title,lines,indicators:lamps.map(label=>({
    label,active:active.includes(label),color:label===supply?'green':label===fire||zones.includes(label)?'red':'yellow',
    ...([fire,fault,powerFault,...zones].includes(label)&&active.includes(label)?{pattern:'flashing'}:{}),
  })),note:commonNote};
}

function statusView(state) {
  switch(state?.scenario) {
    case 'one-zone':
      return indicatorView('FIRE · 1 zone',['First alarm: Zone 2 · Sample Store','General Fire and Zone 2 pulse in this fictional example.'],[supply,fire,zones[1]]);
    case 'two-zones':
      return indicatorView('FIRE · 2 zones',['First alarm: Zone 2 · Sample Store','Latest alarm: Zone 7 · Sample Office','General Fire and both affected zone indicators pulse.'],[supply,fire,zones[1],zones[6]]);
    case 'faults': {
      const cursor=Number.isInteger(state.cursor)&&faults[state.cursor] ? state.cursor : 0;
      return indicatorView('FAULT · 2 entries',[
        'Entry '+(cursor+1)+' of '+faults.length,faults[cursor],
        'Use the arrows to review the list. General Fault and Power Supply Fault continue pulsing while these sample faults are present.',
      ],[supply,fault,powerFault]);
    }
    case 'power':
      return indicatorView('FAULT · Power supply',['1 sample fault: mains supply unavailable. Standby supply present.','General Fault and Power Supply Fault pulse; Supply Healthy remains steady while the panel is supplied.'],[supply,fault,powerFault]);
    default:
      return indicatorView('Normal indications',['Supply Healthy steady: mains and/or battery supply is present.','This lamp alone does not identify which supply is present.'],[supply]);
  }
}

function view(state){
  const status=statusView(state);
  const base={...status,indicators:status.indicators.map(lamp=>lamp.label==='Test Mode'?{...lamp,active:state.walkOn}:lamp)};
  const preset=state.page;
  if(!preset){
    if(state.scenario==='faults')return {...base,current:faults[state.cursor],selectedRow:1};
    return base;
  }
  const menu=menus[preset], index=state.selected;
  if(preset==='learnRef')return {...base,title:'Learn Panel',lines:['Whole-panel learn · recognition only','No settings or devices are changed.'],
    note:'This option is not an individual add/remove workflow. The fictional trainer does not run whole-panel learning.'};
  if(preset==='testZones'){
    const tag=state.enrolledTests.includes(state.walkZone)?'TESTING':'EXCLUDED';
    return {...base,title:'Zones',lines:['ZONE: DEMO '+state.walkZone,'STATUS: '+tag,...(state.tested.includes(state.walkZone)?['Fictional detector tested.']:[])],selectedRow:0,current:'Zone '+state.walkZone+' · '+tag,
      note:'Up/Down selects one of the two fictional zones. Enter toggles that zone. Return goes back to Test Mode.'};
  }
  const titles={engineer:'Config Menu',configPanel:'Config Panel',configDevices:'Config Devices',user:'User Menu',test:'Test Mode',testOn:'Test On/Off',testSettings:'Test Settings',main:'Main Menu',report:'Report Menu',events:'Report Events',history:'Event History',stamp:'Event History',
    versions:'Versions',counter:'Alarm Count',reportFault:'Fault'};
  const note=state.feedback||(preset==='testOn'?(state.walkOn?'Silent fictional test active. Choose OFF and confirm to end it.':'Silent training only. Confirm Without Sounders after selecting a demo zone.'):
    'Fictional practice only. Use Return to go back.');
  if(menu)return {...base,title:titles[preset],lines:menu,current:menu[index],selectedRow:index,layout:'icons',note};
  if(preset==='history')return {...base,title:titles[preset],lines:records.map(record=>record.label),current:records[index].label,selectedRow:index,note:'Use Up or Down to select a fictional record; press Enter to see its timestamp.'};
  const count=state.scenario==='faults'?2:state.scenario==='power'?1:0;
  const alarms=state.scenario==='two-zones'?2:state.scenario==='one-zone'?1:0;
  const lines={
    stamp:[records[index].label.slice(0,4)+' : '+records[index].time],
    versions:['DISPLAY VER: 1.2_0100','SITE DATA: 03-DEC-26 09:00:00','PSU VER: 1.10','LP 1 VER: 1.0.20 · LP 2: —'],
    counter:['ALARM COUNT: 0003','LAST ALARM AT: 01-DEC-26 13:44:10'],
    reportFault:[`A ${alarms}   F ${count}   D 0   T 0   O 0`,...(count===2?faults:count===1?[faults[1]]:['No current faults in this sample.'])],
  }[preset];
  return {...base,title:titles[preset],lines,note};
}

export const trainer = {
  id:'haes-esprit',title:'Haes Esprit Apollo',category:'Fire',fascia:'haes-esprit-apollo',
  scope:'Apollo-protocol 1–2 loop cabinet, with the 18-zone fascia in UI-EAP-01 Issue 1.2. Browse fictional reports or practise a silent zone test in Authorised User. Not the Argus or Gas variants.',
  image:'haes-esprit-apollo.webp',packId:'haes-fire',
  source:{title:'Haes Esprit Apollo Operating Manual · UI-EAP-01 Issue 1.2',url:manual},
  roles,controlAvailable:controlsAllowed,
  controls:[
    {id:'demo-haes-detector',label:'Trigger the selected fictional detector',demo:true},
    {id:'up',label:'↑ Up'}, {id:'down',label:'↓ Down'},
    {id:'left',label:'← Left'}, {id:'right',label:'→ Right'},
    {id:'enter',label:'Enter'}, {id:'return',label:'Return'},
    {id:'open-report',label:'Open report demo',demo:true},
    {id:'normal',label:'Show normal indications',demo:true},
    {id:'one-zone',label:'Show one-zone fire',demo:true},
    {id:'two-zones',label:'Show two-zone fire',demo:true},
    {id:'faults',label:'Load two sample faults',demo:true},
    {id:'power',label:'Show mains supply fault',demo:true},
  ],
  workflows:[
    {label:'Start and clear a fictional silent walk test',description:'In Authorised User mode, open User then Test. Under Settings, choose Zones and select a fictional zone. Return to Test Mode, open On/Off, and select Without Sounders for the exercise. Choose Off in the same menu to clear it.',pdfPage:42},

    {label:'Identify the Apollo front-panel family',description:'Compare the enclosure photographs and locate the display, direction keys and LED area. Not all cabinets show the same number of zone indicators.',pdfPage:1},
    {label:'Follow the boxed icon cursor',description:'Open FINDR’s report demo. The Left and Right arrows move the box to Report; Enter opens it.',pdfPage:36},
    {label:'View current faults',description:'Open Report → Events → Fault. Compare the reported count with the fictional fault scenario you loaded.',pdfPage:70},
    {label:'Look up an event timestamp',description:'Open Report → History. Use Up and Down to select a record and Enter to see the recorded time. Return takes you back to Report with History selected.',pdfPage:78},
    {label:'Read versions and alarm count',description:'Report also includes Versions and Counter. Both use sample values, and the counter cannot be cleared.',pdfPage:80},
    {label:'Recognise Supply Healthy',description:'Observe the normal indication and compare what it tells you with the supply-fault example.',pdfPage:28},
    {label:'Read the first and latest fictional fire events',description:'Compare the display for one zone with two zones; notice that the two-zone example identifies the first and latest locations.',pdfPage:32},
    {label:'Scroll the fictional fault list',description:'Load two sample faults and review both with the direction keys. Selecting another entry does not change the examples or clear the indicators.',pdfPage:32},
    {label:'Recognise a supply fault on standby power',description:'Compare the two pulsing fault indications with the steady supply indication in this example.',pdfPage:28},
  ],
  initialState,
  press,view,
};
