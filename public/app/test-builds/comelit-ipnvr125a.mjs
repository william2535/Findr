// Read-only synthetic recorder data. No equipment, network endpoints or credentials.
const url='https://staticpro.comelitgroup.com/storage/2018/11/10004/MT_IPNVR_100_EN_9ED.pdf';
const events=[
  {id:'four',type:'Exception',sub:'Video lost',channel:2,time:'2026-09-12T14:32'},
  {id:'three',type:'Alarm',sub:'Motion example',channel:3,time:'2026-09-12T14:24'},
  {id:'two',type:'Operation',sub:'Local view example',channel:null,time:'2026-09-12T14:20'},
  {id:'one',type:'Exception',sub:'Video lost',channel:1,time:'2026-09-12T14:10'},
];
const types={all:'All Type',alarm:'Alarm',exception:'Exception',operation:'Operation'};
const screens=new Set(['overview','device-log','stream','storage']);
const initialCriteria=()=>({filter:'all',sub:'all',from:'2026-09-12T00:00',to:'2026-09-12T23:59'});
const initialState=()=>({screen:'overview',...initialCriteria(),applied:initialCriteria(),row:null});
const validTime=v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v)&&Number.isFinite(Date.parse(v));
const list=c=>c.from>c.to?[]:events.filter(e=>(c.filter==='all'||e.type===types[c.filter])&&(c.sub==='all'||e.sub==='Video lost')&&e.time>=c.from&&e.time<=c.to);
const disclaimer='Fictional demonstration only. No camera, live stream, recorder, login or real recordings are connected.';
function press(state,key){
  if(screens.has(key))return {...initialState(),screen:key};
  if(state.screen!=='device-log'||typeof key!=='string')return state;
  if(Object.hasOwn(types,key)){
    const next={...state.applied,filter:key,sub:'all'};
    return {...state,...next,applied:next,row:null};
  }
  if(key==='search'){
    const {filter,sub,from,to}=state;
    return {...state,applied:{filter,sub,from,to},row:null};
  }
  if(key.startsWith('row='))return list(state.applied).some(e=>e.id===key.slice(4))?{...state,row:key.slice(4)}:state;
  const at=key.indexOf('=');
  const field=key.slice(0,at),value=key.slice(at+1);
  if(field==='type'&&Object.hasOwn(types,value))return {...state,filter:value,sub:'all'};
  if(field==='sub'&&(value==='all'||(value==='video'&&state.filter==='exception')))return {...state,sub:value};
  if((field==='from'||field==='to')&&validTime(value))return {...state,[field]:value};
  return state;
}
function view(state){
  switch(state?.screen){
    case 'device-log': {
      const filter=state.applied.filter,rows=list(state.applied), selected=rows.find(e=>e.id===state.row);
      return {title:'Device Log',lines:['Main Type of Log: '+types[filter],rows.length+' sample records',
        ...rows.map(e=>[e.time.slice(11),e.type,e.sub,e.channel?'Channel '+e.channel:''].filter(Boolean).join(' · '))],
        rows, types, current:selected?`${selected.sub} · ${selected.channel?'Channel '+selected.channel:selected.type} · ${selected.time.slice(11)}`:'',
        error:state.applied.from>state.applied.to?'From must be on or before To.':'',
        note:disclaimer+' The sample Search reads only the built-in records.'};
    }
    case 'stream':
      return {title:'Stream Info',lines:['CH · Main Stream · Sub Stream','1 · 1,920 kb/s · 256 kb/s','2 · 0 kb/s · 0 kb/s','3 · 1,664 kb/s · 192 kb/s'],
        note:disclaimer+' These are sample stream values, not a diagnosis of a real channel.'};
    case 'storage':
      return {title:'HDD status (read-only)',lines:['HDD No. 1 · Local Hard Drive','Capacity: 500,000 MB','Free Space: 122,880 MB','Status: Normal'],
        note:disclaimer+' Values are fictional; no storage controls are exposed.'};
    default:
      return {title:'IPNVR125A front panel',lines:['Identify the POWER and LINK labels on the rack face.',
        'Choose a sample System view: Device Log, Stream Info or HDD status.'],
        note:disclaimer+' Power, Reset and the other physical controls are display-only.'};
  }
}
export const trainer={
  id:'comelit-ipnvr125a',title:'Comelit IPNVR125A',category:'CCTV',fascia:'comelit-ipnvr125a-rack',
  scope:'IPNVR125A rack face and a separate simulated monitor. Search the fictional Device Log by main type, subtype and date/time, or compare sample stream and disk information.',
  image:'comelit-ipnvr125a.webp',packId:'comelit-cctv',
  source:{title:'Comelit IP100 Network Video Recorder User Manual · MT_IPNVR_100_EN_9ED',url},
  controls:[
    {id:'overview',label:'Show front panel',demo:true},
    {id:'device-log',label:'Open sample Device Log',demo:true},
    ...Object.entries(types).map(([id,label])=>({id,label:'Log filter: '+label,demo:true,hiddenShortcut:true})),
    {id:'stream',label:'Show sample Stream Info',demo:true},
    {id:'storage',label:'Show sample HDD status',demo:true},
  ],
  workflows:[
    {label:'Identify the IPNVR125A fascia',description:'Find POWER and LINK on the IPNVR125A rack face, beside the non-operating buttons.',pdfPage:43},
    {label:'Find a fictional Video lost event',description:'Open Device Log. Choose Exception and Video lost, set From to 12 September 2026 at 14:20, then select Search and open the remaining row.',pdfPage:33},
    {label:'Read sample stream information',description:'Compare the main and sub-stream bitrates for three fictional channels; no video is shown.',pdfPage:34},
    {label:'Compare drive capacity and free space',description:'Read the fictional hard-drive status fields without operating any storage functions.',pdfPage:34},
  ],
  initialState,press,view,
};
