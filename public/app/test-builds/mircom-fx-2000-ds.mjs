const manual='https://mircom.com/wp-content/uploads/product_documents/LT-882_FX-2000_User_Guide.pdf';
const records=Object.freeze([
 Object.freeze(['Dec 03      10:55 AM','Sample intake lobby','SUPPLY SUPERVISION']),
 Object.freeze(['Dec 03      10:42 AM','Sample test corridor','POINT TROUBLE']),
 Object.freeze(['Dec 03      10:26 AM','Sample west landing','DEVICE TROUBLE']),
]);
const initialState=()=>({screen:'overview',event:0});
function press(s,key) {
 if (key==='trouble-queue') return {...s,screen:'queue',event:0};
 if(s.screen==='queue'&&(key==='up'||key==='down')){
  // The manufacturer's cursor list wraps: up selects the previous entry in time.
  const older=key==='up'?1:-1;
  return {...s,event:(records.length+s.event+older)%records.length};
 }
 return s;
}
function view(s) {
 const title=s.screen==='queue'?'Trouble Queue':'Sample trouble';
 const lines=s.screen==='queue'?[...records[s.event],`TRB 00${s.event+1} of 003`]:
  ['MIRCOM FX-2000','Sample trouble','TRAINING DISPLAY','Dec 03      11:00 AM'];
 return {...s,title,lines,note:'Fictional active examples only, not an event log. Browse using the cyan arrows. No real panel, acknowledgement, output, or reset controls.'};
}
export const trainer={
 id:'mircom-fx-2000-ds',title:'Mircom FX-2000 (New DS)',category:'Fire',packId:'mircom-fire',image:'mircom-fx-2000.webp',
 illustration:'mircom-fx-2000-ds-training.svg',fascia:'mircom-fx-2000-ds-trouble',
 source:{title:'Mircom FX-2000 User Guide · LT-882',url:manual},
 scope:'Read fictional current troubles on the New DS 4×20 LCD. The older Classic display and FleXNet are not represented.',
 controls:[{id:'trouble-queue',label:'Trouble Queue'},{id:'up',label:'Cursor up · previous trouble'},{id:'down',label:'Cursor down · next trouble'}],
 workflows:[
  {label:'Open the latest current trouble',description:'Press the yellow Trouble Queue key. It opens the newest sample item first.',pdfPage:9,sourceUrl:manual+'#page=9'},
  {label:'Review older current troubles',description:'Use the cyan up and down arrows to browse the queue. The list wraps; press Trouble Queue again to start from the latest item.',pdfPage:10,sourceUrl:manual+'#page=10'},
 ],
 initialState,press,view,
};
