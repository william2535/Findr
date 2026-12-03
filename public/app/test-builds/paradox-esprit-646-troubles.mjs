const guide='https://www.paradox.com/Downloader/?T=URL&URL=/Documentation/Manuals/ARCHIVES_UserQuick/K6X6EU-10.pdf';
const faults=Object.freeze([{key:1,label:'Low battery'}, {key:3,label:'Earlier AC power fault'}].map(Object.freeze));
const initialState=()=>({screen:'standby'});
function press(s,key){
 if(key==='tbl'&&s.screen==='standby')return {...s,screen:'memory'};
 if(key==='2nd'&&s.screen==='memory')return {...s,screen:'current'};
 if(key==='return-practice'&&s.screen!=='standby')return initialState();
 return s;
}
function view(s){
 const title=s.screen==='standby'?'Ready · trouble present':s.screen==='memory'?'Trouble display · includes memory':'Trouble display · current';
 const visible=s.screen==='memory'?faults:s.screen==='current'?faults.slice(0,1):[];
 return {...s,title,lines:[title,...visible.map(f=>f.key+' · '+f.label)],visible,ac:true,ready:true,
  note:'Practice keypad. The orange AC lamp is on because power has been restored. The old AC event is still in sample memory; only sample low battery is current. The practice exit never erases anything.'};
}
export const trainer={
 id:'paradox-esprit-646-troubles',title:'Paradox Esprit 646',category:'Intruder',packId:'paradox-security',
 fascia:'paradox-esprit-646-troubles',image:'paradox-esprit-616-626-636-646.webp',illustration:'paradox-esprit-646-training.svg',
 source:{title:'Paradox Esprit keypad User’s Manual · K6X6EU-10',url:guide},
 scope:'Read fictional trouble lights on the 24-zone LED keypad. Compare remembered and current sample faults.',
 controls:[{id:'tbl',label:'TBL · trouble display'},{id:'2nd',label:'2ND · current troubles'},{id:'return-practice',label:'Exit practice view'}],
 workflows:[{label:'Compare remembered and current faults',description:'Tap TBL and read the illuminated 1 and 3 keys. Tap 2ND to see only the current sample trouble: key 1 stays lit and key 3 goes out.',pdfPage:19,sourceUrl:guide+'#page=19'}],
 initialState,press,view,
};
