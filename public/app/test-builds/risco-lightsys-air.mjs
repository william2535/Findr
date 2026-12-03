const url='https://www.iset-uk.co.uk/isetftp/data_sheets/5IN3047-B-LightSYS-Air-User-Manual.pdf';
const lamp=(label,color,flashing=false)=>({label,color,active:true,...(flashing?{pattern:'flashing'}:{})});
const power=(color='green')=>lamp('Power',color);
const status=()=>lamp('Status','green');
const comms=(color='green',flashing=false)=>lamp('Communication',color,flashing);
const menuRows=['View','Event Log'];
const viewRows=['Trouble','Alarm Memory'];
const events=[
  ['AC restored','15/06 09:48'],['AC trouble','15/06 09:43'],['System ready','15/06 09:25'],
];
const alarmRecords=[['Demo Office','14/06 20:43'],['Demo Store','13/06 19:24']];
const troubles={normal:[], 'ac-trouble':['AC trouble'], 'battery-trouble':['Battery trouble'], 'comms-trouble':['Comms trouble']};
const initialState=()=>({scenario:'normal',screen:'status',selection:0,sub:0,index:0});
const scenarios={
  normal:{title:'Normal example',lines:['Power OK','System ready','Cloud connected'],leds:[power(),status(),comms()]},
  'ac-trouble':{title:'AC trouble example',lines:['Power: steady red (AC trouble).'],leds:[power('red'),status(),comms()]},
  'battery-trouble':{title:'Battery trouble example',lines:['Power: steady amber (battery trouble).'],leds:[power('amber'),status(),comms()]},
  'comms-trouble':{title:'Communication trouble example',lines:['Communication: slow amber flash (GSM/IP trouble).'],leds:[power(),status(),comms('amber',true)]},
};

export const trainer={
  id:'risco-lightsys-air',title:'RISCO LightSYS Air',category:'Intruder',
  fascia:'risco-lightsys-air-panda',
  scope:'LightSYS Air voice-equipped cabinet and separate wireless Panda keypad (RW432KPP2). The cabinet’s three lamps remain visible while you browse fictional trouble, alarm and event records.',
  image:'risco-lightsys-air.webp',packId:'risco-security',
  source:{title:'RISCO LightSYS Air User Manual · 5IN3047 B (June 2024)',url},
  controls:[
    {id:'demo-menu',label:'Open read-only LightSYS Air menu',demo:true},
    {id:'older',label:'Previous item'},{id:'newer',label:'Next item'},
    {id:'enter',label:'OK'},{id:'back',label:'Back'},
    {id:'normal',label:'Show normal indication',demo:true},
    {id:'ac-trouble',label:'Simulate AC trouble',demo:true},
    {id:'battery-trouble',label:'Simulate battery trouble',demo:true},
    {id:'comms-trouble',label:'Simulate communication trouble',demo:true},
  ],
  workflows:[
    {label:'Browse fictional Event Log records',description:'Open the read-only demo menu, highlight Event Log and choose OK. Scroll through example descriptions and timestamps.',pdfPage:40},
    {label:'Compare Trouble and Alarm Memory',description:'Open View and select Trouble or Alarm Memory. A separate scenario sets the fictional current trouble.',pdfPage:41},
    {label:'Find the indicator bank',description:'Compare the labelled main-panel illustration to the cabinet photo. LightSYS Air uses three separate LEDs, not an LCD for these indications.',pdfPage:8},
    {label:'Read the normal panel example',description:'Identify green Power, Status and Communication in a fictional normal-ready, connected example.',pdfPage:9},
    {label:'Distinguish AC and battery trouble',description:'Compare steady red and steady amber on the Power LED. These meanings are specific to LightSYS Air.',pdfPage:9},
    {label:'Recognise communication trouble',description:'Identify the slow amber flash on the Communication LED. The demo uses a static marker instead of physical flashing.',pdfPage:9},
  ],
  initialState,
  press(state,key) {
    if(Object.hasOwn(scenarios,key))return {...initialState(),scenario:key};
    if(key==='demo-menu')return {...initialState(),scenario:state.scenario,screen:'menu'};
    if(key==='back'){
      const parent={menu:'status',view:'menu',trouble:'view',alarm:'view',events:'menu'}[state.screen];
      return parent?{...state,screen:parent,index:0}:state;
    }
    if(key==='enter'){
      if(state.screen==='menu')return {...state,screen:state.selection?'events':'view',index:0};
      if(state.screen==='view')return {...state,screen:state.sub?'alarm':'trouble',index:0};
    }
    if(key==='older'||key==='newer'){
      if(state.screen==='menu')return {...state,selection:key==='older'?0:1};
      if(state.screen==='view')return {...state,sub:key==='older'?0:1};
      const records={events,alarm:alarmRecords,trouble:troubles[state.scenario]}[state.screen];
      if(records?.length)return {...state,index:Math.max(0,Math.min(records.length-1,state.index+(key==='older'?1:-1)))};
    }
    return state;
  },
  view(state) {
    const sample=Object.hasOwn(scenarios,state?.scenario)?scenarios[state.scenario]:scenarios.normal;
    const indicators=sample.leds.map(led=>({...led}));
    const note='FINDR scenario only. Cabinet lamps stay in the selected example; the Panda does not connect to real equipment.';
    if(state.screen==='menu'||state.screen==='view'){
      const nested=state.screen==='view',labels=nested?viewRows:menuRows;
      const title=nested?'View':'Read-only sample';
      const index=nested?state.sub:state.selection;
      return {title,lines:[...labels],display:[title,...labels],row:index+1,current:labels[index],indicators,note};
    }
    if(state.screen==='trouble'){
      const selected=troubles[state.scenario][state.index]||'No sample trouble';
      return {title:'Trouble',lines:[selected],display:['Trouble',selected],row:1,current:selected,indicators,note};
    }
    if(state.screen==='alarm'||state.screen==='events'){
      const title=state.screen==='alarm'?'Alarm Memory':'Event Log';
      const [summary,date]=(state.screen==='alarm'?alarmRecords:events)[state.index];
      return {title,lines:[summary,date],display:[title,summary,date],row:1,current:summary,indicators,note};
    }
    return {title:sample.title,lines:[...sample.lines],display:['LightSYS Air',state.scenario==='normal'?'System ready':'Sample trouble'],indicators,note:sample.lines.join(' ')+' '+note};
  },
};
