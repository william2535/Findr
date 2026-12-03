// Visonic PowerMaxPro integrated keypad. Local read-only trouble review.
const pdf='https://docs.johnsoncontrols.com/visonic/api/khub/documents/_PbOIWrwBGz6MSci6Io65w/content';
const troubles=Object.freeze([
 Object.freeze({code:'Z09 LOW BATT',name:'DEMO STUDY'}),
 Object.freeze({code:'Z16 LOW BATT',name:'DEMO LANDING'}),
]);
const initialState=()=>({fixture:'normal',index:-2});
function press(s,key){
 if(key==='demo-trouble')return {fixture:'trouble',index:-2};
 if(key==='demo-normal')return initialState();
 if(key==='info'&&s.fixture==='trouble')return {...s,index:s.index>=troubles.length-1?-2:s.index+1};
 return s;
}
function view(s){
 const base=s.fixture==='trouble'&&s.index===-2?'READY TRBL':'READY 10:45',issue=troubles[s.index];
 const indicators=[
  {label:'Armed',active:false,color:'red'},
  {label:'Trouble',active:s.fixture==='trouble',color:'amber'},
  {label:'Chime',active:false,color:'green'},
  {label:'Power',active:true,color:'green'},
 ];
 return {title:issue?.code??base,lines:issue?[issue.code,issue.name]:[base],issue,active:s.fixture==='trouble',indicators,record:issue?s.index+1:0,
 note:'Read-only local example. The panel alternates the code and zone name; they are shown together here for readability. i OK never clears a sample trouble.'};
}
export const trainer={
 id:'visonic-powermax-pro',title:'Visonic PowerMax Pro',category:'Intruder',packId:'visonic-security',
 image:'visonic-powermax-pro.webp',illustration:'visonic-powermax-pro-training.svg',fascia:'visonic-powermax-pro-troubles',
 source:{title:'Johnson Controls / Visonic PowerMaxPro User Guide · D-302542',url:pdf},
 scope:'Recognise the amber Trouble lamp and press i OK to read fictional low-battery records on the integrated PowerMax Pro panel. This uses a single-partition display.',
 controls:[{id:'info',label:'i OK'},{id:'demo-normal',label:'Normal sample',demo:true},{id:'demo-trouble',label:'Trouble sample',demo:true}],
 workflows:[
  {label:'Identify a trouble',description:'Choose Trouble sample. READY TRBL and the steady amber Trouble indicator identify the fictional trouble state.',pdfPage:19,sourceUrl:pdf+'#page=19'},
  {label:'Review both sample records',description:'Press i OK repeatedly to see each sample zone code and name. After the last record the screen returns to its status prompt.',pdfPage:20,sourceUrl:pdf+'#page=20'},
 ],
 initialState,press,view,
};
