const guide='https://cdn.website.thryv.com/456d93318db849758c35063cb2b7b651/MOBILE/pdf/image1b9a.pdf?fn=&i=3656906.pdf';
const records=Object.freeze([
 Object.freeze(['12/03/26 15:12','TRB · RESTORED','SAMPLE LOBBY','POINT 004']),
 Object.freeze(['12/03/26 15:01','TRB · NO RESPONSE','SAMPLE LOBBY','POINT 004']),
 Object.freeze(['12/03/26 14:31','SUP · RESTORED','DEMO MONITOR','POINT 012']),
]);
const initialState=()=>({screen:'standby',page:0,index:0});
function press(s,key){
 if(s.screen==='standby')return key==='m4'?{...s,screen:'menu'}:s;
 if(s.screen==='menu'){
  if(key==='m4'&&s.page<2)return {...s,page:s.page+1};
  if(key==='m2'&&s.page===2)return {...s,screen:'history',index:0};
  if(key==='m3')return initialState();
  return s;
 }
 if(key==='m3')return {...s,screen:'menu',page:2,index:0};
 if(key==='m1'||key==='m2'){
  const index=Math.min(records.length-1,Math.max(0,s.index+(key==='m1'?-1:1)));
  return index===s.index?s:{...s,index};
 }
 return s;
}
function view(s){
 const title=s.screen==='standby'?'System Normal':s.screen==='menu'?'User Menu':'Event History';
 const map=s.screen==='standby'?['','','','Menu']:s.screen==='history'?['Newer','Older','Esc','']:[
  ['General Alarm','Alert','Esc','More'],['Drill','Recall','Esc','More'],['Lamp Test','View History','Esc',''],
 ][s.page];
 const record=s.screen==='history'?records[s.index]:null;
 return {...s,title,record,map,lines:record??[title],note:'Read-only practice history. The enclosure, keys and entries are illustrative; this version cannot activate panel functions or change anything.'};
}
export const trainer={
 id:'faraday-mpc6000-history',title:'Faraday MPC-6000',category:'Fire',packId:'faraday-fire',
 fascia:'faraday-mpc6000-history',image:'faraday-mpc-6000-and-mpc-7000.webp',illustration:'faraday-mpc6000-training.svg',
 source:{title:'Faraday MPC 6000/7000 programming manual · 315-049403FA-1',url:guide},
 scope:'Open the third User menu page and review fictional entries with the four LCD-side membrane keys.',
 controls:[{id:'m1',label:'M1'},{id:'m2',label:'M2'},{id:'m3',label:'M3'},{id:'m4',label:'M4'}],
 workflows:[{label:'View the read-only event history',description:'Use the bottom-right key for Menu and More twice. Use the lower-left key beside View History. Scroll with the left keys and use upper-right Esc to return.',pdfPage:19,sourceUrl:guide+'#page=19'}],
 initialState,press,view,
};
