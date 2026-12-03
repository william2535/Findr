// Morley-IAS DX ConneXion User Manual 996-202-600-3, Rev. 03 (November 2015).
// Displays and inputs are fictional. No live access or configuration is modeled.
const demoFaults = [
  {time:'10:42', zone:'1', location:'Demo east lobby', device:'OPT · L1 A008'},
  {time:'11:16', zone:'3', location:'Demo workshop', device:'MLT · L1 A021'},
];
const archivedEvents = [
  {time:'09:52',name:'Device level fault cleared',location:'Demo store · Zone 2'},
  {time:'09:20',name:'Device level fault',location:'Demo store · Zone 2'},
];
const eventLog = state => state.fault ? [
  ...[...demoFaults].reverse().map(fault=>({...fault,name:'Device level fault'})),
  ...archivedEvents,
] : archivedEvents;

// Revision 03, PDF pp. 6–7, 10, 13, 18 and 25–27; one-loop DXc1.
const lampLabels = ['Fire','Buzzer muted','Sounders silenced','Power','Fault','System fault',
  'Sounder fault','Supply fault','Disablement','Delayed mode','Sounders disabled','Test'];
const units = [
  {code:'S008',label:'Demo east lobby',zone:1,level:'30%',type:'OPT'},
  {code:'S012',label:'Demo store',zone:2,level:'33%',type:'OPT'},
  {code:'S021',label:'Demo workshop',zone:3,level:'27%',type:'MLT'},
  {code:'S023',label:'Demo stair lobby',zone:3,level:'32%',type:'OPT'},
];
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const commission=['1: General Options','2: Loop','3: Local Inputs','4: Local Outputs','5: Zone Text','6: Logic',
  '7: Detection Modes','8: 7 Day Timers','9: Panel','0: Exit Commission'];
const learnLoop=['1: Edit Devices','2: Learn'];
const tests=['1: LEDs','2: LCD','3: Buzzer','4: Zones'];
const testStates=['NOT IN TEST','IN TEST - NO SNDRS'];
const spareUnit={code:'S024',label:'Fictional spare detector',zone:2,level:'30%',type:'OPT'};
const unitList=s=>s.learned?[...units,spareUnit]:units;
const controlAvailable=(s,key)=>key==='demo-detector'?s.screen==='zone-test'&&s.testedZones.length>0:
  key==='demo-spare'?s.role==='al3'&&s.screen==='loop-menu':true;
const actions = ['1: Run Test','2: Set Clock','3: Disable/Enable','4: View','5: Detection Mode','6: Pattern Delays','7: Commission (L3)'];
const viewMenu = ['1: Devices','2: Log','3: Faults','4: Disabled','5: Service Info','6: Alarm Count','7: Voltages','8: System Info'];
const statusMenu = (fault, count)=>['1: Fires (0)','2: Faults ('+(fault?2:0)+')','3: Disabled (0)','4: In Test ('+count+')','5: Actions'];
const arrow = new Set(['up','down','left','right']);
const num = key => key==='two'?2:key==='three'?3:/^digit-[0-9]$/.test(key)?+key.slice(-1):null;

function initialState(role='al2') {
  return {role,learned:false,spareOnLoop:false,testedZones:[],struck:false,testFirst:1,testLast:1,testField:0,testPick:0,screen:'status',fault:false,cursor:0,choice:0,fromView:'actions',viewIndex:0,
    statusIndex:0,actionsIndex:0,reference:false};
}

function gridFor(state) {
  if (state.screen==='panel-menu') return [statusMenu(state.fault,state.testedZones.length),'statusIndex','Status menu'];
  if (state.screen==='actions') return [actions,'actionsIndex','Actions'];
  if(state.screen==='run-test')return [tests,'choice','Run Test'];
  if(state.screen==='commission')return [commission,'choice','Commission'];
  if(state.screen==='loop-menu')return [learnLoop,'choice','Loop'];
  if (state.screen==='view') return [viewMenu,'choice','View Menu'];
  return null;
}
const detailSources = ['devices','log','faults','alarm-count','disabled'];
const toView = state => ({...state,screen:'view',choice:state.viewIndex,reference:false});

function press(state,key) {
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&state.role!==role.id)return {...state,role:role.id,screen:role.id==='al3'?'commission':role.id==='al2'?'actions':'panel-menu',choice:0,actionsIndex:0,statusIndex:0,reference:false};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-spare')return {...state,spareOnLoop:!state.spareOnLoop};
  if (key==='demo-normal') return {...initialState(state.role),learned:state.learned,spareOnLoop:state.spareOnLoop,testedZones:state.testedZones};
  if (key==='demo-fault') return {...initialState(state.role),learned:state.learned,spareOnLoop:state.spareOnLoop,testedZones:state.testedZones,fault:true,cursor:demoFaults.length-1};
  if (key==='open-view') return {...state,screen:'view',fromView:'status',choice:0,reference:false};
  const screen=state.screen,n=num(key);
  if(screen==='zone-test'){
    if(key==='left'||key==='right')return {...state,testField:Math.max(0,Math.min(2,state.testField+(key==='right'?1:-1)))};
    if(key==='up'||key==='down'){
      if(state.testField===2)return {...state,testPick:state.testPick===0?1:0};
      if(state.testField===0)return {...state,testFirst:state.testFirst===1?2:1};
      if(state.testField===1)return {...state,testLast:state.testLast===1?2:1};
    }
    if(key==='select'){
      const a=Math.min(state.testFirst,state.testLast),b=Math.max(state.testFirst,state.testLast);
      return {...state,testedZones:state.testPick===1?Array.from({length:b-a+1},(_,i)=>a+i):[],testField:0,struck:false};
    }
    if(key==='demo-detector')return {...state,struck:true};
  }
  if(screen==='learn-confirm'&&state.role==='al3'&&key==='select')return {...state,screen:'learn-summary',
    added:Number(state.spareOnLoop&&!state.learned),removed:Number(state.learned&&!state.spareOnLoop),learned:state.spareOnLoop};
  if (key==='back') {
    if(screen==='zone-test')return {...state,screen:'run-test',choice:3};
    if(screen==='run-test')return {...state,screen:'actions',actionsIndex:0};
    if(['learn-confirm','learn-summary','edit-devices'].includes(screen))return {...state,screen:'loop-menu',choice:screen==='edit-devices'?0:1};
    if(screen==='loop-menu')return {...state,screen:'commission',choice:1};
    if(screen==='commission')return {...state,role:'al1',screen:'panel-menu',statusIndex:0};
    if(screen==='zone-view')return {...state,screen:'panel-menu',statusIndex:3};
    if (screen==='device') return {...state,screen:'devices'};
    if (detailSources.includes(screen)) return screen==='faults'&&state.faultFrom==='panel-menu'
      ? {...state,screen:'panel-menu'} : toView(state);
    if (screen==='view') return {...state,screen:state.fromView,cursor:state.fault?demoFaults.length-1:0,reference:false};
    if (screen==='actions') return {...state,screen:'panel-menu',reference:false};
    if (screen==='panel-menu') return {...state,screen:'status',cursor:state.fault?demoFaults.length-1:0,reference:false};
    if (screen==='status'&&state.fault) return {...state,screen:'panel-menu'};
    return state;
  }
  if (screen==='status' && (!state.fault || !['up','down'].includes(key))) {
    return n!==null||arrow.has(key)||key==='select'?{...state,screen:'panel-menu'}:state;
  }
  if (screen==='devices'&&key==='select') return {...state,screen:'device'};
  if (screen==='devices'&&(key==='right'||key==='left')) {
    // Only one fictional page is populated in this DXc1 snapshot.
    return state;
  }
  const grid=gridFor(state);
  if (grid) {
    const [labels,field]=grid, i=state[field];
    if(arrow.has(key)){
      const next=key==='up'?i-2:key==='down'?i+2:key==='left'&&i%2?i-1:key==='right'&&!(i%2)?i+1:i;
      return next<0||next>=labels.length?state:{...state,[field]:next,reference:false};
    }
    const choice=n!==null?(n===0&&screen==='commission'?9:n-1):i;
    if ((n===null&&key!=='select')||choice<0||choice>=labels.length) return state;
    const s={...state,[field]:choice,reference:false};
    if(screen==='panel-menu'&&choice===3)return {...s,screen:'zone-view'};
    if(screen==='panel-menu'&&choice===4&&state.role==='al1')return {...s,reference:true};
    if(screen==='actions'&&choice===0&&state.role!=='al1')return {...s,screen:'run-test',choice:0};
    if(screen==='actions'&&choice===6&&state.role==='al3')return {...s,screen:'commission',choice:0};
    if(screen==='commission'&&choice===9)return {...s,screen:'actions',role:'al2'};
    if(screen==='commission'&&choice===1&&state.role==='al3')return {...s,screen:'loop-menu',choice:0};
    if(screen==='loop-menu'&&state.role==='al3')return {...s,screen:choice===0?'edit-devices':'learn-confirm'};
    if(screen==='run-test'&&choice===3&&state.role!=='al1')return {...s,screen:'zone-test',testFirst:1,testLast:1,testField:0,testPick:state.testedZones.length?1:0,struck:false};
    if (screen==='panel-menu'&&choice===4) return {...s,screen:'actions',actionsIndex:0};
    if (screen==='panel-menu'&&choice===1) return {...s,screen:'faults',cursor:0,faultFrom:'panel-menu'};
    if (screen==='actions'&&choice===3) return {...s,screen:'view',fromView:'actions',choice:0};
    if (screen==='view'){
      const destination={0:'devices',1:'log',2:'faults',3:'disabled',5:'alarm-count'}[choice];
      if(destination) return {...s,screen:destination,cursor:0,viewIndex:choice,faultFrom:'view'};
    }
    return {...s,reference:true};
  }
  if (key!=='up'&&key!=='down') return state;
  const length=screen==='devices'?unitList(state).length:screen==='log'?eventLog(state).length:
    ['status','faults'].includes(screen)&&state.fault?demoFaults.length:0;
  if(!length) return state;
  return {...state,cursor:Math.max(0,Math.min(length-1,state.cursor+(key==='up'?-1:1)))};
}

function view(state) {
  const indicators=lampLabels.map(label=>({label,active:label==='Power'||label==='Fault'&&state.fault||label==='Test'&&state.testedZones.length>0,
    color:label==='Power'?'green':label==='Fire'?'red':'yellow'}));
  if(state.screen==='zone-test'){
    const rows=['First zone: '+state.testFirst,'Last zone: '+state.testLast,'Enter New Status: '+testStates[state.testPick]];
    const lines=[...rows,state.testedZones.length?'In test: '+state.testedZones.join(', '):'No zones in test',...(state.struck?['Demo detector tested.']:[])];
    return {title:'Zone Test',indicators,lines,rows:lines,selectedRow:state.testField,note:'Left/Right selects a field, Up/Down changes it. OK confirms. NOT IN TEST and OK clears the exercise. Back only leaves the view.'};
  }
  if(state.screen==='zone-view')return {title:'In Test',indicators,lines:[state.testedZones.length?'Zones: '+state.testedZones.join(', '):'No zones in test']};
  if(state.screen==='learn-confirm')return {title:'Learn',indicators,lines:['Loop: 1   Learn devices?','OK:Confirm    ↵:Cancel'],note:'Only the fictional spare can be added or removed in this demo.'};
  if(state.screen==='learn-summary')return {title:'Loop',indicators,lines:['Loop: 1  Total: '+unitList(state).length,'Added:'+state.added+' Removed:'+state.removed+' Changed:0']};
  if(state.screen==='edit-devices')return {title:'Edit Devices',indicators,lines:unitList(state).map(f=>f.code+' '+f.label),note:'Fictional inventory is read-only here.'};
  const grid=gridFor(state);
  if(grid){
    const [labels,field,title]=grid, matrix=[];
    for(let i=0;i<labels.length;i+=2)matrix.push(labels.slice(i,i+2));
    return {title,indicators,lines:labels,matrix,selected:[Math.floor(state[field]/2),state[field]%2],
      note:state.reference?'Recognise this option; it is not interactive in the read-only trainer.':
        'Use the arrow keys and OK, or the matching numbered key. The demo assumes authorised access; no code is entered.'};
  }
  if(state.screen==='devices'){
    const rows=unitList(state).map(unit=>unit.code+' '+unit.type+' · '+unit.level);
    return {title:'Devices · Loop 1',indicators,lines:rows,rows,selectedRow:state.cursor,
      note:'On the single-loop DXc1, Devices opens Loop 1 directly. ▲/▼ moves between demo addresses; OK opens the selected device.'};
  }
  if(state.screen==='device'){
    const unit=unitList(state)[state.cursor];
    return {title:'Device details',indicators,lines:['Loop 1 · Zone '+unit.zone,unit.code+' · '+unit.label,
      'Type '+unit.type+' · Level '+unit.level],note:'All readings are fictional. Exit returns to the same device in the list.'};
  }
  if(state.screen==='log'){
    const list=eventLog(state),entry=list[state.cursor],position=String(state.cursor+1).padStart(3,'0')+'/'+list.length;
    return {title:'Event Log',indicators,lines:[position+'   20-Nov '+entry.time,entry.name,entry.location],
      current:'Entry '+position,note:'Entry 001 is the newest. ▲/▼ review the sample entries. Exit returns to View.'};
  }
  if(state.screen==='alarm-count') return {title:'Alarm Count',indicators,lines:['Current Alarm Count: 0'],
    note:'A fictional count of entries into alarm. It cannot be reset in this trainer.'};
  if(state.screen==='disabled') return {title:'Disabled',indicators,lines:['No disablements in this scenario'],
    note:'This is a read-only status display; nothing is disabled or enabled.'};
  if(!state.fault){
    if(state.screen==='faults') return {title:'View Faults',indicators,lines:['No faults present'],
      note:'Exit returns to the previous menu.'};
    return {title:'Status Normal',indicators,lines:['Morley-IAS · DX ConneXion','Training panel   20-Nov 11:30'],
      note:'Open the status menu with a direction key, OK or a digit. The display and date are fictional.'};
  }
  const fault=demoFaults[state.cursor],position=(state.cursor+1)+'/'+demoFaults.length;
  return {title:state.screen==='faults'?'View Faults':'Fault summary',indicators,
    lines:['Fault '+position+'  at '+fault.time,'Zone '+fault.zone+' · '+fault.location,fault.device+' · Device level fault'],
    current:'Fault '+position,
    note:state.screen==='faults'?'The fault list starts at the first active fault. ▲/▼ moves between the fictional faults.':
      'The latest active fault appears first. ▲/▼ scrolls; Exit opens the status menu.'};
}

export const trainer = {
  id:'morley-dx-connexion',title:'Morley-IAS DX ConneXion',category:'Fire',
  scope:'DXc1 single loop · manual Rev. 03, software v1.18 or later · interactive roles, read-only reports, fictional spare and zone test',
  fascia:'morley-dxc1',
  video:{title:'DXc1 front panel overview (J1 Fire Systems)',url:'https://www.youtube.com/watch?v=Tf7P040AG_A&t=2s'},
  image:'morley-ias-dx-connexion.webp',packId:'morley-ias-fire',
  source:{
    title:'Morley-IAS DX ConneXion User Manual · 996-202-600-3 Rev. 03',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Morley-IAS-DX-ConneXion-Fire-Control-Panel-User-Guide.pdf',
  },
  roles,controlAvailable,
  controls:[
    {id:'demo-detector',label:'Trigger the demo detector',demo:true},
    {id:'demo-spare',label:'Toggle fictional spare on demo loop',demo:true},
    {id:'up',label:'▲ Up'}, {id:'down',label:'▼ Down'}, {id:'select',label:'OK'},
    {id:'left',label:'◀ Left'}, {id:'right',label:'▶ Right'},
    {id:'two',label:'2'}, {id:'three',label:'3'}, {id:'back',label:'↵ Back'},
    ...[0,1,4,5,6,7,8,9].map(n=>({id:'digit-'+n,label:String(n)})),
    {id:'open-view',label:'Open sample View menu',demo:true},
    {id:'demo-fault',label:'Load two sample faults',demo:true},
    {id:'demo-normal',label:'Load normal scenario',demo:true},
  ],
  workflows:[
    {label:'Recognise Power and Fault indicators',description:'Compare the green Power lamp and yellow Fault lamp in fictional states.',pdfPage:7},
    {label:'Read the latest fault',description:'Load two sample faults. The latest appears first on the status display; use the arrows to review the other fault.',pdfPage:13},
    {label:'Navigate the physical menu',description:'Open Status, then 5: Actions → 4: View. This fictional trainer starts with operator permission and skips any access prompt.',pdfPage:18},
    {label:'Inspect device readings',description:'Open 1: Devices. The DXc1 goes straight to Loop 1; select a demo address to read its type and level.',pdfPage:26},
    {label:'Read alarm count',description:'Open 6: Alarm Count from View. The count is fictional and read-only.',pdfPage:27},
    {label:'Start or stop a fictional zone walk test',description:'In Level 2, open 1 Run Test → 4 Zones; set a fictional range, choose IN TEST - NO SNDRS and confirm OK. Choose NOT IN TEST and confirm OK to finish.',pdfPage:20},
    {label:'Browse the Event Log',description:'Open the sample View menu and select 2: Log. Entry 001 is the most recent event.',pdfPage:26},
    {label:'Review active faults',description:'Select 3: Faults in the sample View menu. Review current faults or see that no faults are present in the normal scenario.',pdfPage:26},
  ],
  initialState,press,view,
};
