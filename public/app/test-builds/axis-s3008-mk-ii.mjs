// AXIS Camera Station Edge playback for S3008 Mk II: fictional generated clips only.
const base='https://help.axis.com/download/um_camera_station_edge_t10074276_2506.pdf';
const samples=Object.freeze([
 Object.freeze({id:'0',title:'Loading bay',type:'Continuous',from:0,to:4}),
 Object.freeze({id:'1',title:'Delivery trolley',type:'Motion',from:6,to:9}),
 Object.freeze({id:'2',title:'Loading bay',type:'Continuous',from:10,to:15}),
]);
const maximum=15;
const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
const initialState=()=>({screen:'overview',day:'14',time:0,playing:false,speed:1});
const clipAt=s=>s.day==='14'?samples.find(c=>s.time>=c.from&&(s.time<c.to||(c.to===maximum&&s.time===maximum))):undefined;
function press(s,k){
 if(k==='playback')return {...s,screen:'playback'};
 if(k==='overview')return {...s,screen:'overview',playing:false};
 if(s.screen!=='playback')return s;
 if(k==='date-14'||k==='date-15')return {...s,day:k.slice(-2),time:0,playing:false};
 if((k==='step-back'||k==='step-forward')&&s.day==='14'){
   return {...s,time:limit(s.time+(k==='step-back'?-.5:.5),0,maximum),playing:false};
 }
 if(k==='toggle')return s.day==='14'?{...s,playing:!s.playing,time:!s.playing&&s.time===maximum?0:s.time}:s;
 if(k==='tick'&&s.playing){
  const time=Math.min(maximum,s.time+s.speed*.5);
  return {...s,time,playing:time<maximum};
 }
 if(k==='speed-half'||k==='speed-one'||k==='speed-two')return {...s,speed:{'speed-half':.5,'speed-one':1,'speed-two':2}[k]};
 if(s.day!=='14')return s;
 if(k==='previous'||k==='next'){
  const clip=k==='next'?samples.find(c=>c.from>s.time):samples.findLast(c=>c.from<s.time);
  return clip?{...s,playing:false,time:clip.from}:s;
 }
 const match=/^seek-(0|2|4|6|8|10|12|14)$/.exec(k);
 if(match)return {...s,time:Number(match[1]),playing:false};
 return s;
}
function view(s){
  const clip=clipAt(s),title=s.screen==='overview'?'Video operation':s.day==='15'?'No sample recordings':'Recorded video';
  const time='09:15:'+s.time.toFixed(2).padStart(5,'0').replace(/(?:\.00|(?<=\.[0-9])0)$/,'');
  return {title,lines:[title],...s,clip,timeLabel:time,segments:s.day==='14'?samples:[],
   note:'Generated scenes only. FINDR never makes a device or cloud connection, and nothing is exported or shared.'};
}
export const trainer={
 id:'axis-s3008-mk-ii',title:'AXIS S3008 Mk II · Camera Station Edge',category:'CCTV',packId:'axis-cctv',image:'axis-s3008-family.webp',
 illustration:'axis-s3008-mk-ii-training.svg',fascia:'axis-edge-sample-playback',
 source:{title:'AXIS Camera Station Edge user manual',url:'https://help.axis.com/en-us/axis-camera-station-edge'},
 scope:'Practice in the Camera Station Edge playback view used with the S3008 Mk II, not on the front of the recorder. Find a fictional recording by date, review the coloured timeline and step through a generated scene.',
 controls:[{id:'playback',label:'Go to playback'},{id:'overview',label:'Video operation'},
  {id:'date-14',label:'14 September'},{id:'date-15',label:'15 September'},{id:'toggle',label:'Play or pause recording'},
  {id:'step-back',label:'Skip 0.5 seconds backward'},{id:'step-forward',label:'Skip 0.5 seconds forward'},
  {id:'previous',label:'Jump to previous recording'},{id:'next',label:'Jump to next recording'},
  {id:'speed-half',label:'0.5×'},{id:'speed-one',label:'1×'},{id:'speed-two',label:'2×'},
  ...[0,2,4,6,8,10,12,14].map(x=>({id:'seek-'+x,label:'Seek to second '+x}))],
 workflows:[
  {label:'Find a sample recording by date',description:'Open playback and choose 14 September. Blue is continuous recording, red is motion, and a striped area has no sample clip. The 15th is empty.',pdfPage:32,sourceUrl:base+'#page=32'},
  {label:'Review a motion clip',description:'Jump to the next sample recording, play or pause, and use either half-second step button to move precisely.',pdfPage:32,sourceUrl:base+'#page=32'}
 ],
 initialState,press,view,
};
