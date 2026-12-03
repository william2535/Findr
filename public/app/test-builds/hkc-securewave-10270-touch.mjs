// SecureWave SW-10270 with RKP-Touch (white). Local read-only practice logs.
const source='https://www.hkcsecurity.com/gb/en/documents/alarm-user-/SW-10270%20User%20Manual.pdf';
const records=Object.freeze({
 user:Object.freeze([{title:'Demo supply restored',when:'14 Sep · 10:24'},{title:'Demo supply fault',when:'14 Sep · 10:08'}]),
 manager:Object.freeze([{title:'Demo supply restored',when:'14 Sep · 10:24'},{title:'Demo supply fault',when:'14 Sep · 10:08'},{title:'Demo maintenance note',when:'12 Sep · 15:52'}]),
});
const initialState=()=>({role:'user',screen:'user-menu',row:0});
const start=role=>({role,screen:role==='manager'?'date':'user-menu',row:0});
function press(s,k){
 if(k==='practice-role:user'||k==='practice-role:manager')return start(k.slice(14));
 if(k==='quit')return start(s.role);
 if(k==='next'&&s.role==='manager'&&s.screen==='date')return {...s,screen:'manager-menu'};
 if(k==='prev'&&s.role==='manager'&&s.screen==='manager-menu')return {...s,screen:'date'};
 if(k==='yes'&&(s.screen==='user-menu'||s.screen==='manager-menu'))return {...s,screen:'log',row:0};
 if(s.screen==='log'&&(k==='older'||k==='newer'))return {...s,row:Math.max(0,Math.min(records[s.role].length-1,s.row+(k==='older'?1:-1)))};
 return s;
}
function view(s){
 const inLog=s.screen==='log', item=records[s.role][s.row];
 const title=inLog?item.title:{'user-menu':'View User Log ?',date:'Set Date & Time','manager-menu':'View Eng. Log ?'}[s.screen];
 return {title,lines:inLog?[title,item.when]:[title],...s,inLog,max:records[s.role].length,
 note:'This read-only sample begins inside the chosen practice menu. The sample browse buttons beneath the keypad are FINDR controls, not firmware keys.'};
}
export const trainer={
 id:'hkc-securewave-10270-touch',title:'HKC SecureWave SW-10270 · Touch keypad',category:'Intruder',packId:'hkc-security',
 image:'hkc-securewave-10270-touch.webp',illustration:'hkc-securewave-10270-touch-training.svg',fascia:'hkc-10270-touch-log',
 source:{title:'HKC SW-10270 Touch User Manual · UK & Ireland, October 2025',url:source},
 scope:'Use the white touch keypad to open the fictional User Log or the Manager-only engineer log. No access code or equipment control is required.',
 roles:[{id:'user',label:'User'},{id:'manager',label:'Manager'}],
 controls:[
  {id:'next',label:'# NEXT'},{id:'prev',label:'* PREV'},{id:'yes',label:'REC YES'},{id:'quit',label:'PLAY QUIT'},
  {id:'older',label:'Older sample entry',demo:true},{id:'newer',label:'Newer sample entry',demo:true},
 ],
 workflows:[
  {label:'Read the User Log',description:'Choose User mode and press REC YES at View User Log. Browse the fictional records below the keypad.',pdfPage:11,sourceUrl:source+'#page=11'},
  {label:'Open the Manager-only history',description:'Choose Manager mode. Press # NEXT, then REC YES at View Eng. Log. The date setting is not editable in this demo.',pdfPage:12,sourceUrl:source+'#page=12'},
 ],
 initialState,press,view,
};
