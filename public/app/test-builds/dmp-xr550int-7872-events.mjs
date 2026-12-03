const panelGuide='https://www.dmp.com/assets/LT-1278INT.pdf';
const keypadGuide='https://www.dmp.com/assets/LT-1191INT.pdf';
const sample=Object.freeze([
 Object.freeze(['SYSTEM RESTORED','11:26  03/12','Practice system']),
 Object.freeze(['BATTERY CHECK','11:07  03/12','Fictional supply']),
 Object.freeze(['SYSTEM TROUBLE','10:46  03/12','Sample panel']),
]);
const initialState=()=>({screen:'home',page:0,index:0,order:null});
function press(s,key){
 if(s.screen==='home'){
  if(key==='carousel-down'||key==='carousel-up')return {...s,page:key==='carousel-down'?1:0};
  if(key==='events'&&s.page===1)return {...s,screen:'display'};
  return s;
 }
 if(key==='home')return initialState();
 if(s.screen==='display'&&key==='select')return {...s,screen:'order'};
 if(s.screen==='order'&&(key==='frst'||key==='lst'))return {...s,screen:'history',index:key==='frst'?sample.length-1:0,order:key};
 if(s.screen==='history'&&(key==='back'||key==='cmd')){
  const index=Math.min(sample.length-1,Math.max(0,s.index+(key==='back'?1:-1)));
  return {...s,index};
 }
 if(key==='back'&&s.screen==='order')return {...s,screen:'display'};
 if(key==='back'&&s.screen==='display')return initialState();
 return s;
}
function view(s){
 const title={home:'System ready',display:'DISPLAY EVENTS?',order:'DISPLAY EVENTS?',history:sample[s.index][0]}[s.screen];
 return {...s,title,lines:[title],record:s.screen==='history'?sample[s.index]:null,
  note:'Optional Events shortcut is already configured in this fictional exercise. Practice access is granted without a code. History only; no actual panel, monitoring, control or account access.'};
}
export const trainer={
 id:'dmp-xr550int-7872-events',title:'DMP XR550INT · 7872-BINT',category:'Intruder',packId:'dmp-security',
 image:'dmp-xr150-xr550.webp',illustration:'dmp-7872-bint-training.svg',fascia:'dmp-xr550int-7872-events',
 source:{title:'DMP XR150/XR550 International System User Guide · LT-1278INT',url:panelGuide},
 keypadSource:{title:'DMP International Graphic Touchscreen Keypad User Guide · LT-1191INT',url:keypadGuide},
 scope:'Use the Events carousel and browse fictional records in both directions on the black 7872-BINT touchscreen paired with XR550INT.',
 controls:[{id:'carousel-down',label:'Scroll carousel down'},{id:'carousel-up',label:'Scroll carousel up'},{id:'events',label:'Events shortcut'},{id:'select',label:'Select Display Events'},{id:'frst',label:'FRST · oldest first'},{id:'lst',label:'LST · newest first'},{id:'cmd',label:'CMD · newer'},{id:'back',label:'Back arrow · older'},{id:'home',label:'Mini shield · return home'}],
 workflows:[
  {label:'Open the sample Events list',description:'Scroll the carousel to Events. The simulator already has practice access so it never requests a code.',pdfPage:8,sourceUrl:keypadGuide+'#page=8'},
  {label:'Browse from either end',description:'Select Display Events. FRST starts with the oldest sample and LST with the latest. CMD walks toward newer records and Back toward older ones.',pdfPage:38,sourceUrl:panelGuide+'#page=38'},
 ], initialState,press,view,
};
