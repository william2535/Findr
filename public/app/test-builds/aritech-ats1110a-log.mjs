const guide='https://www.ibdglobal.pt/resources/FileUploads/Produtos/ibd-ats1500a-ip-mm_guia-rapido-util_en.pdf';
const main=['1 Zones & Fobs','3 Display logs'];
const filters=['1 All','2 Mandatory','3 Non mandatory','4 Installer','5 Access','6 Dialer'];
const fixtures=Object.freeze([
 Object.freeze(['03 Dec 11:26:02','TEST RECORD','Practice lobby']),
 Object.freeze(['03 Dec 11:22:18','SYSTEM CHECK','Sample office']),
 Object.freeze(['03 Dec 11:17:35','FAULT RESTORED','Practice plant']),
]);
const initialState=()=>({screen:'idle',row:0,event:0});
const open=(s,screen)=>({...s,screen,row:0});
function press(s,key){
 if(s.screen==='idle'&&key==='menu')return open(s,'main');
 if(key==='clear'||key==='left'){
  if(s.screen==='detail')return {...s,screen:'history'};
  if(s.screen==='history')return open(s,'filters');
  if(s.screen==='filters')return {...s,screen:'main',row:1};
  if(s.screen==='main')return initialState();
 }
 const dir=key==='up'?-1:key==='down'?1:0;
 const accept=key==='enter'||key==='right';
 if(s.screen==='main'){
  if(key==='3'||(accept&&s.row===1))return open(s,'filters');
  if(dir)return {...s,row:Math.max(0,Math.min(main.length-1,s.row+dir))};
 }
 if(s.screen==='filters'){
  if(key==='1'||(accept&&s.row===0))return {...open(s,'history'),event:0};
  if(dir)return {...s,row:Math.max(0,Math.min(filters.length-1,s.row+dir))};
 }
 if(s.screen==='history'){
  if(key==='enter')return {...s,screen:'detail'};
  if(dir)return {...s,event:Math.max(0,Math.min(fixtures.length-1,s.event+dir))};
 }
 return s;
}
function view(s){
 const rows=s.screen==='main'?main:s.screen==='filters'?filters:null;
 const first=rows?Math.min(s.row,rows.length-2):0;
 const selected=rows?s.row-first:-1;
 const item=fixtures[s.event];
 const lines=rows?rows.slice(first,first+2).map((line,i)=>i===selected?line.replace(' ','>'):line):
  s.screen==='idle'?['Aritech training','03 Dec 11:30']:
  s.screen==='detail'?['Event details',item[2]]:[item[0],item[1]];
 return {...s,selected,lines,title:lines[0],note:'Fictional Advisor Advanced menu for the configuration documented in the Quick User Guide. Practice access is granted without a PIN or fob. Only Display logs → All is active.'};
}
export const trainer={
 id:'aritech-ats1110a-log',title:'Aritech Advisor Advanced ATS1110A',category:'Intruder',packId:'aritech-security',
 image:'aritech-ats111xa-keypad.webp',illustration:'aritech-ats1110a-log-training.svg',fascia:'aritech-ats1110a-log',
 source:{title:'Aritech Advisor Advanced Quick User Guide · 466-2526 (EN) Rev C',url:guide},
 scope:'Use the 2×16 LCD to select Display logs, scroll through sample records, and open read-only details. The connected panel and its software determine what menus are present.',
 controls:[{id:'menu',label:'Star / Menu'},{id:'3',label:'3 · Display logs'},{id:'1',label:'1 · All logs'},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left · back'},{id:'right',label:'Right · select'},{id:'enter',label:'Enter · details or select'},{id:'clear',label:'X · Clear'}],
 workflows:[
  {label:'Open the fictional log',description:'Press Menu to enter the already-authorized exercise. Choose 3 Display logs, then 1 All.',pdfPage:3,sourceUrl:guide+'#page=3'},
  {label:'Browse and read a sample record',description:'Use Up and Down to scroll, Enter to open the details, and Clear to go back.',pdfPage:3,sourceUrl:guide+'#page=3'},
 ],
 initialState,press,view,
};
