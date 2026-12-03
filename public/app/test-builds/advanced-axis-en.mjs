// Advanced Axis EN 5000V operator manual 680-166 Rev 04, pp. 6–8,
// 19–20 and 22–23. A standalone 5200V training fixture, not Axis AX.
const examples=[
  {id:'0076',event:'FIRE ALARM',time:'14:28:11',date:'02/12/26',location:'Demo store',zone:'004',point:'1:017.0'},
  {id:'0075',event:'POINT FAULT',time:'11:16:43',date:'02/12/26',location:'Demo office',zone:'002',point:'2:023.0'},
  {id:'0074',event:'FIRE ALARM',time:'09:32:09',date:'01/12/26',location:'Demo annex',zone:'008',point:'1:008.0'},
];
const logOptions=['ALL EVENTS','FIRE EVENTS ONLY','ALARM COUNTER'];
const logRecords=page=>page==='fireLog'?examples.filter(r=>r.event==='FIRE ALARM'):examples;
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'},{id:'al4',label:'Level 4 · Specialist'}];
const grids = {
  general: [['ENABLE CONTROLS','VIEW'],['LED-TEST','STATUS']],
  main: [['VIEW','DISABLE','ENABLE'],['TEST','DELAY','TOOLS'],[null,'STATUS']],
  tests: [['ZONES','DISPLAY','BUZZER','PRINTER'],['OUTPUTS']],
  commission: [['LOOPS','ZONES','EXIT'],['VIEW','DISABLE','ENABLE'],[null,'Next Menu']],
  loopOptions: [['VIEW/EDIT','AUTO LEARN','CALIBRATE'],['HISTORY','METER','SCOPE'],['SEQ ADDRESS']],

  view1: [['FIRES','FAULTS','ALARMS'],['DISABLED','INPUTS','OUTPUTS'],[null,'Next Menu']],
  view2: [['PANEL','NETWORK','WARNINGS'],['SUPERVISORY','LOG'],[null,'Next Menu']],
  panel: [['LOCAL-HARDWARE',null,'SOFTWARE'],['NETWORK-HARDWARE']],
  software: [['PANEL','DISPLAY','LOOP CARDS'],['NETWORK','PSU','PERIPHERAL'],[null,'PRINTER']],
};
const names = {general:'Controls Disabled',main:'Level 2 Menu',tests:'Test Menu',commission:'Commission Menu 1',loopOptions:'Loop 1',view1:'View Menu 1',view2:'View Menu 2',panel:'Panel Information',software:'Software'};
// These numbers and display card are dummy training data, not targets,
// limits, instructions, or text read from a real device.
const circuits = [
  {label:'Sounder A', value:'5.4V'},
  {label:'Sounder B', value:'5.5V'},
  {label:'Battery', value:'27.2V'},
  {label:'Charger', value:'27.9V'},
  {label:'Loop 1 Load', value:'22mA'},
  {label:'Loop 2 Load', value:'25mA'},
];
const indicators = [
  {label:'Fire',active:false,color:'red'},
  {label:'Fault',active:false,color:'yellow'},
  {label:'Power',active:true,color:'green'},
];
const backTo = {
  general:['home'], main:['home'], tests:['main',1,0], testSound:['tests'], commission:['home'], loopSelect:['commission'], loopOptions:['loopSelect'], loopDevices:['loopOptions'], learnResult:['loopOptions',0,1], view1:['main'], view2:['main'], panel:['view2'],
  log:['view2',1,1], eventLog:['view2',1,1], fireLog:['view2',1,1], count:['view2',1,1],
  local:['view2'], software:['panel',0,2], panelSoftware:['software'], displaySoftware:['software',0,1],
};

const demoZones=['Training Reception','Training Workshop'];
const controlAvailable=(s,k)=>k==='demo-axis-detector'?s.screen==='testZones'&&s.activeZones.includes(s.index)&&!s.tested.includes(s.index):
  k==='demo-axis-spare'?s.role==='al3'&&s.screen==='loopOptions':true;
function initialState(role='al2') {
  return {role,activeZones:[],tested:[],spareOnLoop:false,allocated:false,screen:'home',row:0,col:0,index:0,message:'',digits:''};
}
function open(state,screen,row=0,col=0) {
  return {...state,screen,row,col,index:0,message:'',digits:''};
}
function move(state,grid,key) {
  if (key === 'left' || key === 'right') {
    // Skip an empty position in the same row. Panel Information has
    // LOCAL-HARDWARE and SOFTWARE at opposite sides of the upper row.
    const offset = key === 'left' ? -1 : 1;
    for (let col=state.col+offset; col>=0 && col<grid[state.row].length;col+=offset) {
      if (grid[state.row][col]) return {...state,col};
    }
  }
  if (key === 'up' || key === 'down') {
    const row = state.row + (key === 'up' ? -1 : 1);
    if (!grid[row]) return state;
    const available = grid[row].flatMap((label,col)=>label ? [col] : []);
    const col = available.reduce((nearest,index)=>Math.abs(index-state.col)<Math.abs(nearest-state.col)?index:nearest,available[0]);
    return {...state,row,col};
  }
  return state;
}
function press(previous,key) {
  const state = previous.message ? {...previous,message:''} : previous;
  const {screen} = state;
  const role=roles.find(r=>key==='practice-role:'+r.id);
  if(role&&role.id!==state.role)return {...open(state,role.id==='al1'?'home':role.id==='al2'?'main':role.id==='al3'?'commission':'specialist'),role:role.id};
  if(!controlAvailable(state,key))return state;
  if(key==='demo-axis-spare')return {...state,spareOnLoop:!state.spareOnLoop};
  if(screen==='testSound'||screen==='testFinish'||screen==='loopSelect'||screen==='learnPrompt'){
    const mode=screen==='learnPrompt', max=mode?3:1;
    if(key==='up'||key==='down'||(screen==='loopSelect'&&(key==='left'||key==='right'))){
      return {...state,index:Math.max(0,Math.min(max,state.index+(['down','right'].includes(key)?1:-1)))};
    }
    if(key==='esc'&&screen==='learnPrompt')return open(state,'loopOptions',0,1);
    if(key==='esc'&&screen==='testFinish')return open(state,'testZones');
    if(key==='enter'){
      if(screen==='testSound')return state.index?{...state,message:'Audible testing is recognition only.'}:open(state,'testZones');
      if(screen==='testFinish')return state.index?{...state,message:'Finish the fictional test before leaving the exercise.'}:{...open(state,'tests'),activeZones:[],tested:[]};
      if(screen==='loopSelect')return state.index?{...state,message:'Only Loop 1 contains a demonstration fixture.'}:open(state,'loopOptions');
      if(state.index>1)return {...state,message:'Bulk edits are not played out.'};
      const allocated=state.index===0;
      return {...open(state,'learnResult'),allocated,added:Number(allocated&&!state.allocated),removed:Number(!allocated&&state.allocated)};
    }
  }
  if(screen==='testZones'&&state.role==='al2'){
    if(key==='esc')return open(state,state.activeZones.length?'testFinish':'tests');
    if(key==='up'||key==='down')return {...state,index:1-state.index};
    if(key==='demo-axis-detector')return {...state,tested:[...state.tested,state.index]};
    if(key==='enter'){
      const active=state.activeZones.includes(state.index);
      return active?{...state,activeZones:state.activeZones.filter(n=>n!==state.index),tested:state.tested.filter(n=>n!==state.index)}
        :{...state,activeZones:[...state.activeZones,state.index]};
    }
  }
  if (key==='esc'&&state.digits)return {...state,digits:''};
  if(key==='esc'&&['view1','view2'].includes(screen)&&state.role==='al1')return open(state,'general',0,1);
  if (key === 'esc' && backTo[screen]) return open(state,...backTo[screen]);
  if (screen === 'home' && key === 'menu') return open(state,state.role==='al1'?'general':state.role==='al3'?'commission':state.role==='al4'?'specialist':'main');
  if (screen === 'local' && (key === 'up' || key === 'down')) {
    const index = Math.max(0,Math.min(circuits.length-1,state.index+(key==='up'?-1:1)));
    return index===state.index ? state : {...state,index};
  }
  if(screen==='log'){
    if(key==='up'||key==='down')return {...state,index:Math.max(0,Math.min(2,state.index+(key==='down'?1:-1)))};
    if(key==='enter')return open(state,['eventLog','fireLog','count'][state.index]);
  }
  if(screen==='eventLog'||screen==='fireLog'){
    const records=logRecords(screen);
    if(key.startsWith('digit-')&&/^digit-[0-9]$/.test(key)&&state.digits.length<4)
      return {...state,digits:state.digits+key.slice(-1)};
    if(key==='enter'&&state.digits){
      const index=records.findIndex(record=>+record.id===+state.digits);
      return index>=0?{...state,index,digits:''}:{...state,digits:'',message:'No matching entry in this sample.'};
    }
    if(key==='up'||key==='down')return {...state,digits:'',index:Math.max(0,Math.min(records.length-1,state.index+(key==='down'?1:-1)))};
  }
  const grid = grids[screen];
  if (!grid) return state;
  if (key !== 'enter') return move(state,grid,key);
  const choice = grid[state.row][state.col];
  if(['main','general'].includes(screen)&&choice==='VIEW')return open(state,'view1');
  if(screen==='main'&&choice==='TEST')return open(state,'tests');
  if(screen==='tests'&&choice==='ZONES')return open(state,'testSound');
  if(screen==='commission'&&choice==='LOOPS')return open(state,'loopSelect');
  if(screen==='loopOptions'&&choice==='AUTO LEARN')return state.allocated===state.spareOnLoop?{...open(state,'learnResult'),added:0,removed:0}:open(state,'learnPrompt');
  if(screen==='loopOptions'&&choice==='VIEW/EDIT')return open(state,'loopDevices');
  if (choice === 'Next Menu'&&screen!=='commission') return open(state,screen==='view1'?'view2':'view1');
  if (screen==='view2' && choice==='LOG') return open(state,'log');
  if (screen==='view2' && choice==='PANEL') return open(state,'panel');
  if (screen==='panel' && choice==='LOCAL-HARDWARE') return open(state,'local');
  if (screen==='panel' && choice==='SOFTWARE') return open(state,'software');
  if (screen==='software' && choice==='PANEL') return open(state,'panelSoftware');
  if (screen==='software' && choice==='DISPLAY') return open(state,'displaySoftware');
  return {...state,message:'Reference only in this read-only test build.'};
}
function view(state) {
  const {screen} = state;
  const output = (title,lines,note) => ({title,lines,indicators:[...indicators,{label:'Test',active:state.activeZones.length>0,color:'yellow'}],note:state.message||note});
  const pick=(title,lines,note)=>({...output(title,lines,note),selectedRow:state.index,current:lines[state.index]});
  if(screen==='specialist')return output('Level 4 · Specialist',['STATUS ONLY'],'Manufacturer special-tool level is recognition only.');
  if(screen==='testSound')return pick('Test Zones',['WITHOUT SOUNDERS','WITH SOUNDERS'],'Only the silent fictional option can be selected.');
  if(screen==='testZones'){
    const rows=demoZones.map((name,i)=>'000'+(i+1)+' · '+(state.activeZones.includes(i)?'IN TEST':'—')+' · '+(state.tested.includes(i)?'! ':'')+name);
    return pick(state.activeZones.length+' Zones in Test',rows,'Use ↑/↓ and ✓ to select a zone. Esc opens the finish choice.');
  }
  if(screen==='testFinish')return pick('Zone Test',['FINISHED TEST','KEEP ZONES IN TEST'],'Only the finish option closes the fictional test.');
  if(screen==='loopSelect')return pick('Select Loop',['1st Loop','2nd Loop'],'The fictional spare is on Loop 1 only.');
  if(screen==='learnPrompt')return pick('Auto Learn Loop 1 · AV',state.spareOnLoop
    ?['ACCEPT NEW DEVICE','REJECT NEW DEVICE','ACCEPT ALL NEW DEVICES','REJECT ALL NEW DEVICES']
    :['KEEP THIS DEVICE','DELETE THIS DEVICE','KEEP ALL MISSING','DELETE ALL MISSING'],
    'Only this fictional Address 015 may be changed. Bulk choices are recognition only.');
  if(screen==='learnResult')return output('Auto Learn Loop 1 · AV',['Added '+state.added+' · Removed '+state.removed,'015 · '+(state.allocated?'Demo optical sensor':'No demo device')],'Esc returns to the Loops menu.');
  if(screen==='loopDevices')return output('Loop 1 · View/Edit',['015 · '+(state.allocated?'Demo optical sensor':'No demo device')],'The demo device list is read-only.');

  if (screen==='home') return output('Axis EN · Level '+state.role.slice(-1), ['NORMAL PANEL OPERATION','02 DEC 2026   14:28'],
    'Choose a practice role. Level 1 can browse reports without changing the panel.');
  if (grids[screen]) return {...output(names[screen],grids[screen].map((row,r)=>row.map((label,c)=>
    label && r===state.row && c===state.col ? `[${label}]` : label || '').join('   ').trim()),
    'Arrows move the selection; ✓ opens a supported route. Other labels are reference only.'),
    grid:grids[screen],row:state.row,col:state.col,current:grids[screen][state.row][state.col]};
  if(screen==='log')return {...output('View Log',logOptions,'Use ↑ or ↓ then ✓. Logs and counter are read-only.'),
    selectedRow:state.index,current:logOptions[state.index]};
  if(screen==='eventLog'||screen==='fireLog'){
    const r=logRecords(screen)[state.index];
    return {...output(screen==='fireLog'?'View Fire Events':'View All Events',
      ['Entry '+r.id,r.time+' · '+r.date,'Node 1 · '+r.point+' · Zone '+r.zone,r.event+' · '+r.location,
        ...(state.digits?['Find entry: '+state.digits]:[])],
      'Down shows older records. Use the number pad then ✓ to open a fictional entry by number. Esc returns to View.'),
      current:'Entry '+r.id,selectedRow:0};
  }
  if(screen==='count')return output('View Alarm Counter',['0000000002'],'Fictional lifetime count; no reset or changes are simulated.');
  if (screen==='panelSoftware') return output('Panel Software',['PROGRAM ID: MX5000-050-04','CHECKSUM: 04711827'],
    'Training display: the manual’s baseline label and an invented checksum. ESC returns to Software.');
  if (screen==='displaySoftware') return output('Display Software',['ADRS. CARD TYPE   VERSION   BUILD','1 Display Card   1.03   00'],
    'Training display card only. ESC returns to Software.');
  const top = Math.min(state.index,circuits.length-3);
  return {...output('Panel Circuits',['DESCRIPTION   VALUE   STATE',...circuits.slice(top,top+3).map((c,i)=>
    `${i+top===state.index?'›':' '} ${c.label}   ${c.value}   Normal`),
  ],'Use ↑ and ↓ to scroll. These are fictional readings, not expected panel measurements. ESC returns to View.'),selectedRow:state.index-top+1,current:circuits[state.index].label};
}

export const trainer = {
  id:'advanced-axis-en',title:'Advanced Axis EN · 5200V',category:'Fire',packId:'advanced-fire',fascia:'axis-en-5000v',
  image:'advanced-axis-en-5000v.webp',
  scope:'Axis EN 5000V operator manual baseline, scoped to a fictional two-loop 5200V. UK fascia with fictional zone testing, one training spare and read-only reports. Not Axis AX, AxisGo or newer firmware.',
  source:{
    title:'Advanced Electronics Axis EN user manual 680-166, Rev 04 (5000V)',
    url:'https://athena-visiotech.s3-eu-west-1.amazonaws.com/DiQQ1msBfQ8M3-hBykzj/680-166-04%20Axis%20EN%20User%20Manual.pdf?ver=62',
  },
  roles,controlAvailable,
  controls:[
    {id:'demo-axis-detector',label:'Trigger the selected fictional detector',demo:true},
    {id:'demo-axis-spare',label:'Connect / disconnect the fictional spare',demo:true},
    {id:'menu',label:'MENU'},{id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},
    {id:'right',label:'→'},{id:'enter',label:'✓'},{id:'esc',label:'ESC'},
    ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
  ],
  workflows:[
    {label:'Start and clear a silent fictional zone test',description:'In Authorised User mode select TEST, then ZONES and Without Sounders. Toggle a training zone with ✓. Esc then Finished Test clears all fictional test zones.',pdfPage:33},
    {label:'Learn one fictional Loop 1 spare',description:'In Engineer mode select Loops, Loop 1 and Auto Learn. Use the FINDR spare to compare the documented new and missing device prompts.',pdfPage:10},

    {label:'Browse local circuit statuses',description:'From VIEW, move to the second page, open PANEL and select LOCAL-HARDWARE. Scroll through fictional readings.',pdfPage:23},
    {label:'Identify the documented UK-layout fascia',description:'Locate the directional keys, numeric keys, display and indicators using the UK-labelled diagram.',pdfPage:7},
    {label:'Browse events without changing the panel',description:'From View Menu 2 open LOG. Choose ALL EVENTS or FIRE EVENTS ONLY. Enter sample record 0076, then ✓. Esc returns to View Menu 2.',pdfPage:24},
    {label:'Read the alarm counter',description:'Select ALARM COUNTER in View Log. The sample value is read-only.',pdfPage:25},
    {label:'Read panel and display software',description:'From PANEL, choose SOFTWARE. Compare the read-only PANEL formatting and DISPLAY card listing.',pdfPage:22},
  ],
  initialState,press,view,
};
