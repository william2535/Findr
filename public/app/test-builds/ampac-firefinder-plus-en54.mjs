// EN54 FireFinder PLUS safe practice excerpt. Only immutable fictional history.
const pdf='https://ampac.net/wp-content/uploads/2017/05/MAN2995-11-FireFinder-Plus-Inst-Comm-EN-1.pdf';
const rows=Object.freeze({
  Alarm:Object.freeze([
    Object.freeze({at:'10:25',label:'Demo optical detector',where:'DEMO STORE ROOM · ZONE 2'}),
    Object.freeze({at:'10:50',label:'Demo detector activation history',where:'DEMO MAIN HALL · ZONE 3'}),
  ]),
  Fault:Object.freeze([
    Object.freeze({at:'08:20',label:'Demo detector missing indication',where:'DEMO LOBBY · LOOP 1 POINT 04'}),
    Object.freeze({at:'13:45',label:'Demo mains-fault record',where:'DEMO CONTROL PANEL'}),
  ]),
  System:Object.freeze([
    Object.freeze({at:'07:30',label:'Demo panel startup history',where:'DEMO CONTROL PANEL'}),
    Object.freeze({at:'15:14',label:'Demo system status record',where:'DEMO CONTROL PANEL'}),
  ]),
});
const indexByDigit={'digit-0':'Alarm','digit-1':'Fault','digit-3':'System'};
const initialState=()=>({name:null,index:0});
function press(s,k){
  if(k==='back')return initialState();
  if(!s.name)return Object.hasOwn(indexByDigit,k)?{name:indexByDigit[k],index:0}:s;
  if(k==='previous'||k==='next'){
    const index=Math.max(0,Math.min(rows[s.name].length-1,s.index+(k==='next'?1:-1)));
    return index===s.index?s:{...s,index};
  }
  return s;
}
function view(s){
  const note='This starts inside the read-only history excerpt. No actual access codes, panel state, outputs or settings are involved.';
  if(!s.name)return {title:'EVENT LOG MENU',lines:['0:ALARM','1:FAULT','3:SYSTEM','SELECT NO'],index:-1,note};
  const r=rows[s.name][s.index];
  return {title:s.name.toUpperCase()+' LOG',lines:[`ENTRY ${s.index+1} OF ${rows[s.name].length} · ${r.at}`,r.label,r.where],index:s.index,current:r.label,note};
}
export const trainer={
  id:'ampac-firefinder-plus-en54',title:'Ampac FireFinder PLUS EN54',category:'Fire',packId:'ampac-fire',
  image:'ampac-firefinder-plus-en54.webp',fascia:'ampac-firefinder-en54-log',
  source:{title:'Ampac EN54 FireFinder PLUS · MAN2995-11',url:pdf},
  scope:'Eight-line EN54 panel face with a read-only Event Log excerpt: Alarm, Fault, System, and Previous/Next across fictional records.',
  controls:[{id:'digit-0',label:'0 · Alarm history'},{id:'digit-1',label:'1 · Fault history'},{id:'digit-3',label:'3 · System history'},{id:'previous',label:'Previous entry'},{id:'next',label:'Next entry'},{id:'back',label:'Back to sample log menu'}],
  workflows:[
    {label:'Browse a fictional history category',description:'This practice starts at Event Log Menu. Choose the documented number for Alarm, Fault or System and read the sample entry.',pdfPage:42,sourceUrl:pdf+'#page=48'},
    {label:'Step between sample entries',description:'Use Previous and Next, then return to the practice log menu. Viewing leaves the fictional history unchanged.',pdfPage:42,sourceUrl:pdf+'#page=48'},
  ],
  initialState,press,view,
};
