const guide='https://www.tdsi.co.uk/wp-content/uploads/2021/09/UM0105.GB_GARDiS-User-Manual-_Semi_iss9.pdf';
const categories=Object.freeze(['Door','Id Point','ACU','User']);
const archive=Object.freeze([
 ['2026-12-03','15:18','ACU','ACU online','Demo Workshop controller'],
 ['2026-12-03','15:08','Door','Door closed','Sample Lobby'],
 ['2026-12-03','14:58','Id Point','Access granted','Sample Lobby reader'],
 ['2026-12-03','14:43','User','Practice sign-in','Sample operator'],
 ['2026-12-02','11:16','ACU','ACU online','Demo Workshop controller'],
 ['2026-12-02','10:52','Door','Door closed','Sample Store'],
].map(Object.freeze));
const baseline=()=>({types:categories,from:'2026-12-03',to:'2026-12-03',fromTime:'00:00',toTime:'23:59',term:'',keywords:[],ids:null});
const initialState=()=>({screen:'dashboard',...baseline()});
function press(s,key){
 if(key==='archive'&&s.screen==='dashboard')return {...s,screen:'archive'};
 if(key==='dashboard')return initialState();
 if(s.screen!=='archive')return s;
 const field=/^field:(term|from|to|fromTime|toTime):(.*)$/.exec(key);
 if(field){
  const [,name,raw]=field;
  let value=raw;
  if(name==='term') value=value.slice(0,36);
  else if(name==='from'||name==='to'){if(value&&!/^\d{4}-\d\d-\d\d$/.test(value))return s;}
  else if(value&&!/^\d\d:\d\d$/.test(value))return s;
  return {...s,[name]:value};
 }
 if(/^type-[0-3]$/.test(key)){
  const cat=categories[Number(key.slice(-1))];
  return {...s,types:s.types.includes(cat)?s.types.filter(x=>x!==cat):[...s.types,cat]};
 }
 if(key==='add-term'){
  const value=s.term.trim();
  return value&&s.keywords.length<3&&!s.keywords.includes(value)?{...s,keywords:[...s.keywords,value],term:''}:s;
 }
 if(/^remove-[0-2]$/.test(key))return {...s,keywords:s.keywords.filter((_,i)=>i!==Number(key.slice(-1)))};
 if(key==='clear-filters')return {...s,...baseline()};
 if(key==='get'){
  const min=(s.from||'0000-01-01')+'T'+(s.fromTime||'00:00');
  const max=(s.to||'9999-12-31')+'T'+(s.toTime||'23:59');
  const ids=archive.flatMap((r,i)=>{
   const dt=r[0]+'T'+r[1], value=r.slice(2).join(' ').toLowerCase();
   return s.types.includes(r[2])&&dt>=min&&dt<=max&&s.keywords.every(x=>value.includes(x.toLowerCase()))?[i]:[];
  });
  return {...s,ids};
 }
 return s;
}
function view(s){
 const title=s.screen==='archive'?'Archived events':'Dashboard';
 return {...s,title,lines:[title],categories,rows:s.ids?.map(i=>archive[i])??[],
 note:'Offline sample data only. Filters affect the training table after Get Events. This cannot follow real people, change a door or connect to GARDiS.'};
}
export const trainer={
 id:'tdsi-gardis-archived-events',title:'TDSi GARDiS · Archived Events',category:'Access control',packId:'tdsi-access-control',
 fascia:'tdsi-gardis-archived-events',image:'tdsi-gardis.webp',illustration:'tdsi-gardis-archive-training.svg',
 source:{title:'TDSi GARDiS User Manual · UM0105 Issue 9',url:guide},
 scope:'Use the Dashboard’s archive tab to filter fictional events by category, date, time, or keyword.',
 controls:[{id:'archive',label:'Archived events'},{id:'get',label:'Get events'},{id:'clear-filters',label:'Clear filters'},{id:'dashboard',label:'Dashboard'},{id:'add-term',label:'Add keyword'},...categories.map((x,i)=>({id:'type-'+i,label:x}))],
 workflows:[{label:'Find an archived sample event',description:'Open Archived events. Choose event types, add a keyword such as Lobby if useful, then press Get events. Clear filters returns to the demonstration defaults.',pdfPage:11,sourceUrl:guide+'#page=11'}],initialState,press,view,
};
