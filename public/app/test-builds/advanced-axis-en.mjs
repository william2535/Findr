// Advanced Axis EN 5000V operator manual 680-166 Rev 04, pp. 6–8,
// 19–20 and 22–23. A standalone 5200V training fixture, not Axis AX.
const grids = {
  view1: [['FIRES','FAULTS','ALARMS'],['DISABLED','INPUTS','OUTPUTS'],[null,'Next Menu']],
  view2: [['PANEL','NETWORK','WARNINGS'],['SUPERVISORY','LOG'],[null,'Next Menu']],
  panel: [['LOCAL-HARDWARE',null,'SOFTWARE'],['NETWORK-HARDWARE']],
  software: [['PANEL','DISPLAY','LOOP CARDS'],['NETWORK','PSU','PERIPHERAL'],[null,'PRINTER']],
};
const names = {view1:'View Menu 1',view2:'View Menu 2',panel:'Panel Information',software:'Software'};
// These numbers and display card are dummy training data, not targets,
// limits, instructions, or text read from a real device.
const circuits = [
  {label:'Sounder A', value:'5.4V'},
  {label:'Sounder B', value:'5.5V'},
  {label:'Battery', value:'27.2V'},
  {label:'Charger', value:'27.9V'},
  {label:'Loop 1 Load', value:'22mA'},
  {label:'Loop 2 Load', value:'25mA'},
];
const indicators = [
  {label:'Fire',active:false,color:'red'},
  {label:'Fault',active:false,color:'yellow'},
  {label:'Power',active:true,color:'green'},
];
const backTo = {
  main:['home'], view1:['main'], view2:['main'], panel:['view2'],
  local:['view2'], software:['panel',0,2], panelSoftware:['software'], displaySoftware:['software',0,1],
};

function initialState() {
  return {screen:'home',row:0,col:0,index:0,message:''};
}
function open(state,screen,row=0,col=0) {
  return {...state,screen,row,col,index:0,message:''};
}
function move(state,grid,key) {
  if (key === 'left' || key === 'right') {
    // Skip an empty position in the same row. Panel Information has
    // LOCAL-HARDWARE and SOFTWARE at opposite sides of the upper row.
    const offset = key === 'left' ? -1 : 1;
    for (let col=state.col+offset; col>=0 && col<grid[state.row].length;col+=offset) {
      if (grid[state.row][col]) return {...state,col};
    }
  }
  if (key === 'up' || key === 'down') {
    const row = state.row + (key === 'up' ? -1 : 1);
    if (!grid[row]) return state;
    const available = grid[row].flatMap((label,col)=>label ? [col] : []);
    const col = available.reduce((nearest,index)=>Math.abs(index-state.col)<Math.abs(nearest-state.col)?index:nearest,available[0]);
    return {...state,row,col};
  }
  return state;
}
function press(previous,key) {
  const state = previous.message ? {...previous,message:''} : previous;
  const {screen} = state;
  if (key === 'esc' && backTo[screen]) return open(state,...backTo[screen]);
  if (screen === 'home' && key === 'menu') return open(state,'main');
  if (screen === 'main' && key === 'enter') return open(state,'view1');
  if (screen === 'local' && (key === 'up' || key === 'down')) {
    const index = Math.max(0,Math.min(circuits.length-1,state.index+(key==='up'?-1:1)));
    return index===state.index ? state : {...state,index};
  }
  const grid = grids[screen];
  if (!grid) return state;
  if (key !== 'enter') return move(state,grid,key);
  const choice = grid[state.row][state.col];
  if (choice === 'Next Menu') return open(state,screen==='view1'?'view2':'view1');
  if (screen==='view2' && choice==='PANEL') return open(state,'panel');
  if (screen==='panel' && choice==='LOCAL-HARDWARE') return open(state,'local');
  if (screen==='panel' && choice==='SOFTWARE') return open(state,'software');
  if (screen==='software' && choice==='PANEL') return open(state,'panelSoftware');
  if (screen==='software' && choice==='DISPLAY') return open(state,'displaySoftware');
  return {...state,message:'Reference only in this read-only test build.'};
}
function view(state) {
  const {screen} = state;
  const output = (title,lines,note) => ({title,lines,indicators,note:state.message||note});
  if (screen==='home') return output('Axis EN · Level 2', ['NORMAL PANEL OPERATION','02 DEC 2026   14:28'],
    'The demo starts at fictional authorised read-only access. MENU opens the supported route.');
  if (screen==='main') return output('Level 2 Menu',['[VIEW]'],'Use ✓ to select VIEW. Other main-menu items are outside this trainer.');
  if (grids[screen]) return output(names[screen],grids[screen].map((row,r)=>row.map((label,c)=>
    label && r===state.row && c===state.col ? `[${label}]` : label || '').join('   ').trim()),
    'Arrows move the brackets; ✓ selects. Only the documented local diagnostic and software routes are playable.');
  if (screen==='panelSoftware') return output('Panel Software',['PROGRAM ID: MX5000-050-04','CHECKSUM: 04711827'],
    'Training display: the manual’s baseline label and an invented checksum. ESC returns to Software.');
  if (screen==='displaySoftware') return output('Display Software',['ADRS. CARD TYPE   VERSION   BUILD','1 Display Card   1.03   00'],
    'Training display card only. ESC returns to Software.');
  const top = Math.min(state.index,circuits.length-3);
  return output('Panel Circuits',['DESCRIPTION   VALUE   STATE',...circuits.slice(top,top+3).map((c,i)=>
    `${i+top===state.index?'›':' '} ${c.label}   ${c.value}   Normal`),
  ],'Use ↑ and ↓ to scroll. These are fictional readings, not expected panel measurements. ESC returns to View.');
}

export const trainer = {
  id:'advanced-axis-en',title:'Advanced Axis EN · 5200V',category:'Fire',packId:'advanced-fire',
  image:'advanced-axis-en-5000v.webp',
  scope:'Axis EN 5000V operator manual baseline, scoped to a fictional two-loop 5200V. The family image is for recognition. Only local circuit status and software information are simulated, not Axis AX or configuration.',
  source:{
    title:'Advanced Electronics Axis EN user manual 680-166, Rev 04 (5000V)',
    url:'https://athena-visiotech.s3-eu-west-1.amazonaws.com/DiQQ1msBfQ8M3-hBykzj/680-166-04%20Axis%20EN%20User%20Manual.pdf?ver=62',
  },
  controls:[
    {id:'menu',label:'MENU'},{id:'up',label:'↑'},{id:'down',label:'↓'},{id:'left',label:'←'},
    {id:'right',label:'→'},{id:'enter',label:'✓'},{id:'esc',label:'ESC'},
  ],
  workflows:[
    {label:'Browse local circuit statuses',description:'From VIEW, move to the second page, open PANEL and select LOCAL-HARDWARE. Scroll through fictional readings.',pdfPage:23},
    {label:'Read panel and display software',description:'From PANEL, choose SOFTWARE. Compare the read-only PANEL formatting and DISPLAY card listing.',pdfPage:22},
  ],
  initialState,press,view,
};
