// UK CareAssist portable receiver 68100/01. No live alarms, sensors or access credentials.
const manual='https://www.tunstall.co.uk/wp-content/uploads/2026/03/d6707281f1_careassist_programming_and_user_guide.pdf';
const records=Object.freeze([
  Object.freeze({state:'Cleared',type:'Sample room call',location:'Demo lounge',time:'03/12/26 14:52',id:'Demo A01'}),
  Object.freeze({state:'Raised',type:'Sample room call',location:'Demo lounge',time:'03/12/26 14:49',id:'Demo A01'}),
  Object.freeze({state:'Cleared',type:'Sample button call',location:'Demo corridor',time:'03/12/26 13:05',id:'Demo A02'}),
  Object.freeze({state:'Raised',type:'Sample button call',location:'Demo corridor',time:'03/12/26 13:02',id:'Demo A02'}),
]);
const init=()=>({screen:'status',pick:0,index:0,field:0});
const option=['View Locally','Send to PC'];
const enabled=(s,k)=>k==='demo-next-field'?s.screen==='records':k==='demo-close-history'?s.screen!=='status':true;
function press(s,k){
  if(k==='demo-history')return {...init(),screen:'history'};
  if(k==='demo-close-history')return init();
  if(s.screen==='history'){
    if(k==='up'||k==='down')return {...s,pick:k==='up'?0:1};
    if(k==='select'&&s.pick===0)return {...s,screen:'records'};
  }
  if(s.screen==='records'){
    if(k==='right'&&s.index<records.length-1)return {...s,index:s.index+1,field:0};
    // This separate training affordance replaces the physical LCD's timed scroll.
    if(k==='demo-next-field')return {...s,field:(s.field+1)%4};
  }
  return s;
}
function view(s){
  if(s.screen==='history'){
    const current=option[s.pick];
    return {title:'Alarm History',lines:['Alarm History',current],current,selectedRow:1,
      note:s.pick?'Send to PC is reference only. Nothing can be exported.':'Select opens the local fictional record list.'};
  }
  if(s.screen==='records'){
    const r=records[s.index],number=String(s.index+1).padStart(3,'0');
    const field=[r.type,r.location,r.time,r.id][s.field];
    const heading=`${number}/004 (${r.state})${s.index<3?' →':''}`;
    return {title:'Local History',lines:[heading,field],current:`${number}: ${r.state}, ${field}`,selectedRow:0,
      note:'All events are fictional and already in the sample history. Next demo field steps through details without auto-scrolling or changing the record.'};
  }
  return {title:'CareAssist standby',lines:['CareAssist','14:55:00'],note:'This fictional receiver cannot monitor, acknowledge or change a live alert.'};
}
export const trainer={
  id:'tunstall-careassist',title:'Tunstall CareAssist',category:'Warden call',packId:'tunstall-warden-call',
  searchAliases:Object.freeze(['68100/01']),
  image:'tunstall-careassist.webp',fascia:'tunstall-careassist',
  source:{title:'Tunstall CareAssist Programming and user guide · D6707281F',url:manual},
  scope:'UK CareAssist portable receiver 68100/01. Read local history with fictional recorded events; no call handling or live configuration.',
  controls:[
    {id:'up',label:'Up'},{id:'down',label:'Down'},{id:'right',label:'Next history event'},
    {id:'select',label:'Select'},
    {id:'demo-history',label:'Open sample Alarm History',demo:true},
    {id:'demo-next-field',label:'Next demo field',demo:true},
    {id:'demo-close-history',label:'Close FINDR history practice',demo:true},
  ],
  workflows:[
    {label:'View local alarm history',description:'Open the sample Alarm History and choose View Locally. Compare previously raised and cleared fictional records without handling any calls.',pdfPage:17},
    {label:'Read a local record',description:'Follow the right arrow when another record is available. Identify the record number, total and the event information; Next demo field replaces timed scrolling.',pdfPage:17},
    {label:'Identify the portable receiver controls',description:'Compare directions and Select with the portable receiver. Live programming, switching off and transfer are not part of this trainer.',pdfPage:6},
  ],
  controlAvailable:enabled,initialState:init,press,view,
};
