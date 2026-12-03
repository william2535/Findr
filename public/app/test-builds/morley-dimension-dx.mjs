// Morley-IAS Dimension DX1e-20S, 996-148-000-5 Rev 5 (checked against Rev 4). This catalogue model
// is not the DX ConneXion. Read-only fictional fixtures; no panel interface.
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const userOptions=[['1','Commission'],['2','Test'],['3','Clock'],['4','Disable/Enable'],['5','View Mode']];
const testOptions=[['1','LEDs'],['2','LCD'],['3','Zones'],['4','Outputs'],['5','Buzzer']];
const zoneOptions=[['1','Set-up Zone Tests'],['2','Stop All Zone Tests']];
const commissionOptions=[['1','Set-up'],['2','Local Outputs'],['3','Loop'],['4','Zone Text']];
const loopOptions=[['1','Edit Devices'],['2','Learn']];
const controlAvailable=(s,key)=>key==='demo-detector'?s.screen==='zoneState'&&s.onTest.includes(s.testZone):
  key==='demo-spare'?s.role==='al3'&&s.screen==='loopMenu':true;
const points = [
  {zone:'04',address:'019',type:'OPT',time:'11:18',location:'DEMO EAST CORRIDOR',point:'DEMO OFFICE DOOR'},
  {zone:'02',address:'012',type:'OPT',time:'11:03',location:'DEMO WEST LOBBY',point:'DEMO STORES DOOR'},
];
const archived = [
  {time:'10:32',text:'DEVICE FAULT CLEARED'},
  {time:'09:56',text:'NO REPLY FROM DEVICE'},
];
const log = fault => fault
  ? [...points.map(item=>({time:item.time,text:'NO REPLY FROM DEVICE'})),...archived] : archived;
const padded = (number,width) => String(number).padStart(width,'0');

function initialState(role='al1') {
  return {role,readOnly:false,onTest:[],tested:[],learned:false,spareOnLoop:false,testZone:1,testPick:false,screen:'normal',fault:false,index:0};
}
const go = (state,screen,index=0) => ({...state,screen,index});
const status = state => state.fault ? 'summary' : 'normal';
const readScreens=['devices','log','viewFaults','viewFaultText','disabled','service','count','volts','version'];
const moreScreens=['count','volts','version'];
const pageOne=[['1','Devices'],['2','Log'],['3','Faults'],['4','Disabled'],['5','Service Info']];
const pageTwo=[['6','Alarm Count'],['7','Voltages'],['8','Version']];
const deviceSamples=[['001','OPT','029%'],['012','OPT','035%'],['019','OPT','031%']];
const voltageSamples=['BATTERY VOLTS = 25.8','CHARGER = 27.1','SUPPLY = 28.0'];
function press(state,key) {
  const {screen,fault,index} = state;
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...go(state,role.id==='al1'?status(state):role.id==='al2'?'userMenu':'commission'),role:role.id,readOnly:false};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-spare')return {...state,spareOnLoop:!state.spareOnLoop};
  if(screen==='learnConfirm'&&state.role==='al3'&&key==='enter')return {...go(state,'learnSummary'),learned:state.spareOnLoop,
    added:Number(state.spareOnLoop&&!state.learned),removed:Number(state.learned&&!state.spareOnLoop)};
  if(screen==='zoneState'&&state.role==='al2'){
    if(key==='up'||key==='down'){
      const testZone=state.testZone===1?2:1;
      return {...state,testZone,testPick:state.onTest.includes(testZone)};
    }
    if(key==='left'||key==='right')return {...state,testPick:!state.testPick};
    if(key==='enter')return {...state,onTest:state.testPick?[...new Set([...state.onTest,state.testZone])]:state.onTest.filter(z=>z!==state.testZone),
      tested:state.testPick?state.tested:state.tested.filter(z=>z!==state.testZone)};
    if(key==='demo-detector')return {...state,tested:[...new Set([...state.tested,state.testZone])]};
  }
  if(screen==='stopConfirm'&&state.role==='al2'&&key==='enter')return {...go(state,'zonesMenu'),onTest:[],tested:[]};
  if (key==='demo-normal') return {...go(state,'normal'),fault:false};
  if (key==='demo-fault') return {...go(state,'zone'),fault:true};
  if (key==='demo-menu') return {...go(state,'readMenu'),readOnly:true};
  if (key==='back') {
    const parent={loopMenu:'commission',editDevices:'loopMenu',learnConfirm:'loopMenu',learnSummary:'loopMenu',testMenu:'userMenu',zonesMenu:'testMenu',zoneState:'zonesMenu',stopConfirm:'zonesMenu'};
    if(parent[screen])return go(state,parent[screen]);
    if (readScreens.includes(screen)) return go(state,moreScreens.includes(screen)?'viewMore':'view');
    if (screen==='view' || screen==='viewMore') return go(state,state.readOnly?'readMenu':'userMenu');
    if (screen==='readMenu') return {...go(state,status(state)),readOnly:false};
    if (screen !== 'normal' && screen !== 'summary') return go(state,status(state));
    return state;
  }
  if (screen==='zone' && key==='right') return go(state,'point',index);
  if (screen==='point' && key==='right') return go(state,'location',index);
  if (screen==='location' && key==='left') return go(state,'point',index);
  if (screen==='point' && key==='left') return go(state,'zone',index);
  if(screen==='commission'&&state.role==='al3'&&key==='three')return go(state,'loopMenu');
  if(screen==='loopMenu'&&state.role==='al3'){
    if(key==='one')return go(state,'editDevices');
    if(key==='two')return go(state,'learnConfirm');
  }
  if(screen==='userMenu'&&state.role==='al2'&&key==='two')return go(state,'testMenu');
  if(screen==='testMenu'&&state.role==='al2'&&key==='three')return go(state,'zonesMenu');
  if(screen==='zonesMenu'&&state.role==='al2'){
    if(key==='one')return {...go(state,'zoneState'),testZone:1,testPick:state.onTest.includes(1)};
    if(key==='two')return go(state,'stopConfirm');
  }
  if (screen==='readMenu' && key==='five') return go(state,'view');
  if (screen==='userMenu' && state.role==='al2' && key==='five') return {...go(state,'view'),readOnly:false};
  if (screen==='view' || screen==='viewMore') {
    const next=(screen==='view'?{one:'devices',two:'log',three:'viewFaults',four:'disabled',five:'service'}:{six:'count',seven:'volts',eight:'version'})[key];
    if(next) return go(state,next);
    if (key==='up' || key==='down') return go(state,screen==='view'?'viewMore':'view');
  }
  if (screen==='viewFaults' && fault && key==='right') return go(state,'viewFaultText',index);
  if (screen==='viewFaultText' && key==='left') return go(state,'viewFaults',index);
  if (key!=='up' && key!=='down') return state;
  const length=screen==='devices'?deviceSamples.length+Number(state.learned):screen==='volts'?voltageSamples.length:screen==='log'?log(fault).length:(fault && (screen==='zone'||screen==='viewFaults'))?points.length:0;
  if (!length) return state;
  return {...state,index:Math.min(length-1,Math.max(0,index+(key==='up'?-1:1)))};
}

function view(state) {
  const {screen,index,fault} = state;
  const indicators = [
    {label:'Power',active:true,color:'green'},
    {label:'Fire',active:false,color:'red'},
    {label:'Fault',active:fault,color:'yellow'},
    {label:'Test',active:state.onTest.length>0,color:'yellow'},
  ];
  const display = (title,lines,note,selectedRow=null,current='') => ({title,lines,note,indicators,selectedRow,current});
  if (screen==='normal') return display('Normal display',['Wed 02/12/2026 11:30:00','All devices inside working limits'],
    'Load a fictional zone fault or start the already-authorised read-only menu exercise.');
  if (screen==='summary') return display('Status summary',['FIRES:0   <FAULTS:2>','DISABLED:0   IN TEST:'+state.onTest.length],
    'The summary counts describe the demo only. Use the Zone fault sample to revisit the latest device.',0,'Faults: 2');
  if(screen==='readMenu')return {...display('Read-only menu exercise',['5:View Mode'],'This shortcut opens the sample reports only and does not change the practice access mode.',0,'View Mode'),options:[['5','View Mode']],selectedOption:'5'};
  if(screen==='userMenu')return {...display('Level 2 menu',['1:Commission  2:Test  3:Clock','4:Disable/Enable  5:View Mode'],
    'The practice selector opens this menu without access credentials.',0,'Level 2 menu'),options:userOptions,selectedOption:'5'};
  if(screen==='testMenu')return {...display('Test',['1:LEDs 2:LCD 3:Zones','4:Outputs 5:Buzzer'],'Only the fictional zone test is playable here.'),options:testOptions};
  if(screen==='zonesMenu')return {...display('Zones',['1:Set-up Zone Tests','2:Stop All Zone Tests'],'Select a fictional zone test or clear the demo test.'),options:zoneOptions};
  if(screen==='zoneState')return display('WALK TEST',['Zone '+state.testZone+': '+(state.testPick?'IN TEST - NO SOUNDERS':'NOT IN TEST'),
    state.tested.includes(state.testZone)?'Demo detector tested.':state.onTest.includes(state.testZone)?'Zone test active':'Zone test inactive'],
    'Up/Down selects the zone. Left/Right changes the practice choice; ✓ confirms.',0,'Zone '+state.testZone);
  if(screen==='stopConfirm')return display('Stop all Zones in Walk Test?',['✓:Confirm   X:Cancel'],'Confirm to end the fictional exercise.');
  if(screen==='commission')return {...display('Commission',['1:Set-up 2:Local Outputs','3:Loop 4:Zone Text'],'Only Loop practice is playable.'),options:commissionOptions};
  if(screen==='loopMenu')return {...display('Loop',['1:Edit Devices 2:Learn'],'Toggle the fictional spare to practise an added or removed loop record.'),options:loopOptions};
  if(screen==='editDevices')return display('Edit Devices',['Loop 1 fictional fixtures',state.learned?'020 · Fictional spare present':'020 · Vacant'],'Inventory only; editing actual settings is not simulated.');
  if(screen==='learnConfirm')return display('Loop · Learn Devices?',['✓:Confirm   X:Cancel'],'Only fictitious records change.');
  if(screen==='learnSummary')return display('LEARN',['Added:'+padded(state.added,3)+' Removed:'+padded(state.removed,3),'Changed:000'],'Fictional loop summary. X returns.');

  if (screen==='view') return {...display('View Mode',['[U0 View]   1:Devices   2:Log   3:Faults','4:Disabled   5:Service Info  ↓ More'],
    'Use the number keys. Down or Up changes page. X returns to the user menu.',0,'View page 1 of 2'),options:pageOne,page:1};
  if (screen==='viewMore') return {...display('View Mode · more',['[U0 View]   6:Alarm Count','7:Voltages   8:Version'],
    'Press 6, 7 or 8 to view sample data. Up or Down switches back to page one.',0,'View page 2 of 2'),options:pageTwo,page:2};
  if (screen==='devices'){
    const [id,type,level]=index===deviceSamples.length?['020','OPT','030%']:deviceSamples[index];
    return display('View Devices',[`[L1 Sensor ${id}] Type ${type}  Level ${level}`,'Fictional analogue value · X:Exit'],
      'This is a one-loop panel, so there is no loop prompt. Up/Down browses sample points.',0,'Loop 1 sensor '+id);
  }
  if(screen==='disabled') return display('View Disablements',['The system has no disablements present','X:Exit'],
    'Status only. No device states can be changed.',0,'No disablements');
  if(screen==='service') return display('Service Info',['Next Service Due: 01/03/27','FINDR DEMO SITE · DEMO SERVICE DESK'],
    'Fictional service information, with no real contact details.',0,'Next service 01/03/27');
  if(screen==='count') return display('Alarm Count',['Current Alarm Count is 03','X:Exit'],
    'Read-only fictional count. X returns to page two.',0,'Alarm count 03');
  if(screen==='volts') return display('Voltages',['[U0 VOLTS] '+voltageSamples[index],'↑ ↓ Browse  X:Exit'],
    'Illustrative readings only. These are not thresholds or diagnostic advice.',0,voltageSamples[index]);
  if(screen==='version') return display('Version',['[U0 VERSION] System: sample 3.00','Loop: sample Apollo 6.02 · X:Exit'],
    'Fictional software example, not a ruling on any installed firmware.',1,'Sample loop software');
  if (screen==='log') {
    const event = log(fault)[index];
    return display('Event Log',[`[LOG ${padded(index+1,3)}/512]   02/12/26 ${event.time}`,event.text],
      'Entry 001 is newest. 512 is the documented log capacity, not the number of events in this fictional exercise. X returns to View.',1,'Event '+padded(index+1,3));
  }
  if (screen==='viewFaults' && !fault) return display('View Faults',['The system has no faults present','X:Exit'],'X returns to View.',0,'No faults');
  const point=points[index];
  if (screen==='zone') return display('Zone fault',[
    `IN FAULT  ZONE ${point.zone} ${index+1}/${points.length}`,point.location,
  ],'↑ or ↓ changes the zone. → reads the point. X returns to the summary.',0,'Zone '+point.zone);
  const viewFault=screen==='viewFaults'||screen==='viewFaultText';
  // A zone drill-down has one fault in that zone. In View Faults the same
  // packet is presented as one item of the panel-wide list.
  const heading = `FAULT  ${viewFault ? padded(index+1,2)+'/02' : '01/01'}   Z${point.zone} L1 A${point.address} ${point.type} ${point.time}`;
  if (screen==='location'||screen==='viewFaultText') return display('Location text',[heading,point.location+' · '+point.point],
    'Location labels are fictional. ← returns to the point details.',1,point.location);
  return display(viewFault?'View Faults':'Point detail',[heading,'NO REPLY FROM DEVICE'],
    viewFault?'↑ and ↓ scroll the list. → reads location text. X returns to View.'
      :'→ reads location text. ← returns to the zone. X returns to the summary.',0,'Address '+point.address);
}

export const trainer = {
  id:'morley-dimension-dx',title:'Morley-IAS Dimension DX · DX1e-20S',category:'Fire',packId:'morley-ias-fire',
  fascia:'morley-dimension-20s',
  image:'morley-ias-dimension-dx-series.webp',
  scope:'Dimension DX1e-20S (20-zone compact model), operator manual Rev 5 baseline 3.00 or later. Cream 20-zone fascia with green LCD. Practice roles, fictional walk tests and spare-device records; not DX ConneXion.',
  source:{
    title:'Morley-IAS Dimension Series User Manual 996-148-000-5, Rev 5',
    url:'https://www.plpfire.co.uk/wp-content/uploads/2019/12/Morley-IAS-DX-Series-Fire-Control-Panel-User-Guide.pdf',
  },
  roles,controlAvailable,
  controls:[
    {id:'enter',label:'✓'},
    {id:'demo-detector',label:'Trigger selected demo detector',demo:true},
    {id:'demo-spare',label:'Toggle fictional spare on demo loop',demo:true},
    {id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},{id:'right',label:'→'},
    {id:'back',label:'X'},{id:'five',label:'5'},{id:'two',label:'2'},{id:'three',label:'3'},
    ...[['one',1],['four',4],['six',6],['seven',7],['eight',8]].map(([id,label])=>({id,label:String(label)})),
    {id:'demo-normal',label:'Normal sample',demo:true},
    {id:'demo-fault',label:'Zone fault sample',demo:true},
    {id:'demo-menu',label:'Read-only menu exercise',demo:true},
  ],
  workflows:[
    {label:'Read an affected zone and point',description:'Load the Zone fault sample. Read the zone, press → for the point address, and press → again for the location text.',pdfPage:19},
    {label:'Browse the numbered View menu',description:'Start the read-only menu exercise, then choose 5 for View. Use 3 for faults or 2 for the historical event log.',pdfPage:36},
    {label:'Use View page two',description:'Use the arrows to open the second page. Press 6 for alarm count, 7 for voltages or 8 for version.',pdfPage:41},
    {label:'Start or clear a fictional zone walk test',description:'Choose Level 2, 2 Test → 3 Zones. Use Set-up Zone Tests for the highlighted zone or Stop All Zone Tests to finish; confirm with the tick key.',pdfPage:29},
    {label:'Read newest-first event history',description:'Entry 001 is newest. Use the arrow keys to compare records; X returns to View.',pdfPage:39},
  ],
  initialState,press,view,
};
