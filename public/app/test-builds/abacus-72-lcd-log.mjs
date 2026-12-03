const guide='https://www.nova-security.co.uk/downloads/Abacus%20LCD%20User%20Guide%20chapter%201%20to%204.pdf';
const records=Object.freeze([
 Object.freeze({line:'0312  03:46P TRBL',zone:'04 Nite',descriptor:'SAMPLE LOBBY'}),
 Object.freeze({line:'0312  03:41P RSTR',zone:'02 Day',descriptor:'DEMO STORE'}),
 Object.freeze({line:'0312  02:21P TRBL',zone:'06 Nite',descriptor:'TRAINING HALL'}),
]);
const initialState=()=>({screen:'menu',index:0,description:false});
function press(s,key){
 if(key==='3'&&s.screen==='menu')return {...s,screen:'log'};
 if(key==='1'&&s.screen==='log')return {...s,screen:'history',index:0,description:false};
 if(key==='esc')return s.screen==='history'?{...s,screen:'log',description:false}:s.screen==='log'?initialState():s;
 if(s.screen!=='history')return s;
 if(key==='1')return {...s,description:true};
 if(key==='clear-description'&&s.description)return {...s,description:false};
 if(key==='yes'||key==='no'){
  const index=Math.max(0,Math.min(records.length-1,s.index+(key==='yes'?1:-1)));
  return index===s.index&&!s.description?s:{...s,index,description:false};
 }
 return s;
}
function view(s){
 const record=s.screen==='history'?records[s.index]:null;
 const title=s.screen==='menu'?'3=Log 4=Day(Quit)':s.screen==='log'?'1=View':record.line;
 const lines=record?[record.line,s.description?record.descriptor:record.zone]:
  s.screen==='menu'?['1=Prog  2=Test',title]:[title,'3=List 4=Program'];
 return {...s,title,lines,record,note:'Starts in a practice menu with no code entry. Only the synthetic log and zone labels can be read.'};
}
export const trainer={
 id:'abacus-72-lcd-log',title:'DS Abacus 72 · LCD keypad',category:'Intruder',packId:'bosch-security',
 fascia:'abacus-72-lcd-log',image:'bosch-abacus-lcd-keypad.webp',illustration:'abacus-lcd-training.svg',
 source:{title:'Detection Systems Abacus LCD User Guide · Reading the Log',url:guide},
 scope:'Read fictional records on the remote 2-line LCD. YES/PART goes older, NO newer.',
 controls:[{id:'3',label:'3 · Log'},{id:'1',label:'1 · View or zone text'},{id:'yes',label:'YES / PART'},{id:'no',label:'NO'},{id:'esc',label:'0 / ESC'}],
 workflows:[{label:'Read and step through sample events',description:'Select 3=Log, then 1=View. YES/PART moves back in time; NO returns toward newer entries. Press 1 in the log to see the sample zone descriptor.',pdfPage:28,sourceUrl:guide+'#page=28'}],
 initialState,press,view,
};
