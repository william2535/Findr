// Potter PFC-6006. Read-only sample event history; no live functions.
const source='https://www.pottersignal.com/product/manual/5403559_PFC-6006.pdf';
const events=Object.freeze([
 Object.freeze({time:'10:42 14 Sep',short:'AC NORMAL',detail:'Sample AC supply restored'}),
 Object.freeze({time:'10:34 14 Sep',short:'AC TROUBLE',detail:'Sample AC supply trouble'}),
 Object.freeze({time:'09:20 13 Sep',short:'SUPV RESTORED',detail:'Sample supervisory input restored'}),
 Object.freeze({time:'09:16 13 Sep',short:'SUPV ACTIVE',detail:'Sample supervisory input active'}),
]);
const initialState=()=>({screen:'standby',index:0});
const bounded=index=>Math.max(0,Math.min(events.length-1,index));
function press(s,key){
 if(key==='esc')return initialState();
 if(s.screen==='standby'&&key==='enter')return {...s,screen:'menu'};
 if(s.screen==='menu'&&(key==='one'||key==='enter'))return {...s,screen:'event',index:0};
 if(s.screen==='event'||s.screen==='list'){
  if(key==='left'||key==='right')return {...s,screen:'event',index:bounded(s.index+(key==='left'?1:-1))};
  if(key==='up'||key==='down')return {...s,screen:'list',index:s.screen==='event'?s.index:bounded(s.index+(key==='up'?-1:1))};
 }
 return s;
}
function view(s){
 const item=events[s.index];
 const title={standby:'PFC-6006',menu:'Main Menu',event:item.short,list:'History List'}[s.screen];
 return {title,lines:s.screen==='event'?[title,item.time]:s.screen==='list'?[title,item.short]:s.screen==='menu'?[title,'1=View History']:[title,'14/09 10:45:00'],
  row:s.index,screen:s.screen,item,events,
  note:s.screen==='event'||s.screen==='list'?item.detail+'. Historical fictional example only.':'Read-only demonstration of sample history. No live status, device menus or outputs.'};
}
export const trainer={
 id:'potter-pfc-6006',title:'Potter PFC-6006',category:'Fire',packId:'potter-fire',image:'potter-pfc-6006.webp',
 illustration:'potter-pfc-6006-training.svg',fascia:'potter-pfc6006-history',
 source:{title:'Potter PFC-6006 Installation, Operation & Programming Manual · Rev H',url:source},
 scope:'Read simulated sprinkler-panel history. View individual past events or browse the list without changing any state on the panel.',
 controls:[{id:'enter',label:'Enter'},{id:'one',label:'1'},{id:'esc',label:'ESC'},
  {id:'left',label:'Left: next event'},{id:'right',label:'Right: previous event'},{id:'up',label:'Up: event list'},{id:'down',label:'Down: event list'}],
 workflows:[
  {label:'Open fictional event history',description:'Press Enter, then 1 for View History. Left and Right move through the sample event details.',pdfPage:70,sourceUrl:source+'#page=70'},
  {label:'Browse the list and exit',description:'Use Up or Down for the event list. Press ESC to leave the history display without changing any record.',pdfPage:70,sourceUrl:source+'#page=70'},
 ],
 initialState,press,view,
};
