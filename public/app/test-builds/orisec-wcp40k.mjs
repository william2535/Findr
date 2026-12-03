const url='https://arrowesecurity.co.uk/wp-content/uploads/2024/08/ORISEC-W-CP-40E-W-CP-40K-W-CP-40T-User-Guide.pdf';
const engineerManual='https://www.direktronik.se/globalassets/_product-images--pdf/5.-overvakning/5.3-perimeterskydd/01.-rorelsesensorer-a50/w-cp-40-installation-2.pdf';
const filters=['All Events','Alarms','Tampers','Faults','Open & Close','Tests','Restore','Custom'];
const records=[
  {title:'Zone 02 Fault Restore', name:'Demo storeroom', date:'Area A · 12 Sep 10:28', type:'Restore', number:4},
  {title:'Zone 02 Fault Alarm', name:'Demo storeroom', date:'Area A · 12 Sep 10:24', type:'Faults', number:3},
  {title:'Tamper 03 Alarm', name:'Demo corridor', date:'Area A · 12 Sep 10:18', type:'Tampers', number:2},
  {title:'Intruder Alarm 04', name:'Demo workshop', date:'Area B · 12 Sep 10:09', type:'Alarms', number:1},
];
const views = ['View event log','View mandatory log','View chime log'];
const chimes = [
  {title:'Demo chime 2', name:'Zone 04', date:'Demo workshop', number:2},
  {title:'Demo chime 1', name:'Zone 03', date:'Demo corridor', number:1},
];
const status = {
  normal: {title:'Normal status example', lines:['All zones healthy.'], color:'blue'},
  ready: {title:'User-menu status example', lines:['The authorised user menu is selected and the system is ready.'], color:'green'},
  active: {title:'Active-zone status example', lines:['One or more fictional zones are active.'], color:'yellow'},
};
const roles=Object.freeze([{id:'user',label:'User'},{id:'manager',label:'Manager'},{id:'master',label:'Master'},{id:'engineer',label:'Engineer'}].map(Object.freeze));
const privileged=state=>state.role==='manager'||state.role==='master';
const practiceZones=['Demo corridor','Demo workshop'];
const initialState=(role='manager',learned=false)=>({role,learned,screen:'normal',filter:0,index:0,selected:0,fromMenu:false,fromRoot:false,tested:[]});
const entriesForRole=state=>state.role==='engineer'?['Setup Wireless Zones']:privileged(state)?['System Event Logs','System tests']:['View status'];
const simButtons=['open-root','open-menu','open-log','demo-zone-1','demo-zone-2'];
const canLearn=state=>state.role==='engineer'&&state.screen==='wireless-id'&&state.wirelessField===1&&state.learnMode===0&&!state.learned;
const controlAvailable=(state,key)=>key==='demo-learn-wireless'?canLearn(state):!simButtons.includes(key)||key==='open-root'||(
  privileged(state)&&(key==='open-menu'||key==='open-log'||state.screen==='walk-test'));
const entries = (filter,screen='log')=>{
  if(screen==='chime') return chimes;
  const eligible=screen==='mandatory'?records.filter(event=>event.type==='Alarms'||event.type==='Tampers'):records;
  return filter===0 ? eligible : eligible.filter(event=>event.type===filters[filter]);
};
const limit = (n,max)=>Math.max(0,Math.min(max,n));

export const trainer = {
  id:'orisec-wcp40k', title:'Orisec W-CP-40K', category:'Intruder',
  fascia:'orisec-wcp40k-keyed',
  scope:'Physical-key W-CP-40K. Compare status colours and browse fictional system, mandatory and chime histories. This is not the touchscreen or end-station variant.',
  image:'orisec-w-cp-40k-w-cp-40t-w-cp-40e.webp',packId:'orisec-security',
  source:{title:'Orisec W-CP-40E, W-CP-40K & W-CP-40T User Guide · INS092 (2018, archived copy)',url},
  roles, controlAvailable,
  sources:[{title:'Orisec W-CP-40 Wireless Control Panel Installation Manual · exact W-CP-40K, pp.17, 70',url:engineerManual}],
  controls:[
    {id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},{id:'right',label:'→'},{id:'back',label:'Back'},{id:'enter',label:'Enter'},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'ready',label:'Show authorised ready example',demo:true},
    {id:'active',label:'Simulate an active-zone indication',demo:true},
    {id:'open-root',label:'Open selected access menu',demo:true},
    {id:'demo-zone-1',label:'Simulate corridor detector',demo:true},
    {id:'demo-zone-2',label:'Simulate workshop detector',demo:true},
    {id:'demo-learn-wireless',label:'Learn the fictional wireless detector',demo:true},
    {id:'open-menu',label:'Open sample System Event Logs menu',demo:true},
    {id:'open-log',label:'Open sample event log directly',demo:true},
  ],
  workflows:[
    {label:'Start and finish a fictional walk test',
      description:'Choose Manager or Master above the keypad. Open its access menu and select System tests, then Walk test zones. Use the demo detector buttons and press Back to end.',
      pdfPage:35},
    {label:'Recognise the W-CP-40K fascia',description:'Use the manual to identify the LCD, directional keys and single status LED. Do not identify the model by the family photo alone.',pdfPage:7},
    {label:'Distinguish the status colours',description:'Compare blue normal status, green authorised ready status and yellow for an active-zone example.',pdfPage:10},
    {label:'Choose a fictional log',description:'Open the sample System Event Logs menu. Up and Down highlight a view; Enter opens it and Back returns to the list.',pdfPage:25},
    {label:'Read the chime history',description:'Open View chime log and compare the zone number and description in the middle two rows.',pdfPage:27},
    {label:'Browse read-only records',description:'Open the authorised demo log and use Up and Down to browse fictional event records.',pdfPage:26},
    {label:'Filter the event display',description:'Use Left and Right to change the filter. Filters with no fictional sample records are shown empty.',pdfPage:26},
  ],
  initialState,
  press(state,key) {
    if (typeof key==='string'&&key.startsWith('practice-role:')) {
      const role=key.slice(14);
      return roles.some(item=>item.id===role)&&role!==state.role ? {...initialState(role,state.learned),screen:'role-menu'} : state;
    }
    if (!controlAvailable(state,key)) return state;
    if (Object.hasOwn(status,key)) return {...initialState(state.role,state.learned),screen:key};
    if (key==='open-root') return {...initialState(state.role,state.learned),screen:'role-menu'};
    if (key==='open-log') return {...initialState(state.role,state.learned),screen:'log'};
    if (key==='open-menu') return {...initialState(state.role,state.learned),screen:'menu'};
    if (state.role==='engineer'&&state.screen==='wireless-id'){
      if(key==='back')return {...state,screen:'role-menu',selected:0};
      if(key==='down'||key==='up')return {...state,wirelessField:key==='down'?1:0};
      if(state.wirelessField===1){
        if(key==='left'||key==='right')return {...state,learnMode:limit(state.learnMode+(key==='right'?1:-1),2)};
      }
      if(key==='demo-learn-wireless'&&state.wirelessField===1&&canLearn(state))return {...state,learned:true,learnMode:2};
      return state;
    }
    if (state.screen==='role-menu') {
      if (key==='back') return initialState(state.role,state.learned);
      if (key==='up'||key==='down') return {...state,selected:limit(state.selected+(key==='down'?1:-1),entriesForRole(state).length-1)};
      if (key==='enter'||key==='right') return state.role==='engineer'?{...state,screen:'wireless-id',wirelessField:0,learnMode:state.learned?2:0}:privileged(state)?{...state,screen:state.selected===1?'test-menu':'menu',selected:0,fromRoot:true}:initialState(state.role,state.learned);
      return state;
    }
    if (state.screen==='test-menu'&&privileged(state)) {
      if (key==='back') return {...state,screen:'role-menu',selected:1,tested:[]};
      if (key==='enter'||key==='right') return {...state,screen:'walk-test',selected:0,tested:[]};
      return state;
    }
    if (state.screen==='walk-test'&&privileged(state)) {
      if (key==='back') return {...state,screen:'test-menu',selected:0,tested:[]};
      const demo=key==='demo-zone-1'?0:key==='demo-zone-2'?1:-1;
      if(demo>=0&&!state.tested.includes(demo))return {...state,tested:[...state.tested,demo],selected:demo};
      if(key==='up'||key==='down')return {...state,selected:limit(state.selected+(key==='down'?1:-1),practiceZones.length-1)};
      return state;
    }
    if (state.screen==='menu') {
      if (key==='back') return state.fromRoot?{...state,screen:'role-menu',selected:0}:initialState(state.role,state.learned);
      if (key==='up'||key==='down')
        return {...state,selected:limit(state.selected+(key==='down'?1:-1),views.length-1)};
      if (key==='enter')
        return {...state,screen:['log','mandatory','chime'][state.selected],fromMenu:true,filter:0,index:0};
      return state;
    }
    if (!['log','mandatory','chime'].includes(state.screen)) return state;
    if (key==='back') return state.fromMenu ? {...state,screen:'menu',filter:0,index:0} : initialState(state.role,state.learned);
    if (state.screen==='chime' && (key==='left'||key==='right')) return state;
    if (key==='left'||key==='right') return {...state,filter:limit(state.filter+(key==='right'?1:-1),filters.length-1),index:0};
    if (key==='up'||key==='down') return {...state,index:limit(state.index+(key==='up'?1:-1),entries(state.filter,state.screen).length-1)};
    return state;
  },
  view(state) {
    if(state.screen==='wireless-id'){
      const mode=['Learn','Auto Learn','Status'][state.learnMode];
      return {title:'Setup Wireless Zones',lines:['Z 05: Demo spare',state.learned?'ID: DEMO-05':'ID:',state.learned?'Fictional PIR learned':'no device learnt...',mode],
        display:['Z 05: Demo spare',state.learned?'ID: DEMO-05':'ID:',state.learned?'Fictional PIR learned':'no device learnt...',mode],
        selected:state.wirelessField-1,current:state.wirelessField===1?'ID field · '+mode:'Zone 05 · Demo spare',
        note:'Down selects the ID field. Only Learn can add the fictional detector. Auto Learn and single-device removal are not simulated.'};
    }
    if(state.screen==='role-menu'||state.screen==='test-menu'){
      const lines=state.screen==='test-menu'?['Walk test zones']:entriesForRole(state);
      const title=state.screen==='test-menu'?'System tests':roles.find(r=>r.id===state.role).label+' menu';
      return {title,lines,current:lines[state.selected],selected:state.selected,display:[title,...lines],
        note:'FINDR access selector opens a practice menu without a code. The Engineer menu has a separate fictional wireless Learn exercise.'};
    }
    if(state.screen==='walk-test'){
      const status=state.tested.includes(state.selected)?'Tested':'Not yet tested';
      const title='Walk test zones',count=`Tested ${state.tested.length} / ${practiceZones.length}`;
      return {title,lines:[count,practiceZones[state.selected],status],display:[title,count,practiceZones[state.selected],status],selected:1,
        current:`${practiceZones[state.selected]}: ${status}`,note:'Fictional walk test active. Use the demo detector buttons; Back ends the test without touching hardware.'};
    }
    if (state.screen==='menu') return {
      title:'System Event Logs', lines:[...views], current:views[state.selected], selected:state.selected,
      display:['System Event Logs',...views], note:'This is a fictional menu. The real access sequence and Print log are not modelled.',
    };
    if (state.screen==='chime') {
      const entry=chimes[state.index];
      return {title:entry.title,lines:[entry.name,entry.date],display:['',entry.name,entry.date,''],
        number:entry.number,current:`Chime ${entry.number}: ${entry.name} · ${entry.date}`,
        note:'Fictional chime records. Up and Down browse; Back returns to the menu.'};
    }
    if (state.screen==='log'||state.screen==='mandatory') {
      const name=filters[state.filter], entry=entries(state.filter,state.screen)[state.index];
      return {title:entry?.title || 'No sample records',
        lines:entry ? [entry.name,entry.date,`${name} · Event ${entry.number}`] : [name],
        display:entry?[entry.title,entry.name,entry.date,name]:['No sample records','','',name],
        number:entry?.number,current:`${name}: ${entry ? 'event '+entry.number+' · '+entry.title : 'no sample records'}`,
        note:'FINDR log fixture. Up moves back, Down forward; Left and Right change the filter. No actions modify the log.'};
    }
    const example = Object.hasOwn(status,state.screen) ? status[state.screen] : status.normal;
    const summary={normal:'System Ready',ready:'User Menu',active:'Zone Active'}[state.screen] || 'System Ready';
    return {title:example.title,lines:[...example.lines],display:['24/09       12:14:24','Orisec',summary],indicators:[{label:`Status (${example.color})`,active:true,color:example.color}],
      note:'FINDR teaching overlay. The real model uses a single multi-colour LED; these headings are not keypad messages.'};
  },
};
