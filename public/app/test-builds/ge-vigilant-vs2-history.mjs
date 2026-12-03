const guide='https://cdn.thefirepanel.com/docs/edwards-est/Edwards%20-%20Vigilant%20Vs1%20Vs2%20Technical%20Referance%20Manual.pdf';
const menus=Object.freeze({
 main:Object.freeze(['Reports','Test','Control','Program']),reports:Object.freeze(['History','Walk Test','Device Maintenance']),
 history:Object.freeze(['All','Alarm','Date Forward']),output:Object.freeze(['LCD','Printer']),
});
const records=Object.freeze([
 Object.freeze({time:'10:46:20  12/03/26',place:'DEMO LOBBY',type:'TROUBLE',state:'RESTORED',address:'D001'}),
 Object.freeze({time:'10:36:02  12/03/26',place:'DEMO LOBBY',type:'TROUBLE',state:'ACTIVE',address:'D001'}),
 Object.freeze({time:'09:21:30  12/03/26',place:'PRACTICE LANDING',type:'ALARM',state:'RESTORED',address:'D023'}),
 Object.freeze({time:'09:15:18  12/03/26',place:'PRACTICE LANDING',type:'ALARM',state:'ACTIVE',address:'D023'}),
]);
const initialState=()=>({screen:'standby',row:0,index:0,filter:'all'});
const to=(s,screen,row=0)=>({...s,screen,row,index:0});
const entries=s=>s.filter==='alarm'?records.filter(x=>x.type==='ALARM'):records;
function press(s,key){
 if(key==='menu')return s.screen==='standby'?to(s,'main'):initialState();
 if(key==='cancel'){
  if(s.screen==='record')return to(s,'output');
  if(s.screen==='output'||s.screen==='history')return to(s,'reports');
  if(s.screen==='reports')return to(s,'main');
  if(s.screen==='main')return initialState();
 }
 if(key==='up'||key==='down'){
  const step=key==='down'?1:-1;
  if(s.screen==='record'){const index=Math.max(0,Math.min(entries(s).length-1,s.index+step));return index===s.index?s:{...s,index};}
  if(menus[s.screen]){const row=Math.max(0,Math.min(menus[s.screen].length-1,s.row+step));return row===s.row?s:{...s,row};}
 }
 if(key==='enter'){
  if(s.screen==='main'&&s.row===0)return to(s,'reports');
  if(s.screen==='reports'&&s.row===0)return to(s,'history');
  if(s.screen==='history'&&s.row<2)return {...to(s,'output'),filter:s.row===1?'alarm':'all'};
  if(s.screen==='output'&&s.row===0)return to(s,'record');
 }
 return s;
}
function view(s){
 const record=s.screen==='record'?entries(s)[s.index]:null;
 const title={standby:'System Normal',main:'Main Menu',reports:'Reports',history:'History',output:'Output',record:'History Report'}[s.screen];
 const start=menus[s.screen]?Math.max(0,s.row-2):0;
 return {...s,title,rows:menus[s.screen]?.slice(start,start+3)??[],highlight:s.row-start,record,
  lines:record?[record.time,record.place,record.type+' '+record.state,'L1 '+record.address]:
        menus[s.screen]?[title,...menus[s.screen].slice(start,start+3)]:['11:30:00  12/03/26',title],
  note:'Fictional reports only. All and Alarm filters render locally. No live equipment, printer, access codes or operational settings.'};
}
export const trainer={
 id:'ge-vigilant-vs2-history',title:'GE Security Vigilant VS2',category:'Fire',packId:'ge-security-fire',
 fascia:'ge-vigilant-vs2-history',image:'ge-security-vs1-and-vs2.webp',illustration:'ge-vigilant-vs2-training.svg',
 source:{title:'GE Security Vigilant VS1 and VS2 Technical Reference · 3101113 R4',url:guide},
 scope:'View fictional All or Alarm-only history on the 4×20 LCD of the silver VS2. No real panel actions.',
 controls:[{id:'menu',label:'Menu'},{id:'enter',label:'Enter'},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'cancel',label:'Cancel'}],
 workflows:[{label:'Open a read-only History report',description:'Menu → Reports → History → All or Alarm → LCD. Use the arrows to browse sample records; Cancel twice returns to Reports.',pdfPage:181,sourceUrl:guide+'#page=181'}],
 initialState,press,view,
};
