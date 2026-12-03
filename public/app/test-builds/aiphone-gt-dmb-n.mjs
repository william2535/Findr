// GT-DMB-N offline practice for one documented standby configuration: Unit List.
const pdf='https://www.aiphone.com/wp-content/uploads/GT-Entrance-Guard-Operation-Manual.pdf';
const units=Object.freeze([
 ['101','DEMO RECEPTION'],['103','DEMO MEETING ROOM'],['205','DEMO WORKSHOP'],['301','DEMO OFFICE']
].map(Object.freeze));
const initialState=()=>({page:'standby',index:0,query:''});
function press(s,k){
  if(k==='cancel')return initialState();
  if(k==='up'||k==='down'){
    if(s.page==='standby')return {page:'list',index:k==='up'?units.length-1:0,query:''};
    const index=Math.min(units.length-1,Math.max(0,s.index+(k==='down'?1:-1)));
    return {...s,page:'list',index,query:''};
  }
  const digit=/^digit-(\d)$/.exec(k);
  if(digit){
    const query=(s.query.length===3?'':s.query)+digit[1];
    const index=units.findIndex(r=>r[0].startsWith(query));
    return {page:'list',index:index<0?s.index:index,query};
  }
  return s;
}
function view(s){
  const note='Fictional sample Unit List. No call, camera, gate control, real directory, access credential, or reader is connected.';
  if(s.page==='standby')return {title:'SELECT UNIT',lines:['Use the search arrows or enter a demo unit number.'],note};
  const match=s.query?units.find(r=>r[0].startsWith(s.query)):units[s.index];
  return {title:'UNIT LIST',lines:[...(s.query?['UNIT # '+s.query]:[]),...(match?[match[0],match[1]]:['NO SAMPLE MATCH'])],current:match?.[1]||'',unit:match?.[0],note};
}
export const trainer={
  id:'aiphone-gt-dmb-n',title:'Aiphone GT-DMB-N',category:'Access control',packId:'aiphone-access-control',
  image:'aiphone-gt-dm.webp',illustration:'aiphone-gt-dmb-n-training.svg',fascia:'aiphone-gtdmbn-directory',
  source:{title:'Aiphone GT Entrances & Guard Operation Manual',url:pdf},
  scope:'GT-DMB-N in the documented Unit List standby configuration. Scroll fictional entries or enter their sample unit number; cancel clears the practice view.',
  controls:[{id:'down',label:'Forward search'},{id:'up',label:'Back search'},...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:'Key '+i})),{id:'cancel',label:'Cancel'}],
  workflows:[
    {label:'Scroll the fictional Unit List',description:'From standby use the Up and Down search buttons to display a demo unit and label.',pdfPage:13,sourceUrl:pdf+'#page=13'},
    {label:'Find a unit by number, then cancel',description:'Enter the fictional unit number 205 on the practice keypad. Cancel takes you back to standby. No real directory or calling is available.',pdfPage:13,sourceUrl:pdf+'#page=13'},
  ],
  initialState,press,view,
};
