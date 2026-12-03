// FireClass FC501 common documented Level 1 history display. No auth or live equipment.
const manual='https://www.acornfiresecurity.com/index.php?filename=Fireclass%2FFC501+User+Guide_compressed.pdf&route=extension%2Fmodule%2Fdocument%2Fdownload';
const types=['ALL','ALARM','DELAY-TO-ALARM','WARNING','WALK TEST','FAULT','RESTORE','GENERIC'];
const sample=Object.freeze([
  {kind:'RESTORE',stamp:'18:09 03/12/26',site:'Demo panel · Zone 2',device:'Demo lobby detector',cause:'Fictional supply status restored'},
  {kind:'FAULT',stamp:'18:05 03/12/26',site:'Demo panel · Zone 2',device:'Demo lobby detector',cause:'Fictional supply fault'},
  {kind:'FAULT',stamp:'17:42 03/12/26',site:'Demo panel · Zone 5',device:'Demo store detector',cause:'Fictional supervision fault'},
  {kind:'GENERIC',stamp:'17:11 03/12/26',site:'Demo panel · status',device:'Demo controller',cause:'Fictional status entry'},
].map(Object.freeze));
const init=()=>({screen:'main',filter:0,index:0,field:0,scenario:'normal'});
const entries=s=>s.filter===0?sample:sample.filter(x=>x.kind===types[s.filter]);
const bound=(n,max)=>Math.min(Math.max(n,0),Math.max(max-1,0));
function press(s,k){
  if(k==='demo-normal'||k==='demo-fault')return {...init(),scenario:k==='demo-fault'?'fault':'normal'};
  if(k==='escape')return s.screen==='log'?{...init(),scenario:s.scenario}:s;
  if(s.screen==='main')return k==='key-3'?{...s,screen:'log'}:s;
  const filter=/^key-([1-7])$/.exec(k)?.[1];
  if(filter)return {...s,filter:Number(filter),index:0,field:0};
  if(k==='up'||k==='down')return {...s,index:bound(s.index+(k==='up'?-1:1),entries(s).length),field:0};
  if(k==='right'||k==='left')return {...s,field:bound(s.field+(k==='right'?1:-1),3)};
  return s;
}
function view(s){
  const note='Offline historical practice. Event types describe fictional recorded entries and never switch on a panel, output or test.';
  if(s.screen==='main')return {title:'FC501 · Main screen',lines:[s.scenario==='fault'?'Fictional fault shown':'System normal','Access level 1','3 · View event log'],selectedRow:2,note};
  const rows=entries(s), e=rows[s.index], header=(s.filter?'* ':'')+types[s.filter]+' · '+(e?s.index+1:0)+'/'+rows.length;
  const field=e?[e.site,e.device,e.cause][s.field]:'No matching sample entries';
  return {title:'Event log',lines:[header,field,e?.stamp||''],selectedRow:1,current:field,note};
}
export const trainer={
  id:'fireclass-fc501',title:'FireClass FC501',category:'Fire',packId:'fireclass-fire',
  image:'fireclass-fc501.webp',fascia:'fireclass-fc501-lcd',
  source:{title:'FireClass FC501 user manual · 120.615.011_FC-FC501-P-U 9.0',url:manual},
  scope:'FC501-L/H/HK common Level 1 Event Log documented in release 9.0. Compare invented restoration and fault entries. No real panel access, tests, or setup.',
  controls:[
    ...Array.from({length:7},(_,i)=>({id:'key-'+(i+1),label:'Key '+(i+1)})),
    {id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},{id:'escape',label:'Escape'},
    {id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-fault',label:'Show fictional fault',demo:true},
  ],
  workflows:[
    {label:'Open the Event Log from Level 1',description:'From the main display, press 3. That opens the read-only log without changing panel state.',pdfPage:22},
    {label:'Select the fault filter and read an information block',description:'In the log press 5 to select Fault. Up and Down move between records; Right and Left move between fields. Escape returns to the main display.',pdfPage:22},
  ],
  initialState:init,press,view,
};
