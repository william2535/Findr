// Dahua NVR2108HS-8P-S3. Documented local log-search shape; synthetic immutable records only.
const guide='https://materialfile.dahuasecurity.com/uploads/cpq/61577/user_manual/Dahua_Network_Video_Recorder_User_Manual_V2.4.2.pdf';
const types=[['all','All'],['system','System'],['storage','Storage'],['playback','Playback']];
const periods=[['today','Demo day 1'],['previous','Demo day 2']];
const rows=Object.freeze([
  {id:'d5',day:'today',at:'17:20',type:'storage',what:'Sample disk status checked'},
  {id:'d4',day:'today',at:'16:42',type:'system',what:'Demo unit status report'},
  {id:'d3',day:'today',at:'15:10',type:'playback',what:'Fictional playback viewed'},
  {id:'d2',day:'today',at:'14:35',type:'system',what:'Demo unit startup complete'},
  {id:'d1',day:'previous',at:'11:15',type:'storage',what:'Prior-day synthetic disk status'},
].map(Object.freeze));
const init=()=>({page:'home',draft:{type:'all',period:'today'},applied:null,selected:null,detail:false});
const title=(pairs,k)=>pairs.find(x=>x[0]===k)?.[1];
const matches=s=>s.applied?rows.filter(r=>r.day===s.applied.period&&(s.applied.type==='all'||r.type===s.applied.type)):[];
function press(s,k){
  if(k==='home')return init();
  if(k==='maintenance')return {...s,page:'maintenance',detail:false};
  if(k==='log'&&s.page==='maintenance')return {...s,page:'log',selected:null,detail:false};
  if(s.page!=='log')return s;
  const pick=/^pick-(type|period):(\w+)$/.exec(k);
  if(pick&&title(pick[1]==='type'?types:periods,pick[2]))return {...s,draft:{...s.draft,[pick[1]]:pick[2]}};
  if(k==='search')return {...s,applied:{...s.draft},selected:null,detail:false};
  const list=matches(s), index=list.findIndex(r=>r.id===s.selected);
  const id=/^row-(d[1-5])$/.exec(k)?.[1];
  if(id&&list.some(r=>r.id===id))return {...s,selected:id};
  if(k==='details'&&index>=0)return {...s,detail:true};
  if(k==='close-details')return {...s,detail:false};
  if(s.detail&&(k==='previous'||k==='next')&&index>=0){
    const target=list[index+(k==='previous'?-1:1)];
    return target?{...s,selected:target.id}:s;
  }
  return s;
}
function view(s){
  const note='Illustrative offline search of immutable fictional records. No recording, export, clearing, devices, passwords or live connectivity.';
  if(s.page==='home')return {title:'Main Menu',lines:['Main Menu','Maintenance'],note};
  if(s.page==='maintenance')return {title:'Maintenance',lines:['Maintenance','Log'],note};
  const list=matches(s).map(r=>({...r,typeName:title(types,r.type)}));
  const focus=list.find(r=>r.id===s.selected);
  return {title:'Log',lines:list.length?list.map(x=>x.at+' · '+x.what):[s.applied?'No matching sample records':'Choose criteria and Search'],
    rows:list,types,periods,focus,current:focus?.what||'',note};
}
export const trainer={
  id:'dahua-nvr2108hs-8p-s3',title:'Dahua NVR2108HS-8P-S3',category:'CCTV',packId:'dahua-cctv',
  image:'dahua-nvr-hs-compact.webp',fascia:'dahua-nvr-v242-log',
  source:{title:'Dahua Network Video Recorder User Manual · V2.4.2',url:guide},
  scope:'Local Main Menu → Maintenance → Log. Search sample time ranges, select a result and view details; matching V2.4.2 reference for NVR2108HS-8P-S3.',
  controls:[{id:'home',label:'Main Menu'},{id:'maintenance',label:'Maintenance'},{id:'log',label:'Log'},{id:'search',label:'Search'},{id:'details',label:'Details'},{id:'previous',label:'Previous'},{id:'next',label:'Next'},{id:'close-details',label:'Close details'}],
  workflows:[
    {label:'Search the fictional maintenance log',description:'Open Maintenance and Log. Select a sample type and period, then press Search. No recorder settings are changed.',pdfPage:394,sourceUrl:guide+'#page=410'},
    {label:'Read one result and move through matching entries',description:'Select a result, choose Details, and use Previous or Next. The rows are synthetic and cannot be exported or removed.',pdfPage:394,sourceUrl:guide+'#page=410'},
  ],
  initialState:init,press,view,
};
