const guide='https://www.osec.nl/manuals/downloadpub/3244';
const categories=Object.freeze({fire:'Fires',fault:'Faults',disablement:'Disablements',test:'Tests'});
const rows=Object.freeze([
 ['706','04 Dec 16:09','fault','Device not responding','Sample corridor smoke','Loop 1 · Address 023 · Detection Zone 2'],
 ['705','04 Dec 15:22','fire','Fire alarm','Sample lobby call point','Loop 1 · Address 016 · Detection Zone 1'],
 ['704','04 Dec 14:11','test','Test alarm recorded','Sample hall smoke','Loop 1 · Address 028 · Detection Zone 2'],
 ['703','03 Dec 11:04','fault','Supply warning','Training panel','Node 1 · Panel Status'],
 ['702','02 Dec 14:25','disablement','Historic status entry','Sample workshop','Loop 2 · Address 012 · Detection Zone 3'],
 ['701','02 Dec 10:45','fire','Fire alarm','Sample stair smoke','Loop 2 · Address 009 · Detection Zone 3'],
].map(Object.freeze));
const devices=Object.freeze([
 {loop:1,address:'016',kind:'Module',zone:1,name:'Sample lobby call point'},
 {loop:1,address:'023',kind:'Sensor',zone:2,name:'Sample corridor smoke'},
 {loop:1,address:'028',kind:'Sensor',zone:2,name:'Sample hall smoke'},
 {loop:2,address:'009',kind:'Sensor',zone:3,name:'Sample stair smoke'},
 {loop:2,address:'012',kind:'Module',zone:3,name:'Sample workshop'},
].map(Object.freeze));
const initialState=(role='l2')=>({role,screen:'home',filter:null,search:false,term:'',expanded:null,moduleOpen:false,loop:null,address:null});
const matching=s=>rows.filter(r=>(!s.filter||r[2]===s.filter)&&(!s.term||r.join(' ').toLowerCase().includes(s.term.replace(/^\s+|\s+$/g,'').toLowerCase())));
function press(s,key){
 if(key==='role-l1'||key==='role-l2')return initialState(key.slice(5));
 if(s.screen==='home')return key==='menu'?{...s,screen:'menu'}:s;
 if(s.screen==='menu'){
  if(key==='back')return initialState(s.role);
  if(key==='event-history'&&s.role==='l2')return {...s,screen:'history'};
  if(key==='system-information'&&s.role==='l2')return {...s,screen:'system'};
  return s;
 }
 if(s.role!=='l2')return s;
 if(s.screen==='system'){
  if(key==='back')return {...initialState(s.role),screen:'menu'};
  if(key==='loop-module')return {...s,moduleOpen:!s.moduleOpen};
  if(s.moduleOpen&&(key==='loop-1'||key==='loop-2'))return {...s,screen:'loop',loop:Number(key.slice(5)),address:null};
  return s;
 }
 if(s.screen==='loop'){
  if(key==='back')return {...s,screen:'system',loop:null,address:null};
  if(key.startsWith('device-')&&devices.some(d=>d.loop===s.loop&&d.address===key.slice(7)))return {...s,screen:'device',address:key.slice(7)};
  return s;
 }
 if(s.screen==='device')return key==='back'?{...s,screen:'loop',address:null}:s;
 if(s.screen!=='history')return s;
 if(key==='back')return {...initialState(s.role),screen:'menu'};
 if(key==='search')return {...s,search:!s.search,term:'',expanded:null};
 if(key.startsWith('term:')&&s.search)return {...s,term:key.slice(5,45),expanded:null};
 if(key.startsWith('filter-')&&Object.hasOwn(categories,key.slice(7))){
   const f=key.slice(7);
   return {...s,filter:s.filter===f?null:f,expanded:null};
 }
 if(key.startsWith('event-')&&matching(s).some(r=>r[0]===key.slice(6))){
   const id=key.slice(6);
   return {...s,expanded:s.expanded===id?null:id};
 }
 return s;
}
function view(s){
 const title={home:'SAFE',menu:'Menu',history:'Event History',system:'System Information',loop:'Loop '+s.loop,device:'Device details'}[s.screen];
 const loopDevices=devices.filter(d=>d.loop===s.loop);
 return {...s,title,lines:[title],categories,rows:matching(s),loopDevices,device:loopDevices.find(d=>d.address===s.address),
  note:'Practice Level 2 opens sample history and system information without signing into anything. All events and addresses are fictional; no equipment is connected.'};
}
export const trainer={
 id:'notifier-inspire-e10-history',title:'Notifier INSPIRE E10',category:'Fire',packId:'notifier-fire',
 fascia:'notifier-inspire-e10-history',image:'notifier-inspire-e10-e15.webp',illustration:'notifier-inspire-e10-training.svg',
 source:{title:'Honeywell Notifier INSPIRE E10/E15 operating instructions',url:guide},
 scope:'Investigate sample events, read panel information, and find a device by loop and address in practice Level 2.',
 controls:[{id:'menu',label:'Menu'},{id:'event-history',label:'Event History'},{id:'filter-fault',label:'Faults'},{id:'event-706',label:'Expand or collapse a sample event'},{id:'search',label:'Search'},{id:'system-information',label:'System Information'},{id:'loop-module',label:'Expand Loop Module'},{id:'loop-2',label:'Loop 2'},{id:'device-009',label:'Open sample stair smoke'},{id:'back',label:'Back'}],
 workflows:[{label:'Filter and open a sample event',description:'Open Menu → Event History in sample Level 2. Tap Faults and use the arrow on a row to expand its details. Search can narrow the list further.',pdfPage:28,sourceUrl:guide+'#page=28'},
 {label:'Find the sample panel identification',description:'In Level 2, open Menu → System Information. Read the sample name and software version under About Panel.',pdfPage:32,sourceUrl:guide+'#page=32'},
 {label:'Identify the stair smoke detector’s zone',description:'In System Information, expand the Loop Module and choose Loop 2. Open the sample stair smoke detector at address 009 to check its detection zone.',pdfPage:33,sourceUrl:guide+'#page=33'}],
 initialState,press,view,
};
