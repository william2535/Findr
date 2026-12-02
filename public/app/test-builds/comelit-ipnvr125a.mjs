// Software panes are read-only fictional scenarios; no recorder or recordings exist.
const url='https://staticpro.comelitgroup.com/storage/2018/11/10004/MT_IPNVR_100_EN_9ED.pdf';
const events=[
  {type:'Exception',line:'14:32 · Exception · Video lost · Channel 2'},
  {type:'Alarm',line:'14:24 · Alarm · Fictional example · Channel 3'},
  {type:'Operation',line:'14:20 · Operation · Fictional example'},
  {type:'Exception',line:'14:10 · Exception · Video lost · Channel 1'},
];
const types={'all':'All Type','alarm':'Alarm','exception':'Exception','operation':'Operation'};
const screens=new Set(['overview','device-log','stream','storage']);
const initialState=()=>({screen:'overview',filter:'all'});
const disclaimer='Fictional demonstration only. No camera, live stream, recorder, login or real recordings are connected.';
function press(state,key){
  if(screens.has(key))return {screen:key,filter:'all'};
  if(state?.screen==='device-log'&&Object.hasOwn(types,key))return {...state,filter:key};
  return state;
}
function view(state){
  switch(state?.screen){
    case 'device-log': {
      const filter=Object.hasOwn(types,state?.filter)?state.filter:'all';
      const rows=filter==='all'?events:events.filter(event=>event.type===types[filter]);
      return {title:'Device Log',lines:['Main Type of Log: '+types[filter],
        rows.length+' sample records',...rows.map(event=>event.line)],note:disclaimer+' The sample log only supports the main-type filter.'};
    }
    case 'stream':
      return {title:'Stream Info',lines:[
        'CH · Main Stream · Sub Stream',
        '1 · 1,920 kb/s · 256 kb/s',
        '2 · 0 kb/s · 0 kb/s',
        '3 · 1,664 kb/s · 192 kb/s',
      ],note:disclaimer+' These are sample stream values, not a diagnosis of a real channel.'};
    case 'storage':
      return {title:'HDD status (read-only)',lines:[
        'HDD No. 1 · Local Hard Drive',
        'Capacity: 500,000 MB',
        'Free Space: 122,880 MB',
        'Status: Normal',
      ],note:disclaimer+' Values are fictional; no storage controls are exposed.'};
    default:
      return {title:'IPNVR125A front panel',lines:['Identify the POWER and LINK labels on the product illustration.',
        'Choose a sample software screen to practise recognising logs, streams or storage information.'],
        note:disclaimer+' No physical panel buttons are simulated.'};
  }
}
export const trainer={
  id:'comelit-ipnvr125a',title:'Comelit IPNVR125A',category:'CCTV',
  scope:'Exact IPNVR125A fascia from the IP100 series manual, with a read-only visualisation of documented series status screens. No connection to cameras or recordings.',
  image:'comelit-ipnvr125a.webp',packId:'comelit-cctv',
  source:{title:'Comelit IP100 Network Video Recorder User Manual · MT_IPNVR_100_EN_9ED',url},
  controls:[
    {id:'overview',label:'Show front panel',demo:true},
    {id:'device-log',label:'Open sample Device Log',demo:true},
    {id:'all',label:'Log filter: All Type',demo:true},
    {id:'alarm',label:'Log filter: Alarm',demo:true},
    {id:'exception',label:'Log filter: Exception',demo:true},
    {id:'operation',label:'Log filter: Operation',demo:true},
    {id:'stream',label:'Show sample Stream Info',demo:true},
    {id:'storage',label:'Show sample HDD status',demo:true},
  ],
  workflows:[
    {label:'Identify the IPNVR125A fascia',description:'Compare the model-specific manufacturer illustration and find the POWER and LINK labels.',pdfPage:43},
    {label:'Filter fictional log entries',description:'Open Device Log and compare all records with the documented Alarm, Exception and Operation main-type filters.',pdfPage:33},
    {label:'Read sample stream information',description:'Compare the main and sub-stream bitrates for three fictional channels; no video is shown.',pdfPage:34},
    {label:'Compare drive capacity and free space',description:'Read the fictional hard-drive status fields without operating any storage functions.',pdfPage:34},
  ],
  initialState,press,view,
};
