// Exact CAST XFP502/CA. User guide DFU5020000 and engineer guide DFU5010020. Fictional state only.
const url='https://asset.eezybridge.com/de3fae66-8137-4795-8eb8-80bf777a3c65/30454';
const engineeringUrl='https://c-tec.com/download?wpdmdl=12854';
const roles=[{id:'al1',label:'Level 1 · General user'},{id:'al2',label:'Level 2 · Authorised user'},{id:'al3',label:'Level 3 · Engineer'}];
const demoZones=[1,2];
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
  testView:'Display Zones in Test',engineer:'Engineer Functions',commission:'Commissioning Functions',
  walkSound:'Walk Test',diagnostic:'Diagnostic Functions',addresses:'Address Functions',fitted:'Show Fitted Devices',
  addLoop:'Replace/Add Device',loopLearn:'Loop Learn',autoAddress:'Auto Address',
  code:'Change Access Level 2 Code',print:'Print Event History',history:'Display Event History',resetlog:'Reset Event History',
};
const submenuChoices={
  log:['print','history','resetlog'],engineer:['walkSound','diagnostic'],
  commission:['loopLearn','addresses','fitted'],addresses:['autoAddress','addLoop'],
};
const menu=s=>submenuChoices[s.screen]||[
  ...(s.level===3?['commission','engineer']:[]),
  s.level===1?'access2':null,s.level<3?'access3':null,s.scene==='normal'?null:s.scene,s.onTest.length?'testView':null,'lamps','count',
  ...(s.level===2?['date','log','disable','code']:[]),
].filter(Boolean);
const initialState=()=>({role:'al1',onTest:[],tested:[],spare:false,zone:1,scene:'normal',screen:'normal',level:1,index:0,detail:0,pick:'',note:''});
const jump=(s,screen,more={})=>({...s,screen,index:0,detail:0,pick:'',note:'',...more});
const list=s=>s.scene==='fault'?faults:s.scene==='fire'?fire:[];
const rolesFor=s=>s.level===3;
const controlAvailable=(s,key)=>key==='demo-fixture'?(s.screen==='walkSet'&&s.onTest.includes(s.zone)):
  key==='demo-fit'?(s.screen==='addWait'&&!s.spare):key==='demo-al2'?s.level<3:true;
function press(s,key){
  const level=roles.findIndex(r=>key==='practice-role:'+r.id)+1;
  if(level)return level===s.level?s:jump(s,'menu',{level,role:'al'+level});
  if(!controlAvailable(s,key))return s;
  if(['demo-normal','demo-fault','demo-fire'].includes(key)){
    const scene=key.slice(5);
    return jump(s,scene==='normal'?'normal':'active',{scene});
  }
  if(key==='demo-al2')return jump(s,'menu',{level:2,role:'al2'});
  if(key==='menu')return jump(s,'menu');
  if(key==='back'){
    const parent={testView:'menu',engineer:'menu',commission:'menu',addresses:'commission',fitted:'commission',walkSound:'engineer',walkZone:'walkSound',walkSet:'walkZone',addLoop:'addresses',addAddress:'addLoop',addWait:'addAddress',added:'addresses'};
    if(parent[s.screen])return jump(s,parent[s.screen],{pick:options[s.screen]?s.screen:''});
    if(s.screen==='history')return jump(s,'log',{pick:'history'});
    if(s.screen==='log')return jump(s,'menu',{pick:'log'});
    if(s.screen==='count')return jump(s,'menu',{pick:'count'});
    if(s.screen==='active'&&s.pick)return jump(s,'menu',{pick:s.pick});
    return jump(s,s.scene==='normal'?'normal':'active',{level:s.level,role:s.role});
  }
  if(key==='lamp-expire'&&s.screen==='lamps')return jump(s,'menu',{pick:'lamps'});
  if(rolesFor(s)&&s.screen==='walkSound'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept'&&s.index===0)return jump(s,'walkZone');
    if(key==='accept')return {...s,note:'The fictional trainer is silent. Choose With Sounders: Disabled.'};
  }
  if(rolesFor(s)&&s.screen==='walkZone'){
    if(key==='up'||key==='down')return {...s,zone:demoZones[Math.max(0,Math.min(1,demoZones.indexOf(s.zone)+(key==='down'?1:-1)))]};
    if(key==='accept')return jump(s,'walkSet',{index:s.onTest.includes(s.zone)?1:0});
  }
  if(rolesFor(s)&&s.screen==='walkSet'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept')return jump(s,'walkZone',{onTest:s.index?[...new Set([...s.onTest,s.zone])]:s.onTest.filter(z=>z!==s.zone),
      tested:s.index?s.tested:s.tested.filter(z=>z!==s.zone)});
    if(key==='demo-fixture')return {...s,tested:[...new Set([...s.tested,s.zone])],note:'Demo detector activated in Zone '+s.zone+'.'};
  }
  if(rolesFor(s)&&s.screen==='addLoop'){
    if(key==='up'||key==='down')return {...s,index:s.index===0?1:0};
    if(key==='accept'&&s.index===0)return jump(s,'addAddress');
    if(key==='accept')return {...s,note:'Only fictional Loop 1 is used in this exercise.'};
  }
  if(rolesFor(s)&&s.screen==='addAddress'&&key==='accept')return s.spare?{...s,note:'The demo spare is already present.'}:jump(s,'addWait');
  if(rolesFor(s)&&s.screen==='addWait'&&key==='demo-fit')return jump(s,'added',{spare:true});
  if(s.screen==='menu'||Object.hasOwn(submenuChoices,s.screen)){
    const ids=menu(s), index=Math.max(0,ids.indexOf(s.pick));
    if(['up','down'].includes(key)){
      const next=Math.max(0,Math.min(ids.length-1,index+(key==='down'?1:-1)));
      return {...s,pick:ids[next],note:''};
    }
    if(key==='accept'){
      const id=ids[index];
      if(id==='fault'||id==='fire')return jump(s,'active',{pick:id});
      if(id==='history')return jump(s,id,{index:history.length-1});
      if(id==='testView'||(rolesFor(s)&&['engineer','commission','addresses','fitted','walkSound','addLoop'].includes(id)))return jump(s,id);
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
    ['Accessed','yellow',s.level>1],['Power Supply Fault','yellow'],['System Fault','yellow'],
    ['Test','yellow',s.onTest.length>0],['General Disablement','yellow'],['Phased Evacuation','yellow'],['Delays Running','yellow'],['Sounder Status','yellow'],
    ...zones.map((label,i)=>[label,'red',s.scene==='fire'&&i===3]),
  ].map(([label,color,active])=>({label,color,active:s.screen==='lamps'||Boolean(active),
    ...(s.screen!=='lamps'&&active&&['General Fault','Fire','Zone 4'].includes(label)?{pattern:'flashing'}:{})}));
  const out=(title,lines,extra)=>({title,lines,indicators,screen:s.screen,level:s.level,note:s.note||'Illustrative screen with fictional records. No connection to equipment.',...extra});
  if(s.screen==='walkSound')return out('Walk Test',['With Sounders: '+(s.index?'Enabled':'Disabled')],{current:'With Sounders',selectedRow:0});
  if(s.screen==='walkZone')return out('Walk Test',['Zone: '+s.zone,s.onTest.includes(s.zone)?'Walk Test Mode':'Normal operation'],{current:'Zone '+s.zone,selectedRow:0});
  if(s.screen==='walkSet')return out('Zone: '+s.zone,[s.index?'Walk Test Mode':'Normal operation',s.tested.includes(s.zone)?'Demo detector tested':''],{current:s.index?'Walk Test Mode':'Normal operation',selectedRow:0});
  if(s.screen==='testView')return out('Display Zones in Test',[s.onTest.map(z=>'Zone '+z).join(' · ')||'None']);
  if(s.screen==='addLoop')return out('Replace/Add Device',['Loop: '+(s.index+1)],{selectedRow:0,current:'Loop '+(s.index+1)});
  if(s.screen==='addAddress')return out('Replace/Add Device',['Loop 1 · Address 024',s.spare?'Fitted · Demo heat detector':'Vacant fictional slot'],{selectedRow:0,current:'Address 024'});
  if(s.screen==='addWait')return out('Replace/Add Device',['Waiting for demo device','Loop 1 · Address 024']);
  if(s.screen==='added')return out('Demo device added',['Loop 1 · Address 024','Demo heat detector']);
  if(s.screen==='fitted')return out('Show Fitted Devices',['Loop 1 · Existing demo point',s.spare?'024 · Demo heat detector':'024 · Vacant']);
  if(s.screen==='menu'||Object.hasOwn(submenuChoices,s.screen)){
    const ids=menu(s), i=Math.max(0,ids.indexOf(s.pick));
    return out(options[s.screen]||'Access Level '+s.level,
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
  scope:'Two-loop, 32-zone CAST XFP502/CA fascia. Fictional alarm and fault information, role-specific walk testing and spare-device practice. Not the 16-zone CAST, the Apollo/Hochiki XFP, or the touchscreen ZFP.',
  source:{title:'C-TEC CAST XFP User Manual & Log Book · DFU5020000 Rev 3',url},
  roles,controlAvailable,
  sources:[{title:'C-TEC CAST XFP502/CA engineering manual DFU5010020 Rev 5',url:engineeringUrl}],
  controls:[
    ...['menu','up','down','accept','back','info'].map(id=>({id,label:id})),
    {id:'demo-normal',label:'Show normal state',demo:true},{id:'demo-fault',label:'Load two sample faults',demo:true},
    {id:'demo-fixture',label:'Trigger fictional test detector',demo:true},
    {id:'demo-fit',label:'Add fictional spare detector',demo:true},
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
