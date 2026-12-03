// ESSER IQ8Control M: overview of fictional current messages, not a live panel.
const pdf='https://smkatrade.com/docs/sistemi_pogarnoy_signalizatsii/priemno-kontrolnie_pribori/211bdea9620928fab835b97a41c144ad.pdf';
const data=Object.freeze([
 Object.freeze({type:'Fire',summary:'1. FIRE Det',ref:'Zone 004 · Det 02',label:'Sample west hall',info:'Fictional detector indication',time:'10:42'}),
 Object.freeze({type:'Trouble',summary:'1. TROUBLE',ref:'Sample panel supply',label:'Sample intake lobby',info:'Fictional supply supervision report',time:'10:36'}),
]);
const initialState=()=>({screen:'overview',row:0});
function press(s,key){
 if(key==='f1')return {...s,screen:s.screen==='overview'?'detail':'overview'};
 if(s.screen==='overview'&&(key==='up'||key==='down'))return {...s,row:Math.max(0,Math.min(data.length-1,s.row+(key==='up'?-1:1)))};
 if(s.screen==='detail'&&key==='f4')return {...s,screen:'info'};
 return s;
}
function view(s){
 const item=data[s.row];
 const title=s.screen==='overview'?'Overview':s.screen==='info'?'Info':item.summary;
 return {title,lines:[title],...s,item,data,
 note:'These example messages and indicators are fixed, fictional training data. Nothing here changes or acknowledges a real panel.'};
}
export const trainer={
 id:'esser-iq8control-m',title:'ESSER IQ8Control M',category:'Fire',packId:'esser-fire',
 image:'esser-iq8control-c-m.webp',illustration:'esser-iq8control-m-training.svg',fascia:'esser-iq8control-m-overview',
 source:{title:'ESSER by Honeywell IQ8Control C/M Operation Instruction · FB 798950.10.GB0',url:pdf},
 scope:'Find a fictional current trouble in Overview, select Status and use Info for the extra sample detail. This is not the event history.',
 controls:[{id:'f1',label:'F1 · Status or Overview'},{id:'f4',label:'F4 · Info'},{id:'up',label:'Cursor up'},{id:'down',label:'Cursor down'}],
 workflows:[
  {label:'Find and open a current message',description:'Use the cursor to highlight Fire or Trouble. Press F1 when its screen label says Status.',pdfPage:38,sourceUrl:pdf+'#page=38'},
  {label:'Read the extra sample information',description:'Press F4 when labelled Info. F1 returns to the overview and nothing is acknowledged.',pdfPage:38,sourceUrl:pdf+'#page=38'},
 ],
 initialState,press,view,
};
