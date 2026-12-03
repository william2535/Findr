// Exact CAST XFP502/CA. DFU5020000 Rev 3. No physical control or access emulation.
const url='https://asset.eezybridge.com/de3fae66-8137-4795-8eb8-80bf777a3c65/30454';
const faults=[
  ['Zone 1: Demo reception','Reception call point','Device missing','Loop 1 · Address 023','Demo ID: 000001'],
  ['Zone 2: Demo workshop','Workshop smoke detector','Device fault','Loop 2 · Address 008','Demo ID: 000002'],
];
const fire=[['Zone 4: Demo store','Store smoke detector','Fire!','Loop 1 · Address 017','Demo ID: 000003']];
const history=[
  ['Event 497 at 03/12/26 09:12:08','Panel powered up'],
  ['Event 498 at 03/12/26 10:42:27','Zone 2 device fault'],
  ['Event 499 at 03/12/26 11:16:43','Zone 1 device missing'],
];
const zones=Array.from({length:32},(_,i)=>'Zone '+(i+1));
const options={
  access2:'Enter Access Level 2',access3:'Enter Access Level 3',fire:'Display Fire Events',fault:'Display Fault Events',
  lamps:'Lamp Test',count:'Display Alarm Counter',date:'Set Time/Date',log:'Event Log Functions',disable:'Set/Clear Disablements',
  code:'Change Access Level 2 Code',print:'Print Event History',history:'Display Event History',resetlog:'Reset Event History',
};
const menu=s=>s.screen==='log'?['print','history','resetlog']:[
  s.level===1?'access2':null,'access3',s.scene==='normal'?null:s.scene,'lamps','count',
  ...(s.level===2?['date','log','disable','code']:[]),
].filter(Boolean);
const initialState=()=>({scene:'normal',screen:'normal',level:1,index:0,detail:0,pick:'',note:''});
const jump=(s,screen,more={})=>({...s,screen,index:0,detail:0,pick:'',note:'',...more});
const list=s=>s.scene==='fault'?faults:s.scene==='fire'?fire:[];
function press(s,key){
  if(['demo-normal','demo-fault','demo-fire'].includes(key)){
    const scene=key.slice(5);
    return jump(initialState(),scene==='normal'?'normal':'active',{scene});
  }
  if(key==='demo-al2')return jump(s,'menu',{level:2});
  if(key==='menu')return jump(s,'menu');
  if(key==='back'){
    if(s.screen==='history')return jump(s,'log',{pick:'history'});
    if(s.screen==='log')return jump(s,'menu',{pick:'log'});
    if(s.screen==='count')return jump(s,'menu',{pick:'count'});
    if(s.screen==='active'&&s.pick)return jump(s,'menu',{pick:s.pick});
    return jump(s,s.scene==='normal'?'normal':'active',{level:1});
  }
  if(key==='lamp-expire'&&s.screen==='lamps')return jump(s,'menu',{pick:'lamps'});
  if(s.screen==='menu'||s.screen==='log'){
    const ids=menu(s), index=Math.max(0,ids.indexOf(s.pick));
    if(['up','down'].includes(key)){
      const next=Math.max(0,Math.min(ids.length-1,index+(key==='down'?1:-1)));
      return {...s,pick:ids[next],note:''};
    }
    if(key==='accept'){
      const id=ids[index];
      if(id==='fault'||id==='fire')return jump(s,'active',{pick:id});
      if(id==='history')return jump(s,id,{index:history.length-1});
      if(['count','lamps','log'].includes(id))return jump(s,id);
      return {...s,note:'Documented label, reference only. No setting or access is changed.'};
    }
  }
  if(s.screen==='active'&&key==='info')return {...s,detail:(s.detail+1)%3};
  const count=s.screen==='active'?list(s).length:s.screen==='history'?history.length:0;
  if(count&&['up','down'].includes(key)){
    const index=Math.max(0,Math.min(count-1,s.index+(key==='down'?1:-1)));
    return {...s,index,detail:0};
  }
  return s;
}
function view(s){
  const indicators=[
    ['Supply Present','green',true],['General Fault','yellow',s.scene==='fault'],['Fire','red',s.scene==='fire'],
    ['Accessed','yellow',s.level===2],['Power Supply Fault','yellow'],['System Fault','yellow'],
    ['Test','yellow'],['General Disablement','yellow'],['Phased Evacuation','yellow'],['Delays Running','yellow'],['Sounder Status','yellow'],
    ...zones.map((label,i)=>[label,'red',s.scene==='fire'&&i===3]),
  ].map(([label,color,active])=>({label,color,active:s.screen==='lamps'||Boolean(active),
    ...(s.screen!=='lamps'&&active&&['General Fault','Fire','Zone 4'].includes(label)?{pattern:'flashing'}:{})}));
  const out=(title,lines,extra)=>({title,lines,indicators,screen:s.screen,level:s.level,note:s.note||'Illustrative screen with fictional records. No connection to equipment.',...extra});
  if(s.screen==='menu'||s.screen==='log'){
    const ids=menu(s), i=Math.max(0,ids.indexOf(s.pick));
    return out(s.screen==='log'?'Event Log Functions':'Access Level '+s.level,
      [options[ids[i]],...(ids[i+1]?[options[ids[i+1]]]:[])],{selectedRow:0,current:options[ids[i]]});
  }
  if(s.screen==='history')return out('Display Event History',history[s.index],{current:history[s.index][0],note:'Newest entry opens first. Up shows an older entry; Down returns towards the latest.'});
  if(s.screen==='count')return out('Display Alarm Counter',['Total Alarms = 12','Alarms since 01/11/26 = 7']);
  if(s.screen==='lamps')return out('Lamp Test',['Testing LCD and indicators'],{note:'Real panel also sounds its buzzer. This trainer is silent.'});
  if(s.screen==='active'){
    const r=list(s)[s.index];
    const lines=s.detail===0?[r[0],s.scene==='fault'?'There are faults on this zone':'Fire!']:
      s.detail===1?[r[1],r[2]]:[r[3],r[4]];
    return out((s.scene==='fault'?'Fault':'Fire')+' · '+(s.index+1)+' / '+list(s).length,lines,{current:r[0]});
  }
  return out('Normal',['10:59:03   03 Dec   : Normal','FINDR TRAINING ANNEX']);
}
export const trainer={
  id:'c-tec-cast-xfp',title:'C-TEC CAST XFP · XFP502/CA',category:'Fire',fascia:'cast-xfp',image:'c-tec-xfp-cast-32-zone.webp',packId:'c-tec-fire',
  scope:'Two-loop, 32-zone CAST XFP502/CA fascia. Fictional read-only alarm and fault information, lamps, alarm counts and event history. Not the 16-zone CAST, the Apollo/Hochiki XFP, or the touchscreen ZFP.',
  source:{title:'C-TEC CAST XFP User Manual & Log Book · DFU5020000 Rev 3',url},
  controls:[
    ...['menu','up','down','accept','back','info'].map(id=>({id,label:id})),
    {id:'demo-normal',label:'Show normal state',demo:true},{id:'demo-fault',label:'Load two sample faults',demo:true},
    {id:'demo-fire',label:'Load sample fire',demo:true},{id:'demo-al2',label:'Open read-only AL2 demo',demo:true},
  ],
  workflows:[
    {label:'Identify the 32-zone CAST fascia',description:'Compare physical Menu, More Information, arrows, Escape and Accept. The keyswitch and output buttons are not simulated.',pdfPage:6},
    {label:'Check a fictional fault in detail',description:'Load two sample faults. Use the arrows for a different fault. More Information shows the device, then its fictional address and ID.',pdfPage:11},
    {label:'Browse the general-user menu',description:'Menu shows status-dependent entries. Up and Down move the highlight, Accept opens it, and Escape returns.',pdfPage:12},
    {label:'Check lamps and alarm counts',description:'Lamp Test briefly lights the bank. Display Alarm Counter shows totals since installation and since last clear.',pdfPage:13},
    {label:'Review event history',description:'Open the read-only AL2 demo → Event Log Functions → Display Event History. Up displays an older record.',pdfPage:16},
  ],
  initialState,press,view,
};
