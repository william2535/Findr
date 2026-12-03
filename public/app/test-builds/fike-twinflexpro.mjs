// Original TWINFLEXpro from V2.00, eight-zone training snapshot. Fictional read-only logs.
const manual = 'https://docs.facpmanuals.com/manuals/Fike/twinflexpro-user-guide-rev3.pdf';
const zone = 'Zone 3 — alarm';
const lamps=['FIRE','FAULT','POWER',zone,'POWER FAULT','ZONE — fault','DISABLED','TEST','SYSTEM FAULT','EARTH FAULT',
  'SOUNDER','FIRE OUTPUT','DAY','ROUTINE SERVICE','DELAY','ALARMS','BUZZER SILENCED'];
const roles=[{id:'normal',label:'Level 1 · Normal'},{id:'user',label:'Level 2A · User'},{id:'supervisor',label:'Level 2B · Supervisor'},{id:'engineer',label:'Level 3 · Engineer'}];
const roleState={normal:['general','NORM'],user:['user','USER'],supervisor:['supervisor','SUPR'],engineer:['engineer','ENGR']};
const controlAvailable=(s,key)=>key!=='demo-detector'||(s.role==='supervisor'&&s.screen==='testAction'&&s.onTest.includes(Number(s.zoneEntry)));
const menus={
  user:['View Current Events','Test Modes'],
  testModes:['Test Cntrls & Disp','Test Zone'],
  userTests:['Test Cntrls & Disp'],
  controlsTest:['Test LCD Display','Test LEDs','Test Buzzer','Test Keyboard'],
  testTypes:['Silent Test','Audible Test','System Test'],
  general:['View Events'],
  supervisor:['View Current Events','Test Modes','Enable/ Disable','Set Time and Date','View Logs'],
  active:['Current Fires','Current Faults','Current Disables','Current Warnings'],
  logs:['All Event Logs','Fire Logs','Fault Logs','Panel Event Logs'],
};
const parent={fires:['active',0],faults:['active',1],disables:['active',2],warnings:['active',3],
  all:['logs',0],firelog:['logs',1],faultlog:['logs',2],panel:['logs',3],logs:['supervisor',4]};
const records=[
  ['panel','Z00: NA','Day mode ended','03/12/26 08:15:05'],
  ['faultlog','Z03: Demo store','Device missing','03/12/26 09:10:42'],
  ['firelog','Z02: Demo office','Heat/Smoke','03/12/26 10:11:24'],
  ['panel','Z00: NA','Panel power-up','03/12/26 10:28:11'],
];
const initial=()=>({role:'normal',onTest:[],tested:[],zoneEntry:'',scenario:'normal',screen:'home',mode:'NORM',cursor:0,note:''});
const show=(s,screen,cursor=0)=>({...s,screen,cursor,note:''});
const alarm=s=>['callpoint','detector'].includes(s.scenario);
const isFault=s=>['zone-fault','supply-fault'].includes(s.scenario);
function recent(s){
  if(s.screen==='fires')return alarm(s)?[['Z03: Demo store',s.scenario==='detector'?'Heat/Smoke':'Manual call point']]:[];
  if(s.screen==='faults')return isFault(s)?[s.scenario==='zone-fault'?['Z03: Demo store','Device missing']:['Z00: NA','Mains supply fault']]:[];
  return [];
}
const history=s=>records.filter(r=>s.screen==='all'||r[0]===s.screen);
function press(s,k){
  const role=roles.find(r=>k==='practice-role:'+r.id);
  if(role&&role.id!==s.role){const [screen,mode]=roleState[role.id];return {...show(s,screen),role:role.id,mode,zoneEntry:''};}
  if(!controlAvailable(s,k))return s;
  if(Object.hasOwn(scenarios,k))return {...initial(),scenario:k,onTest:s.onTest||[],tested:s.tested||[]};
  if(k==='open-supervisor')return {...show(s,'supervisor'),mode:'SUPR',role:'supervisor'};
  if(k==='open-current')return alarm(s)||isFault(s)?{...show(s,'general'),mode:'NORM',role:'normal'}:s;
  if(s.role==='supervisor'&&s.screen==='testInput'){
    const digit=/^digit-([0-9])$/.exec(k)?.[1];
    if(digit!==undefined)return {...s,zoneEntry:(s.zoneEntry+digit).slice(-2),note:''};
    if(k==='enter'){
      const z=Number(s.zoneEntry);
      if(z>=1&&z<=8)return show(s,'testAction');
      return {...s,note:'Select one fictional zone from 01 to 08.'};
    }
  }
  if(s.role==='supervisor'&&s.screen==='testAction'){
    const z=Number(s.zoneEntry);
    if(k==='digit-1')return {...s,onTest:[...new Set([...s.onTest,z])],note:'Silent test started for the demo zone.'};
    if(k==='digit-2')return {...s,onTest:s.onTest.filter(x=>x!==z),tested:s.tested.filter(x=>x!==z),note:'Silent test ended for the demo zone.'};
    if(k==='demo-detector'&&!s.tested.includes(z))return {...s,tested:[...s.tested,z],note:'Fictional detector activated and reset.'};
  }
  if(k==='esc'){
    if(s.screen==='testAction')return {...show(s,'testInput'),zoneEntry:''};
    if(s.screen==='testInput')return show(s,'testTypes');
    if(s.screen==='testTypes')return show(s,'testModes',1);
    if(s.screen==='controlsTest')return show(s,s.role==='user'?'userTests':'testModes');
    if(s.screen==='testModes'||s.screen==='userTests')return show(s,s.role,1);
    if(s.screen==='ledTest')return show(s,'controlsTest',1);
    if(s.screen==='active')return show(s,s.role==='normal'?'general':s.role);
    const previous=parent[s.screen];
    return previous?show(s,...previous):{...show(s,'home'),mode:'NORM',role:'normal'};
  }
  if(s.screen==='ledTest'&&k==='enter')return show(s,'controlsTest',1);
  const choices=s.screen==='active'&&s.mode==='NORM'?menus.active.slice(0,3):menus[s.screen];
  if(choices){
    const number=/^digit-([1-9])$/.exec(k)?.[1];
    if(number&&+number<=choices.length)return show(s,s.screen,+number-1);
    if(k==='enter'){
      const paths={general:['active'],user:['active','userTests'],supervisor:['active','testModes',null,null,'logs'],
        testModes:['controlsTest','testTypes'],userTests:['controlsTest'],controlsTest:[null,'ledTest',null,null],testTypes:['testInput',null,null],active:['fires','faults','disables','warnings'],logs:['all','firelog','faultlog','panel']};
      const next=paths[s.screen][s.cursor];
      if(!next)return {...s,note:'This documented option is reference only. No access, control or configuration is changed.'};
      const nextState=next==='testInput'?{...show(s,next),zoneEntry:''}:show(s,next);
      return s.screen==='logs'?show(s,next,history(nextState).length-1):nextState;
    }
  }
  if(k==='up'||k==='down'){
    const count=choices?.length||(s.screen==='home'?0:Math.max(recent(s).length,history(s).length));
    const cursor=Math.max(0,Math.min(count-1,s.cursor+(k==='down'?1:-1)));
    return cursor===s.cursor?s:show(s,s.screen,cursor);
  }
  return s;
}

const scenarios = {
  normal: {
    title: 'Normal indications',
    active: ['POWER'],
    lines: ['Green POWER steady.', 'This lamp indicates that the panel is powered. It does not distinguish mains from standby supply.'],
  },
  detector: {
    title: 'Example: detector alarm',
    active: ['POWER', 'FIRE', zone],
    lines: ['General FIRE red steady.', 'Zone 3 red steady: detector alarm in this example.'],
  },
  callpoint: {
    title: 'Example: manual call point alarm',
    active: ['POWER', 'FIRE', zone],
    lines: ['General FIRE red steady.', 'Zone 3 red flashing: manual call point alarm in this example.'],
  },
  'zone-fault': {
    title: 'Example: zone fault',
    active: ['POWER', 'FAULT', 'ZONE — fault'],
    lines: ['General FAULT yellow steady.', 'The separate yellow ZONE fault indicator flashes. The red numbered zone alarm lamp does not indicate this fault.'],
  },
  'supply-fault': {
    title: 'Example: mains supply fault',
    active: ['POWER', 'FAULT', 'POWER FAULT'],
    lines: ['General FAULT yellow steady.', 'POWER FAULT yellow flashing. Green POWER remains lit in this example because standby power is supplying the panel.'],
  },
};

export const trainer = {
  id: 'fike-twinflexpro',
  title: 'Fike TWINFLEXpro',
  category: 'Fire',
  fascia:'twinflexpro-8',
  scope: 'Original TWINFLEXpro from V2.00, using the 4/8-zone fascia drawing and an eight-zone fictional example. Original eight-zone front and documented role-specific logs and silent demo zone test. Not pro² or a repeater.',
  image: 'fike-twinflexpro.webp',
  packId: 'fike-fire',
  source: {title:'Fike TWINFLEXpro Control Panel User Guide · 26-1028 Issue 3',url:manual},
  roles,controlAvailable,
  controls: [
    {id:'digit-0',label:'0'},
    {id:'demo-detector',label:'Trigger selected demo detector',demo:true},
    ...['up','down','enter','esc'].map(id=>({id,label:id})),
    ...Array.from({length:9},(_,i)=>({id:'digit-'+(i+1),label:String(i+1)})),
    {id:'open-current',label:'Open Normal events demo',demo:true},
    {id:'open-supervisor',label:'Open Supervisor logs demo',demo:true},
    {id:'normal',label:'Show normal indications',demo:true},
    {id:'detector',label:'Show detector alarm',demo:true},
    {id:'callpoint',label:'Show call point alarm',demo:true},
    {id:'zone-fault',label:'Show zone fault',demo:true},
    {id:'supply-fault',label:'Show mains supply fault',demo:true},
  ],
  workflows: [
    {label:'Identify the original fascia',description:'Locate the general, numbered zone and separate system-indicator areas on the drawing.',pdfPage:9},
    {label:'Recognise normal power',description:'Find the green POWER lamp and distinguish power availability from mains availability.',pdfPage:13},
    {label:'Compare detector and call point indications',description:'Use the two fictional alarms and compare the steady and flashing numbered red indication described on the display.',pdfPage:13},
    {label:'Distinguish a zone fault from a zone alarm',description:'Find the yellow system ZONE indication and compare it with the numbered red alarm lamp.',pdfPage:13},
    {label:'Read current events without changing the panel',description:'Load a fault, open Normal events demo and choose View Events → Current Faults. Esc restores the chosen item.',pdfPage:16},
    {label:'Compare history filters in Supervisor view',description:'Open the read-only Supervisor demo and choose 5 View Logs. The four documented filters show fictional records; the other system settings are recognition-only.',pdfPage:23},
    {label:'Start and end the Supervisor silent test',description:'Choose Supervisor, then 2 Test Modes → 2 Test Zone → 1 Silent Test. Enter a demo zone from 01 to 08, then use 1 START or 2 END. Other zone tests are recognition only.',pdfPage:21},
    {label:'Recognise a mains supply fault indication',description:'Observe the example of a powered panel with the separate POWER FAULT indication active.',pdfPage:13},
  ],
  initialState:initial,press,
  view(state){
    const scene=scenarios[state.scenario]||scenarios.normal;
    const indicators=lamps.map(label=>({label,active:state.screen==='ledTest'||scene.active.includes(label)||(label==='TEST'&&state.onTest.length>0),
      color:label==='FIRE'||label===zone?'red':label==='POWER'?'green':'yellow',
      ...((label===zone&&state.scenario==='callpoint')||(label==='ZONE — fault'&&state.scenario==='zone-fault')||
      (label==='POWER FAULT'&&state.scenario==='supply-fault')?{pattern:'flashing'}:{})}));
    if(state.mode!=='NORM')indicators.push({label:'Controls Enabled',active:true,color:'yellow',...(state.mode==='USER'?{}:{pattern:'flashing'})});
    const view=(title,lines,more)=>({title,lines,indicators,mode:state.mode,
      note:state.note||'Fictional training only. No live equipment or access codes.',...more});
    const options=state.screen==='active'&&state.mode==='NORM'?menus.active.slice(0,3):menus[state.screen];
    if(state.screen==='testInput')return view('Silent Test (Zones)',['ENTER ZONE:'+(state.zoneEntry||'00').padStart(2,'0'),'Press Enter Key'],{selectedRow:0,current:'Demo zone '+(state.zoneEntry||'00').padStart(2,'0')});
    if(state.screen==='testAction'){
      const z=Number(state.zoneEntry),active=state.onTest.includes(z);
      return view('Test Zone '+String(z).padStart(2,'0'),['1.START  2.END',active?'Zone in silent test':'Zone not in test',...(state.tested.includes(z)?['Demo detector tested.']:[])],{selectedRow:0,current:active?'Silent test active':'Silent test inactive'});
    }
    if(state.screen==='ledTest')return view('LEDs TESTING',['LEDs ON','Press Enter Key']);
    if(state.screen==='engineer')return view('Engineer access',['Configuration is recognition only.','Choose Supervisor to practise silent walk test.']);
    const titles={general:'Normal Menu',user:'User Menu',testModes:'Test Modes',userTests:'Test Modes',controlsTest:'Test Cntrls & Disp',testTypes:'Test Zone',supervisor:'Supervisor Menu',active:'View Current Events',logs:'View Logs',
      fires:'Current Fires',faults:'Current Faults',disables:'Current Disables',warnings:'Current Warnings',
      all:'All Event Logs',firelog:'Fire Logs',faultlog:'Fault Logs',panel:'Panel Event Logs'};
    if(options)return view(titles[state.screen],options.map((x,i)=>(i+1)+'. '+x),{selectedRow:state.cursor,current:options[state.cursor]});
    if(state.screen==='home')return view(scene.title,scene.lines);
    if(parent[state.screen]?.[0]==='active'){
      const items=recent(state),r=items[state.cursor];
      return view(titles[state.screen],r?[(state.screen==='faults'?'FAULT':'FIRE')+' 001 OF 001',...r]:['No current entries in this sample.']);
    }
    const list=history(state),r=list[state.cursor];
    const pad=n=>String(n).padStart(3,'0');
    return view(titles[state.screen],['EVT '+pad(state.cursor+1)+' OF '+pad(list.length),...r.slice(1)],{current:r[2]});
  },
};
