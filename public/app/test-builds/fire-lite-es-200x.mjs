// Fire-Lite ES-200X. Password-free Read Status subset, entirely fictional read-only points.
const pdf='https://prod-edam.honeywell.com/content/dam/honeywell-edam/hbt/en-us/documents/manuals-and-guides/reference-guides/LS10131-000FL-E.pdf';
const devices=Object.freeze({detector:Object.freeze({'041':Object.freeze(['NORMAL SMOKE(PHOTO)','DEMO LIBRARY','Z003','1D041'])}),module:Object.freeze({'052':Object.freeze(['NORMAL MONITOR','DEMO RECEPTION','Z006','1M052'])})});
const initialState=()=>({page:'normal',type:null,entry:'',fault:false});
function press(s,k){
 if(k==='demo-trouble')return {...initialState(),fault:true};
 if(k==='demo-normal')return initialState();
 if(k==='esc'){
  const parent={entry:'normal',status:'entry',system:'status',address:'system',result:'address'}[s.page];
  return parent?{...s,page:parent,entry:''}:s;
 }
 if((k==='enter'||k==='mode')&&s.page==='normal')return {...s,page:'entry'};
 if(k==='digit-1'&&s.page==='entry')return {...s,page:'status'};
 if(k==='digit-1'&&s.page==='status')return {...s,page:'system'};
 if(s.page==='system'&&(k==='digit-1'||k==='digit-2'))return {...s,page:'address',type:k==='digit-1'?'detector':'module',entry:''};
 const digit=/^digit-(\d)$/.exec(k)?.[1];
 if(digit!==undefined&&s.page==='address'){
  const entry=s.entry+digit;
  return {...s,entry,page:entry.length===3?'result':'address'};
 }
 return s;
}
function view(s){
 const note='Offline Read Status practice. The sample device report does not change equipment. A new fictional trouble interrupts the read view.';
 const entry={
  normal:s.fault?['TROUBLE','DEMO PANEL SUPERVISION']:['SYSTEM NORMAL','FINDR · SAMPLE PANEL'],
  entry:['1=READ STATUS'],
  status:['1=SYSTEM POINT','2=ZONES · reference only'],
  system:['SELECT TYPE','1=DETECTOR','2=MODULE'],
  address:['ENTER '+(s.type||'detector').toUpperCase()+'#',s.entry.padEnd(3,'*')],
  result:s.type?(devices[s.type][s.entry]||['NO SAMPLE POINT','ESC TO RETURN']):[],
 }[s.page];
 const title={normal:s.fault?'SYSTEM TROUBLE':'FIRE-LITE ES-200X',entry:'READ STATUS ENTRY',status:'READ STATUS',system:'READ SYSTEM POINT',address:'READ SYSTEM POINT',result:'READ SYSTEM POINT'}[s.page];
 return {title,lines:[...entry],current:s.page==='result'?entry[0]:'',note};
}
export const trainer={
 id:'fire-lite-es-200x',title:'Fire-Lite ES-200X',category:'Fire',packId:'fire-lite-fire',
 image:'fire-lite-es-series.webp',illustration:'fire-lite-es-200x-training.svg',fascia:'firelite-es200x-read-status',
 source:{title:'Fire-Lite ES-200X Series Manual · Rev D',url:pdf},
 scope:'Read Status → System Point. The sample detector 041 and module 052 have fixed fictional reports. A new simulated trouble leaves the read screen.',
 controls:[{id:'mode',label:'Mode'},{id:'enter',label:'Enter'},{id:'esc',label:'Escape'},...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:'Key '+i})),{id:'demo-trouble',label:'Show fictional trouble',demo:true},{id:'demo-normal',label:'Reset the practice fixture',demo:true}],
 workflows:[
  {label:'Read a fictional detector or module',description:'Enter the Read Status route, choose System Point and the device type, and enter sample detector 041 or module 052.',pdfPage:115,sourceUrl:pdf+'#page=115'},
  {label:'See what a new simulated trouble interrupts',description:'While reading a sample view, show a fictional trouble. The practice display returns to status, leaving the informational menu.',pdfPage:114,sourceUrl:pdf+'#page=114'},
 ],
 initialState,press,view,
};
