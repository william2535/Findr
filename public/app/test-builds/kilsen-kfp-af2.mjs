// Kilsen KFP-AF2 fixed read-only public display excerpt.
const pdf='https://pim.firesecurityproducts.com/sites/default/files/product_downloads/2023/operation_manual/00-3252-505-0003-07_it.b_kfp-a_series_operation_manual_en.pdf';
const classes=Object.freeze(['Alarms','Alerts','Faults','Conditions']);
const items=Object.freeze([
 Object.freeze([]),
 Object.freeze([Object.freeze({at:'09:41',line:'Sample alert · demo annex'})]),
 Object.freeze([Object.freeze({at:'08:11',line:'Sample circuit supervision fault'}),Object.freeze({at:'10:42',line:'Sample detector communication fault'})]),
 Object.freeze([Object.freeze({at:'08:00',line:'Example shift status record'})]),
]);
const initialState=()=>({page:'start',choice:0,index:0});
function press(s,k){
 if(k==='back')return s.page==='events'?{...s,page:'kinds',index:0}:initialState();
 if(k==='f1'&&s.page==='start')return {...s,page:'kinds'};
 if(k==='press'&&s.page==='kinds')return {...s,page:'events',index:0};
 if(k==='up'||k==='down'){
  const step=k==='up'?-1:1;
  if(s.page==='kinds')return {...s,choice:Math.max(0,Math.min(3,s.choice+step))};
  if(s.page==='events')return {...s,index:Math.max(0,Math.min(items[s.choice].length-1,s.index+step))};
 }
 return s;
}
function view(s){
 const title={start:'KFP-AF2 · Public view',kinds:'Show events',events:classes[s.choice]}[s.page];
 const rows=s.page==='events'?items[s.choice].map(x=>({...x})):[];
 const current=s.page==='kinds'?classes[s.choice]:s.page==='events'?(rows[s.index]?.line||''):'';
 const lines=s.page==='start'?['F1 · Show events']:s.page==='kinds'?classes.slice():rows.length?rows.map(r=>r.line):['No sample '+classes[s.choice].toLowerCase()];
 return {title,lines,counts:items.map(x=>x.length),rows,current,note:'Public status practice on fictional data only. The jog dial browses existing sample events; no acknowledge, reset, output or access changes.'};
}
export const trainer={
 id:'kilsen-kfp-af2',title:'Kilsen KFP-AF2',category:'Fire',packId:'kidde-fire',image:'kidde-fx-64-and-fx-1000.webp',illustration:'kilsen-kfp-af2-training.svg',fascia:'kilsen-kfpaf2-public-events',
 source:{title:'Kilsen KFP-A Series Operation Manual',url:pdf},
 scope:'Public display for KFP-AF2: F1 Show events and jog dial selection. Read fictional Alarms, Alerts, Faults and Conditions without changing equipment.',
 controls:[{id:'f1',label:'F1 · Show events'},{id:'up',label:'Jog dial up'},{id:'down',label:'Jog dial down'},{id:'press',label:'Press jog dial'},{id:'back',label:'Practice back'}],
 workflows:[{label:'Browse fictional public-status events',description:'Open Show events with F1, turn the jog dial to Faults and press it to inspect the demo list. Return to the sample categories without changing equipment.',pdfPage:21,sourceUrl:pdf+'#page=27'}],
 initialState,press,view,
};
