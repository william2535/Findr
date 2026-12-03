const url='https://www.iset-uk.co.uk/isetftp/data_sheets/5IN3047-B-LightSYS-Air-User-Manual.pdf';
const lamp=(label,color,flashing=false)=>({label,color,active:true,...(flashing?{pattern:'flashing'}:{})});
const power=(color='green')=>lamp('Power',color);
const status=()=>lamp('Status','green');
const comms=(color='green',flashing=false)=>lamp('Communication',color,flashing);
const roles=[{id:'display',label:'Unset display'},{id:'user',label:'User'},{id:'grand',label:'Grand Master'},{id:'installer',label:'Installer'}];
const testLabels=['Full Walk Test','Quick Walk Test'];
const sampleZones=[{id:1,name:'Entry door',type:'Contact'},{id:2,name:'Hall',type:'PIR'},{id:3,name:'Workshop',type:'PIR'}];
const menuRows=['View','Event Log'];
const menuFor=s=>s.role==='grand'&&s.menuMode!=='report'?[...menuRows,'Maintenance']:menuRows;
const canReport=s=>s.role==='user'||s.role==='grand';
const available=(s,k)=>k==='demo-menu'?canReport(s):/^demo-air-zone-[1-3]$/.test(k)?s.screen==='walking'&&s.role==='grand':k==='demo-air-rf'?s.screen==='learn'&&s.role==='installer'&&!s.spare:true;
const keypadKeys=['older','newer','enter','back'];
const resultsFor=s=>sampleZones.filter(z=>s.testKind?!s.tested.includes(z.id):s.tested.includes(z.id));
const setScreen=(s,screen,index=0)=>({...s,screen,index});
const installerMenus={
  installer:{label:'Installer Programming',rows:['Install'],target:['install']},
  install:{label:'Install',rows:['Wireless Devices'],target:['wireless'],parent:'installer'},
  wireless:{label:'Wireless Devices',rows:['RX Calibration','Allocation','Delete'],target:[null,'allocation','deleteRef'],parent:'install'},
  allocation:{label:'Allocation',rows:['By RF','By Code'],target:['radio',null],parent:'wireless'},
  radio:{label:'By RF',rows:['Zone'],target:['receiver'],parent:'allocation'},
  receiver:{label:'Select receiver',rows:['Main demo receiver'],target:['fixture'],parent:'radio'},
};

const viewRows=['Trouble','Alarm Memory'];
const events=[
  ['AC restored','15/06 09:48'],['AC trouble','15/06 09:43'],['System ready','15/06 09:25'],
];
const alarmRecords=[['Demo Office','14/06 20:43'],['Demo Store','13/06 19:24']];
const troubles={normal:[], 'ac-trouble':['AC trouble'], 'battery-trouble':['Battery trouble'], 'comms-trouble':['Comms trouble']};
const initialState=(role='user')=>({role,menuMode:'authorised',spare:false,testKind:0,tested:[],scenario:'normal',screen:'status',selection:0,sub:0,index:0});
const scenarios={
  normal:{title:'Normal example',lines:['Power OK','System ready','Cloud connected'],leds:[power(),status(),comms()]},
  'ac-trouble':{title:'AC trouble example',lines:['Power: steady red (AC trouble).'],leds:[power('red'),status(),comms()]},
  'battery-trouble':{title:'Battery trouble example',lines:['Power: steady amber (battery trouble).'],leds:[power('amber'),status(),comms()]},
  'comms-trouble':{title:'Communication trouble example',lines:['Communication: slow amber flash (GSM/IP trouble).'],leds:[power(),status(),comms('amber',true)]},
};

export const trainer={
  id:'risco-lightsys-air',title:'RISCO LightSYS Air',category:'Intruder',
  fascia:'risco-lightsys-air-panda',
  scope:'LightSYS Air voice-equipped cabinet and separate wireless Panda keypad (RW432KPP2). Compare fictional reports, Full and Quick walk tests, and one simulated Installer allocation.',
  image:'risco-lightsys-air.webp',packId:'risco-security',
  source:{title:'RISCO LightSYS Air User Manual · 5IN3047 B (June 2024)',url},
  roles,controlAvailable:available,
  controls:[
    ...sampleZones.map(z=>({id:'demo-air-zone-'+z.id,label:'Trigger fictional '+z.name,demo:true})),
    {id:'demo-air-rf',label:'Send fictional spare signal',demo:true},
    {id:'demo-menu',label:'Open read-only LightSYS Air menu',demo:true},
    {id:'older',label:'Previous item'},{id:'newer',label:'Next item'},
    {id:'enter',label:'OK'},{id:'back',label:'Back'},
    {id:'normal',label:'Show normal indication',demo:true},
    {id:'ac-trouble',label:'Simulate AC trouble',demo:true},
    {id:'battery-trouble',label:'Simulate battery trouble',demo:true},
    {id:'comms-trouble',label:'Simulate communication trouble',demo:true},
  ],
  workflows:[
    {label:'Compare Full and Quick fictional walk tests',description:'Choose Grand Master and open Maintenance → Walk Test. Trigger fictional inputs and press a mapped Panda key to end. Full lists what triggered, while Quick lists what did not.',pdfPage:80},
    {label:'Browse fictional Event Log records',description:'Open the read-only demo menu, highlight Event Log and choose OK. Scroll through example descriptions and timestamps.',pdfPage:40},
    {label:'Compare Trouble and Alarm Memory',description:'Open View and select Trouble or Alarm Memory. A separate scenario sets the fictional current trouble.',pdfPage:41},
    {label:'Find the indicator bank',description:'Compare the labelled main-panel illustration to the cabinet photo. LightSYS Air uses three separate LEDs, not an LCD for these indications.',pdfPage:8},
    {label:'Read the normal panel example',description:'Identify green Power, Status and Communication in a fictional normal-ready, connected example.',pdfPage:9},
    {label:'Distinguish AC and battery trouble',description:'Compare steady red and steady amber on the Power LED. These meanings are specific to LightSYS Air.',pdfPage:9},
    {label:'Recognise communication trouble',description:'Identify the slow amber flash on the Communication LED. The demo uses a static marker instead of physical flashing.',pdfPage:9},
  ],
  initialState,
  press(state,key) {
    const role=roles.find(r=>key==='practice-role:'+r.id);
    if(role&&role.id!==state.role)return {...initialState(role.id),spare:state.spare,scenario:state.scenario,screen:role.id==='installer'?'installer':canReport({role:role.id})?'menu':'status'};
    if(!available(state,key))return state;
    if(Object.hasOwn(scenarios,key))return {...initialState(state.role),scenario:key,spare:state.spare};
    if(key==='demo-menu')return {...initialState(state.role),scenario:state.scenario,screen:'menu',menuMode:'report',spare:state.spare};
    if(state.screen==='walking'&&state.role==='grand'){
      if(/^demo-air-zone-[1-3]$/.test(key))return {...state,tested:[...new Set([...state.tested,Number(key.slice(-1))])]};
      if(keypadKeys.includes(key))return setScreen(state,'walkResult');
      return state;
    }
    if(state.role==='installer'){
      const menu=installerMenus[state.screen];
      if(menu){
        if(key==='older'||key==='newer')return {...state,index:Math.max(0,Math.min(menu.rows.length-1,state.index+(key==='newer'?1:-1)))};
        if(key==='enter'&&menu.target[state.index])return setScreen(state,menu.target[state.index]);
        if(key==='back'&&menu.parent)return setScreen(state,menu.parent);
        return state;
      }
      if(key==='demo-air-rf')return {...setScreen(state,'learned'),spare:true};
      if(key==='enter'&&state.screen==='fixture'&&!state.spare)return setScreen(state,'learn');
      if(key==='back'){
        const parent={deleteRef:'wireless',fixture:'receiver',learn:'fixture',learned:'fixture'}[state.screen];
        if(parent)return setScreen(state,parent);
      }
      if(state.screen==='status'&&key==='enter')return setScreen(state,'installer');
      return state;
    }
    if(key==='back'){
      const parent={menu:'status',view:'menu',trouble:'view',alarm:'view',events:'menu',
        maintenance:'menu',testPick:'maintenance',walkResult:'testPick'}[state.screen];
      return parent?setScreen(state,parent):state;
    }
    if(key==='enter'){
      if(state.screen==='status'&&state.role==='grand')return setScreen(state,'menu');
      if(state.screen==='menu')return setScreen(state,['view','events','maintenance'][state.selection]);
      if(state.screen==='view')return setScreen(state,state.sub?'alarm':'trouble');
      if(state.screen==='maintenance'&&state.role==='grand')return setScreen(state,'testPick');
      if(state.screen==='testPick'&&state.role==='grand')return {...setScreen(state,'walking'),tested:[]};
    }
    if(key==='older'||key==='newer'){
      const n=key==='older'?-1:1;
      if(state.screen==='testPick')return {...state,testKind:key==='older'?0:1};
      if(state.screen==='walkResult')return {...state,index:Math.max(0,Math.min(resultsFor(state).length-1,state.index+n))};
      if(state.screen==='menu')return {...state,selection:Math.max(0,Math.min(menuFor(state).length-1,state.selection+n))};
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
    const installer=installerMenus[state.screen];
    if(installer)return {title:installer.label,lines:installer.rows,display:[installer.label,...installer.rows],row:state.index+1,current:installer.rows[state.index],indicators,note};
    const engineering={fixture:['Select Zone 021',state.spare?'Allocated · Demo PIR':'Unallocated · Demo spare'],
      learn:['Learn · Zone 021','Waiting for fictional signal'],learned:['Zone 021','Allocated · Demo PIR'],
      deleteRef:['Delete','Recognition only']};
    if(engineering[state.screen]){
      const [title,line]=engineering[state.screen];
      return {title,lines:[line],display:[title,line],row:1,current:line,indicators,
        note:state.screen==='deleteRef'?'The manual names this submenu but does not specify the exact deletion confirmation. No removal is reproduced.':'Only the single fictional spare exists in this exercise. No serial number, hardware or real RF signal is used.'};
    }
    if(state.screen==='maintenance')return {title:'Maintenance',lines:['Walk Test'],display:['Maintenance','Walk Test'],row:1,current:'Walk Test',indicators,note};
    if(state.screen==='testPick')return {title:'Walk Test',lines:testLabels,display:['Walk Test',...testLabels],row:state.testKind+1,current:testLabels[state.testKind],indicators,note};
    if(state.screen==='walking')return {title:testLabels[state.testKind],lines:['MAKE WALK TEST','AND HIT ANY KEY'],display:['MAKE WALK TEST','AND HIT ANY KEY'],row:1,
      current:'AND HIT ANY KEY',indicators,note:'Trigger the fictional inputs, then press any mapped Panda keypad button to see the results.'};
    if(state.screen==='walkResult'){
      const matching=resultsFor(state);
      const zone=matching[Math.min(state.index,matching.length-1)];
      const label=zone?'Zone '+String(zone.id).padStart(2,'0')+' · '+zone.name:state.testKind?'All demo zones triggered':'No demo zones triggered';
      const title=state.testKind?'Quick test results':'Full test results';
      return {title,lines:[label],display:[title,label,...(zone&&!state.testKind?[zone.type]:[])],row:1,current:label,indicators,
        note:state.testKind?'Quick shows fictional zones that did not trigger.':'Full shows triggered fictional zones and their detector types.'};
    }
    if(state.screen==='menu'||state.screen==='view'){
      const nested=state.screen==='view',labels=nested?viewRows:menuFor(state);
      const title=nested?'View':state.menuMode==='report'?'Read-only sample':'User Functions';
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
