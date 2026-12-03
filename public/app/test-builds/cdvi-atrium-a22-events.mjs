const source='https://cdn.adiglobaldistribution.co.uk/pim/Original/10039/A22K_User-Manual.pdf';
const groups=Object.freeze(['Access','Security','Alarms','Troubles','Lockdown','Others']);
const fixtures=Object.freeze([
 {id:104,time:'15:19:46',category:'Troubles',message:'Battery absent',object:'Sample enclosure A22',actor:'Practice controller'},
 {id:103,time:'15:19:01',category:'Access',message:'Access granted',object:'Demo lobby',actor:'Sample visitor'},
 {id:102,time:'15:15:39',category:'Security',message:'Door contact restored',object:'Demo workshop',actor:'Sample contact'},
 {id:101,time:'15:12:08',category:'Others',message:'Module reconnected',object:'Demo module 1',actor:'Practice controller'},
].map(Object.freeze));
const initialState=()=>({screen:'dashboard',filters:groups,detailView:false,selected:null,record:null});
const filtered=s=>fixtures.filter(x=>s.filters.includes(x.category));
function press(s,key){
 if(key==='events'&&s.screen==='dashboard')return {...s,screen:'events'};
 if(s.screen==='details'){
  return key==='close-details'?{...s,screen:'events',record:null}:s;
 }
 if(s.screen!=='events')return s;
 if(key==='dashboard')return initialState();
 if(key==='detailed-view')return {...s,detailView:!s.detailView};
 if(key.startsWith('filter-')&&s.detailView){
  const g=groups.find(x=>x.toLowerCase()===key.slice(7));
  if(!g)return s;
  const filters=s.filters.includes(g)?s.filters.filter(x=>x!==g):[...s.filters,g];
  return {...s,filters,selected:fixtures.some(x=>x.id===s.selected&&filters.includes(x.category))?s.selected:null};
 }
 if(/^event-10[1-4]$/.test(key)){
  const record=filtered(s).find(x=>x.id===Number(key.slice(6)));
  return record?{...s,selected:record.id}:s;
 }
 if(key==='inspect'&&s.selected){
  const record=filtered(s).find(x=>x.id===s.selected);
  return record?{...s,screen:'details',record}:s;
 }
 return s;
}
function view(s){
 const title={dashboard:'Dashboard',events:'Events',details:'Event Details'}[s.screen];
 return {...s,title,lines:[title],groups,rows:s.screen==='dashboard'?[]:filtered(s),
  note:'Mock events only. Category switches filter the sample table and do not operate doors, controllers, alarms, lockdown, settings or credentials.'};
}
export const trainer={
 id:'cdvi-atrium-a22-events',title:'CDVI ATRIUM A22 · Events',category:'Access control',packId:'cdvi-access-control',
 fascia:'cdvi-atrium-a22-events',image:'cdvi-a22.webp',illustration:'cdvi-a22-events-training.svg',
 source:{title:'CDVI ATRIUM Software V7 · Events and Event Details',url:source},
 scope:'Open Events, filter the fictional table and read the Object, Event and Instigator details.',
 controls:[{id:'events',label:'Events'},{id:'dashboard',label:'Dashboard'},{id:'detailed-view',label:'Detailed View'},
  ...groups.map(x=>({id:'filter-'+x.toLowerCase(),label:'Filter '+x})),...fixtures.map(x=>({id:'event-'+x.id,label:x.message})),
  {id:'inspect',label:'View event details'},{id:'close-details',label:'OK'}],
 workflows:[{label:'Filter and inspect a sample event',description:'Open the Events tab, turn on Detailed View, and toggle a category. Double-click a row on desktop or select it and use View event details. OK closes the details pane.',pdfPage:64,sourceUrl:source+'#page=64'}],
 initialState,press,view,
};
