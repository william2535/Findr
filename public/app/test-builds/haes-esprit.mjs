// Fictional operator reports only; no access, configuration or output controls.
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
const menus={
  main:['User','Config','Report','Eng'],
  report:['Events','Status','Versions','History','Counter'],
  events:['Alarm','Fault','Disable','Test','Other'],
};
const records=[
  {label:'0042 : PANEL RESET',time:'03-DEC-26 09:16:03'},
  {label:'0041 : BATTERY MISSING',time:'03-DEC-26 09:12:48'},
  {label:'0040 : MAINS FAIL',time:'03-DEC-26 09:10:12'},
];
const initialState=()=>({scenario:'normal',cursor:0,page:null,selected:0,feedback:''});
const show=(state,page,selected=0)=>({...state,page,selected,feedback:''});
function press(state,key) {
  if (scenarios.has(key)) return {...initialState(),scenario:key};
  if (key==='open-report') return show(state,'main');
  const menu=menus[state.page];
  if (state.page&&key==='return'){
    const parent={report:['main',2],events:['report',0],reportFault:['main',2],history:['report',3],
      stamp:['report',3],counter:['report',4],versions:['report',2]};
    return show(state,...(parent[state.page]||[null]));
  }
  if (menu){
    const move=key==='left'?-1:key==='right'?1:state.page==='main'?0:key==='up'?-1:key==='down'?1:0;
    if(move) return show(state,state.page,Math.min(menu.length-1,Math.max(0,state.selected+move)));
    if(key==='enter'){
      const next={main:{2:'report'},report:{0:'events',2:'versions',3:'history',4:'counter'},events:{1:'reportFault'}};
      const target=next[state.page][state.selected];
      return target?show(state,target):{...state,feedback:'Shown for recognition only in this read-only trainer.'};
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
  const base=statusView(state);
  const preset=state.page;
  if(!preset){
    if(state.scenario==='faults')return {...base,current:faults[state.cursor],selectedRow:1};
    return base;
  }
  const menu=menus[preset], index=state.selected;
  const titles={main:'Main Menu',report:'Report Menu',events:'Report Events',history:'Event History',stamp:'Event History',
    versions:'Versions',counter:'Alarm Count',reportFault:'Fault'};
  const note=state.feedback||'Fictional records. Use Return to go back. This demo does not enable any panel controls.';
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
  scope:'Apollo-protocol 1–2 loop cabinet, with the 18-zone fascia in UI-EAP-01 Issue 1.2. Browse fictional reports, fault indications and event history. Not the Argus or Gas variants.',
  image:'haes-esprit-apollo.webp',packId:'haes-fire',
  source:{title:'Haes Esprit Apollo Operating Manual · UI-EAP-01 Issue 1.2',url:manual},
  controls:[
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
