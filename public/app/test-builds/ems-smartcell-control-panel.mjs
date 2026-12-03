// EMS SmartCell TSD113 Issue 5. Two local read-only practice roles; no real access or settings.
const guide='https://pim.firesecurityproducts.com/sites/default/files/product_downloads/2024/user_manual/tsd113-0001-99_smartcell_control_panel_user_guide_issue_5.pdf';
const roles=Object.freeze([{id:'level1',label:'Level 1 · Status and current faults'},{id:'level2',label:'Level 2 · Read-only history'}]);
const main=['View System Status','Enable/Disablements','Maintenance/Test','Panel Information'];
const system=['Event History','Fire Alarms · 00','Fire Zones · 00','Information · 000'];
const groups=['Fire','Information','Fault','All Events'];
const events=Object.freeze([
  {kind:'Fault',a:'Z02 A04 · FAULT',b:'Demo corridor detector',c:'Sample controller only',d:'11:06 03/12/26'},
  {kind:'Information',a:'Z05 A02 · INFORMATION',b:'Demo meeting room',c:'Fictional status record',d:'10:57 03/12/26'},
  {kind:'Fault',a:'Z02 A01 · FAULT',b:'Demo lobby detector',c:'Fictional earlier event',d:'10:28 03/12/26'},
].map(Object.freeze));
const available=s=>s.group===3?events:events.filter(e=>e.kind===groups[s.group]);
const currentFaults=events.filter(e=>e.kind==='Fault');
const clamp=(x,n)=>Math.max(0,Math.min(x,Math.max(n-1,0)));
const init=(role='level1')=>({role,screen:role==='level2'?'menu':'status',sample:false,pick:0,index:0,group:0,note:''});
function press(s,k){
  const role=roles.find(r=>k==='practice-role:'+r.id);
  if(role)return init(role.id);
  if(k==='demo-normal'||k==='demo-faults')return {...init(),sample:k==='demo-faults'};
  if(s.role==='level1'){
    if(k==='two'&&s.sample&&s.screen==='status')return {...s,screen:'faults',index:0};
    if(k==='four')return {...s,screen:'status',index:0};
    if(s.screen==='faults'&&(k==='one'||k==='three'))return {...s,index:clamp(s.index+(k==='one'?-1:1),currentFaults.length)};
    return s;
  }
  if(k==='four'){
    const back={system:['menu',0],groups:['system',0],records:['groups',s.group]}[s.screen];
    return back?{...s,screen:back[0],pick:back[1],index:0,note:''}:s;
  }
  if(k==='one'||k==='three'){
    const delta=k==='one'?-1:1;
    if(s.screen==='records')return {...s,index:clamp(s.index+delta,available(s).length)};
    const n=s.screen==='menu'?main.length:s.screen==='system'?system.length:groups.length;
    return {...s,pick:clamp(s.pick+delta,n),note:''};
  }
  if(k!=='select')return s;
  if(s.screen==='menu'&&s.pick===0)return {...s,screen:'system',pick:0,note:''};
  if(s.screen==='system'&&s.pick===0)return {...s,screen:'groups',pick:0,note:''};
  if(s.screen==='groups')return {...s,screen:'records',group:s.pick,index:0,note:''};
  if(s.screen==='menu'||s.screen==='system')return {...s,note:'Reference only. The trainer does not operate this menu.'};
  return s;
}
function view(s){
  const note=s.note||'Offline, fictional records only. No access codes, commissioning, panel operation, or outputs are simulated.';
  if(s.screen==='status')return s.sample?{title:'Current fault sample',lines:['Fire Control Panel','Sample faults: 002','Press ② to view current faults'],note}:{title:'System Normal',lines:['Fire Control Panel','System Normal','Demo clock · 11:10'],note};
  if(s.screen==='faults'||s.screen==='records'){
    const rs=s.screen==='faults'?currentFaults:available(s), e=rs[s.index];
    return {title:s.screen==='faults'?'Current faults':'Event History',lines:e?[e.a,e.b,e.c,e.d]:['No fictional events in this category'],selectedRow:e?0:undefined,current:e?.a||'',note};
  }
  const lines=s.screen==='menu'?main:s.screen==='system'?system:groups.map((g,i)=>g+' '+String(i===3?events.length:events.filter(x=>x.kind===g).length).padStart(3,'0'));
  const title=s.screen==='menu'?'User menu':s.screen==='system'?'View System Status':'Event History filters';
  return {title,lines,selectedRow:s.pick,current:lines[s.pick],note};
}
export const trainer={
  id:'ems-smartcell-control-panel',title:'EMS SmartCell wireless control panel',category:'Fire',packId:'ems-fire',
  image:'ems-smartcell-control-panel.webp',fascia:'ems-smartcell-lcd',
  source:{title:'EMS SmartCell Control Panel User Guide · TSD113-0001-99 Issue 5',url:guide},
  scope:'SmartCell front, distinct from EMS FireCell and FirePoint. Level 1 can browse fictional current faults. Level 2 can view filtered sample history, with other menu actions inactive.',
  roles,controls:[
    {id:'one',label:'1 · Up'},{id:'two',label:'2 · View current events'},{id:'three',label:'3 · Down'},{id:'four',label:'4 · Back'},{id:'select',label:'Select'},
    {id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-faults',label:'Show two sample faults',demo:true},
  ],
  workflows:[
    {label:'Compare current status and history access',description:'In Level 1 load the two-fault sample. Press 2 to view current faults and use 1 or 3 to browse. This does not open Event History.',pdfPage:9},
    {label:'Open the read-only Level 2 history',description:'Choose Level 2, then View System Status → Event History. Use 1 and 3 to highlight the Fault filter, then Select. Newest appears first; 4 returns.',pdfPage:17},
    {label:'Read a fictional event entry',description:'Identify zone/address, the demo device and time/date without changing any settings.',pdfPage:17},
  ],
  initialState:init,press,view,
};
