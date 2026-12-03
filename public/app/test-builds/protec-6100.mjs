const url = 'https://www.manualslib.com/manual/1853879/Protec-6100.html';
const logs = {
  'fire-log':[
    ['Device in alarm','12/11/26 15:42:00','Address 018'],
    ['Device in alarm','10/11/26 10:14:03','Address 004'],
  ],
  'general-log':[
    ['Device fault','12/11/26 09:14:08','Address 022'],
    ['Device fault','09/11/26 13:32:00','Address 011'],
  ],
};
const menuItems=[
  ['View Faults','faults'],['View Disablements','disablements'],['Clear System Faults'],['Test Indications'],
  ['Zone Options','zone-options'],['Disable Options'],['Set Date and Time'],['View Alarm Count','count'],
  ['View Fire Event Log','fire-log'],['View General Event Log','general-log'],['Exit Menu','exit'],
];
const engineerItems=[
  ...menuItems.slice(0,-1).map(([name,target])=>[target==='zone-options'?'Program Zone Options':name,target]),
  ['Log Loop Devices'],['Program Address Data','program-address'],['Exchange Devices'],['Disable a device'],['Device RVAV'],
  ['Edit Device Text'],['Edit Zone Text'],['Clear Fire Event Log'],['Clear General Event Log'],['Display Loop Device Data'],
  ['Display Diagnostic Data'],['Display Panel Details'],['Connect to PC Using USB'],['Restart System'],menuItems.at(-1),
];
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · User'},{id:'al3',label:'Level 3 · Engineer'}];
const menuFor=s=>s.role==='al3'?engineerItems:menuItems;
const initialState=(role='al2')=>({role,screen:'normal',cursor:0,condition:'normal',zone:1,field:0,testZone:0,tested:false,allocated:false});
const preserve=(s,n)=>({...n,testZone:s.testZone,tested:s.tested,allocated:s.allocated});
const controlsAllowed=(s,k)=>k==='demo-protec61-detector'?Boolean(s.testZone&&!s.tested):k==='up'||k==='down'?['zone-options','program-address'].includes(s.screen):['demo-menu','demo-empty','fire-log','general-log'].includes(k)?s.role!=='al1':true;
const scenarios=new Set(['normal','fire','zone-fault',...Object.keys(logs)]);
const go=(state,screen,cursor=0)=>({...state,screen,cursor});
const wrap=(n,length)=>(n+length)%length;
const liveFault=[['Device fault','12/11/26 09:14:08','Address 022'],['Loop device no reply','12/11/26 10:31:02','Address 017']];
const liveFire=[['Address 018 optical','Zone 2','12/11/26 15:42:00'],['Address 024 optical','Zone 7','12/11/26 15:44:01']];
const titles={'fire-log':'View fire event log','general-log':'View general event log',faults:'View Faults',disablements:'View Disablements',count:'View Alarm Count','fire-details':'Fire detail'};
function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...state,role:role.id,screen:role.id==='al1'?state.condition:'menu',selection:0,direct:false};
  if(key==='demo-protec61-detector')return state.testZone&&!state.tested?{...state,tested:true}:state;
  if(!controlsAllowed(state,key))return state;
  if(scenarios.has(key))return preserve(state,{...initialState(state.role),screen:key,condition:logs[key]?'normal':key});
  if(key==='demo-menu')return {...go(state,'menu'),direct:false,selection:0};
  if(key==='demo-empty')return preserve(state,{...go(initialState(state.role),'menu'),direct:false,selection:0,empty:true});
  if(!['left','right','enter','back','up','down'].includes(key))return state;
  const {screen,cursor}=state;
  const dir=key==='left'?-1:1;
  const move=key==='left'||key==='right';
  if(screen==='normal'&&key==='enter'&&state.role!=='al1')return {...go(state,'menu'),selection:0,direct:false};
  if(screen==='menu'){
    const options=menuFor(state);
    if(move) return {...state,selection:wrap(state.selection+dir,options.length)};
    if(key==='back') return go(state,state.condition);
    const dest=options[state.selection][1];
    return dest==='exit'?go(state,state.condition):
      dest?{...go(state,dest),field:0,choice:state.allocated}:state;
  }
  if(screen==='zone-options'){
    if(key==='enter'||key==='back')return go(state,'menu');
    if(key==='up'||key==='down')return {...state,field:wrap(state.field+(key==='down'?1:-1),3)};
    if(!move)return state;
    if(state.field===0)return {...state,zone:3-state.zone};
    if(state.field===1||(![0,state.zone].includes(state.testZone)))return state;
    return {...state,testZone:state.testZone?0:state.zone,tested:false};
  }
  if(screen==='program-address'&&state.role==='al3'){
    if(key==='back')return go(state,'menu');
    if(key==='up'||key==='down')return {...state,field:state.field?0:1};
    if(move&&state.field===1)return {...state,choice:!state.choice};
    if(key==='enter'&&state.choice!==state.allocated)return go(state,'address-save');
    return state;
  }
  if(screen==='address-save'&&state.role==='al3'){
    if(key==='enter')return {...go(state,'normal'),condition:'normal',allocated:state.choice};
    if(move||key==='back')return go(state,'program-address');
    return state;
  }
  if(screen==='fire'&&key==='enter')return go(state,'fire-details');
  if(screen==='fire-details'){
    if(!move)return go(state,'fire');
    return go(state,screen,wrap(cursor+dir,liveFire.length));
  }
  if(!Object.hasOwn(titles,screen))return state;
  if(!move)return state.direct===false?go(state,'menu'):preserve(state,initialState(state.role));
  const entries=state.empty?[]:logs[screen]||(screen==='faults'&&state.condition==='zone-fault'?liveFault:[]);
  const index=Math.max(0,Math.min(entries.length-1,cursor+(key==='left'?1:-1)));
  return cursor===index?state:go(state,screen,index);
}

function view(state) {
  const {screen,cursor,condition}=state;
  const activeFire=condition==='fire',activeFault=condition==='zone-fault';
  const indicators=[
    {label:'Power',active:true,color:'green'},
    {label:'General Fire',active:activeFire,color:'red'},
    {label:'General Fault',active:activeFault,color:'yellow'},
    {label:'General Test',active:!!state.testZone,color:'yellow'},
    ...Array.from({length:16},(_,i)=>{
      const n=i+1;
      const inFire=activeFire&&(n===2||n===7), inFault=activeFault&&n===4;
      return {label:'Zone '+n,active:inFire||inFault||n===state.testZone,
        ...(inFire?{color:'red',pattern:'flashing'}:inFault?{color:'yellow',pattern:'flashing'}:n===state.testZone?{color:'yellow'}:{})};
    }),
  ];
  const display=(title,lines,note,selectedRow=null,current='')=>({title,lines,note,selectedRow,current,indicators});
  if(screen==='zone-options'){
    const lines=['Zone     '+state.zone,'Disabled off','Testing   '+(state.testZone===state.zone?'on':'off')];
    return display('Zone Options',lines,state.testZone&&state.testZone!==state.zone?'Only one zone can be in this fictional test at a time.':state.tested?'Fictional detector tested. Switch Testing off to end.':'Up/Down selects a row. Left/Right changes Zone or Testing, never Disabled.',state.field,lines[state.field]);
  }
  if(screen==='program-address'){
    const lines=['Address 005','Snum '+(state.choice?'A005F0'+(state.allocated?'':' +'):'000000'),'Training spare'];
    return display('Program Address Data',lines,'A fictional logged spare and one sample address only. Up/Down selects Snum. Enter reviews pending changes.',state.field,lines[state.field]);
  }
  if(screen==='address-save')return display('Warning',['Update demo site data','Continue?'],'Enter saves only the fictional Address 005 change. Left/Right or Back returns to the editor.',1,'Continue?');
  if(screen==='menu'){
    const [label,target]=menuFor(state)[state.selection];
    return display(state.role==='al3'?'Engineer menu':'User menu',[state.role==='al3'?'ENGINEER MENU':'USER MENU',label,'◂   ► Browse'],target?'Enter opens the highlighted sample view.':'Recognition only. This option cannot be selected in FINDR.',1,label);
  }
  if(screen==='count')return display(titles[screen],['View alarm count',state.empty?'0 alarms':'5 alarms'],
    'This is a fictional counter. Enter returns to the selected menu item; it never resets the count.',1,state.empty?'0 alarms':'5 alarms');
  if(screen==='fire-details'){
    const [address,zone,time]=liveFire[cursor];
    return display(titles[screen],['Fire '+(cursor+1)+' of '+liveFire.length,address,zone,time],
      'Browse the two fictional devices with left/right. Enter or Escape returns to the overview.',1,address);
  }
  if(Object.hasOwn(titles,screen)){
    const entries=state.empty?[]:logs[screen]||(screen==='faults'&&activeFault?liveFault:[]);
    const title=titles[screen];
    if(!entries.length)return display(title,[title,'No events to view'],'No matching events in this fictional scenario. Enter returns.',1,'No events to view');
    const event=entries[cursor];
    const record=(screen==='faults'?'Fault ':'Event ')+String(cursor+1).padStart(3,'0');
    return display(title,[record,...event],'Newest is first. Left shows older records and right moves back towards the newest. Enter returns.',0,record+' · '+event.at(-1));
  }
  if(activeFire) return display('Fire condition',['First fire zone 2','Latest fire zone 7','Fire in 2 zones','Enter: view devices'],
    'Two red zone lamps are marked with rings to indicate flashing; no actual flashing or buzzer is simulated.',0,'First fire zone 2');
  if(activeFault) return display('Zone fault',['Example point fault · Address 022','Zone 4 · Sample Store','Zone 4 flashes yellow.'],
    'The yellow ring represents flashing on the real panel.',0,'Address 022 · zone 4');
  return display('SYSTEM NORMAL',['12/11/26 16:00','FINDR demonstration site'],'Use the scenario buttons to learn the display and the read-only menu.');
}

export const trainer={
  id:'protec-6100',title:'Protec Algo-Tec 6100',category:'Fire',
  scope:'UK single-loop 6100, N93-571-87 Issue 5. Blue LCD, fictional zone tests and Engineer allocation of one logged training spare.',
  fascia:'protec-6100-uk',
  image:'protec-6100.webp',packId:'protec-fire',
  source:{title:'Protec 6100 User Manual · N93-571-87 Issue 5 (2019)',url},
  roles,controlAvailable:controlsAllowed,
  controls:[
    {id:'up',label:'Up'}, {id:'down',label:'Down'},
    {id:'demo-protec61-detector',label:'Trigger a fictional detector in the test zone',demo:true},
    {id:'left',label:'← Previous event'}, {id:'right',label:'→ Next event'}, {id:'enter',label:'Enter · Exit log'},
    {id:'normal',label:'Show normal display',demo:true},
    {id:'fire',label:'Show two-zone fire',demo:true},
    {id:'zone-fault',label:'Show zone fault',demo:true},
    {id:'fire-log',label:'Open sample fire log',demo:true},
    {id:'general-log',label:'Open sample general log',demo:true},
    {id:'demo-menu',label:'Open user menu',demo:true},
    {id:'demo-empty',label:'Open empty-log demo',demo:true},
  ],
  workflows:[
    {label:'Start and clear a fictional walk test',description:'In User mode open Zone Options, select a fictional zone and use the Testing row. Return to that zone and turn Testing off to leave it normal.',pdfPage:20,sourceUrl:url+'?page=20'},
    {label:'Allocate or deallocate the logged training spare',description:'In Engineer mode open Program Address Data, then change Snum for the one fictional spare and confirm the demo save. No other addresses or live configuration are editable.',pdfPage:32,sourceUrl:'https://www.manualslib.com/manual/1947399/Protec-6100.html?page=32'},

    {label:'Identify the 6100 fascia',description:'Locate the LCD, general indicators and the first sixteen numbered zone indicators on the 6100 illustration.',pdfPage:10,sourceUrl:url+'?page=10'},
    {label:'Read the normal and fire displays',description:'Contrast the normal display with first and latest fire zones and the total zone count.',pdfPage:16,sourceUrl:url+'?page=16'},
    {label:'Distinguish a zone fault from a fire',description:'Compare the separate general indicator and numbered zone colours in the two fictional conditions.',pdfPage:11,sourceUrl:url+'?page=11'},
    {label:'Navigate the horizontal user menu',description:'Open the read-only user menu and move the highlighted choice with the left or right key. Enter opens supported views.',pdfPage:17,sourceUrl:url+'?page=17'},
    {label:'Browse the fictional fire log',description:'Open from the FINDR shortcut. The latest fire is shown first; compare the address and timestamp when scrolling.',pdfPage:22,sourceUrl:url+'?page=22'},
    {label:'Browse the fictional general log',description:'Open from the FINDR shortcut and compare the non-fire records, without changing or clearing anything.',pdfPage:23,sourceUrl:url+'?page=23'},
  ],
  initialState,press,view,
};
