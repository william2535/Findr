const guide='https://www.lowvoltageinstaller.com/sites/default/files/2023-11/FenwalNet_8000-ML_Installation_Operation_Manual.pdf';
const screens={
 list:{title:'List',lines:['List','7: List Versions','Read-only practice selection'],mark:1},
 versions:{title:'List Versions',lines:['LIST VERSIONS','1: MAIN CPU','4: CONTROL MODULES'],mark:1},
 modules:{title:'Control Modules',lines:['CONTROL MODULES','1: MAIN DISPLAY'],mark:1},
 cpu:{title:'Main CPU',lines:['Main CPU','Main CPU App Version: 0.1.0','Main CPU Boot Version: 0.2.0','EXAMPLE VALUES'],mark:0},
 display:{title:'Main Display',lines:['Main Display','Main Display App Version: 0.3.0','Main Display Boot Version: 0.4.0','EXAMPLE VALUES'],mark:0},
};
const initialState=()=>({screen:'list'});
const transitions={list:{'7':'versions'},versions:{'1':'cpu','4':'modules',back:'list'},modules:{'1':'display',back:'versions'},cpu:{back:'versions'},display:{back:'modules'}};
const press=(s,key)=>Object.hasOwn(transitions[s.screen],key)?{screen:transitions[s.screen][key]}:s;
const view=s=>({...s,...screens[s.screen],note:'A branch of the List menu has been opened for practice. Version numbers are fictional; no real logins, system changes or live controls.'});
export const trainer={
 id:'fenwalnet-8000-ml-versions',title:'FenwalNET 8000-ML',category:'Fire',packId:'fenwal-fire',
 fascia:'fenwalnet-8000-ml-versions',image:'fenwal-fenwalnet-8000-ml.webp',illustration:'fenwalnet-8000-ml-training.svg',
 source:{title:'Kidde-Fenwal FenwalNET 8000-ML IOM · 06-237041-001',url:guide},
 scope:'Read and compare the example application and boot version numbers for the Main CPU and Main Display. The safe List branch is already open.',
 controls:[{id:'1',label:'1'},{id:'4',label:'4'},{id:'7',label:'7'},{id:'back',label:'Backspace'}],
 workflows:[{label:'Compare application and boot versions',description:'Press 7 for List Versions and 1 for Main CPU. Use Backspace to return, then 4 for Control Modules and 1 for Main Display.',pdfPage:113,sourceUrl:guide+'#page=113'}],
 initialState,press,view,
};
