// AXIS A1001 with built-in AXIS Entry Manager. Offline, read-only sample logs only.
const guide='https://help.axis.com/download/um_a1001_t10010336_2511.pdf';
const doors=Object.freeze([['any','All sample doors'],['lobby','Demo lobby'],['workshop','Demo workshop']]);
const topics=Object.freeze([['any','All topics'],['card','Card presentation'],['rex','Exit request']]);
const entries=Object.freeze([
  {id:'r4',time:'10:17',door:'workshop',topic:'rex',detail:'Fictional input event at Workshop.'},
  {id:'r3',time:'10:12',door:'lobby',topic:'card',detail:'Fictional lobby card presentation. No credential value is shown.'},
  {id:'r2',time:'10:08',door:'workshop',topic:'card',detail:'Fictional workshop card presentation. No credential value is shown.'},
  {id:'r1',time:'10:03',door:'lobby',topic:'rex',detail:'Fictional input event at Lobby.'},
].map(Object.freeze));
const init=()=>({page:'overview',draft:{door:'any',topic:'any'},applied:{door:'any',topic:'any'},selected:null});
const matching=f=>entries.filter(e=>(f.door==='any'||e.door===f.door)&&(f.topic==='any'||e.topic===f.topic));
const label=(values,id)=>values.find(x=>x[0]===id)?.[1]||'';
function press(s,k){
  if(k==='overview'||k==='event-log')return {...s,page:k,selected:null};
  if(s.page!=='event-log')return s;
  if(k==='apply')return {...s,applied:{...s.draft},selected:null};
  const row=/^event-(r[1-4])$/.exec(k)?.[1];
  if(row&&matching(s.applied).some(x=>x.id===row))return {...s,selected:s.selected===row?null:row};
  const m=/^filter-(door|topic):(\w+)$/.exec(k);
  if(m&&label(m[1]==='door'?doors:topics,m[2]))return {...s,draft:{...s.draft,[m[1]]:m[2]}};
  return s;
}
function view(s){
  const rows=matching(s.applied).map(x=>({...x,doorName:label(doors,x.door),topicName:label(topics,x.topic)}));
  const note='Illustrative recreations of documented AXIS Entry Manager views. All records are fictional; no credentials, addresses, devices, door operations, or exports are available.';
  if(s.page==='overview')return {title:'Overview',lines:['AXIS A1001','Demo Entry Manager controller','Offline training fixture'],note};
  return {title:'Event Log',lines:rows.length?rows.map(x=>x.time+' · '+x.doorName+' · '+x.topicName):['No matching sample events'],
    rows,selected:s.selected,doors,topics,current:rows.find(x=>x.id===s.selected)?.topicName||'',note};
}
export const trainer={
  id:'axis-a1001',title:'AXIS A1001 · Entry Manager',category:'Access control',packId:'axis-access-control',
  image:'axis-a1001.webp',fascia:'axis-entry-manager-a1001',
  source:{title:'AXIS A1001 and AXIS Entry Manager user manual · T10010336',url:guide},
  scope:'AXIS A1001 built-in Entry Manager, not AXIS Camera Station or Secure Entry. Filter and expand independent sample records without touching a door controller.',
  controls:[{id:'overview',label:'Overview'},{id:'event-log',label:'Event Log'},{id:'apply',label:'Apply filters'}],
  workflows:[
    {label:'Read local sample Event Log records',description:'Open Event Log to review the time, sample door and topic. Expand one row to read its fictional detail.',pdfPage:41},
    {label:'Apply a combination of filters',description:'Choose a sample door and a topic, then Apply filters. The displayed list does not change while a selection is still a draft.',pdfPage:41},
  ],
  initialState:init,press,view,
};
