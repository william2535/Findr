// Duonet original control panel only. No hardware control, configuration or access simulation.
const url='https://my.fike.com/_fike_docs/Fire_Detection/Control_Panels/EN_Panels_FST/Duonet_and_Quadnet/Manuals/DN_UserGuide_V2V3_26-0810-5.pdf';
const sceneKeys=new Set(['normal','zone-fire','loop-fault','mains-fault','battery-fault','event-log']);
const events=[
  ['18 Nov 2026 · 14:36','Loop fault · Sample loop 1'],
  ['17 Nov 2026 · 10:15','Fire event · Zone 7 · Sample office'],
  ['16 Nov 2026 · 09:12','Power fault · Sample mains supply'],
];
const lamps=[['FIRE','red'],['FAULT','yellow'],['POWER','green'],['Zone 7','red'],['LOOP','yellow'],['POWER FAULT','yellow']];
const initialState=()=>({scene:'normal',cursor:0});
function press(state,key){
  if(sceneKeys.has(key))return {scene:key,cursor:0};
  if(state?.scene!=='event-log'||!['up','down'].includes(key))return state;
  const cursor=Math.min(events.length-1,Math.max(0,state.cursor+(key==='down'?1:-1)));
  return cursor===state.cursor?state:{...state,cursor};
}
function status(title,lines,active,flashing=[]){
  return {
    title,lines,
    indicators:lamps.map(([label,color])=>({label,color,active:active.includes(label),...(flashing.includes(label)?{pattern:'flashing'}:{})})),
    note:'Illustrative screen and fictional sample data. A flashing label describes the documented lamp state; the training display is not the physical panel.',
  };
}
function view(state){
  switch(state?.scene){
    case 'zone-fire':
      return status('Sample fire indication',['Zone 7 · Sample office','FIRE is steady red. Zone 7 flashes red in this example.'],['POWER','FIRE','Zone 7'],['Zone 7']);
    case 'loop-fault':
      return status('Sample loop fault',['Loop 1 · Training device fault','FAULT is steady yellow. LOOP flashes yellow.'],['POWER','FAULT','LOOP'],['LOOP']);
    case 'mains-fault':
      return status('Sample mains failure',['Mains supply failed. Standby supply present.','POWER FAULT flashes yellow. POWER stays green while the panel is still supplied.'],['POWER','FAULT','POWER FAULT'],['POWER FAULT']);
    case 'battery-fault':
      return status('Sample standby supply fault',['Battery supply or charger fault. Mains supply present.','POWER FAULT is steady yellow in this example.'],['POWER','FAULT','POWER FAULT']);
    case 'event-log': {
      const cursor=Number.isInteger(state.cursor)&&events[state.cursor]?state.cursor:0;
      return {title:'Sample event log',lines:['Entry '+(cursor+1)+' of '+events.length,...events[cursor]],
        note:'FINDR opens the sample list directly. Use the documented Up and Down controls to scroll the fictional records. It does not simulate the full panel menu or connect to equipment.'};
    }
    default:
      return status('Normal indications',['POWER steady green.','This shows panel power is present from mains or standby batteries.'],['POWER']);
  }
}
export const trainer={
  id:'fike-duonet',title:'Fike Duonet',category:'Fire',
  scope:'Fike Duonet control panel from V2.00 (26-0810 Issue 5). Not a Quadnet or repeater. Fictional status recognition and read-only sample history.',
  image:'fike-duonet.webp',packId:'fike-fire',
  source:{title:'Fike Duonet Control Panel User Guide · 26-0810 Issue 5',url},
  controls:[
    {id:'up',label:'↑ Up'}, {id:'down',label:'↓ Down'},
    {id:'normal',label:'Show normal status',demo:true},
    {id:'zone-fire',label:'Show zone fire indication',demo:true},
    {id:'loop-fault',label:'Show loop fault',demo:true},
    {id:'mains-fault',label:'Show mains failure',demo:true},
    {id:'battery-fault',label:'Show battery or charger fault',demo:true},
    {id:'event-log',label:'Open sample event log',demo:true},
  ],
  workflows:[
    {label:'Identify the Duonet front panel',description:'Find the display, general and numbered zone indications, and direction controls on the Duonet fascia.',pdfPage:8},
    {label:'Read a sample zone fire indication',description:'Compare the steady general fire lamp and the flashing numbered red zone lamp.',pdfPage:19},
    {label:'Recognise a sample loop or device fault',description:'Find the blinking loop indicator alongside general fault.',pdfPage:19},
    {label:'Compare mains and standby supply faults',description:'Notice the flashing or steady yellow Power Fault state in the two fictional examples.',pdfPage:19},
    {label:'Scroll fictional event history',description:'Open the sample log and use the physical Up and Down navigation functions represented in the trainer.',pdfPage:15},
  ],
  initialState,press,view,
};
