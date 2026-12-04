const guide='https://irp-cdn.multiscreensite.com/78f4cfeb/files/uploaded/Castle%20CareTech_1600o.pdf';
const records=Object.freeze([
 Object.freeze({marks:['t','F-4'],digits:'14301807',description:'Sample battery fault'}),
 Object.freeze({marks:['t','F-2'],digits:'11021807',description:'Sample mains failure'}),
 Object.freeze({marks:['a','2'],digits:'09531707',description:'Sample alarm on circuit 2'}),
]);
const initialState=()=>({screen:'manager',command:'',index:0,step:0,extra:false});
function press(s,key){
 if(s.screen==='manager'){
  if(key==='3'&&!s.command)return {...s,command:'3'};
  if(key==='0'&&s.command==='3')return {...s,command:'30'};
  if(key==='hash'&&s.command==='30')return {...s,screen:'history'};
  if(key==='star'&&s.command)return initialState();
  return s;
 }
 const item=records[s.index], size=item.marks.length+(s.extra?item.digits.length:0);
 if(s.step===size){
  if(key==='star')return initialState();
  if((key==='0'||key==='hash')&&s.index<records.length-1)return {...s,index:s.index+1,step:0,extra:false};
  return s;
 }
 if(key!=='hash'&&key!=='0')return s;
 if(s.extra&&s.step>=item.marks.length-1&&key==='hash')return {...s,step:size};
 // Once 0 has been used on a record, include the optional time/date stream.
 return {...s,step:s.step+1,extra:s.extra||key==='0'};
}
function view(s){
 const item=records[s.index];
 if(s.screen==='manager')return {...s,title:'Manager prompt',lines:[s.command.slice(-1)||'E'],hint:'Press 3, 0, then # to open sample history.'};
 const stage=s.step<item.marks.length?'mark':s.extra&&s.step-item.marks.length<item.digits.length?'digit':'end';
 const i=s.step-item.marks.length;
 const mark=stage==='mark'?item.marks[s.step]:stage==='digit'?item.digits[i]:'.';
 const hint=stage==='end'?'End of record. Press * to return'+(s.index<records.length-1?', or # for the next record.':'.'):
 stage==='digit'?('Timestamp · '+['hour','minute','day','month'][Math.floor(i/2)]+' digit '+(i%2+1)+' of 2'):
 s.step===0?(item.marks[0]==='t'?'t · Trouble record':'a · Alarm record'):item.description;
 return {...s,title:'Sample system log',lines:[mark],mark,stage,hint};
}
export const trainer={
 id:'castle-care-tech-1600-log',title:'Castle Care-Tech 1600',category:'Intruder',packId:'castle-care-tech-security',
 fascia:'castle-care-tech-1600-log',image:'castle-care-tech-1600-keypad.webp',illustration:'castle-1600-led-training.svg',
 source:{title:'Castle Care-Tech 1600 operating instructions · Issue 3, February 2000',url:guide},
 scope:'Practise the 1600 remote keypad’s one-character history. Read fictional fault codes, then walk through date and time one digit at a time or skip them.',
 controls:[{id:'3',label:'3'},{id:'0',label:'0'},{id:'hash',label:'#'},{id:'star',label:'*'}],
 workflows:[{label:'Read a sample system-log record',description:'The practice Manager prompt is already open. Press 3, 0 and #. Step with 0 for time/date digits or # to skip them. On a full stop, * returns.',pdfPage:17,sourceUrl:guide+'#page=17'}],
 initialState,press,view,
};
