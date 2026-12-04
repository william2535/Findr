const guide='https://support.saltosystems.com/space/user-guide/operator/monitoring/audit-trail/';
const keys=['date','operation','source','person'];
const defaults=Object.freeze({from:'2026-11-28',to:'2026-12-04',operation:'',source:'',person:''});
const ops=['Door opened (key)','Access denied','Door closed','Communication with the reader reestablished'];
const events=Object.freeze([
 ['2026-12-04','14:42',ops[2],'Workshop',''],
 ['2026-12-04','14:39',ops[0],'Workshop','Sample engineer'],
 ['2026-12-04','12:05',ops[1],'Workshop','Example visitor'],
 ['2026-12-03','15:31',ops[0],'Reception','Example visitor'],
 ['2026-12-03','15:11',ops[2],'Reception',''],
 ['2026-12-02','08:02',ops[3],'Demo CU4000','Sample operator'],
 ['2026-12-01','07:46',ops[0],'Test Store','Sample engineer'],
 ['2026-11-27','17:21',ops[0],'Workshop','Sample engineer'],
].map(Object.freeze));
const initialState=()=>({screen:'monitoring',editing:null,applied:{...defaults},draft:{...defaults}});
function press(s,key,data){
 if(s.screen==='monitoring')return key==='audit-trail'?{...s,screen:'audit'}:s;
 if(key.startsWith('filter-')&&keys.includes(key.slice(7)))return {...s,editing:key.slice(7),draft:{...s.applied}};
 if(key==='cancel')return s.editing?{...s,editing:null,draft:{...s.applied}}:s;
 if(key.startsWith('remove-')&&keys.slice(1).includes(key.slice(7))){
  const applied={...s.applied,[key.slice(7)]:''};
  return {...s,applied,editing:null,draft:{...applied}};
 }
 if(key==='set'&&s.editing&&data){
  const allowed=s.editing==='date'?['from','to']:[s.editing];
  const {field,value}=data;
  if(allowed.includes(field)&&typeof value==='string'){
   if(field==='operation'&&value&&!ops.includes(value))return s;
   if((field==='from'||field==='to')&&!/^\d{4}-\d{2}-\d{2}$/.test(value))return s;
   return {...s,draft:{...s.draft,[field]:value.trim().slice(0,45)}};
  }
 }
 if(key==='search'&&s.editing&&s.draft.from<=s.draft.to)return {...s,applied:{...s.draft},editing:null};
 return s;
}
const contains=(hay,term)=>hay.toLowerCase().includes(term.toLowerCase());
function view(s){
 const f=s.applied;
 const rows=s.screen==='audit'?events.filter(([d,,op,src,person])=>d>=f.from&&d<=f.to&&(!f.operation||f.operation===op)&&contains(src,f.source)&&contains(person,f.person)):[];
 const title=s.screen==='audit'?'Audit trail':'Monitoring';
 return {...s,title,rows,ops,lines:[title],note:'Only the sample audit filters respond. No account, live controller, real names, door control, export or purge.'};
}
export const trainer={
 id:'salto-space-cu4000-audit',title:'Salto Space (CU4000)',category:'Access control',packId:'salto-access-control',
 fascia:'salto-space-cu4000-audit',image:'salto-cu4000.webp',illustration:'salto-space-audit-training.svg',
 source:{title:'Salto Support · Audit trail in Space',url:guide},
 scope:'Practise the Salto Space companion interface for sample CU4000 doors; the controller itself has no such screen.',
 controls:[{id:'audit-trail',label:'Audit trail'},{id:'filter-source',label:'Filter Source'},{id:'filter-operation',label:'Filter Operation'},{id:'filter-date',label:'Filter Date/Time'},{id:'filter-person',label:'Filter Cardholder/Operator'}],
 workflows:[{label:'Filter the sample audit trail',description:'Open Audit trail from Monitoring. Use Source’s funnel to look for Workshop, then add an Operation filter. Remove a green filter with its × button.',sourceSection:'Filtering audit trail data',sourceUrl:guide+'#filtering-audit-trail-data'}],
 initialState,press,view,
};
