const guide='https://staticpro.comelitgroup.com/storage/2026/02/52704/mt-full-ut9270-4ed-rev1-en-ia.pdf';
const names=Object.freeze(['Rowan Alder','Robin Beck','Tara Birch','Lena Vale','Ellis Wren']);
const initialState=()=>({screen:'search',query:'',calling:null});
const results=(q)=>q?names.filter(n=>n.toLowerCase().split(' ').some(v=>v.startsWith(q.toLowerCase()))):[];
function press(s,key){
  if(s.screen==='call')return key==='cancel'?{...s,screen:'search',calling:null}:s;
  if(/^letter-[A-Z]$/.test(key)&&s.query.length<16)return {...s,query:s.query+key.slice(-1)};
  if(key==='backspace'&&s.query)return {...s,query:s.query.slice(0,-1)};
  const match=/^visitor-([0-4])$/.exec(key);
  if(match&&results(s.query).includes(names[Number(match[1])]))return {...s,screen:'call',calling:names[Number(match[1])]};
  return s;
}
function view(s){
  const rows=results(s.query).map(name=>({id:'visitor-'+names.indexOf(name),name}));
  const title=s.screen==='call'?'Calling…':s.query?(rows.length?'Search results':'No matches'):'Search name';
  return {...s,title,lines:[title],rows,note:'Fictional address book. This practice call stays on your screen; no visitor, building, door controls or equipment is connected.'};
}
export const trainer={
 id:'comelit-ultra-ut9270-directory',title:'Comelit Ultra UT9270',category:'Access control',packId:'comelit-access-control',
 fascia:'comelit-ultra-ut9270-directory',image:'comelit-ultra.webp',illustration:'comelit-ut9270-training.svg',
 source:{title:'Comelit UT9270 Complete Technical Manual',url:guide},
 scope:'Use the pictured touchscreen keyboard to find a name, make a fictional call and cancel it.',
 controls:[...Array.from('QWERTYUIOPASDFGHJKLZXCVBNM',c=>({id:'letter-'+c,label:c})),{id:'backspace',label:'Backspace'},...names.map((n,i)=>({id:'visitor-'+i,label:'Call '+n})),{id:'cancel',label:'Cancel sample call'}],
 workflows:[{label:'Find a name and cancel a sample call',description:'Type R then O. Choose one of the fictional matching names by tapping its bell. The red handset cancels and returns to the search.',pdfPage:19,sourceUrl:guide+'#page=19'}],
 initialState,press,view,
};
