// Original TWINFLEXpro from V2.00, eight-zone training snapshot. Fictional read-only logs.
const manual = 'https://docs.facpmanuals.com/manuals/Fike/twinflexpro-user-guide-rev3.pdf';
const zone = 'Zone 3 — alarm';
const lamps=['FIRE','FAULT','POWER',zone,'POWER FAULT','ZONE — fault','DISABLED','TEST','SYSTEM FAULT','EARTH FAULT',
  'SOUNDER','FIRE OUTPUT','DAY','ROUTINE SERVICE','DELAY','ALARMS','BUZZER SILENCED'];
const menus={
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
const initial=()=>({scenario:'normal',screen:'home',mode:'NORM',cursor:0,note:''});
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
  if(Object.hasOwn(scenarios,k))return {...initial(),scenario:k};
  if(k==='open-supervisor')return {...show(s,'supervisor'),mode:'SUPR'};
  if(k==='open-current')return alarm(s)||isFault(s)?{...show(s,'general'),mode:'NORM'}:s;
  if(k==='esc'){
    if(s.screen==='active')return show(s,s.mode==='SUPR'?'supervisor':'general');
    const previous=parent[s.screen];
    return previous?show(s,...previous):{...show(s,'home'),mode:'NORM'};
  }
  const choices=s.screen==='active'&&s.mode==='NORM'?menus.active.slice(0,3):menus[s.screen];
  if(choices){
    const number=/^digit-([1-9])$/.exec(k)?.[1];
    if(number&&+number<=choices.length)return show(s,s.screen,+number-1);
    if(k==='enter'){
      const paths={general:['active'],supervisor:['active',null,null,null,'logs'],active:['fires','faults','disables','warnings'],logs:['all','firelog','faultlog','panel']};
      const next=paths[s.screen][s.cursor];
      if(!next)return {...s,note:'This documented option is reference only. No access, control or configuration is changed.'};
      const nextState=show(s,next);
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
  scope: 'Original TWINFLEXpro from V2.00, using the 4/8-zone fascia drawing and an eight-zone fictional example. Original eight-zone front and documented Normal/Supervisor logs. Not pro² or a repeater.',
  image: 'fike-twinflexpro.webp',
  packId: 'fike-fire',
  source: {title:'Fike TWINFLEXpro Control Panel User Guide · 26-1028 Issue 3',url:manual},
  controls: [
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
    {label:'Recognise a mains supply fault indication',description:'Observe the example of a powered panel with the separate POWER FAULT indication active.',pdfPage:13},
  ],
  initialState:initial,press,
  view(state){
    const scene=scenarios[state.scenario]||scenarios.normal;
    const indicators=lamps.map(label=>({label,active:scene.active.includes(label),
      color:label==='FIRE'||label===zone?'red':label==='POWER'?'green':'yellow',
      ...((label===zone&&state.scenario==='callpoint')||(label==='ZONE — fault'&&state.scenario==='zone-fault')||
      (label==='POWER FAULT'&&state.scenario==='supply-fault')?{pattern:'flashing'}:{})}));
    if(state.mode==='SUPR')indicators.push({label:'Controls Enabled',active:true,color:'yellow',pattern:'flashing'});
    const view=(title,lines,more)=>({title,lines,indicators,mode:state.mode,
      note:state.note||'Fictional read-only training. No panel access or live equipment.',...more});
    const options=state.screen==='active'&&state.mode==='NORM'?menus.active.slice(0,3):menus[state.screen];
    const titles={general:'Normal Menu',supervisor:'Supervisor Menu',active:'View Current Events',logs:'View Logs',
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
