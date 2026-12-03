// Honeywell HRDE4X4 Timeline Search excerpt. Generated fixture, never reads a DVR.
const pdf='https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Honeywell%20HRDE4X4%20DVR.pdf';
const days=['Demo day 1','Demo day 2'];
const hours=['09','10','11'];
const minutes=['00','15','30','45'];
const channels=['All','1','2','3','4'];
const sample=Object.freeze(['0/0/0/1','0/0/1/2','0/1/2/1','1/1/2/2','1/2/3/3','1/1/0/4']);
const clamp=(n,max)=>Math.min(max,Math.max(0,n));
const initialState=()=>({page:'home',item:0,day:0,hour:0,minute:0,channel:0});
const hasVideo=(s,h=s.hour,m=s.minute)=>sample.some(x=>{const [d,hh,mm,c]=x.split('/').map(Number);return s.day===d&&h===hh&&m===mm&&(s.channel===0||s.channel===c);});
function press(s,k){
 if(k==='search'&&s.page==='home')return {...s,page:'search',item:0};
 if(k==='esc')return {...s,page:({search:'home',date:'search',hour:'date',minute:'hour',playback:'minute'}[s.page]||'home')};
 const step=(k==='down'||k==='right')?1:(k==='up'||k==='left')?-1:0;
 if(s.page==='search'){
  if(k==='sel'&&s.item===1)return {...s,page:'date'};
  if(step)return {...s,item:clamp(s.item+step,1)};
 }
 if(s.page==='date'){
  if(k==='sel')return {...s,page:'hour'};
  if(step)return {...s,day:clamp(s.day+step,days.length-1)};
 }
 if(s.page==='hour'){
  if(k==='sel'||k==='down')return {...s,page:'minute'};
  if(k==='left'||k==='right')return {...s,hour:clamp(s.hour+step,hours.length-1)};
 }
 if(s.page==='minute'){
  if(k==='sel')return {...s,page:'playback'};
  if(k==='left'||k==='right')return {...s,minute:clamp(s.minute+step,minutes.length-1)};
  if(k==='up'||k==='down')return {...s,channel:clamp(s.channel+step,channels.length-1)};
 }
 return s;
}
function view(s){
 const title={home:'HRDE4X4',search:'Search',date:'Timeline Search · Date',hour:'Timeline Search · 24 hour',minute:'Timeline Search · 60 minute',playback:hasVideo(s)?'Sample Playback':'No sample clip'}[s.page];
 const labels=s.page==='search'?['Event Search · reference','Timeline Search']:s.page==='date'?days:s.page==='hour'?hours.map(x=>x+':00'):s.page==='minute'?minutes.map(x=>hours[s.hour]+':'+x):[title];
 const index={search:s.item,date:s.day,hour:s.hour,minute:s.minute}[s.page];
 return {title,lines:[...labels],index,current:index===undefined?'':labels[index],day:days[s.day],channel:channels[s.channel],time:hours[s.hour]+':'+minutes[s.minute],hasClip:hasVideo(s),
  markers:s.page==='minute'?minutes.map((_,j)=>hasVideo(s,s.hour,j)):s.page==='hour'?hours.map((_,j)=>minutes.some((_,m)=>hasVideo(s,j,m))):[],
  note:'The timeline and picture are generated for practice. No recording, camera, network, archiving or export.'};
}
export const trainer={
 id:'honeywell-hrde4x4',title:'Honeywell HRDE4X4',category:'CCTV',packId:'honeywell-cctv',image:'honeywell-hrde4x4.webp',fascia:'honeywell-hrde4x4-timeline',
 source:{title:'Honeywell HRDE4X4 User Guide · 900.0399 Rev 3.01',url:pdf},
 scope:'Local recorder Timeline Search excerpt: choose a demo date, hour, channel and minute. Red underlines mark available sample data; yellow marks the current choice.',
 controls:[{id:'search',label:'Search'},{id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},{id:'sel',label:'SEL'},{id:'esc',label:'ESC'}],
 workflows:[
  {label:'Find a fictional clip on the timeline',description:'Select Timeline Search from Search, then choose a demo day and hour. On the minute timeline Up and Down change the sample channel and Left and Right move the time marker.',pdfPage:28,sourceUrl:pdf+'#page=38'},
  {label:'Open a generated preview or exit',description:'Press SEL at a marked sample time to open a generated frame. ESC goes back. There are no real recordings or export actions.',pdfPage:29,sourceUrl:pdf+'#page=39'},
 ],
 initialState,press,view,
};
