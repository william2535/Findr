// JUNIOR V4 software 3.07 reference. Offline fictional Historic Log only.
const manual='https://globalfire-equipment.com/wp-content/uploads/2022/08/JUNIOR-V4-MANUAL.pdf';
const maintenance='https://globalfire-equipment.com/wp-content/uploads/2022/09/JUNIOR-V4_maintenancemanual_en.pdf#page=18';
const roles=Object.freeze([{id:'status',label:'Status only'},{id:'log-user',label:'User · Historic Log permitted'}]);
const rows=Object.freeze([
  Object.freeze(['Demo fault cleared','Sample corridor · Zone 02','03 Dec 2026 · 10:35']),
  Object.freeze(['Demo supply fault','Sample controller only','03 Dec 2026 · 10:18']),
  Object.freeze(['Demo event status','Sample west room · Zone 05','03 Dec 2026 · 09:52']),
]);
const init=(role='status')=>({role,screen:role==='log-user'?'menu':'status',event:0,selected:null,sample:false});
const visible=(s,k)=>/^demo-entry-[1-3]$/.test(k)?s.screen==='help'||s.screen==='record':true;
function press(s,k){
  const role=roles.find(x=>k==='practice-role:'+x.id);
  if(role)return init(role.id);
  if(k==='demo-status'||k==='demo-trouble')return {...init(),sample:k==='demo-trouble'};
  if(s.role!=='log-user')return s;
  if(k==='back'){
    const previous={main:'menu',help:'main',record:'help'}[s.screen];
    return previous?{...s,screen:previous,selected:null}:s;
  }
  if(/^demo-entry-[1-3]$/.test(k)&&visible(s,k))return {...s,screen:'help',selected:Number(k.at(-1))-1};
  if(k!=='enter')return s;
  if(s.screen==='menu')return {...s,screen:'main'};
  if(s.screen==='main')return {...s,screen:'help'};
  if(s.screen==='help'&&s.selected!==null)return {...s,screen:'record',event:s.selected};
  return s;
}
function view(s){
  const note='Fictional sample only. The training role has Historic Log permission enabled; choosing that role does not enter a real panel.';
  if(s.screen==='menu')return {title:'User functions',lines:['1 Review Historic Log'],selectedRow:0,current:'1 Review Historic Log',note};
  if(s.screen==='main')return {title:'Review Historic Log',lines:['1-1 Display Historic Log'],selectedRow:0,current:'1-1 Display Historic Log',note};
  if(s.screen==='help')return {title:'Display Historic Log',lines:['Choose a sample entry',s.selected===null?'No entry selected':'Entry '+(s.selected+1)+' selected', 'Enter to read'],selectedRow:1,current:s.selected===null?'No entry selected':'Entry '+(s.selected+1),note:'The panel documents finding an entry by number and then pressing Enter. The external sample-entry buttons avoid claiming a physical number-entry sequence.'};
  if(s.screen==='record')return {title:'Historic Log · Entry '+(s.event+1),lines:rows[s.event],selectedRow:0,current:rows[s.event][0],note};
  return {title:s.sample?'Sample fault status':'System On',lines:s.sample?['General fault · fictional','Sample controller only']:['System On','Demo panel · Read only'],note};
}
export const trainer={
  id:'global-fire-junior-v4',title:'Global Fire Equipment JUNIOR V4',category:'Fire',packId:'global-fire-equipment-fire',
  image:'global-fire-junior-v4.webp',fascia:'gfe-junior-v4-lcd',
  source:{title:'Global Fire Equipment JUNIOR V4 manual · software 3.07',url:manual},
  scope:'Original JUNIOR V4 panel with a green four-line display. Read only fictional Historic Log records; permission is simulated, not default user access.',
  roles,controlAvailable:visible,
  controls:[{id:'enter',label:'Enter'},{id:'back',label:'Escape'},
    {id:'demo-status',label:'Show normal sample',demo:true},{id:'demo-trouble',label:'Show sample fault',demo:true},
    ...[1,2,3].map(n=>({id:'demo-entry-'+n,label:'Choose sample entry '+n,demo:true}))],
  workflows:[
    {label:'Open the Historic Log in a permission-limited user mode',description:'Use the training role labelled Historic Log permitted. It represents the permission the panel manual says is not granted by default.',pdfPage:18,sourceUrl:maintenance},
    {label:'Read sample entry number 2',description:'Open Review Historic Log then Display Historic Log. Select sample entry 2 and press Enter. Escape returns to the entry selector.',pdfPage:41},
  ],
  initialState:init,press,view,
};
