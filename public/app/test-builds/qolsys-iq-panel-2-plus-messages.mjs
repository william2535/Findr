const guide='https://d1unzhqf5a606m.cloudfront.net/documents/qolsys-iq-panel-2-2-plus-user-guide-dated-03-2020.pdf?1596134983=';
const alerts=Object.freeze([
 Object.freeze({label:'Practice hall sensor · low battery',time:'11:26 AM, Dec 3'}),
 Object.freeze({label:'Sample panel · power restored',time:'10:48 AM, Dec 3'}),
]);
const messages=Object.freeze([
 Object.freeze({label:'Practice provider message',body:'Your fictional training visit is scheduled for Thursday.',time:'10:15 AM, Dec 3'}),
]);
const initialState=()=>({screen:'home'});
function press(s,key){
 if(key==='open-center'&&s.screen==='home')return {screen:'contact'};
 if(s.screen==='home')return s;
 if(key==='practice-home')return initialState();
 if(key==='contact'||key==='alerts'||key==='messages')return {screen:key};
 return s;
}
function view(s){
 const title={home:'System disarmed',contact:'Message Center',alerts:'Alerts/Alarms',messages:'Messages'}[s.screen];
 return {...s,title,lines:[title],rows:s.screen==='alerts'?alerts:s.screen==='messages'?messages:[],
  note:'Read-only offline practice. All notices and timestamps are fictional. No setting, acknowledgement, alert clearance or connection to a real provider.'};
}
export const trainer={
 id:'qolsys-iq-panel-2-plus-messages',title:'Qolsys IQ Panel 2 Plus',category:'Intruder',packId:'qolsys-security',
 image:'qolsys-iq-panel-2-family.webp',illustration:'qolsys-iq-panel-2-plus-training.svg',fascia:'qolsys-iq-panel-2-plus-messages',
 source:{title:'Qolsys IQ Panel 2 / 2 Plus User Guide · 2.5.1',url:guide},
 scope:'Read fictional notices in the IQ Panel 2 Plus Message Center. This recreates the 2.5.1 screen from the manual; a provider may use a different message icon.',
 controls:[{id:'open-center',label:'Envelope · Message Center'},{id:'contact',label:'Contact Us · practice only'},{id:'alerts',label:'Alerts/Alarms'},{id:'messages',label:'Messages'},{id:'practice-home',label:'Return to practice home'}],
 workflows:[
  {label:'Find the sample system alerts',description:'Tap the envelope at the upper right, then Alerts/Alarms. The notices are read-only.',pdfPage:4,sourceUrl:guide+'#page=4'},
  {label:'Separate provider messages from panel alerts',description:'Choose Messages to read a different fictional notice, then use the training Home button below the panel.',pdfPage:4,sourceUrl:guide+'#page=4'},
 ],
 initialState,press,view,
};
