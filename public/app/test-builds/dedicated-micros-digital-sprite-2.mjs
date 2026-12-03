// Digital Sprite 2 operator-card playback excerpt with generated local picture frames.
const card='https://securexsecurity.co.uk/wp-content/uploads/2023/06/dedicated-micros-ds2-operating-instruction.pdf';
const duration=24;
const clamp=n=>Math.min(duration-1,Math.max(0,n));
const initialState=()=>({mode:'standby',frame:0,speed:0});
function press(s,key){
  if(key==='mode')return initialState();
  if(key==='play'){
    const mode=s.mode==='play'?'review':'play';
    return {...s,mode,speed:0};
  }
  if(key==='pause'&&['play','review'].includes(s.mode))return {...s,mode:'paused',speed:0};
  if(key==='rewind'||key==='forward'){
    const d=key==='forward'?1:-1;
    if(s.mode==='paused')return {...s,frame:clamp(s.frame+d)};
    if(s.mode==='standby')return {...s,mode:'play',frame:key==='rewind'?duration-1:0,speed:d};
    return {...s,mode:'play',speed:Math.sign(s.speed)===d?d*Math.min(3,Math.abs(s.speed)+1):d};
  }
  if(key==='tick'&&['play','review'].includes(s.mode)){
    const delta=s.speed?Math.sign(s.speed)*Math.pow(2,Math.abs(s.speed)-1):(s.mode==='review'?1:2);
    const frame=clamp(s.frame+delta);
    return frame===s.frame?{...s,mode:'paused',speed:0}:{...s,frame};
  }
  return s;
}
function view(s){
  const title={standby:'DIGITAL SPRITE 2',play:'PLAY MODE',review:'REVIEW MODE',paused:'PAUSED'}[s.mode];
  const lines=s.mode==='standby'?['Synthetic recording ready','Practice only · no connected videos']:[`Frame ${s.frame+1} of ${duration}`,s.speed?`${s.speed<0?'Rewind':'Fast forward'} ×${Math.pow(2,Math.abs(s.speed)-1)}`:'Synthetic recording'];
  return {title,lines,frame:s.frame,preview:s.mode!=='standby',playing:s.mode==='play'||s.mode==='review',note:'Built-in fictional test frames only. No real camera, archived images, export or live recording.'};
}
export const trainer={
 id:'dedicated-micros-digital-sprite-2',title:'Dedicated Micros Digital Sprite 2',category:'CCTV',packId:'dedicated-micros-cctv',
 image:'dedicated-micros-digital-sprite2.webp',fascia:'dedicated-sprite2-playback',
 source:{title:'Dedicated Micros Digital Sprite 2 operator card',url:card},
 scope:'16-way recorder front transport controls. Practise Play, Review, Pause, single-frame stepping and Mode with generated frames.',
 controls:[{id:'play',label:'Play / Review'},{id:'rewind',label:'Rewind / previous frame'},{id:'forward',label:'Fast forward / next frame'},{id:'pause',label:'Pause'},{id:'mode',label:'Mode · leave playback'}],
 workflows:[
 {label:'Play and review the synthetic clip',description:'Press Play, then press it again for slower Review mode. The training clip contains no real footage.',pdfPage:1,sourceUrl:card+'#page=1'},
 {label:'Step through paused frames',description:'Pause, use the rewind and fast forward keys to move by one sample frame, then press Mode to leave.',pdfPage:1,sourceUrl:card+'#page=1'},
 ],
 initialState,press,view,
};
