const url='https://riscogroup.com/en/downloads-material/53545/';
const lamp=(label,color,flashing=false)=>({label,color,active:true,...(flashing?{pattern:'flashing'}:{})});
const power=(color='green')=>lamp('Power',color);
const status=()=>lamp('Status','green');
const comms=(color='green',flashing=false)=>lamp('Communication',color,flashing);
const scenarios={
  normal:{title:'Normal example',lines:['Power OK','System ready','Cloud connected'],leds:[power(),status(),comms()]},
  'ac-trouble':{title:'AC trouble example',lines:['Power: steady red (AC trouble).'],leds:[power('red'),status(),comms()]},
  'battery-trouble':{title:'Battery trouble example',lines:['Power: steady amber (battery trouble).'],leds:[power('amber'),status(),comms()]},
  'comms-trouble':{title:'Communication trouble example',lines:['Communication: slow amber flash (GSM/IP trouble).'],leds:[power(),status(),comms('amber',true)]},
};

export const trainer={
  id:'risco-lightsys-air',title:'RISCO LightSYS Air',category:'Intruder',
  scope:'Main-panel LED identification for LightSYS Air. The catalogue photo is the manufacturer’s voice-equipped cabinet. This is not a keypad or LCD simulation.',
  image:'risco-lightsys-air.webp',packId:'risco-security',
  source:{title:'RISCO LightSYS Air User Manual · 5IN3047 E (November 2025)',url},
  controls:[
    {id:'normal',label:'Show normal indication',demo:true},
    {id:'ac-trouble',label:'Simulate AC trouble',demo:true},
    {id:'battery-trouble',label:'Simulate battery trouble',demo:true},
    {id:'comms-trouble',label:'Simulate communication trouble',demo:true},
  ],
  workflows:[
    {label:'Find the indicator bank',description:'Compare the labelled main-panel illustration to the cabinet photo. LightSYS Air uses three separate LEDs, not an LCD for these indications.',pdfPage:8},
    {label:'Read the normal panel example',description:'Identify green Power, Status and Communication in a fictional normal-ready, connected example.',pdfPage:9},
    {label:'Distinguish AC and battery trouble',description:'Compare steady red and steady amber on the Power LED. These meanings are specific to LightSYS Air.',pdfPage:9},
    {label:'Recognise communication trouble',description:'Identify the slow amber flash on the Communication LED. The demo uses a static marker instead of physical flashing.',pdfPage:9},
  ],
  initialState:()=>({scenario:'normal'}),
  press(state,key) {
    return Object.hasOwn(scenarios,key)?{scenario:key}:state;
  },
  view(state) {
    const sample=Object.hasOwn(scenarios,state?.scenario)?scenarios[state.scenario]:scenarios.normal;
    return {title:sample.title,lines:[...sample.lines],indicators:sample.leds.map(led=>({...led})),
      note:'FINDR teaching overlay. Each example isolates one indication; the other lights are held in the illustrative normal state. No communication or hardware is tested.'};
  },
};
