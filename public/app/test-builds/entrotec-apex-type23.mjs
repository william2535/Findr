const guide='https://www.camedownload.net/documents/techdocs/entrotec/brochures/CAME-Entrotec-EqualityAct.pdf';
const sample='27';
const initialState=()=>({digits:'',screen:'idle',cancelled:false});
function press(s,key){
 if(key==='cancel')return s.screen==='idle'?s:{...initialState(),cancelled:true};
 if(/^\d$/.test(key)&&['idle','entry'].includes(s.screen)&&s.digits.length<2)
   return {digits:s.digits+key,screen:'entry',cancelled:false};
 if(key==='call'&&s.screen==='entry'&&s.digits.length)
   return {...s,screen:s.digits===sample?'calling':'unavailable'};
 return s;
}
function view(s){
 const screens={
  idle:['Enter number','then press Call'],entry:['Flat '+s.digits,'then press Call'],
  calling:['Calling flat '+sample,'Sample call only'],unavailable:['Not in this demo','Use sample flat '+sample],
 };
 const lines=screens[s.screen];
 return {...s,title:lines[0],lines,note:s.cancelled?'Sample call cancelled. The panel returned to standby.':'Offline practice only. Flat 27 is fictional. Call progress is illustrative; no call, camera, reader, door or network is connected.'};
}
export const trainer={
 id:'entrotec-apex-type23',title:'CAME Entrotec Apex Type 23 OLED',category:'Access control',packId:'entrotec-access-control',
 image:'entrotec-apex.webp',illustration:'entrotec-apex-type23-training.svg',fascia:'entrotec-apex-type23',
 source:{title:'CAME Entrotec Equality Act call panel brochure · Apex Type 23',url:guide},
 scope:'Practice dialling fictional flat 27, checking the sample call-progress display and cancelling. The 4-column Type 23 layout is shown; the Type 17 and Elite DDA are different.',
 controls:[...Array.from({length:10},(_,n)=>({id:String(n),label:String(n)+' · sample flat digit'})),{id:'call',label:'Call sample flat'},{id:'cancel',label:'Cancel sample call'}],
 workflows:[
  {label:'Dial the fictional destination',description:'Press 2, then 7, then the green Call button. The sample display shows call progress; nothing is sent.',pdfPage:7,sourceUrl:guide+'#page=7'},
  {label:'Cancel and return to standby',description:'Press the red Cancel button to clear the local sample and bring back the starting prompt.',pdfPage:7,sourceUrl:guide+'#page=7'},
 ],
 initialState,press,view,
};
