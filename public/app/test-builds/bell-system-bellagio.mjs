// Bellagio video entrance panel: call selection in a fictional building, no access functions.
const source='https://cdn.adiglobaldistribution.co.uk/pim/Original/10111/BGP-VIDEO-F_PR_User-Manual.pdf';
const initialState=()=>({screen:'idle',number:'',destination:''});
function press(s,k){
 if(k==='cancel')return initialState();
 if(s.screen==='calling')return s;
 if(k==='reception')return {...s,screen:'calling',destination:'Sample reception',number:''};
 if(k==='bell'&&s.number)return s.number==='27'?{...s,screen:'calling',destination:'Sample flat 27'}:{...s,screen:'unlisted'};
 const digit=/^digit-([0-9])$/.exec(k)?.[1];
 if(digit!==undefined)return {screen:'entry',number:(s.screen==='unlisted'?digit:s.number+digit).slice(0,2),destination:''};
 return s;
}
function view(s){
 const title={idle:'To call',entry:'Enter number',calling:'Calling',unlisted:'No sample flat'}[s.screen];
 return {title,lines:[title],...s,note:'This exercise rings no actual contact. Flat 27 and reception are invented; access, privacy, wiring and door release are not simulated.'};
}
export const trainer={
 id:'bell-system-bellagio',title:'Bell System Bellagio BGP-VIDEO',category:'Access control',packId:'bell-system-access-control',
 image:'bell-system-bellagio.webp',illustration:'bell-system-bellagio-training.svg',fascia:'bellagio-video-call',
 source:{title:'Bell System Bellagio Digital Video Door Entry · PD–280 Issue 2A',url:source},
 scope:'Practise calling a fictional flat or reception on the surface-mount Bellagio video entrance panel. There are no access codes, lock actions or live calls.',
 controls:[
  ...Array.from({length:10},(_,i)=>({id:'digit-'+i,label:String(i)})),
  {id:'bell',label:'Call'},{id:'cancel',label:'Cancel'},{id:'reception',label:'Reception'},
 ],
 workflows:[
  {label:'Call the sample flat',description:'Enter the demo flat number 27 and press the bell button. The displayed call is a local simulation only.',pdfPage:18,sourceUrl:source+'#page=18'},
  {label:'Cancel or call sample reception',description:'Cancel clears the training call. The reception button calls the fictional reception directly; this exercise represents an installation with reception and call cancellation enabled.',pdfPage:26,sourceUrl:source+'#page=26'},
 ],
 initialState,press,view,
};
