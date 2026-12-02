// The training states are fictional. Arrow keys only advance the sample fault list.
const manual = 'https://haes-tech.com/app/uploads/2022/08/UI-EAP-01-Iss-1_2-ESPRIT-Apollo-Addressable.pdf';
const supply = 'Supply Healthy';
const fire = 'General Fire';
const fault = 'General Fault';
const powerFault = 'Power Supply Fault';
const zones = Array.from({length:18},(_,i)=>'Zone '+(i+1));
const lamps = [supply,fire,fault,powerFault,...zones];
const faults = ['Loop 1 · Loading Bay · Sample point missing','Sample mains supply fault · Standby supply present'];
const scenarios = new Set(['normal','one-zone','two-zones','faults','power']);
const delta = {left:-1,up:-1,right:1,down:1};
const commonNote = 'Fictional display text and indicator highlighting. The text describes whether active lamps are steady or pulsing; no hardware commands are sent.';

function press(state,key) {
  if (scenarios.has(key)) return {scenario:key,cursor:0};
  if (state?.scenario !== 'faults' || !Object.hasOwn(delta,key)) return state;
  const next=Math.min(faults.length-1,Math.max(0,state.cursor+delta[key]));
  return state.cursor===next ? state : {...state,cursor:next};
}

function indicatorView(title,lines,active) {
  return {title,lines,indicators:lamps.map(label=>({label,active:active.includes(label)})),note:commonNote};
}

function view(state) {
  switch(state?.scenario) {
    case 'one-zone':
      return indicatorView('FIRE · 1 zone',['First alarm: Zone 2 · Sample Store','General Fire and Zone 2 pulse in this fictional example.'],[supply,fire,zones[1]]);
    case 'two-zones':
      return indicatorView('FIRE · 2 zones',['First alarm: Zone 2 · Sample Store','Latest alarm: Zone 7 · Sample Office','General Fire and both affected zone indicators pulse.'],[supply,fire,zones[1],zones[6]]);
    case 'faults': {
      const cursor=Number.isInteger(state.cursor)&&faults[state.cursor] ? state.cursor : 0;
      return indicatorView('FAULT · 2 entries',[
        'Entry '+(cursor+1)+' of '+faults.length,faults[cursor],
        'Use the arrows to review the list. General Fault and Power Supply Fault continue pulsing while these sample faults are present.',
      ],[supply,fault,powerFault]);
    }
    case 'power':
      return indicatorView('FAULT · Power supply',['1 sample fault: mains supply unavailable. Standby supply present.','General Fault and Power Supply Fault pulse; Supply Healthy remains steady while the panel is supplied.'],[supply,fault,powerFault]);
    default:
      return indicatorView('Normal indications',['Supply Healthy steady: mains and/or battery supply is present.','This lamp alone does not identify which supply is present.'],[supply]);
  }
}

export const trainer = {
  id:'haes-esprit',title:'Haes Esprit Apollo',category:'Fire',
  scope:'Esprit Apollo addressable only, based on UI-EAP-01 Issue 1.2. This is an 18-indicator training example; the manufacturer image shows several Apollo cabinet sizes. Not Argus or Gas.',
  image:'haes-esprit-apollo.webp',packId:'haes-fire',
  source:{title:'Haes Esprit Apollo Operating Manual · UI-EAP-01 Issue 1.2',url:manual},
  controls:[
    {id:'up',label:'↑ Up'}, {id:'down',label:'↓ Down'},
    {id:'left',label:'← Left'}, {id:'right',label:'→ Right'},
    {id:'normal',label:'Show normal indications',demo:true},
    {id:'one-zone',label:'Show one-zone fire',demo:true},
    {id:'two-zones',label:'Show two-zone fire',demo:true},
    {id:'faults',label:'Load two sample faults',demo:true},
    {id:'power',label:'Show mains supply fault',demo:true},
  ],
  workflows:[
    {label:'Identify the Apollo front-panel family',description:'Compare the enclosure photographs and locate the display, direction keys and LED area. Not all cabinets show the same number of zone indicators.',pdfPage:1},
    {label:'Recognise Supply Healthy',description:'Observe the normal indication and compare what it tells you with the supply-fault example.',pdfPage:28},
    {label:'Read the first and latest fictional fire events',description:'Compare the display for one zone with two zones; notice that the two-zone example identifies the first and latest locations.',pdfPage:32},
    {label:'Scroll the fictional fault list',description:'Load two sample faults and review both with the direction keys. Selecting another entry does not change the examples or clear the indicators.',pdfPage:32},
    {label:'Recognise a supply fault on standby power',description:'Compare the two pulsing fault indications with the steady supply indication in this example.',pdfPage:28},
  ],
  initialState:()=>({scenario:'normal',cursor:0}),
  press,view,
};
