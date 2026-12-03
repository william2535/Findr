const guide='https://docs.johnsoncontrols.com/autocall/api/khub/documents/jT5mGpuWhRXu9wXxgCd6IA/content';
const history=Object.freeze([
 Object.freeze(['Entry 36','10:48 am','Lobby demo detector','Fault restored']),
 Object.freeze(['Entry 35','10:46 am','Lobby demo detector','No answer']),
 Object.freeze(['Entry 34','09:17 am','Sample monitor point','Point trouble']),
]);
const initialState=()=>({screen:'standby',selected:0});
function press(s,k){
 if(k==='menu'&&s.screen==='standby')return {...s,screen:'menu'};
 if(k==='trouble-log'&&s.screen==='menu')return {...s,screen:'history'};
 if(k==='return')return s.screen==='history'?{...s,screen:'menu',selected:0}:s.screen==='menu'?initialState():s;
 if(s.screen==='history'&&k==='down'&&s.selected+1<history.length)return {...s,selected:s.selected+1};
 if(s.screen==='history'&&k==='up'&&s.selected>0)return {...s,selected:s.selected-1};
 return s;
}
function view(s){
 const title=s.screen==='standby'?'System normal':s.screen==='menu'?'Main Menu':'Trouble Log';
 return {...s,title,lines:s.screen==='history'?[title,history[s.selected][2],history[s.selected][3]]:[title],records:history,note:'Read-only fictional history. Scroll to inspect a sample event and Return to exit. No connection, log clearing, access codes, reset or panel commands.'};
}
export const trainer={
 id:'autocall-4007es-trouble-log',title:'Autocall 4007ES',category:'Fire',packId:'autocall-fire',
 fascia:'autocall-4007es-trouble-log',image:'autocall-4007es.webp',illustration:'autocall-4007es-training.svg',
 source:{title:'Autocall AC4007-0004 Rev. 1 · 4007ES Operator interface',url:guide},
 scope:'Browse sample time-stamped faults on the 4.3-inch touchscreen. This is the platinum MX face, not the releasing unit.',
 controls:[{id:'menu',label:'Open Main Menu'},{id:'trouble-log',label:'Trouble Log'},{id:'up',label:'Scroll up'},{id:'down',label:'Scroll down'},{id:'return',label:'Return'}],
 workflows:[{label:'Find and review a sample fault',description:'Open Main Menu and select Trouble Log. Use the arrow buttons to move the blue highlight through old sample events; Return takes you back.',pdfPage:2,sourceUrl:guide+'#page=2'}],
 initialState,press,view,
};
