const guide='https://pacgdx.com/wp-content/uploads/pac/instguide/17476_PAC_511DCi_9_Install.pdf';
const scenarios=Object.freeze({
 a:Object.freeze({tx:true,rx:false,answer:'local',hint:'The red RS-485 indicator represents data sent by this controller.'}),
 b:Object.freeze({tx:false,rx:true,answer:'peer',hint:'The green RS-485 indicator represents traffic from another controller.'}),
 c:Object.freeze({tx:false,rx:false,answer:'idle',hint:'Neither RS-485 activity indicator is shown. This snapshot alone does not establish a fault.'}),
});
const initialState=()=>({screen:'bench',sample:null,answer:null});
function press(s,key){
 if(key.startsWith('sample-')&&Object.hasOwn(scenarios,key.slice(7)))return {screen:'sample',sample:key.slice(7),answer:null};
 if(key.startsWith('answer-')&&s.sample&&['local','peer','idle'].includes(key.slice(7)))return {...s,answer:key.slice(7)};
 return s;
}
function view(s){
 const item=s.sample?scenarios[s.sample]:null,checked=s.answer!==null;
 return {...s,title:item?'Sample '+s.sample.toUpperCase():'RS-485 bench',
  lines:[item?'Sample '+s.sample.toUpperCase():'RS-485 bench'],
  tx:item?.tx??false,rx:item?.rx??false,complete:checked&&item?.answer===s.answer,
  feedback:checked?(item.answer===s.answer?item.hint:'Not quite. Match the active RS-485 light to its source.'):null,
  note:'Synthetic indicator snapshots. Nothing connects to or changes on the controller.'};
}
export const trainer={
 id:'pac-511-dci-indicators',title:'PAC 511 DCi DIN-mount',category:'Access control',packId:'pac-access-control',
 fascia:'pac-511-dci-indicators',image:'pac-511-dci.webp',illustration:'pac-511-dci-indicators-training.svg',
 source:{title:'PAC 511 DCi installation guide · 17476/9',url:guide},
 scope:'Read the exact DIN controller’s red and green RS-485 indicators and distinguish local transmission from traffic sent by another controller.',
 controls:[{id:'sample-a',label:'Sample A'},{id:'sample-b',label:'Sample B'},{id:'sample-c',label:'Sample C'},{id:'answer-local',label:'This controller'},{id:'answer-peer',label:'Another controller'},{id:'answer-idle',label:'No traffic shown'}],
 workflows:[{label:'Identify the RS-485 activity source',description:'Select one of three snapshots, check the two small activity indicators and choose what the lights show. Snapshots are sample fixtures, not a live panel.',pdfPage:4,sourceUrl:guide+'#page=4'}],
 initialState,press,view,
};
