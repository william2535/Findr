// Nittan Evolution 1 read-only User menu excerpt. Events are fictional, not current panel controls.
const pdf='https://nittan.co.uk/products/wp-content/uploads/2024/07/Nittan-Evolution-1-Install-Manual-Iss8_web.pdf';
const entries=Object.freeze([
 {id:'001',category:'fault',label:'Sample detector service warning',site:'Demo training room · Zone 2',time:'08:22'},
 {id:'002',category:'alarm',label:'Sample historical alarm',site:'Demo practice lobby · Zone 1',time:'09:15'},
 {id:'003',category:'test',label:'Sample historical test record',site:'Demo equipment room · Zone 3',time:'10:06'},
 {id:'004',category:'fault',label:'Sample supervision warning',site:'Demo control panel',time:'10:42'},
].map(Object.freeze));
const initialState=()=>({role:'observer',page:'idle',selected:0});
function press(s,k){
 if(k==='practice-role:observer')return initialState();
 if(k==='practice-role:user')return {role:'user',page:'user',selected:0};
 if(s.role!=='user')return s;
 if(k==='log'&&s.page==='user')return {...s,page:'log',selected:0};
 if(k==='back'&&s.page==='log')return {...s,page:'user'};
 if(s.page==='log'&&(k==='up'||k==='down')){
  const selected=Math.max(0,Math.min(entries.length-1,s.selected+(k==='down'?1:-1)));
  return selected===s.selected?s:{...s,selected};
 }
 return s;
}
function view(s){
 const title={idle:'Evolution 1',user:'User menu',log:'Event log'}[s.page];
 const list=s.page==='log'?entries.map(x=>({...x})):[];
 return {title,lines:s.page==='idle'?['Select Full user practice to read the sample log.']:s.page==='user'?['Log']:list.map(x=>x.label),list,current:list[s.selected]?.label||'',note:'Read-only fictional records. A historical test entry is not a live test. This practice has no login, write actions, outputs, or connected equipment.'};
}
export const trainer={
 id:'nittan-evolution-1',title:'Nittan Evolution 1',category:'Fire',packId:'nittan-fire',image:'nittan-evolution1.webp',fascia:'nittan-evo1-user-log',
 source:{title:'Nittan Evolution 1 Manual · NEU-229-7-1 Issue 8',url:pdf},
 scope:'Full user (Level 2b) read-only Event log. Recognise yellow fault, red alarm, and green test-history entries without operating real equipment.',
 roles:[{id:'observer',label:'Observer'},{id:'user',label:'Full user (Level 2b)'}],
 controls:[{id:'log',label:'Log'},{id:'up',label:'Previous sample event'},{id:'down',label:'Next sample event'},{id:'back',label:'Back'}],
 workflows:[
  {label:'Read a sample event history',description:'Choose Full user practice and open Log. The colours identify fault, alarm and historical test entries; they never start an action.',pdfPage:76,sourceUrl:pdf+'#page=77'},
  {label:'Leave practice without changing events',description:'Back returns to the example User menu. Switching to Observer closes the log.',pdfPage:52,sourceUrl:pdf+'#page=53'},
 ],
 initialState,press,view,
};
