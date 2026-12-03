// AVENAR panel 8000 · documented history display subset using immutable fictional messages.
const pdf='https://cdn.commerce.boschsecurity.com/public/documents/AVENAR_panel_series_Operation_Manual_enUS_79561169035.pdf';
const sample=Object.freeze([
 {id:'001',at:'08:04',type:'Information',element:'PANEL',label:'Demo control panel status check'},
 {id:'002',at:'08:41',type:'Fault',element:'L1 / 016',label:'Demo lobby detector communication fault'},
 {id:'003',at:'10:24',type:'Alarm',element:'L2 / 031',label:'Demo store room historical alarm'},
 {id:'004',at:'13:06',type:'Fault',element:'PANEL',label:'Demo supply supervision fault'},
].map(Object.freeze));
const kinds=['Fault','Alarm','Information'];
const initialState=()=>({page:'home',draft:null,active:null});
function press(s,k){
 if(k==='home')return initialState();
 if(k==='back'){
   const parent={maintenance:'home',filter:'maintenance',types:'filter',results:'filter'}[s.page];
   return parent?{...s,page:parent}:s;
 }
 if(k==='maintenance'&&s.page==='home')return {...s,page:'maintenance'};
 if(k==='history'&&s.page==='maintenance')return {...s,page:'filter'};
 if(k==='types'&&(s.page==='filter'||s.page==='results'))return {...s,page:'types'};
 if(k==='change'&&s.page==='results')return {...s,page:'filter'};
 const kind=kinds.find(t=>'kind-'+t.toLowerCase()===k);
 if(kind&&s.page==='types')return {...s,draft:kind};
 if(k==='show'&&s.page==='types'&&s.draft)return {...s,page:'results',active:s.draft};
 if(k==='all'&&s.page==='filter')return {...s,page:'results',active:null,draft:null};
 return s;
}
function view(s){
 const title={home:'Start menu',maintenance:'Maintenance',filter:'History log',types:'Event types',results:'History log'}[s.page];
 const rows=s.page==='results'?sample.filter(r=>!s.active||r.type===s.active).map(r=>({...r})):[];
 return {title,lines:rows.length?rows.map(r=>r.label):[title],rows,kinds:[...kinds],current:s.page==='types'?(s.draft||''):'',note:'Fictional historical messages only. Removing a filter never deletes a record. No credentials, live connections, testing, outputs or configuration.'};
}
export const trainer={
 id:'bosch-avenar-panel-8000',title:'Bosch AVENAR panel 8000',category:'Fire',packId:'bosch-fire',
 image:'bosch-fpa1000.webp',illustration:'bosch-avenar-panel-8000-training.svg',fascia:'bosch-avenar8000-history',
 source:{title:'Bosch AVENAR operation manual · revision 9.0',url:pdf},
 scope:'Read-only excerpt of Maintenance → History log. Filter fictional messages by event type, show results or remove the view filter.',
 controls:[{id:'maintenance',label:'Maintenance'},{id:'history',label:'History log'},{id:'types',label:'Event types'},{id:'kind-fault',label:'Fault'},{id:'kind-alarm',label:'Alarm'},{id:'kind-information',label:'Information'},{id:'show',label:'Show in history log'},{id:'all',label:'Show all · remove filter'},{id:'change',label:'Change filter'},{id:'back',label:'Back'},{id:'home',label:'Home'}],
 workflows:[
 {label:'Select and view a sample fault filter',description:'From Maintenance open History log and choose Event types, Fault, then Show in history log. Entries are fictional and sorted chronologically.',pdfPage:73,sourceUrl:pdf+'#page=73'},
 {label:'Show the full sample history again',description:'Change filter returns to filters; Show all removes the view filter and displays all of the unchanged samples.',pdfPage:74,sourceUrl:pdf+'#page=74'},
 ],
 initialState,press,view,
};
