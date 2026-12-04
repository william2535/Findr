const guide='https://napcosecurity.com/media/pdfs/A792-FireLink-Cloud-Program.pdf';
const records=Object.freeze([
 ['15:14','Dec 03','AC restored','Practice supply','—','restore'],
 ['15:03','Dec 03','AC trouble','Practice supply','—','trouble'],
 ['14:35','Dec 03','Supervisory restore','Training monitor','04','restore'],
 ['14:28','Dec 03','Supervisory event','Training monitor','04','review'],
 ['14:04','Dec 03','Device trouble','Demo lobby','02','trouble'],
 ['13:58','Dec 03','Panel online','Sample panel','—','normal'],
 ['13:31','Dec 03','Input restored','Sample module','03','restore'],
 ['13:22','Dec 03','Input trouble','Sample module','03','trouble'],
].map(Object.freeze));
const initialState=()=>({screen:'home',mode:'latest'});
function press(s,key){
 if(s.screen==='home')return key==='history'?{...s,screen:'history'}:s;
 if(key==='back')return initialState();
 if(key==='full'&&s.mode!=='full')return {...s,mode:'full'};
 if(key==='latest'&&s.mode!=='latest')return {...s,mode:'latest'};
 return s;
}
function view(s){
 const title=s.screen==='home'?'FireLink System Settings':'Panel Event History';
 return {...s,title,lines:[title],rows:s.screen==='home'?[]:s.mode==='full'?records:records.slice(0,3),
  note:'Fictional logs bundled with the training page. Get Latest and Get Full only change which local examples are visible. No panel, account, data transfer, reset or cloud connection.'};
}
export const trainer={
 id:'napco-firelink-event-history',title:'Napco FireLink FACP · Event History',category:'Fire',packId:'napco-fire',
 fascia:'napco-firelink-event-history',image:'napco-firelink.webp',illustration:'napco-firelink-history-training.svg',
 source:{title:'NAPCO FireLink Cloud Programming · A792',url:guide},
 scope:'View recent or full sample events in a training version of the FireLink portal; no cloud account needed.',
 controls:[{id:'history',label:'Panel Event History'},{id:'full',label:'Get Full sample history'},{id:'latest',label:'Get Latest sample events'},{id:'back',label:'Return'}],
 workflows:[{label:'Compare recent and full sample events',description:'Open Panel Event History and use Get Full or Get Latest to change the scope of the fictional log.',pdfPage:1,sourceUrl:guide+'#page=1'}],initialState,press,view,
};
