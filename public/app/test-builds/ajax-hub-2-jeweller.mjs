// Ajax Hub 2 Jeweller. Local, read-only example of the app's Devices and Hub states.
const source='https://device.report/m/e5d485fcbd62165cffabf2f2d2f4d69b7ba1dfda1053f9ce65e92db4bc5c05d4.pdf';
const initialState=()=>({tab:'space',fixture:'normal'});
function press(state,key){
 if(key==='devices')return {...state,tab:'devices'};
 if(key==='sample-normal'||key==='sample-power')return {...state,fixture:key==='sample-power'?'power':'normal',tab:state.tab==='fault'?'states':state.tab};
 if(key==='hub'&&state.tab==='devices')return {...state,tab:'states'};
 if(key==='faults'&&state.tab==='states'&&state.fixture==='power')return {...state,tab:'fault'};
 if(key==='back')return {...state,tab:{space:'space',devices:'space',states:'devices',fault:'states'}[state.tab]};
 return state;
}
function view(state){
 const active=state.fixture==='power';
 const fields=[
  {label:'Cellular signal strength',value:'3 bars'},
  {label:'Battery charge',value:active?'85%':'100%'},
  {label:'Lid',value:'Closed'},
  {label:'External power',value:active?'Disconnected':'Connected',fault:active},
  {label:'Connection',value:'Online'},
  {label:'Cellular data',value:'Connected'},
  {label:'Ethernet',value:'Connected'},
 ];
 const title={space:'Training space',devices:'Devices',states:'Hub 2',fault:'Malfunction'}[state.tab];
 return {title,lines:[title],...state,fields,active,
  note:'This is a read-only FINDR example. Neither scenario changes a real hub, app account, detector or network.'};
}
export const trainer={
 id:'ajax-hub-2-jeweller',title:'Ajax Hub 2 Jeweller',category:'Intruder',packId:'ajax-security',image:'ajax-hub-2-jeweller.webp',illustration:'ajax-hub-2-jeweller-training.svg',fascia:'ajax-hub-2-states',
 source:{title:'Ajax Systems Hub 2 (2G) / (4G) user manual',url:source},
 scope:'Use the simulated Ajax app to open Hub 2 from Devices, read its fictional states and locate the external-power fault without changing anything.',
 controls:[
  {id:'devices',label:'Devices'},{id:'hub',label:'Open Hub 2'},{id:'back',label:'Back'},{id:'faults',label:'Open malfunctions'},
  {id:'sample-normal',label:'Normal sample',demo:true},{id:'sample-power',label:'External power sample',demo:true},
 ],
 workflows:[
  {label:'Open the fictional Hub 2 states',description:'Choose Devices and open Hub 2. Compare the battery and connection rows in the normal example.',pdfPage:22,sourceUrl:source+'#page=22'},
  {label:'Find the external power fault',description:'Switch to the external power sample. Look for the fault badge and the red External power row, then open Malfunction for the detail.',pdfPage:20,sourceUrl:source+'#page=20'}
 ],
 initialState,press,view,
};
