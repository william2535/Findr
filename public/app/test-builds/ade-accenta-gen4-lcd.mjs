const guide='https://securexsecurity.co.uk/wp-content/uploads/2023/06/accenta-optima-user-guide.pdf';
const records=Object.freeze([
 {n:249,name:'User log',at:'10:28:02 03-Dec',detail:'Sample User 2'},
 {n:248,name:'Mains back',at:'10:24:12 03-Dec',detail:'Sample panel'},
 {n:247,name:'Mains fault',at:'10:19:24 03-Dec',detail:'Sample panel'},
]);
const initialState=()=>({screen:'idle',record:0,digits:'',missing:false});
const withScreen=(s,screen)=>({...s,screen,digits:'',missing:false});
function press(s,key){
 if(key==='reset'){
  if(s.screen==='lookup')return withScreen(s,'log');
  if(['log','detail','format'].includes(s.screen))return withScreen(s,'program-log');
  if(s.screen.startsWith('program'))return initialState();
  return s;
 }
 if(s.screen==='idle'&&key==='prog')return withScreen(s,'program');
 if(s.screen.startsWith('program')&&key==='chime')return withScreen(s,'format');
 if(s.screen==='format'&&key==='1')return {...withScreen(s,'log'),record:0};
 if(s.screen==='log'){
  if(key==='up'||key==='omit')return {...s,record:Math.max(0,Math.min(records.length-1,s.record+(key==='up'?1:-1)))};
  if(key==='prog')return withScreen(s,'lookup');
  if(key==='set')return withScreen(s,'detail');
 }
 if(s.screen==='lookup'){
  if(/^\d$/.test(key)&&s.digits.length<3)return {...s,digits:s.digits+key,missing:false};
  if(key==='set'){
   const i=records.findIndex(x=>String(x.n)===s.digits);
   return i<0?{...s,digits:'',missing:true}:{...withScreen(s,'log'),record:i};
  }
 }
 return s;
}
function view(s){
 const item=records[s.record];
 const linesByScreen={
  idle:['Day mode','03-Dec     10:30'],
  program:['0>Walk Test','Demo log only'],
  'program-log':['C>View Event Log','CHIME to reopen'],
  format:['Event Log','1 LCD, 2 LED?'],
  log:[`${item.n}>${item.name.slice(0,12)}`,item.at],
  lookup:['Event Number?',s.missing?'No sample entry':s.digits||'###'],
  detail:[item.detail,'Sample record'],
 };
 const lines=linesByScreen[s.screen];
 const title=s.screen==='log'?'Event Log':lines[0];
 return {...s,title,lines,note:'Fictional 8EP417A LCD exercise. User programming access is pre-approved in the trainer. Digits only select LCD format or a three-digit sample record; no alarm or access-code inputs exist.'};
}
export const trainer={
 id:'ade-accenta-gen4-lcd',title:'ADE Accenta Gen4 (8EP417A LCD)',category:'Intruder',packId:'ade-security',
 image:'ade-accenta-optima-lcd-keypad.webp',illustration:'ade-accenta-gen4-lcd-training.svg',fascia:'ade-accenta-gen4-lcd-log',
 source:{title:'Honeywell Accenta/Optima Gen4 User Guide · LCD keypad event log',url:guide},
 scope:'Use the 8EP417A remote LCD keypad to browse, find, and inspect fictional event records. The 8EP416 LED keypad is not represented.',
 controls:[{id:'prog',label:'Prog'},{id:'chime',label:'Chime'},{id:'1',label:'1 · LCD format or record digit'},
  {id:'up',label:'Up · older event'},{id:'omit',label:'Omit · newer event'},{id:'set',label:'Set · lookup or details'},{id:'reset',label:'Reset · back'},
  ...['0','2','3','4','5','6','7','8','9'].map(id=>({id,label:id+' · record digit'}))],
 workflows:[
  {label:'Open the sample LCD log',description:'Press Prog to start pre-authorized user practice, then Chime and 1 for LCD. The latest fictional event appears first.',pdfPage:18,sourceUrl:guide+'#page=18'},
  {label:'Browse older and newer records',description:'Up shows an older event; Omit returns toward the newest. Reset backs out of the log without changing anything.',pdfPage:18,sourceUrl:guide+'#page=18'},
  {label:'Find a numbered practice record',description:'In the log press Prog, enter practice record 248, then Set. Press Set again to read its extra details.',pdfPage:18,sourceUrl:guide+'#page=18'},
 ],
 initialState,press,view,
};
