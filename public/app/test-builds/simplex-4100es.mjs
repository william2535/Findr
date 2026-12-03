// Simplex 4100ES with the Color ES Touch Screen Display (not 2x40, InfoAlarm or 4100ESi).
const manual='https://docs.johnsoncontrols.com/simplex/api/khub/documents/723gdjWYGR5tKw5alWoHcg/content';
const labels=['FIRE','PRI2','SUPV','TRBL'];
const menu=['System Info','Panel Setup','Alarm Log','Trouble Log','Search','Diagnostics','User Access Level','Lamp Test','Report Menu'];
const events=Object.freeze([
  Object.freeze({name:'Demo west hall',kind:'TRBL',detail:'Sample detector trouble',time:'10:03'}),
  Object.freeze({name:'Demo workshop',kind:'TRBL',detail:'Sample auxiliary supply trouble',time:'10:08'}),
  Object.freeze({name:'Demo annex',kind:'SUPV',detail:'Sample supervisory event',time:'10:11'}),
]);
const init=()=>({sample:false,screen:'home',active:0,note:''});
function press(s,k){
  if(k==='demo-normal')return init();
  if(k==='demo-events')return {...init(),sample:true,screen:'activity'};
  if(k==='menu')return {...s,screen:'menu',note:''};
  if(k==='home')return {...s,screen:s.sample?'activity':'home',note:''};
  if(/^reference-[0-8]$/.test(k)&&s.screen==='menu'){
    const active=Number(k.at(-1));
    return {...s,active,note:menu[active]+' is a reference label. The exact screen and controls are not enabled.'};
  }
  return s;
}
function view(s){
  const rows=s.sample?events:[];
  const counters=labels.map(label=>[label,rows.filter(x=>x.kind===label).length]);
  const title=s.screen==='menu'?'Main Menu':s.sample?'Sample activity':'System is Normal';
  const lines=s.screen==='menu'?menu:s.sample?rows.map(x=>x.time+' · '+x.kind+' · '+x.name):['System is Normal','10:12 · Demo clock'];
  return {title,lines,menu:s.screen==='menu',selectedRow:s.screen==='menu'?s.active:undefined,
    current:s.screen==='menu'?menu[s.active]:'',counters,sample:s.sample,rows,
    note:s.note||'Fictional practice display anchored to the illustrated color touchscreen. Acknowledgement, alarm controls and panel settings never operate.'};
}
export const trainer={
  id:'simplex-4100es',title:'Simplex 4100ES · Color ES touchscreen',category:'Fire',packId:'simplex-fire',
  fascia:'simplex-4100es-touch',image:'simplex-4100es.webp',
  source:{title:'Simplex 4100ES basic panel datasheet · S4100-1031 Rev. 22',url:manual},
  scope:'Recognise the color ES Touch Screen Display and compare normal and fictional event counts. Main Menu labels are recognition only; not the 2×40 text display, InfoAlarm, or 4100ESi.',
  controls:[
    {id:'demo-normal',label:'Show normal status',demo:true},
    {id:'demo-events',label:'Show fictional trouble and supervisory events',demo:true},
    {id:'home',label:'Home'},
    {id:'menu',label:'Menu'},
    ...menu.map((name,i)=>({id:'reference-'+i,label:name+' (reference only)'})),
  ],
  workflows:[
    {label:'Recognise the exact color display',description:'Identify the status area, four event counters, and Home and Menu controls on the color display. Other 4100ES interfaces differ.',pdfPage:10},
    {label:'Read fictional event counts',description:'Compare the sample categories and the highlighted trouble and supervisory indications. The exercise never acknowledges events.',pdfPage:11},
    {label:'Identify Main Menu labels',description:'Open the illustrated menu and recognise the separate Alarm Log and Trouble Log labels. Their actual deeper screens are not reconstructed.',pdfPage:10},
  ],
  initialState:init,press,view,
};
