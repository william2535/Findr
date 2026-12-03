const guide='https://manuals.plus/m/1616866a0696bcb8e0791b40ba5f7a8693e918199a14c620e2a824161ee0_optim.pdf';
const events=Object.freeze([
 Object.freeze(['TROUBLE RESTORED         10:52 12/03/26','Sample intake lobby']),
 Object.freeze(['TROUBLE                  10:47 12/03/26','Sample intake lobby']),
 Object.freeze(['SUPERVISORY RESTORED     10:31 12/03/26','Sample plant room']),
]);
const initialState=()=>({screen:'normal',index:0});
function press(s,key){
 if(key==='menu'){
  if(s.screen==='normal')return {...s,screen:'main'};
  if(s.screen==='history')return {...s,screen:'log'};
  if(s.screen==='log'||s.screen==='info')return {...s,screen:'main'};
  if(s.screen==='main')return initialState();
 }
 if(s.screen==='main'&&key==='6')return {...s,screen:'log'};
 if(s.screen==='main'&&key==='7')return {...s,screen:'info'};
 if(s.screen==='log'&&key==='1')return {...s,screen:'history',index:0};
 if(s.screen==='history'&&['sample-older','sample-newer'].includes(key)){
  const index=Math.min(events.length-1,Math.max(0,s.index+(key==='sample-older'?1:-1)));
  return {...s,index};
 }
 return s;
}
function view(s){
 const panels={
  normal:['Normal Condition         11:00 12/03/26','GAMEWELL-FCI 7100 · TRAINING'],
  main:['[MAIN] 1:Config 2:Walk/Drill 3:I/O','4:Clock 5:View 6:Log 7:Info'],
  log:['[VIEW] 1:Display Log 2:Print Log','[LOG]  3:Clear Log   4:Sens. Report'],
  info:['[PANEL] Software      Last Cfg. Change','[INFO]  DEMO-1        10:08 12/03/26'],
 };
 const lines=panels[s.screen]??events[s.index];
 return {...s,title:s.screen==='history'?'Sample event history':s.screen==='normal'?'Normal Condition':lines[0],lines,
  note:'Level 1 practice is already authorized. No credential prompt, controls that change settings, or output actions are simulated. Older/Newer below the display are training controls, not mapped hardware keys.'};
}
export const trainer={
 id:'gamewell-fci-7100-log',title:'Gamewell-FCI 7100',category:'Fire',packId:'gamewell-fci-fire',
 image:'gamewell-fci-7100.webp',illustration:'gamewell-fci-7100-log-training.svg',fascia:'gamewell-fci-7100-log',
 source:{title:'Gamewell-FCI 7100 Series Installation/Operating Manual · 9000-0447:K1',url:guide},
 scope:'Open the numbered Log and Info screens on the 7100 main keypad. Fictional records only, with clearly separate training navigation.',
 controls:[{id:'menu',label:'Menu / Back'},{id:'6',label:'6 · Log'},{id:'1',label:'1 · Display Log'},{id:'7',label:'7 · Info'},{id:'sample-older',label:'Older sample event'},{id:'sample-newer',label:'Newer sample event'}],
 workflows:[
  {label:'Review the most recent sample history',description:'Press Menu/Back, 6 for Log, then 1 for Display Log. Use the separate training buttons to browse older or newer sample entries.',pdfPage:63,sourceUrl:guide+'#page=63'},
  {label:'Read the sample panel software information',description:'Back out to the main menu and press 7 for Info. The software and configuration date are fictional.',pdfPage:63,sourceUrl:guide+'#page=63'},
 ],
 initialState,press,view,
};
