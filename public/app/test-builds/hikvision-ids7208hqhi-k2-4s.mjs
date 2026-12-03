// V4.28.000 local Playback only. All dates, times, and scene frames are synthetic.
const guide='https://www.hikvision.com/content/dam/hikvision/products/S000000001/S000000132/S000000133/S000000134/OFR000180/M000005750/User_Manual/UD25801B_Baseline_User-Manual-of-Turbo-HD-Digital-Video-Recorder_V4.28.000_20211012.pdf';
const days=Object.freeze([['02','2 December 2026'],['03','3 December 2026']]);
const channels=Object.freeze([['1','CH1 · Demo entrance'],['2','CH2 · Demo yard'],['3','CH3 · Demo corridor']]);
const clips=Object.freeze({
  '03-1':[[610,625],[638,650]],'03-2':[[603,614],[636,658]],'03-3':[],
  '02-1':[], '02-2':[[617,633]],'02-3':[[602,618],[645,653]],
});
const pad=m=>String(m).padStart(2,'0');
const stamp=m=>pad(Math.floor(m/60))+':'+pad(m%60);
const init=()=>({page:'home',day:'03',channel:'1',minute:600});
const matching=s=>clips[s.day+'-'+s.channel]||[];
function press(s,k){
  if(k==='home')return {...s,page:'home'};
  if(k==='playback')return {...s,page:'playback'};
  if(s.page!=='playback')return s;
  const day=/^pick-day:(0[23])$/.exec(k)?.[1];
  if(day)return {...s,day,minute:600};
  const ch=/^pick-channel:([123])$/.exec(k)?.[1];
  if(ch)return {...s,channel:ch,minute:600};
  const minute=/^pick-minute:(6[0-5][0-9]|660)$/.exec(k)?.[1];
  if(minute)return {...s,minute:Number(minute)};
  const clip=/^clip-([0-1])$/.exec(k)?.[1];
  if(clip!==undefined&&matching(s)[Number(clip)])return {...s,minute:matching(s)[Number(clip)][0]};
  return s;
}
function view(s){
  const segments=matching(s).map(([start,stop])=>({start,stop,label:stamp(start)+' to '+stamp(stop)}));
  const at=stamp(s.minute), match=segments.find(x=>s.minute>=x.start&&s.minute<=x.stop);
  const title=s.page==='playback'?'Playback':'Local DVR demo';
  const note='Offline practice with generated frame diagrams, not captured footage. No real cameras, recording settings, external streams, clips, downloads or networking.';
  return {title,lines:s.page==='playback'?[at,match?'Synthetic preview frame':'No sample recording at this time']:['Local DVR demo','Open Playback to browse synthetic examples.'],
    at,segments,hasFrame:Boolean(match),stamp:at,day:s.day,channels,days,
    current:match?at+' · Synthetic preview frame':at+' · No sample recording',note};
}
export const trainer={
  id:'hikvision-ids7208hqhi-k2-4s',title:'Hikvision iDS-7208HQHI-K2/4S',category:'CCTV',packId:'hikvision-cctv',
  image:'hikvision-ds7200-huhi-hqhi-shared.webp',fascia:'hikvision-v428-playback',
  source:{title:'Hikvision Turbo HD DVR User Manual · UD25801B V4.28.000',url:guide},
  scope:'Local Playback in the V4.28.000 manual for iDS-7208HQHI-K2/4S. Browse a sample date, channel and timeline; not another firmware or the iDS-7208HUHI-M2/PXT.',
  controls:[{id:'home',label:'Local DVR demo'},{id:'playback',label:'Playback'},{id:'clip-0',label:'First synthetic recording',hiddenShortcut:true},{id:'clip-1',label:'Second synthetic recording',hiddenShortcut:true}],
  workflows:[
    {label:'Select a date and camera',description:'Open Playback. Select the sample date and camera to reveal recordings available for that combination.',pdfPage:44,sourceUrl:guide+'#page=64'},
    {label:'Seek to a sample recording',description:'Choose a marked range or use the practice timeline; compare synthetic preview frames with gaps where nothing is recorded.',pdfPage:44,sourceUrl:guide+'#page=64'},
  ],
  initialState:init,press,view,
};
