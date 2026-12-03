// Standard 3-LCD, CPU 5.4x, U.S./Canadian Local read-only example (not Proprietary).
const pdf='https://alarmspec.com/wp-content/uploads/2025/12/270382-EN-R012-EST3-System-Operation-Manual.pdf';
const queue=Object.freeze([
 {label:'Sample common trouble',where:'DEMO PANEL A',at:'08:21',detail:'Sample power supervision fault'},
 {label:'Sample detector trouble',where:'DEMO LOBBY',at:'09:12',detail:'Sample detector unavailable'},
 {label:'Sample communications trouble',where:'DEMO STORE',at:'11:33',detail:'Sample panel supervision warning'},
].map(Object.freeze));
const initialState=()=>({index:0,details:false});
function press(s,k){
 if(k==='back'&&s.details)return {...s,details:false};
 if(k==='details'&&!s.details)return {...s,details:true};
 if(s.details||!['next','previous'].includes(k))return s;
 const index=Math.min(queue.length-1,Math.max(0,s.index+(k==='next'?1:-1)));
 return index===s.index?s:{...s,index};
}
function view(s){
 const r=queue[s.index],title=s.details?'Trouble Details':'Trouble Queue';
 return {title,current:r.label,lines:[`${s.index+1} OF ${queue.length} · ${r.at}`,r.label,r.where,...(s.details?[r.detail]:[])],
  note:'Fictional U.S./Canadian Local queue is already selected. Scrolling does not acknowledge an event. No output, acknowledgement, or real controls are connected.'};
}
export const trainer={
 id:'edwards-est3-3-lcd',title:'Edwards EST3 · 3-LCD',category:'Fire',packId:'edwards-est-fire',
 image:'edwards-est-est3.webp',illustration:'edwards-est3-3-lcd-training.svg',fascia:'edwards-est3-3lcd-trouble',
 source:{title:'Edwards EST3 System Operation Manual · 270382-EN Rev 012',url:pdf},
 scope:'Standard 3-LCD module, U.S./Canadian Local route only; browse a preselected fictional Trouble queue with Previous/Next and Details. Not 3-LCDXL1, European or Proprietary.',
 controls:[{id:'next',label:'Next Message'},{id:'previous',label:'Previous Message'},{id:'details',label:'Details'},{id:'back',label:'Back'}],
 workflows:[
 {label:'Move to the next fictional Trouble event',description:'The sample queue is already selected. Next Message and Previous Message browse the sample rows without acknowledging any.' ,pdfPage:22,sourceUrl:pdf+'#page=30'},
 {label:'Read additional sample details',description:'Open Details for the selected sample record and return with Back. The selection and record are unchanged.',pdfPage:23,sourceUrl:pdf+'#page=31'},
 ],
 initialState,press,view,
};
