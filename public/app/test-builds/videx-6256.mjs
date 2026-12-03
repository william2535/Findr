// Videx 6256 — indoor handset training, with generated pictures and no equipment I/O.
const guide='https://www.videxuk.com/wp-content/uploads/2022/07/QG_6256_EN_V2-0_07-22.pdf';
const initialState=()=>({stage:'standby',lifted:false,brightness:5,volume:'medium'});
const bright=s=>s.stage==='ringing'||s.stage==='conversation';
function press(s,key){
  if(key==='demo-call'&&s.stage==='standby'&&!s.lifted)return {...s,stage:'ringing'};
  if(key==='handset'){
    if(s.lifted)return {...s,lifted:false,stage:'standby'};
    return {...s,lifted:true,stage:s.stage==='ringing'?'conversation':'standby'};
  }
  if(key==='brightness-left'||key==='brightness-right'){
    if(!bright(s))return s;
    return {...s,brightness:Math.max(0,Math.min(10,s.brightness+(key==='brightness-left'?-1:1)))};
  }
  const volume={'volume-low':'low','volume-medium':'medium','volume-high':'high'}[key];
  return ['low','medium','high'].includes(volume)?{...s,volume}:s;
}
function view(s){
  const title={standby:'Standby',ringing:'Sample incoming call',conversation:'Sample conversation'}[s.stage];
  return {title,lines:[title],picture:bright(s),...s,
    note:'This generated picture and the simulated handset stay in FINDR. No real call, camera, door, or service output is connected.'};
}
export const trainer={
  id:'videx-6256',title:'Videx 6256 Colour Videophone',category:'Access control',packId:'videx-access-control',
  image:'videx-4000-series.webp',illustration:'videx-6256-training.svg',fascia:'videx-6256-handset',
  source:{title:'Videx 6256 Quick Guide · QG_6256_EN_V2.0',url:guide},
  scope:'Practise answering a fictional call, changing the sample picture brightness and using the three-position call tone switch.',
  controls:[{id:'demo-call',label:'Start sample call',demo:true},{id:'handset',label:'Lift or replace handset'},
    {id:'brightness-left',label:'Lower picture brightness'},{id:'brightness-right',label:'Raise picture brightness'},
    {id:'volume-low',label:'Low call tone'},{id:'volume-medium',label:'Medium call tone'},{id:'volume-high',label:'High call tone'}],
  workflows:[
    {label:'Answer and end a sample call',description:'Start a fictional incoming call. Lift the handset to answer and replace it to return to standby.',pdfPage:1,sourceUrl:guide+'#page=1'},
    {label:'Adjust the sample picture and call tone',description:'Turn the brightness roller left or right while the picture is on. The call tone switch has low, medium and high positions.',pdfPage:2,sourceUrl:guide+'#page=2'},
  ],
  initialState,press,view,
};
