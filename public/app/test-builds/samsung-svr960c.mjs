// Samsung SVR-960C thumbnail search using fictional fixtures, not a real recorder.
const initialState=()=>({screen:'monitor',row:0,edited:false,part:0,channel:1,day:10,hour:8,min:12,interval:1,result:0});
const source="https://download.masterbc.co.rs/static/documents/1499_3.pdf";
const searchTiles=['Time','Calendar','Event','Thumbnail'];
const days=[10,11];
const bounds=(v,a,b)=>Math.max(a,Math.min(b,v));
const stagger=[1,2,5,10];
const timeFor=(s,i)=>{
 const total=((s.hour*60+s.min)*60+i*s.interval);
 const part=v=>String(v).padStart(2,'0');
 return part(Math.floor(total/3600)%24)+':'+part(Math.floor(total/60)%60)+':'+part(total%60);
};
function press(s,key){
 const changed=patch=>({...s,...patch});
 const dy=key==='up'?-1:key==='down'?1:0;
 const dx=key==='left'?-1:key==='right'?1:0;
 if(key==='esc'){
   if(s.screen==='results'||s.screen==='clip')return changed({screen:'thumbnail',row:3,edited:false});
   if(s.screen==='thumbnail'&&s.edited)return changed({edited:false});
   if(s.screen==='thumbnail')return changed({screen:'search',row:3});
   return changed({screen:'monitor',row:0});
 }
 if(s.screen==='monitor')return key==='search'?changed({screen:'search',row:0}):s;
 if(s.screen==='search'){
   if(key==='open-thumbnail')return changed({screen:'thumbnail',row:0});
   if(key==='enter'&&s.row===3)return changed({screen:'thumbnail',row:0});
   if(dx||dy)return changed({row:bounds(s.row+(dx||dy),0,3)});
   return s;
 }
 if(s.screen==='thumbnail'){
   if(key==='search'||key==='enter'&&s.row===3)return changed({screen:'results',result:0,edited:false});
   if(key==='enter'&&s.row<3)return changed({edited:!s.edited});
   if(s.row===1&&(dx||s.edited&&dy)){
     if(dx)return changed({part:bounds(s.part+dx,0,2)});
     if(s.part===0)return changed({day:days[bounds(days.indexOf(s.day)-dy,0,1)]});
     if(s.part===1)return changed({hour:bounds(s.hour-dy,0,23)});
     return changed({min:bounds(s.min-dy,0,59)});
   }
   if(dy&&s.edited&&s.row===0)return changed({channel:bounds(s.channel-dy,1,2)});
   if(dy&&s.edited&&s.row===2)return changed({interval:stagger[bounds(stagger.indexOf(s.interval)-dy,0,3)]});
   if(dy)return changed({row:bounds(s.row+dy,0,3)});
   return s;
 }
 if(s.screen==='results'){
   const tap=/^thumbnail-(\d|1[0-5])$/.exec(key);
   if(tap)return changed({screen:'clip',result:Number(tap[1])});
   if(key==='func')return changed({screen:'thumbnail',row:3});
   if(dx||dy)return changed({result:bounds(s.result+dx+dy*4,0,15)});
   if(key==='enter')return changed({screen:'clip'});
 }
 if(s.screen==='clip'&&key==='func')return changed({screen:'thumbnail',row:3});
 return s;
}
function view(s){
 const title={monitor:'Sample monitor',search:'Search',thumbnail:'Thumbnail',results:'Thumbnail results',clip:'Sample playback'}[s.screen];
 const fieldValues=[String(s.channel),[String(s.day).padStart(2,'0')+' Sep',String(s.hour).padStart(2,'0'),String(s.min).padStart(2,'0')],s.interval+' sec'];
 return {title,lines:[title],...s,fieldValues,time:timeFor(s,s.result),searchTiles,
   frames:Array.from({length:16},(_,i)=>({time:timeFor(s,i),id:i})),
   note:'Generated pictures, dates and channel names only. The simulated recorder has no real video, device connection or copy controls.'};
}
export const trainer={
 id:'samsung-svr960c',title:'Samsung Techwin SVR-960C',category:'CCTV',packId:'samsung-cctv',image:'samsung-svr960c.webp',illustration:'samsung-svr960c-training.svg',fascia:'samsung-svr960c-thumbnails',
 source:{title:'Samsung Techwin SVR Series User Manual · SVR-960C',url:source},
 scope:'Practise thumbnail search on the nine-channel SVR-960C front panel, using synthetic pictures on sample channels 1 and 2 only.',
 controls:[
  {id:'search',label:'Search'},{id:'func',label:'Func'},{id:'esc',label:'Esc'},{id:'enter',label:'Play / Enter'},
  {id:'up',label:'Up'},{id:'down',label:'Down'},{id:'left',label:'Left'},{id:'right',label:'Right'},
  {id:'open-thumbnail',label:'Thumbnail search'},...Array.from({length:16},(_,i)=>({id:'thumbnail-'+i,label:'Play thumbnail '+(i+1)}))
 ],
 workflows:[
  {label:'Find sample thumbnails',description:'Press Search, select Thumbnail and use the arrows and Play / Enter to set the channel, time and interval.',pdfPage:48,sourceUrl:source+'#page=48'},
  {label:'Open a sample frame',description:'Press Search again to show 16 frames. Select one and press Play / Enter, or tap it. Func takes you back to the search criteria.',pdfPage:49,sourceUrl:source+'#page=49'}
 ],
 initialState,press,view,
};
