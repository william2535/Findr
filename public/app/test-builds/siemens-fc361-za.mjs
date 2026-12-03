// Siemens FC360 (FC361-ZA), read-only Level 2 training fixture, no observed equipment.
const pdf='https://sgnltechsvcprg01stg01.blob.core.windows.net/container01/Branddetectie/Siemens/Cerberus%20Fit%20FC360/Technische_handleiding_FC361_en_FC362_A6V10951489.pdf';
const entries=Object.freeze([
 Object.freeze({status:'+ Sample trouble',site:'Demo corridor detector',time:'08:41:05'}),
 Object.freeze({status:'− Sample trouble cleared',site:'Demo corridor detector',time:'09:04:31'}),
 Object.freeze({status:'+ Sample power warning',site:'Demo control panel',time:'14:12:43'}),
]);
const initialState=()=>({role:'observer',page:'idle',index:0});
const chain={main:'memory',memory:'log',log:'show'};
function press(s,k){
 if(k==='practice-role:observer')return initialState();
 if(k==='practice-role:l2')return {role:'l2',page:'idle',index:0};
 if(s.role!=='l2')return s;
 if(k==='menu')return {...s,page:'main',index:0};
 if(k==='back'){
  const previous={main:'idle',memory:'main',log:'memory',show:'log'}[s.page];
  return previous?{...s,page:previous}:s;
 }
 if(k==='right'&&chain[s.page])return {...s,page:chain[s.page]};
 if(s.page==='show'&&(k==='up'||k==='down')){
  const index=Math.max(0,Math.min(entries.length-1,s.index+(k==='down'?1:-1)));
  return index===s.index?s:{...s,index};
 }
 return s;
}
function view(s){
 const rows={main:'3 - Event memory',memory:'1 - Event log',log:'1 - Show log'};
 const e=entries[s.index];
 const title=({idle:'FC360',main:'Main menu',memory:'Event memory',log:'Event log',show:'Rec. '+String(s.index+1).padStart(3,'0')+' of 003'})[s.page];
 const lines=s.page==='idle'?[s.role==='l2'?'Press Menu to begin':'Select Level 2 practice to open Event memory.']:s.page==='show'?[e.status,e.site,e.time]:[rows[s.page]];
 return {title,lines,current:s.page==='idle'?'':lines[0],note:'Fictional events only. The Level 2 selector is a practice shortcut, not authentication. No real equipment, outputs, configuration, or logs can be changed.'};
}
export const trainer={
 id:'siemens-fc361-za',title:'Siemens FC360 · FC361-ZA',category:'Fire',packId:'siemens-fire',image:'siemens-fc360.webp',fascia:'siemens-fc360-event-log',
 source:{title:'Siemens FC361/FC362 Technical Manual · A6V10421795_en--_k',url:pdf},
 scope:'FC361-ZA Level 2 read-only Event memory excerpt. Menu, Right to select, and Up/Down browse fictional history. Observer mode cannot use this Level 2 exercise.',
 roles:[{id:'observer',label:'Observer'},{id:'l2',label:'Level 2'}],
 controls:[{id:'menu',label:'Menu'},{id:'right',label:'Right · select'},{id:'up',label:'Previous entry'},{id:'down',label:'Next entry'},{id:'back',label:'Back'}],
 workflows:[
 {label:'Read fictional Event memory using the Level 2 practice mode',description:'With Level 2 practice selected, press Menu then use Right to confirm Event memory, Event log, and Show log. Scroll using the Up and Down keys.',pdfPage:81,sourceUrl:pdf+'#page=81'},
 {label:'Leave the read-only practice role',description:'Returning to Observer closes the sample log. No role sets or requests a code.',pdfPage:82,sourceUrl:pdf+'#page=82'},
 ],
 initialState,press,view,
};
