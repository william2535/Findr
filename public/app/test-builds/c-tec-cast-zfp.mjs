// DFU5030050 Rev 3 (CAST only). All addresses, firmware placeholders and records are fictional.
const source='https://docs.facpmanuals.com/manuals/C-TEC/cast_zfp-user-guide-2022-rev3.pdf';
const faultRows=[
  {kind:'Device missing',time:'11:16',zone:'Zone 1 · Demo reception',point:'Panel 1 · Loop 1 · Address 023'},
  {kind:'Device fault',time:'10:42',zone:'Zone 2 · Demo workshop',point:'Panel 1 · Loop 1 · Address 008'},
];
const archive=[
  {kind:'System',time:'10:29',message:'Demo panel powered up'},
  {kind:'Fire',time:'10:17',message:'Past fire entry · Demo store, Zone 3'},
  {kind:'Fault',time:'10:01',message:'Past device fault · Demo lobby, Zone 2'},
  {kind:'Fire',time:'09:20',message:'Past fire entry · Demo office, Zone 4'},
];
const active={
  alarm:[{kind:'Smoke detector',time:'11:20',zone:'Zone 1 · Demo reception',point:'Panel 1 · Loop 1 · Address 017'}],
  faults:faultRows,
  disables:[{kind:'Zone disabled (sample already loaded)',zone:'Zone 3 · Demo store'}],
  tests:[{kind:'Zone in test (sample already loaded)',zone:'Zone 2 · Demo workshop'}],
};
const scene={ 'demo-normal':'none','demo-fault':'faults','demo-fire':'alarm','demo-disable':'disables','demo-test':'tests' };
const initialState=()=>({screen:'status',scenario:'none',cursor:0,level:1,from:'',selected:'',lamps:false});
const change=(s,screen,extra)=>({...s,screen,cursor:0,lamps:false,...extra});
const rows=s=>active[s.scenario]||[];
const logs=s=>s.screen==='alarm-log'?archive.filter(r=>r.kind==='Fire'):
  [...(s.scenario==='faults'?faultRows.map(r=>({kind:'Fault',time:r.time,message:r.kind+' · '+r.zone})):[]),...archive];
const logScreen=s=>['event-log','alarm-log'].includes(s);
const select=(id,label,reference=false)=>({id,label,reference});
const al1=[select('reference-al2','Access Level 2',true),select('reference-al3','Access Level 3',true),select('lamp-test','Lamps Test'),
  select('counter','View Alarm Counter'),select('reference-clean','Clean the Display',true)];
const al2=[select('reference-al3','Access Level 3',true),select('display-log','Display Event Log'),select('reference-disable','Disablement Functions',true),
  select('counter','Alarm Counter'),select('reference-date','Set Time/Date',true),select('reference-code','Change AL2 Code',true)];
const logMenu=[select('event-log','Show Event Log'),select('alarm-log','Show Alarm Log')];
const options=s=>s.screen==='menu1'?al1:s.screen==='menu2'?al2:s.screen==='log-menu'?logMenu:[];
function press(s,key){
  if(Object.hasOwn(scene,key))return {...initialState(),scenario:scene[key]};
  if(key==='open-al2')return change(s,'menu2',{level:2,selected:'',from:''});
  if(key==='open-log')return change(s,'log-menu',{level:2,selected:'',from:'menu2'});
  if(key==='menu')return change(s,s.level===2?'menu2':'menu1',{selected:'',from:''});
  if(key==='exit-al2')return change(s,'status',{level:1,selected:'',from:''});
  if(key==='lamp-expired'&&s.screen==='versions')return {...s,lamps:false};
  if(key===s.scenario&&Object.hasOwn(active,key))return change(s,key,{selected:'',from:''});
  if(key==='back'){
    if(['fault-detail','fire-detail'].includes(s.screen))return {...s,screen:s.scenario,selected:''};
    if(logScreen(s.screen))return change(s,'log-menu',{selected:s.screen});
    if(s.screen==='log-menu')return change(s,'menu2',{selected:'display-log'});
    if(s.screen==='counter')return change(s,s.from,{selected:'counter'});
    if(s.screen==='versions')return change(s,'menu1',{selected:'lamp-test'});
    return change(s,'status',{selected:''});
  }
  if(key==='fault-detail'&&s.screen==='faults')return {...s,screen:'fault-detail'};
  if(key==='fire-detail'&&s.screen==='alarm')return {...s,screen:'fire-detail'};
  const choice=options(s).find(o=>o.id===key);
  if(choice){
    if(choice.reference)return {...s,selected:key};
    if(key==='lamp-test')return change(s,'versions',{lamps:true});
    if(key==='counter')return change(s,'counter',{from:s.screen});
    if(key==='display-log')return change(s,'log-menu',{from:'menu2',selected:''});
    return change(s,key,{selected:''});
  }
  if(key==='up'||key==='down'){
    const limit=logScreen(s.screen)?logs(s).length:s.screen===s.scenario?rows(s).length:0;
    if(limit)return {...s,cursor:Math.max(0,Math.min(limit-1,s.cursor+(key==='up'?-1:1)))};
  }
  return s;
}
function view(s){
  const lamps=[
    ['Power','green',true],['Fault','yellow',s.scenario==='faults',true],['Fire','red',s.scenario==='alarm',true],
    ['Disablement','yellow',s.scenario==='disables'],['Test','yellow',s.scenario==='tests'],
    ['Access','yellow',s.level===2],['Supply Fault','yellow',false],['System Fault','yellow',false],
    ['Sounder Fault','yellow',false],['Network Fault','yellow',false],['Delays Running','yellow',false],
  ].map(([label,color,on,flashing])=>({label,color,active:s.lamps||on,...(!s.lamps&&flashing&&on?{pattern:'flashing'}:{})}));
  const render=(title,lines,extra)=>({title,lines,indicators:lamps,screen:s.screen,scenario:s.scenario,count:rows(s).length,
    level:s.level,note:'Fictional training panel. No connection to real equipment.',...extra});
  const menu=options(s);
  if(menu.length)return render({menu1:'Access Level 1',menu2:'Access Level 2', 'log-menu':'Event Log'}[s.screen],
    menu.map(o=>o.label),{menu,current:menu.find(o=>o.id===s.selected)?.label||'',selected:s.selected,
      note:menu.some(o=>o.reference&&o.id===s.selected)?'Documented label, reference only. This trainer does not open access prompts or change settings.':undefined});
  if(s.screen==='status')return render({alarm:'Alarm present',faults:'Fault present',disables:'Disablement present',tests:'Test present'}[s.scenario]||'Normal',
    ['CAST ZFP · Training panel','14:29:28   03/12/26']);
  if(s.screen==='versions')return render('Firmware versions',['Application: sample only','Bootloader: sample only'],
    {note:'On the real panel Lamps Test illuminates the LEDs for approximately two seconds and displays firmware versions. This demo has no buzzer and does not represent a specific firmware build.'});
  if(s.screen==='counter')return render('Alarm Counter',['Alarms since 01/11/26: 3','Total Alarms: 92'],
    {note:'The top number is since the counter was last cleared; the lower number is the installation total. Both are fictional. Clearing is not simulated.'});
  if(logScreen(s.screen)){
    const list=logs(s), r=list[s.cursor], shown=list.slice(s.cursor,s.cursor+2);
    return render((s.screen==='alarm-log'?'Alarm Log':'Event Log')+' · '+(s.cursor+1)+' / '+list.length,
      [r.time+' · '+r.kind,r.message],{records:shown,position:s.cursor,total:list.length,current:r.time+' · '+r.kind,
        note:'Newest first. Up and Down browse records without printing or clearing.'});
  }
  const list=rows(s), r=list[s.cursor], count=(s.cursor+1)+' / '+list.length;
  if(['fault-detail','fire-detail'].includes(s.screen))return render((s.screen==='fault-detail'?'Fault detail':'Fire detail')+' · '+count,
    [r.zone,r.point,r.kind+' · '+r.time],{current:r.zone});
  const title={faults:'Faults',alarm:'Alarms',disables:'Disablements',tests:'Tests'}[s.screen];
  return render(title+' · '+count,[r.zone,r.kind+(r.time?' · '+r.time:'')],{current:r.zone,
    entryAction:s.screen==='faults'?'fault-detail':s.screen==='alarm'?'fire-detail':null});
}

export const trainer={
  id:'c-tec-cast-zfp',title:'C-TEC CAST ZFP',category:'Fire',fascia:'cast-zfp',
  scope:'Standard cabinet with Z41/CA CAST touchscreen (DFU5030050 Rev 3). Play the general-user screens and read-only authorised-user reports. Not Apollo ZFP or CAST XFP.',
  image:'c-tec-zfp-cast.webp',packId:'c-tec-fire',
  source:{title:'C-TEC CAST ZFP User Manual & Log Book · DFU5030050 Rev 3',url:source},
  sources:[
    {title:'C-TEC CAST ZFP resources and manuals',url:'https://c-tec.com/info/cast-zfp-docs/'},
    {title:'C-TEC Z41/CA touchscreen specifications',url:'https://c-tec.com/product/addressable-fire-systems/c-tec-cast/zfp-1-8-loop-fire-panels/zfp-touchscreen-control-module-cast-protocol/'},
    {title:'C-TEC field photos: CAST ZFP at Leigh Sports Village',url:'https://c-tec.com/news/case-studies/cast-zfp-scores-at-sports-village/'},
    {title:'C-TEC CAST Device Manager video (separate engineering feature)',url:'https://www.youtube.com/watch?v=_m6J7Hz4pcc'},
  ],
  controls:[
    ...['faults','fault-detail','up','down','back','event-log','alarm-log','menu','lamp-test','counter','display-log','alarm','fire-detail','disables','tests'].map(id=>({id,label:id})),
    {id:'demo-fault',label:'Load two device faults',demo:true},{id:'demo-normal',label:'Load normal scenario',demo:true},
    {id:'demo-fire',label:'Load a sample fire',demo:true},{id:'demo-disable',label:'Load a recorded disablement',demo:true},
    {id:'demo-test',label:'Load a recorded test',demo:true},{id:'open-al2',label:'Open read-only AL2 demo',demo:true},
    {id:'exit-al2',label:'Exit AL2 demo',demo:true},
  ],
  workflows:[
    {label:'Identify the CAST touchscreen',description:'Compare the four event buttons and the lower navigation bar with the standard-panel fascia.',pdfPage:7},
    {label:'Read an active fire or fault',description:'Load an example, open its top tab and tap the selected card for the sample loop and address. Back preserves the selection.',pdfPage:11},
    {label:'Recognise existing disablements and tests',description:'Load either snapshot. Its top tab turns yellow and shows the count. No change or cancellation is simulated.',pdfPage:12},
    {label:'Lamps Test and firmware display',description:'Open Menu → Lamps Test. The panel indicators light briefly, while the firmware view remains available to inspect.',pdfPage:14},
    {label:'Read the two alarm counters',description:'Open Menu → View Alarm Counter. Counts since last clear and since installation are shown separately.',pdfPage:15},
    {label:'Compare event and alarm logs',description:'Open the read-only AL2 demo → Display Event Log. Switch between mixed entries and alarm entries and see the selected filter when you return.',pdfPage:18},
  ],
  initialState,press,view,
};
