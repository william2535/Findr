// Indicator recognition for the original panel only. No operation of physical
// keys is simulated; these FINDR controls load independent fictional snapshots.
const manual = 'https://docs.facpmanuals.com/manuals/Fike/twinflexpro-user-guide-rev3.pdf';
const zone = 'Zone 3 — alarm';
const lamps = ['FIRE', 'FAULT', 'POWER', zone, 'POWER FAULT', 'ZONE — fault'];
const scenarios = {
  normal: {
    title: 'Normal indications',
    active: ['POWER'],
    lines: ['Green POWER steady.', 'This lamp indicates that the panel is powered. It does not distinguish mains from standby supply.'],
  },
  detector: {
    title: 'Example: detector alarm',
    active: ['POWER', 'FIRE', zone],
    lines: ['General FIRE red steady.', 'Zone 3 red steady: detector alarm in this example.'],
  },
  callpoint: {
    title: 'Example: manual call point alarm',
    active: ['POWER', 'FIRE', zone],
    lines: ['General FIRE red steady.', 'Zone 3 red flashing: manual call point alarm in this example.'],
  },
  'zone-fault': {
    title: 'Example: zone fault',
    active: ['POWER', 'FAULT', 'ZONE — fault'],
    lines: ['General FAULT yellow steady.', 'The separate yellow ZONE fault indicator flashes. The red numbered zone alarm lamp does not indicate this fault.'],
  },
  'supply-fault': {
    title: 'Example: mains supply fault',
    active: ['POWER', 'FAULT', 'POWER FAULT'],
    lines: ['General FAULT yellow steady.', 'POWER FAULT yellow flashing. Green POWER remains lit in this example because standby power is supplying the panel.'],
  },
};

export const trainer = {
  id: 'fike-twinflexpro',
  title: 'Fike TWINFLEXpro',
  category: 'Fire',
  scope: 'Original TWINFLEXpro from V2.00, using the 4/8-zone fascia drawing and an eight-zone fictional example. Indicator recognition only. Not pro² or a repeater.',
  image: 'fike-twinflexpro.webp',
  packId: 'fike-fire',
  source: {title:'Fike TWINFLEXpro Control Panel User Guide · 26-1028 Issue 3',url:manual},
  controls: [
    {id:'normal',label:'Show normal indications',demo:true},
    {id:'detector',label:'Show detector alarm',demo:true},
    {id:'callpoint',label:'Show call point alarm',demo:true},
    {id:'zone-fault',label:'Show zone fault',demo:true},
    {id:'supply-fault',label:'Show mains supply fault',demo:true},
  ],
  workflows: [
    {label:'Identify the original fascia',description:'Locate the general, numbered zone and separate system-indicator areas on the drawing.',pdfPage:9},
    {label:'Recognise normal power',description:'Find the green POWER lamp and distinguish power availability from mains availability.',pdfPage:13},
    {label:'Compare detector and call point indications',description:'Use the two fictional alarms and compare the steady and flashing numbered red indication described on the display.',pdfPage:13},
    {label:'Distinguish a zone fault from a zone alarm',description:'Find the yellow system ZONE indication and compare it with the numbered red alarm lamp.',pdfPage:13},
    {label:'Recognise a mains supply fault indication',description:'Observe the example of a powered panel with the separate POWER FAULT indication active.',pdfPage:13},
  ],
  initialState: () => ({scenario:'normal'}),
  press(state,key) {
    return Object.hasOwn(scenarios,key) ? {scenario:key} : state;
  },
  view(state) {
    const scene=Object.hasOwn(scenarios,state?.scenario) ? scenarios[state.scenario] : scenarios.normal;
    return {
      title:scene.title,lines:[...scene.lines],
      indicators:lamps.map(label=>({label,active:scene.active.includes(label)})),
      note:'The highlighted lamps mark active indications; the text identifies real panel colour and steady or flashing states. This is a fictional display, not a replica LCD.',
    };
  },
};
