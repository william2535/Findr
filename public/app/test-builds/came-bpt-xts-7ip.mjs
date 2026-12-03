// XTS 7IP BK WIFI · local missed-call & video-recording review only.
const source='https://came-cdn.thron.com/static/JMZIZT__FB01265-EN_VFKTSP.pdf';
const calls=Object.freeze([
 Object.freeze({id:'a',name:'Sample reception',when:'14 Sep · 10:47',type:'Missed',clip:false}),
 Object.freeze({id:'b',name:'Sample entry panel',when:'14 Sep · 09:19',type:'Missed',clip:true}),
 Object.freeze({id:'c',name:'Sample intercom',when:'13 Sep · 14:08',type:'Incoming',clip:false}),
 Object.freeze({id:'d',name:'Sample reception',when:'13 Sep · 11:52',type:'Outgoing',clip:false}),
]);
const initialState=()=>({screen:'home',from:null,frame:0,playing:false,watched:false});
function press(s,k){
 if(k==='home')return {...s,screen:'home',from:null,playing:false,frame:0};
 if(k==='back'){
   if(s.screen==='playback')return {...s,screen:s.from,from:null,frame:0,playing:false};
   return {...s,screen:'home',from:null,playing:false,frame:0};
 }
 if(s.screen==='home'&&(k==='calls'||k==='recordings'))return {...s,screen:k};
 if((s.screen==='calls'||s.screen==='recordings')&&k==='play-sample')return {...s,screen:'playback',from:s.screen,frame:0,playing:true,watched:true};
 if(s.screen==='playback'&&k==='toggle')return {...s,playing:!s.playing,frame:s.frame===8?0:s.frame};
 if(s.screen==='playback'&&k==='tick'&&s.playing){
  const frame=Math.min(8,s.frame+1);
  return {...s,frame,playing:frame<8};
 }
 return s;
}
function view(s){
 const title={home:'Home',calls:'Call register',recordings:'Video Recording',playback:'Sample playback'}[s.screen];
 return {title,lines:[title],...s,calls,missed:2,clip:calls[1],
  note:'This local demo plays a generated four-second scene. No real door station, video, calling, unlocking, deletion, or account functions.'};
}
export const trainer={
 id:'came-bpt-xts-7ip',title:'CAME BPT XTS 7IP BK WIFI',category:'Access control',packId:'came-bpt-access-control',
 image:'came-bpt-mtm.webp',illustration:'came-bpt-xts-7ip-training.svg',fascia:'came-xts7ip-recordings',
 source:{title:'CAME XTS 7IP User Manual · FB01265-EN',url:source},
 scope:'Use the XTS 7IP touchscreen from the MTM video kit to review two fictional missed calls and play a generated saved message.',
 controls:[
  {id:'calls',label:'Call register'},{id:'recordings',label:'Video Recording'},{id:'play-sample',label:'Play sample video'},
  {id:'toggle',label:'Play or pause sample'},{id:'back',label:'Back'},{id:'home',label:'Home'},
 ],
 workflows:[
  {label:'Find a missed call',description:'Open Call register. Missed calls are highlighted; only the sample entry panel row has a saved preview.',pdfPage:10,sourceUrl:source+'#page=10'},
  {label:'Review the saved sample',description:'Open Video Recording or use the play icon on the eligible call. Back returns to the list you came from.',pdfPage:9,sourceUrl:source+'#page=9'},
 ],
 initialState,press,view,
};
