const guide='https://www.plpfire.co.uk/wp-content/uploads/2020/06/Kentec-Taktis-Operation-Manual-.pdf';
const types=Object.freeze(['Smoke detector','Heat detector','Call point','Monitor module']);
const rows=Object.freeze([
 ['101',1,1,types[0],'Sample lobby smoke','Normal'],
 ['102',1,2,types[1],'Sample workshop heat','Normal'],
 ['103',1,1,types[2],'Sample exit call point','Normal'],
 ['201',2,3,types[0],'Sample stair smoke','No reply'],
 ['202',2,3,types[3],'Sample plant monitor','Normal'],
 ['203',2,2,types[1],'Sample store heat','Normal'],
].map(Object.freeze));
const initialState=(role='l2')=>({role,screen:'controls',by:'loop',value:1,types:[],selected:null});
const visible=s=>rows.filter(r=>(s.by==='loop'?r[1]:r[2])===s.value&&(!s.types.length||s.types.includes(r[3])));
function press(s,key){
 if(key==='role-l1'||key==='role-l2')return initialState(key.slice(5));
 if(s.role!=='l2')return s;
 if(s.screen==='controls')return key==='view-devices'?{...s,screen:'devices'}:s;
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
 const title={controls:'User Controls',devices:'View Devices',details:'More Details'}[s.screen];
 const values=s.by==='loop'?[1,2]:[1,2,3];
 return {...s,title,lines:[title],values,typeOptions:types,rows:visible(s),detail:s.screen==='details'?visible(s).find(r=>r[0]===s.selected):null,
  note:'Local read-only practice. The listed addresses and statuses are made up. The filter controls fit the trainer and do not connect to an actual loop.'};
}
export const trainer={
 id:'kentec-taktis-view-devices',title:'Kentec Taktis',category:'Fire',packId:'kentec-fire',
 fascia:'kentec-taktis-view-devices',image:'kentec-taktis.webp',illustration:'kentec-taktis-devices-training.svg',
 source:{title:'Kentec Taktis Operation Manual · MAN-1169GEN',url:guide},
 scope:'Find fictional devices by loop or zone and type, then use More Details to inspect their recorded status.',
 controls:[{id:'view-devices',label:'View Devices'},{id:'by-zone',label:'Zone'},{id:'sel-101',label:'Sample lobby smoke'},{id:'more',label:'More Details'},{id:'back',label:'Back'}],
 workflows:[{label:'Inspect a sample device',description:'With Level 2 practice selected, open View Devices. Pick a loop or zone and one or more types, highlight a device, then press More Details.',pdfPage:13,sourceUrl:guide+'#page=13'}],
 initialState,press,view,
};
