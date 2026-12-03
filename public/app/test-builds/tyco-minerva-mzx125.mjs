// Tyco MINERVA MZX125. Fictional current-event monitoring, no panel controls.
const pdf='https://www.manualslib.com/manual/2978907/Tyco-Minerva-Mzx-125.html';
const types=Object.freeze(['Fault','Warning','Information']);
const data=Object.freeze([
 Object.freeze([Object.freeze({time:'08:24',title:'Sample detector missing',where:'Demo library · Zone 3'}),Object.freeze({time:'09:51',title:'Sample supply supervision fault',where:'Demo control panel'})]),
 Object.freeze([Object.freeze({time:'10:07',title:'Sample maintenance warning',where:'Demo lobby · Zone 1'})]),
 Object.freeze([Object.freeze({time:'07:53',title:'Sample status record',where:'Demo building'})]),
]);
const initialState=()=>({category:0,index:data[0].length-1});
function press(s,k){
 if(k==='f5'){const category=(s.category+1)%types.length;return {category,index:data[category].length-1};}
 if(k==='up'||k==='down'){
  const index=Math.max(0,Math.min(data[s.category].length-1,s.index+(k==='up'?-1:1)));
  return index===s.index?s:{...s,index};
 }
 return s;
}
function view(s){
 const item=data[s.category][s.index],group=types[s.category];
 return {title:group,lines:[item.title,item.where,item.time],current:item.title,group,record:s.index+1,total:data[s.category].length,counts:data.map(x=>x.length),
 note:'Read-only fictional example. F5 changes the displayed event category; the scroll buttons browse records without acknowledging or changing anything.'};
}
export const trainer={
 id:'tyco-minerva-mzx125',title:'Tyco MINERVA MZX125',category:'Fire',packId:'tyco-fire',image:'tyco-mzx125.webp',fascia:'tyco-mzx125-event-window',
 source:{title:'MINERVA MZX 125/250 User Manual · V1.0 13/11/08',url:pdf},
 scope:'MZX125 event monitoring excerpt with fictional Fault, Warning and Information groups. Use scroll and F5 to read examples without changing live status. Different from the Minerva MX/MX2 original trainers.',
 controls:[{id:'up',label:'Scroll to older event'},{id:'down',label:'Scroll to newer event'},{id:'f5',label:'F5 · Next event category'}],
 workflows:[
  {label:'Read a sample fault and change category',description:'Scroll to an older sample fault, then use F5 to switch to the next available event group.',pdfPage:17,sourceUrl:pdf+'?page=17'},
  {label:'Recognise the status and soft-key windows',description:'The sample counts stay unchanged as you browse. No event is acknowledged or reset.',pdfPage:16,sourceUrl:pdf+'?page=16'},
 ],
 initialState,press,view,
};
