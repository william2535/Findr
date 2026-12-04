const guide='https://www.ukwatchsecurity.co.uk/engineer-manuals/Manuals/FireTrax%20Manual%20and%20Log%20Book.pdf';
const zones=Array.from({length:8},(_,i)=>i+1);
const groups=Object.freeze({
 status:Object.freeze([['power','Power','green'],['access','Access','amber'],['general-fault','General Fault','amber'],['repeater','Repeater','amber'],['aux','Auxiliary Supply','amber'],['supply','Power Supply','amber'],['system','System Fault','amber']]),
 fire:Object.freeze([['fire','Fire','red'],...zones.map(n=>['fire-'+n,'Zone '+n+' Fire','red'])]),
 fault:Object.freeze([['test','Test','amber'],...zones.map(n=>['fault-'+n,'Zone '+n+' Status','amber'])]),
 sub:Object.freeze([['disabled','Disabled','amber'],['earth','Earth','amber'],['alarm','Alarm','amber'],['output-fault','Fire Output Fault','amber']]),
 output:Object.freeze([['fire-output','Fire Output','red']]),
});
const examples=Object.freeze({
 normal:Object.freeze({title:'Normal',lit:['power'],description:'Power is the only lit indicator.'}),
 zone:Object.freeze({title:'Sample Zone 3 fault',lit:['power','general-fault','fault-3'],description:'General Fault and Zone 3 Status are highlighted.'}),
 repeater:Object.freeze({title:'Sample repeater fault',lit:['power','general-fault','repeater'],description:'General Fault and Repeater are highlighted.'}),
});
const initialState=()=>({example:'normal',testing:false});
function press(s,key){
 if(key==='test-lamps')return s.testing?s:{...s,testing:true};
 if(key==='complete')return s.testing?{...s,testing:false}:s;
 if(!s.testing&&key.startsWith('example-')&&Object.hasOwn(examples,key.slice(8)))return {example:key.slice(8),testing:false};
 return s;
}
function view(s){
 const base=examples[s.example];
 const title=s.testing?'Lamp test':base.title;
 const lit=s.testing?Object.values(groups).flat().map(x=>x[0]):base.lit;
 const description=s.testing?'All fascia LEDs are lit. The panel buzzer is shown as a silent cue.':base.description;
 return {...s,title,lines:[title],lit,description,groups,examples,note:'General User practice, Level 1. The Test/Toggle/2 button runs a visual-only lamp preview, not a walk test or external sounder test.'};
}
export const trainer={
 id:'ventcroft-firetrax-p8-lamps',title:'Ventcroft FireTrax Professional VFT-P8',category:'Fire',packId:'ventcroft-fire',
 fascia:'ventcroft-firetrax-p8-lamps',image:'ventcroft-firetrax-professional.webp',illustration:'ventcroft-firetrax-p8-training.svg',
 source:{title:'Ventcroft FireTrax Professional guide VI53.1',url:guide},
 scope:'Check the eight-zone front panel, compare two fictional fault snapshots and run the Level 1 diagnostic lamp preview.',
 controls:[{id:'test-lamps',label:'Test / Toggle / 2'},{id:'example-normal',label:'Normal'},{id:'example-zone',label:'Sample Zone 3 fault'},{id:'example-repeater',label:'Sample repeater fault'}],
 workflows:[{label:'Compare a fault snapshot with the lamp preview',description:'Load a sample fault. Press Test / Toggle / 2 to light all LEDs, then watch the sample status return. This is a lamp test, not a walk test.',pdfPage:9,sourceUrl:guide+'#page=9'}],
 initialState,press,view,
};
