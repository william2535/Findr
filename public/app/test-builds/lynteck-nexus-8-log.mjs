const guide='https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Nexus%20Engineer%20Manual.pdf';
const rows=Object.freeze([
 Object.freeze(['PF','Sample mains power fail']),Object.freeze(['Po','Sample system power on']),
 Object.freeze(['A2','Sample alarm on zone 2']),Object.freeze(['U1','Sample system unset']),
]);
const initialState=()=>({screen:'menu',index:0,showIndex:true});
function press(s,key){
 if(s.screen==='menu')return key==='yes'?{...s,screen:'history'}:s;
 if(key==='escape')return initialState();
 if(key==='tick')return {...s,showIndex:!s.showIndex};
 if(key==='yes'&&s.index<rows.length-1)return {...s,index:s.index+1,showIndex:true};
 return s;
}
function view(s){
 if(s.screen==='menu')return {...s,title:'Log',lines:['Lo'],note:'This practice starts at the selected log menu. Press YES.'};
 const [code,meaning]=rows[s.index],index=String(s.index+1).padStart(2,'0');
 return {...s,title:'Event history',lines:[s.showIndex?index:code],indexLabel:index,code,meaning,
  note:'Two-character display alternates between the sample entry number and code. YES advances; 0 / Escape returns.'};
}
export const trainer={
 id:'lynteck-nexus-8-log',title:'Lynteck Nexus 8',category:'Intruder',packId:'lynteck-security',
 fascia:'lynteck-nexus-8-log',image:'lynteck-nexus-8-keypad.webp',illustration:'lynteck-nexus8-led-training.svg',
 source:{title:'Lynteck Nexus 8 engineer manual · LY68-030-68',url:guide},
 scope:'Inspect the numbered entries and two-character codes in a fictional local log. Only YES and Escape respond.',
 controls:[{id:'yes',label:'YES'},{id:'escape',label:'0 / Escape'}],
 workflows:[{label:'Read the selected Lo menu',description:'Press YES to open a sample entry. Watch the two-character display switch between its number and code. Press YES for the next entry or 0 / Escape to return.',pdfPage:9,sourceUrl:guide+'#page=9'}],
 initialState,press,view,
};
