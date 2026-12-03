const instructions='https://cdn.thefirepanel.com/docs/radionics/Radionics%20-%20D7024%20Fire%20Control%20Panel%20Operating%20Instructions.pdf';
const operation='https://cdn.thefirepanel.com/docs/radionics/Radionics%20-%20D7024%20Reference%20Guide%20Fire%20Control.pdf#page=17';
const records=Object.freeze([
 Object.freeze(['PWR RSTR','15:52  120326']),
 Object.freeze(['LOCAL TRBL','15:47  120326']),
 Object.freeze(['SYS START','15:19  120326']),
]);
const initialState=()=>({screen:'standby',index:0,hint:false});
function press(s,key){
 if(key==='history'&&s.screen==='standby')return {...s,screen:'history'};
 if(s.screen!=='history')return s;
 if(key==='clear')return initialState();
 if(key==='swap-hint')return {...s,hint:!s.hint};
 if(key==='seven'||key==='nine'){
  const index=Math.min(records.length-1,Math.max(0,s.index+(key==='seven'?-1:1)));
  return index===s.index?s:{...s,index,hint:false};
 }
 return s;
}
function view(s){
 const count=String(records.length).padStart(2,'0');
 const title=s.screen==='standby'?'SYSTEM NORMAL':String(records.length-s.index).padStart(2,'0')+'/'+count+' '+records[s.index][0];
 const line=s.screen==='standby'?'SELECT: HISTORY':s.hint?'7-BACK 9-FORWARD':records[s.index][1];
 return {...s,title,lines:[title,line],note:'Sample records only. Clear goes back to the practice home screen; it does not erase any events. No credential, physical panel or network is used.'};
}
export const trainer={
 id:'radionics-d7024-history',title:'Radionics D7024',category:'Fire',packId:'radionics-fire',
 fascia:'radionics-d7024-history',image:'radionics-d7024.webp',illustration:'radionics-d7024-training.svg',
 source:{title:'Radionics D7024 Operating Instructions · Built-in Keypad',url:instructions},
 scope:'Review fictional events with the History key and the two numeric scroll keys on the built-in display.',
 controls:[{id:'history',label:'History'},{id:'seven',label:'7 · Back'},{id:'nine',label:'9 · Forward'},{id:'clear',label:'* / Clear (exit view)'}],
 workflows:[{label:'Read and step through a sample event',description:'Press History to see the newest sample. The second line alternates between the timestamp and key reminder. Use 7 and 9 to move between samples and Clear to leave the view.',pdfPage:17,sourceUrl:operation}],
 initialState,press,view,
};
