const url = 'https://riscogroup.com/en/downloads-material/17607/';
const lamps = [['Power','green'],['Full Set / Alarm','red'],['Part Set','red'],['Ready','green'],['Fault','amber']];
const scenarios = {
  ready: {title:'Ready example',lines:['Power: steady green','Ready: steady green','Fault: off'],active:[0,3]},
  'open-zones': {title:'Open-zone example',lines:['Power: steady green','Ready: off (open zones)','Fault: off'],active:[0]},
  'ac-fault': {title:'AC fault example',lines:['Power: rapid green flash','Fault: rapid orange flash'],active:[0,3,4], flashing:[0,4]},
  'low-battery': {title:'Low battery fault example',lines:['Power: slow green flash','Fault: rapid orange flash'],active:[0,3,4], flashing:[0,4]},
};

export const trainer = {
  id:'risco-agility-4', title:'RISCO Agility 4 (RW132V)', category:'Intruder',
  scope:'UK RW132V main-panel status LED recognition. This trainer does not reproduce a keypad, an LCD, or any live panel operation.',
  image:'risco-agility-4.webp', packId:'risco-security',
  source:{title:'RISCO Agility 4 User Manual · UK 5IN2864, September 2019',url},
  controls:[
    {id:'ready',label:'Show ready indication',demo:true},
    {id:'open-zones',label:'Simulate open zones',demo:true},
    {id:'ac-fault',label:'Simulate an AC fault',demo:true},
    {id:'low-battery',label:'Simulate a low battery fault',demo:true},
  ],
  workflows:[
    {label:'Find the ready indication',description:'Compare a steady green Ready light with the other main-panel indicators.',pdfPage:9},
    {label:'Recognise an open-zone display',description:'Compare the Ready light in a normal example and an example with open zones.',pdfPage:9},
    {label:'Recognise the AC fault pattern',description:'Look for the rapid Power flash in the fictional AC fault example.',pdfPage:9},
    {label:'Distinguish a low battery fault',description:'Compare the slow Power flash with the rapid Power flash used for the AC fault.',pdfPage:9},
  ],
  initialState:()=>({scenario:'ready'}),
  press(state,key) {
    return Object.hasOwn(scenarios,key) ? {scenario:key} : state;
  },
  view(state) {
    const s = Object.hasOwn(scenarios,state?.scenario) ? scenarios[state.scenario] : scenarios.ready;
    return {title:s.title,lines:[...s.lines],indicators:lamps.map(([label,color],i)=>({label,color,active:s.active.includes(i),
      ...(s.flashing?.includes(i) ? {pattern:'flashing'} : {})})),
      note:'FINDR teaching overlay, not an LCD. LEDs are highlighted without flashing; the text describes the pattern. These are illustrative conditions, not a diagnosis.'};
  },
};
