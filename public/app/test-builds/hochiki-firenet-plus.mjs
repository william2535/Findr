// FireNET Plus 1127, V1.075. Read-only fictional event log. No panel access mechanism.
const manual='https://www.hochikiamerica.com/img/product/description/FireNET_Plus_Install_Manual_V1.075.pdf';
const roles=Object.freeze([{id:'one',label:'Level 1 · Status'},{id:'three',label:'Level 3 · Read-only logs'}]);
const main=['Edit Configuration','Set Times','View Print Event Log','Print Configuration','System Disablements','Loop Data Test'];
const log=['View Event Log','Print Event Log','Clear Event Log','View Archived Event Log','Clear Archived Event Log'];
const types=['Fire','Pre-Alarm','Trouble','Disablements','Other Events','All Events'];
const records=Object.freeze([
  {kind:'Trouble',title:'Demo plant room · Zone 02',point:'Demo point A · Loop 1',at:'14:35 03/12/26',detail:'Sample detector trouble cleared'},
  {kind:'Other Events',title:'Demo panel event',point:'Controller sample',at:'14:10 03/12/26',detail:'Sample panel status changed'},
  {kind:'Trouble',title:'Demo west office · Zone 04',point:'Demo point B · Loop 1',at:'13:42 03/12/26',detail:'Sample detector trouble'},
  {kind:'Pre-Alarm',title:'Demo lobby · Zone 05',point:'Demo point C · Loop 1',at:'13:05 03/12/26',detail:'Historical fictional pre-alarm'},
].map(Object.freeze));
const init=(role='one')=>({role,page:role==='three'?'main':'status',pick:0,type:2,index:0,note:'',sample:false});
const selectedRecords=s=>s.type===5?records:records.filter(r=>r.kind===types[s.type]);
const clamp=(value,limit)=>Math.min(Math.max(0,limit-1),Math.max(0,value));
function press(s,k){
  if(k==='demo-normal'||k==='demo-trouble')return {...init(),sample:k==='demo-trouble'};
  const role=roles.find(r=>'practice-role:'+r.id===k);
  if(role)return init(role.id);
  if(s.role!=='three')return s;
  if(k==='exit'||k==='left'){
    if(s.page==='records')return {...s,page:'types',pick:s.type,note:''};
    if(s.page==='types')return {...s,page:'log',pick:0,note:''};
    if(s.page==='log')return {...s,page:'main',pick:2,note:''};
    return s;
  }
  if(k==='up'||k==='down'){
    const delta=k==='up'?-1:1;
    if(s.page==='records')return {...s,index:clamp(s.index+delta,selectedRecords(s).length)};
    const count=s.page==='main'?main.length:s.page==='log'?log.length:types.length;
    return {...s,pick:clamp(s.pick+delta,count),note:''};
  }
  if(k!=='right')return s;
  if(s.page==='main'&&s.pick===2)return {...s,page:'log',pick:0,note:''};
  if(s.page==='log'&&s.pick===0)return {...s,page:'types',pick:0,note:''};
  if(s.page==='types')return {...s,page:'records',type:s.pick,index:0,note:''};
  if(s.page==='main'||s.page==='log')return {...s,note:'This label is shown for recognition. The trainer cannot change or clear anything.'};
  return s;
}
function view(s){
  const note=s.note||'Offline read-only practice using fictional records. No credentials, test operation, panel changes, or exports.';
  if(s.page==='status')return s.sample?{title:'Sample Trouble',lines:['General Trouble','Demo plant room · Zone 02'],note}:
    {title:'System Normal',lines:['System Normal','Demo site · FireNET Plus'],note};
  if(s.page==='records'){
    const available=selectedRecords(s),r=available[s.index];
    return {title:'View '+types[s.type]+' Events',lines:r?[r.title,r.point,r.at,r.detail,(s.index+1)+' of '+available.length]:['No matching fictional events'],current:r?.detail||'',note};
  }
  const lines=s.page==='main'?main:s.page==='log'?log:types.map(k=>k+' · '+(k==='All Events'?records.length:records.filter(r=>r.kind===k).length));
  const title=s.page==='main'?'Access Level 3 Menu':s.page==='log'?'View / Print Event Log Menu':'Select event types to view';
  return {title,lines,selectedRow:s.pick,current:lines[s.pick],note};
}
export const trainer={
  id:'hochiki-firenet-plus',title:'Hochiki FireNET Plus 1127',category:'Fire',packId:'hochiki-fire',
  image:'hochiki-firenet-plus.webp',fascia:'hochiki-firenet-plus-lcd',
  source:{title:'Hochiki FireNET Plus Installation and Operation Manual · V1.075',url:manual},
  scope:'FireNET Plus 1127 front, not FireNET 4127 or UK/EN Latitude. Browse fictional Event Log categories under a read-only Level 3 training role.',
  roles,controls:[{id:'demo-normal',label:'Show normal sample',demo:true},{id:'demo-trouble',label:'Show sample trouble',demo:true},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'right',label:'Right / select'},{id:'left',label:'Left / back'},{id:'exit',label:'Exit'}],
  workflows:[
    {label:'Recognise the 1127 front',description:'Identify the display and direction keys. The Level 3 trainer role is a local example, not a way to enter access on a real panel.',pdfPage:23},
    {label:'View fictional Trouble events',description:'Choose the read-only Level 3 role, then open View Print Event Log → View Event Log → Trouble. The training menus leave all write operations inactive.',pdfPage:123},
    {label:'Review individual sample records',description:'Scroll with Up and Down in the sample history. No panel data is captured or changed.',pdfPage:124},
  ],
  initialState:init,press,view,
};
