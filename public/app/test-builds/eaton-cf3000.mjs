const manual='https://www.eaton.com/content/dam/eaton/products/safety-security-emergency-communications/fire/addressable/cf3000-panel/en/eaton-fire-addressable-control-panel-cf3000-manual-25-14682-en.pdf';
const faults=Object.freeze([
  {id:'north',zone:4,point:'Demo north lobby',time:'10:09',detail:'Detector missing'},
  {id:'store',zone:7,point:'Demo store room',time:'10:14',detail:'Device fault'},
].map(Object.freeze));
const log=Object.freeze([
  {id:'latest',type:'Restore',time:'10:19',zone:2,point:'Demo entrance',detail:'Fault restored'},
  {id:'store',type:'Fault',...faults[1]},
  {id:'north',type:'Fault',...faults[0]},
  {id:'normal',type:'Status',time:'10:00',zone:null,point:'Demo control panel',detail:'System healthy'},
].map(Object.freeze));
const init=()=>({scenario:'normal',screen:'status',index:0,filter:'all',newest:true});
const filtered=state=>{
  const list=log.filter(e=>state.filter==='all'||e.type.toLowerCase()===state.filter);
  return state.newest?list:list.reverse();
};
const visible=state=>state.screen==='log'?filtered(state):state.screen==='faults'&&state.scenario==='faults'?faults:[];
const scroll=(state,step)=>{
  const index=Math.max(0,Math.min(visible(state).length-1,state.index+step));
  return index===state.index?state:{...state,index};
};
function press(state,key){
  if(key==='healthy'||key==='show-faults')return {...init(),scenario:key==='healthy'?'normal':'faults'};
  if(key==='open-log')return {...state,screen:'log',index:0,filter:'all',newest:true};
  if(key==='faults-tab')return {...state,screen:'faults',index:0};
  if(key==='status-tab')return {...state,screen:'status',index:0};
  if(key==='up'||key==='down')return scroll(state,key==='up'?-1:1);
  if(state.screen==='log'&&(key==='newest'||key==='oldest'))return {...state,newest:key==='newest',index:0};
  if(state.screen==='log'&&['all','fault','restore'].includes(key))return {...state,filter:key,index:0};
  if(typeof key==='string'&&key.startsWith('row-')&&(state.screen==='log'||state.screen==='faults')){
    const index=visible(state).findIndex(item=>item.id===key.slice(4));
    return index<0?state:{...state,index};
  }
  return state;
}
function view(state){
  const active=state.scenario==='faults',rows=visible(state),selected=rows[state.index];
  const title=state.screen==='log'?'View Log':state.screen==='faults'?'Faults':active?'Active fault summary':'System Healthy';
  return {
    title,lines:state.screen==='status'?(active?['First event: '+faults[0].point,'Last event: '+faults.at(-1).point]:['0 active faults']):selected?[selected.detail]:['No sample faults'],
    rows,selected,active,total:active?faults.length:0,
    current:selected?`${selected.time} · ${selected.point} · ${selected.detail}`:'',
    indicators:[{label:'Power On',active:true,color:'green'},{label:'General Fault',active:active,color:'amber'},{label:'Fire',active:false,color:'red'}],
    note:'Read-only offline exercise. Events, counts and device names are fictional. No live system controls are available.',
  };
}
export const trainer=Object.freeze({
  id:'eaton-cf3000',title:'Eaton Cooper CF3000',category:'Fire',packId:'eaton-cooper-fire',fascia:'eaton-cf3000-touch',
  scope:'UK CF3000 touchscreen with numbered zone bank. Read the healthy and first/last fault summary, then browse and filter an independent sample event log.',
  image:'eaton-cf3000.webp',
  source:Object.freeze({title:'Eaton CF3000 Installation and Operation Manual · 25-14682-C',url:manual}),
  controls:Object.freeze([
    {id:'show-faults',label:'Show two sample faults',demo:true},
    {id:'healthy',label:'Show healthy sample',demo:true},
    {id:'open-log',label:'Open sample View Log',demo:true},
    {id:'status-tab',label:'Status'},{id:'faults-tab',label:'Faults'},
    {id:'up',label:'Up'},{id:'down',label:'Down'},
    {id:'newest',label:'Newest'},{id:'oldest',label:'Oldest'},{id:'all',label:'All events'},
    {id:'fault',label:'Fault events'},{id:'restore',label:'Restored events'},
  ].map(Object.freeze)),
  workflows:Object.freeze([
    {label:'Read the status counters',description:'Compare the healthy sample with two faults. Touch Faults to browse them without altering the scenario.',pdfPage:68},
    {label:'Find first and last conditions',description:'The sample status displays first and last fictional faults. Touch Faults, then use the arrows or select a row.',pdfPage:68},
    {label:'Browse sample View Log',description:'Use the separate demo button, then choose Newest or Oldest to change the order of the fictional rows.',pdfPage:78},
    {label:'Filter the sample dated history',description:'Select Fault or Restore and read the highlighted row details below the list.',pdfPage:78},
  ].map(Object.freeze)),
  initialState:init,press,view,
});
