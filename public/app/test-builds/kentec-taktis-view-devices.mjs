const guide='https://www.spy-shop.ro/media/custom/upload/_RO_Manual_de_utilizare_Centrala_de_incendiu_analog-adresabila_Kentec_Taktis_TABED23110A1.pdf';
const commissioning='https://www.spy-shop.ro/media/custom/upload/_RO_Manual_de_instalare_Centrala_de_incendiu_analog-adresabila_Kentec_Taktis_TABED23110A1.pdf';
const infoPages=Object.freeze([
 Object.freeze([['File Manager','Online'],['LED Controller','Online'],['Configuration Manager','Online'],['Event Log','Online'],['Loop Controller','Online'],['GUI software version','TRAIN-2.4']].map(Object.freeze)),
 Object.freeze([['System Board A firmware','TRAIN-1.6'],['System Board B firmware','TRAIN-1.3'],['Board C software version','TRAIN-1.1'],['Board D software version','Not fitted']].map(Object.freeze)),
 Object.freeze([Object.freeze(['Alarm counter','2'])]),
]);
const events=Object.freeze([
 ['e1','09:27:18','Fault','Sample stair smoke','No reply',2,3,'201'],
 ['e2','09:14:05','Fire','Sample exit call point','Fire recorded',1,1,'103'],
 ['e3','08:59:42','Fault','Sample plant monitor','No reply',2,3,'202'],
 ['e4','08:42:11','Fire','Sample lobby smoke','Fire recorded',1,1,'101'],
].map(Object.freeze));
const eventKinds=Object.freeze(['Fire','Fault','All']);
const types=Object.freeze(['Smoke detector','Heat detector','Call point','Monitor module']);
const rows=Object.freeze([
 ['101',1,1,types[0],'Sample lobby smoke','Normal'],
 ['102',1,2,types[1],'Sample workshop heat','Normal'],
 ['103',1,1,types[2],'Sample exit call point','Normal'],
 ['201',2,3,types[0],'Sample stair smoke','No reply'],
 ['202',2,3,types[3],'Sample plant monitor','Normal'],
 ['203',2,2,types[1],'Sample store heat','Normal'],
].map(Object.freeze));
const initialState=(role='l2')=>({role,screen:'controls',by:'loop',value:1,types:[],selected:null,infoPage:0,eventKind:'All',selectedEvent:null});
const visible=s=>rows.filter(r=>(s.by==='loop'?r[1]:r[2])===s.value&&(!s.types.length||s.types.includes(r[3])));
function press(s,key){
 if(key==='role-l1'||key==='role-l2')return initialState(key.slice(5));
 if(s.role!=='l2')return s;
 if(s.screen==='controls'){
   const screen={'view-devices':'devices','system-info':'info','event-log':'events'}[key];
   return typeof screen==='string'?{...s,screen,infoPage:0,eventKind:'All',selectedEvent:null}:s;
 }
 if(s.screen==='info'){
   if(key==='more-info'&&s.infoPage<infoPages.length-1)return {...s,infoPage:s.infoPage+1};
   if(key==='back')return s.infoPage?{...s,infoPage:s.infoPage-1}:{...s,screen:'controls'};
   return s;
 }
 if(s.screen==='event-detail')return key==='back'?{...s,screen:'events'}:s;
 if(s.screen==='events'){
   if(key==='back')return {...s,screen:'controls',selectedEvent:null};
   if(key.startsWith('event-kind:')&&eventKinds.includes(key.slice(11)))return {...s,eventKind:key.slice(11),selectedEvent:null};
   if(key.startsWith('event-detail:')&&events.some(e=>e[0]===key.slice(13)&&(s.eventKind==='All'||e[2]===s.eventKind)))return {...s,screen:'event-detail',selectedEvent:key.slice(13)};
   return s;
 }
 if(key==='back')return {...s,screen:s.screen==='details'?'devices':'controls',selected:s.screen==='details'?s.selected:null};
 if(s.screen==='details')return s;
 if(key==='by-loop'||key==='by-zone')return {...s,by:key.slice(3),value:1,selected:null};
 if(key.startsWith('value:')){
   const n=Number(key.slice(6));
   if(Number.isInteger(n)&&n>=1&&n<=(s.by==='loop'?2:3))return {...s,value:n,selected:null};
 }
 if(key.startsWith('type:')&&types.includes(key.slice(5))){
   const name=key.slice(5);
   return {...s,types:s.types.includes(name)?s.types.filter(t=>t!==name):[...s.types,name],selected:null};
 }
 if(key==='all-types')return {...s,types:[],selected:null};
 if(key.startsWith('sel-')&&visible(s).some(r=>r[0]===key.slice(4)))return {...s,selected:key.slice(4)};
 if(key==='more'&&visible(s).some(r=>r[0]===s.selected))return {...s,screen:'details'};
 return s;
}
function view(s){
 const title={controls:'User Controls',devices:'View Devices',details:'More Details',info:'System Information',events:'View Event Log','event-detail':'More Details'}[s.screen];
 const values=s.by==='loop'?[1,2]:[1,2,3];
 return {...s,title,lines:[title],values,typeOptions:types,rows:visible(s),detail:s.screen==='details'?visible(s).find(r=>r[0]===s.selected):null,
  information:infoPages[s.infoPage],infoPageCount:infoPages.length,eventKinds,
  eventRows:events.filter(e=>s.eventKind==='All'||e[2]===s.eventKind),
  eventDetail:s.screen==='event-detail'?events.find(e=>e[0]===s.selectedEvent):null,
  note:'Offline read-only practice. Device records, event history and software versions are fictional. No real panel is connected.'};
}
export const trainer={
 id:'kentec-taktis-view-devices',title:'Kentec Taktis',category:'Fire',packId:'kentec-fire',
 fascia:'kentec-taktis-view-devices',image:'kentec-taktis.webp',illustration:'kentec-taktis-devices-training.svg',
 source:{title:'Kentec Taktis Operation Manual · MAN-1169GEN',url:guide},
 scope:'Practise checking controller and software information, reviewing a sample event history, and inspecting fictional devices by loop, zone or type.',
 controls:[{id:'system-info',label:'System Information'},{id:'event-log',label:'View Event Log'},{id:'view-devices',label:'View Devices'},{id:'by-zone',label:'Zone'},{id:'sel-101',label:'Sample lobby smoke'},{id:'more',label:'More Details'},{id:'back',label:'Back'}],
 workflows:[{label:'Inspect a sample device',description:'With Level 2 practice selected, open View Devices. Pick a loop or zone and one or more types, highlight a device, then press More Details.',pdfPage:13,sourceUrl:guide+'#page=13'},
 {label:'Trace a sample fault',description:'In Level 2 practice, open View Event Log, choose Fault Events and open More Details on the stair smoke entry.',sourceUrl:commissioning+'#page=83',pdfPage:83},
 {label:'Check the alarm counter',description:'In Level 2 practice, choose System Information and press More twice to find the sample alarm counter.',sourceUrl:commissioning+'#page=82',pdfPage:82}],
 initialState,press,view,
};
