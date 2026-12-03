// Shared Net2 desktop Events exercise. This module has no live API or controller data.
const events = Object.freeze([
  {id:'5',time:'10:24',user:'Demo Operator',where:'Reception',event:'Access permitted',details:'Staff example'},
  {id:'4',time:'10:18',user:'Demo Engineer',where:'Workshop',event:'Access permitted',details:'Staff example'},
  {id:'3',time:'10:14',user:'—',where:'Workshop',event:'ACU online',details:'Controller example'},
  {id:'2',time:'10:06',user:'Demo Visitor',where:'Reception',event:'Access denied',details:'Visitor example'},
  {id:'1',time:'09:56',user:'—',where:'Workshop',event:'ACU not responding',details:'Earlier sample'},
].map(Object.freeze));
export const eventInitial=()=>({eventOpen:false,keyword:'',search:'',door:'all',selected:null});
export const net2EventDoors=Object.freeze([['all','All doors'],['reception','Reception'],['workshop','Workshop']].map(Object.freeze));
export function net2EventRows(state){
  return events.filter(row=>(state.door==='all'||row.where.toLowerCase()===state.door)
    && (!state.search||Object.values(row).some(v=>v.toLowerCase().includes(state.search))));
}
export function pressNet2Events(state,key){
  if (key==='events-open')return {...state,...eventInitial(),eventOpen:true};
  if (!state.eventOpen||typeof key!=='string')return state;
  if (key==='events-back')return {...state,...eventInitial()};
  if (key==='events-clear')return {...state,...eventInitial(),eventOpen:true};
  if (key==='events-search')return {...state,search:state.keyword.trim().toLowerCase(),selected:null};
  if (key.startsWith('event-keyword='))return {...state,keyword:key.slice(14,94)};
  if (key.startsWith('event-door=')){
    const door=key.slice(11);
    return net2EventDoors.some(([id])=>id===door)?{...state,door,selected:null}:state;
  }
  if (key.startsWith('event-row=')){
    const selected=key.slice(10);
    return net2EventRows(state).some(row=>row.id===selected)?{...state,selected}:state;
  }
  return state;
}
export function viewNet2Events(state){
  const rows=net2EventRows(state),selected=rows.find(row=>row.id===state.selected);
  return {rows,doors:net2EventDoors,current:selected?`${selected.time} · ${selected.where} · ${selected.event}`:'',
    count:rows.length+' '+(rows.length===1?'sample event':'sample events')};
}
