// Paxton AN1073 operator privilege split, AN1037 Doors Detect, INS-30075 Nano enrollment.
// These are local training records only. No discovery packets, tokens, real IDs or resets.
export const net2PracticeRoles=Object.freeze([
  {id:'events',label:'Events only'},{id:'supervisor',label:'Supervisor'},{id:'engineer',label:'System Engineer'},
].map(Object.freeze));

const doorRole=s=>['supervisor','engineer'].includes(s.role);
export const registrationInitial=()=>({role:'events',doorsOpen:false,registered:false,bound:false,selectDemoController:false,removePrompt:false});
export const supportsDoors=(s,k)=>k==='doors-open'?doorRole(s):true;

export function pressRegistration(state,key,nano) {
  const role=net2PracticeRoles.find(option=>key==='practice-role:'+option.id);
  if(role&&role.id!==state.role){
    return {...state,role:role.id,doorsOpen:role.id!=='events',eventOpen:false,selectDemoController:false,removePrompt:false};
  }
  if(key==='events-open'&&state.doorsOpen)return {...state,doorsOpen:false,eventOpen:true,keyword:'',search:'',door:'all',selected:null};
  if(key==='doors-open'&&doorRole(state))return {...state,doorsOpen:true,eventOpen:false,selectDemoController:false,removePrompt:false};
  if(!state.doorsOpen||!doorRole(state))return state;
  if(key==='doors-back')return {...state,doorsOpen:false,selectDemoController:false,removePrompt:false};
  if(state.removePrompt){
    if(key==='remove-no')return {...state,removePrompt:false};
    if(key==='remove-yes'&&state.role==='engineer'&&state.registered)return {...state,registered:false,selectDemoController:false,removePrompt:false};
    return state;
  }
  if(key==='sample-detect'&&!nano&&!state.registered)return {...state,registered:true};
  if(key==='sample-present-token'&&nano&&!state.bound)return {...state,registered:true,bound:true};
  if(key==='select-demo-controller'&&state.registered)return {...state,selectDemoController:true};
  if(key==='remove-request'&&state.role==='engineer'&&state.registered&&state.selectDemoController)return {...state,removePrompt:true};
  return state;
}

export function viewRegistration(state,nano){
  if(!state.doorsOpen||!doorRole(state))return null;
  return {
    nano,
    registered:state.registered,
    bound:state.bound,
    selected:state.selectDemoController,
    confirm:state.removePrompt,
    canDelete:state.role==='engineer'&&state.selectDemoController&&state.registered,
    description:nano
      ? (state.bound?'The fictional Nano remains associated with its training bridge.':'Nano binds to the sample Net2Air bridge rather than appearing in Detect.')
      : 'Detect discovers only the fictional wired Net2 Plus in this exercise.',
  };
}
