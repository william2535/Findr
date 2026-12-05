// AVENAR panel 8000 · read-only Diagnostics and History training, using fictional data.
const pdf='https://cdn.commerce.boschsecurity.com/public/documents/AVENAR_panel_series_Operation_Manual_enUS_79561169035.pdf';
const sample=Object.freeze([
 {id:'001',at:'08:04',type:'Information',element:'PANEL',label:'Demo control panel status check'},
 {id:'002',at:'08:41',type:'Fault',element:'L1 / 016',label:'Demo lobby detector communication fault'},
 {id:'003',at:'10:24',type:'Alarm',element:'L2 / 031',label:'Demo store room historical alarm'},
 {id:'004',at:'13:06',type:'Fault',element:'PANEL',label:'Demo supply supervision fault'},
].map(Object.freeze));
const kinds=['Fault','Alarm','Information'];
const modules=Object.freeze([
 {slot:1,type:'LSN 300',state:'Responding'},
 {slot:3,type:'LSN 300',state:'Not responding'},
].map(Object.freeze));
const passport=Object.freeze([
 ['Device','AVENAR panel 8000'],['License','Standard'],['Redundancy mode','Master'],
 ['Production date','1 January 2024'],['Serial number','FINDR-DEMO-8000'],
 ['Material number','Demo identifier'],['BOM revision','Example only'],
 ['Firmware type','Official release (example)'],['Firmware version','4.3.0 (example)'],
 ['Hardware version','Example only'],['MAC 0 address host','Not shown in practice'],
].map(Object.freeze));
const initialState=()=>({page:'home',draft:null,active:null,historyOrigin:null,slot:null});
const navigation=Object.freeze({maintenance:['home','maintenance'],diagnostics:['home','diagnostics'],
 passport:['diagnostics','passport'],modules:['diagnostics','modules'],'by-number':['modules','module-list'],
 'module-status':['module-menu','module-status']});
function press(s,k){
 if(k==='home')return initialState();
 if(k==='back'){
   const parent={maintenance:'home',diagnostics:'home',passport:'diagnostics',modules:'diagnostics',
     'module-list':'modules','module-menu':'module-list','module-status':'module-menu',
     filter:s.historyOrigin,types:'filter',results:'filter'}[s.page];
   return parent?{...s,page:parent,...(s.page==='filter'?{draft:null,active:null,historyOrigin:null}:{}),
     ...(s.page==='module-menu'?{slot:null}:{})}:s;
 }
 const route=Object.hasOwn(navigation,k)?navigation[k]:null;
 if(route&&s.page===route[0])return {...s,page:route[1]};
 const selectedModule=modules.find(m=>k==='slot-'+m.slot);
 if(selectedModule&&s.page==='module-list')return {...s,page:'module-menu',slot:selectedModule.slot};
 if(k==='history'&&['maintenance','diagnostics'].includes(s.page))
   return {...s,page:'filter',historyOrigin:s.page,draft:null,active:null};
 if(k==='types'&&(s.page==='filter'||s.page==='results'))return {...s,page:'types'};
 if(k==='change'&&s.page==='results')return {...s,page:'filter'};
 const kind=kinds.find(t=>'kind-'+t.toLowerCase()===k);
 if(kind&&s.page==='types')return {...s,draft:kind};
 if(k==='show'&&s.page==='types'&&s.draft)return {...s,page:'results',active:s.draft};
 if(k==='all'&&s.page==='filter')return {...s,page:'results',active:null,draft:null};
 return s;
}
function view(s){
 const title={home:'Start menu',maintenance:'Maintenance',diagnostics:'Diagnostics',
   passport:'Panel passport',modules:'Modules','module-list':'By number','module-menu':'Module information',
   'module-status':'Module status',filter:'History log',types:'Event types',results:'History log'}[s.page];
 const selected=modules.find(m=>m.slot===s.slot);
 const report=s.page==='passport'?passport.map(pair=>[...pair]):s.page==='module-status'&&selected?
   [['Slot',String(selected.slot)],['Module',selected.type],['Sample communication state',selected.state]]:[];
 const rows=s.page==='results'?sample.filter(r=>!s.active||r.type===s.active).map(r=>({...r})):[];
 return {title,lines:rows.length?rows.map(r=>r.label):[title],rows,report,modules:modules.map(m=>({slot:m.slot,type:m.type})),selected:selected?{slot:selected.slot,type:selected.type}:null,kinds:[...kinds],current:s.page==='types'?(s.draft||''):'',note:'Fictional offline data. Report values and layout are training examples, not a firmware capture. Element details, hardware tests and other diagnostic branches are reference-only. No live connections or changes.'};
}
export const trainer={
 id:'bosch-avenar-panel-8000',title:'Bosch AVENAR panel 8000',category:'Fire',packId:'bosch-fire',
 image:'bosch-fpa1000.webp',illustration:'bosch-avenar-panel-8000-training.svg',fascia:'bosch-avenar8000-history',
 source:{title:'Bosch AVENAR operation manual · revision 9.0',url:pdf},
 scope:'Open Diagnostics to read Panel passport or look up a module by slot. Filter the same fictional history from either Diagnostics or Maintenance.',
 controls:[{id:'diagnostics',label:'Diagnostics'},{id:'passport',label:'Panel passport'},{id:'modules',label:'Modules'},{id:'by-number',label:'By number'},{id:'slot-1',label:'Demo slot 1'},{id:'slot-3',label:'Demo slot 3'},{id:'module-status',label:'Module status'},{id:'maintenance',label:'Maintenance'},{id:'history',label:'History log'},{id:'types',label:'Event types'},{id:'kind-fault',label:'Fault'},{id:'kind-alarm',label:'Alarm'},{id:'kind-information',label:'Information'},{id:'show',label:'Show in history log'},{id:'all',label:'Show all · remove filter'},{id:'change',label:'Change filter'},{id:'back',label:'Back'},{id:'home',label:'Home'}],
 workflows:[
 {label:'Read the panel passport',description:'Open Diagnostics → Panel passport and find the example licence and firmware information. All identifiers are fictional or omitted.',pdfPage:61,sourceUrl:pdf+'#page=61'},
 {label:'Compare two module statuses',description:'Open Diagnostics → Modules → By number, select slot 1 or 3, then Module status. Back returns to the same module menu. Status labels are a training example.',pdfPage:59,sourceUrl:pdf+'#page=59'},
 {label:'Open history from Diagnostics',description:'Diagnostics → History log opens the same record set as Maintenance. Back from History log returns to the menu you came from.',pdfPage:11,sourceUrl:pdf+'#page=11'},
 {label:'Select and view a sample fault filter',description:'From Maintenance open History log and choose Event types, Fault, then Show in history log. Entries are fictional and sorted chronologically.',pdfPage:73,sourceUrl:pdf+'#page=73'},
 {label:'Show the full sample history again',description:'Change filter returns to filters; Show all removes the view filter and displays all of the unchanged samples.',pdfPage:74,sourceUrl:pdf+'#page=74'},
 ],
 initialState,press,view,
};
