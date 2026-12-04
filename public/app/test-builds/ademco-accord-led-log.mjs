const guide='https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/Ademco%20Accord%20Installation%20.pdf';
const records=Object.freeze([3,3,1,7,2,2,5,4,8,3,1,4,5,5,7,2]);
const initialState=()=>({screen:'ready',index:-1});
function press(s,key){
 if(key==='0'&&s.screen!=='history')return {screen:'history',index:0};
 if(key==='tick'&&s.screen==='history')return s.index+1<records.length?{screen:'history',index:s.index+1}:{screen:'done',index:records.length};
 return s;
}
function view(s){
 const zone=records[s.index]??null;
 const title=s.screen==='ready'?'Zone log':s.screen==='history'?'Sample zone history':'End of sample log';
 const pulse=s.screen==='history'?1:s.screen==='done'?2:0;
 return {...s,title,zone,pulse,total:records.length,lines:[title,zone?`Zone ${zone} · ${s.index+1}/${records.length}`:pulse===2?'Two confirmation beeps (shown visually)':'0 Log starts playback'],note:'A sample User session is already open. The keypad advances newest-first. Lights and on-screen pulse marks represent the beeps, so the exercise works without sound.'};
}
export const trainer={
 id:'ademco-accord-led-log',title:'Ademco Accord (LED keypad)',category:'Intruder',packId:'ademco-security',
 fascia:'ademco-accord-led-log',image:'ademco-accord.webp',illustration:'ademco-accord-led-training.svg',
 source:{title:'Ademco Microtech Accord installation · II1-1200 Issue B',url:guide},
 scope:'Play the last 16 fictional activations from the original Accord keypad. Notice how an immediately repeated zone leaves the same LED lit for the next beep.',
 controls:[{id:'0',label:'0 · Log'}],
 workflows:[{label:'Recognise repeat zone activations',description:'Press 0 Log. Follow the LEDs from newest to oldest; the first example zone appears twice in succession. Two pulse marks show playback is complete.',pdfPage:9,sourceUrl:guide+'#page=9'}],
 initialState,press,view,
};
