const guide='https://www.paxton-access.com/wp-content/uploads/2019/10/AN0019.pdf';
const days=Object.freeze([
 Object.freeze({label:'3 December',segments:Object.freeze([Object.freeze([22,44]),Object.freeze([57,78])])}),
 Object.freeze({label:'2 December',segments:Object.freeze([Object.freeze([12,30]),Object.freeze([47,68])])}),
]);
const limit=90;
const speeds=[1,2,4];
const initialState=()=>({day:0,second:8,speed:1,playing:false,datePicker:false});
const available=(s,value=s.second)=>days[s.day].segments.find(([a,b])=>value>=a&&value<=b);
function press(s,k){
 if(k==='choose-date')return {...s,datePicker:!s.datePicker,playing:false};
 if(s.datePicker&&(k==='date-0'||k==='date-1'))return {...initialState(),day:Number(k.slice(-1))};
 if(k==='close-date'&&s.datePicker)return {...s,datePicker:false};
 if(s.datePicker)return s;
 if(/^scrub-\d{1,2}$/.test(k)){
  const second=Number(k.slice(6));
  return second>limit?s:{...s,second,playing:false};
 }
 if(k==='seek-motion')return {...s,second:days[s.day].segments[0][0],playing:true};
 if(k==='rewind-15')return {...s,second:Math.max(0,s.second-15),playing:false};
 if(k==='speed')return {...s,speed:speeds[(speeds.indexOf(s.speed)+1)%speeds.length]};
 if(k==='toggle-play'&&available(s))return {...s,playing:!s.playing};
 if(k==='tick'&&s.playing){
  const clip=available(s);
  if(!clip)return {...s,playing:false};
  const second=Math.min(clip[1],s.second+s.speed);
  return {...s,second,playing:second<clip[1]};
 }
 return s;
}
function view(s){
 const watching=Boolean(available(s));
 const title=watching?'Recorded video':'No recording at this time';
 const hhmm='15:'+String(Math.floor(s.second/60)).padStart(2,'0');
 const time=hhmm+':'+String(s.second%60).padStart(2,'0');
 return {...s,title,time,watching,days,limit,segments:days[s.day].segments,lines:[title,time],
  note:'Synchronized synthetic views. The green bands mark sample recordings; an uncoloured area has no recording. No real images, cameras, equipment, export, device control or server connection.'};
}
export const trainer={
 id:'paxton10-video-playback',title:'Paxton10 Video Report',category:'CCTV',packId:'paxton-cctv',
 fascia:'paxton10-video-playback',image:'paxton10-video.webp',illustration:'paxton10-video-report-training.svg',
 source:{title:'Paxton10 Video Management · APN-0019',url:guide},
 scope:'Seek into a sample timeline, change the sample date, and play or pause synchronized demo views.',
 controls:[{id:'choose-date',label:'Choose recording date'},{id:'date-0',label:'3 December'},{id:'date-1',label:'2 December'},{id:'close-date',label:'Close date picker'},{id:'seek-motion',label:'Jump to first sample recording'},{id:'toggle-play',label:'Play or pause'},{id:'rewind-15',label:'Back 15 seconds'},{id:'speed',label:'Change playback speed'}],
 workflows:[{label:'Find a recording in the timeline',description:'Green shows where the demo recorded. Jump to the first green section or scrub the timeline. Use Play/Pause, back 15 seconds, playback speed, or choose the other sample date.',pdfPage:2,sourceUrl:guide+'#page=2'}],initialState,press,view,
};
