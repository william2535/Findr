// Shared Net2 desktop Events exercise. This module has no live API or controller data.
const events = Object.freeze([
  {id:'5',time:'10:24',user:'Demo Operator',where:'Reception',event:'Access permitted',details:'Staff example'},
  {id:'4',time:'10:18',user:'Demo Engineer',where:'Workshop',event:'Access permitted',details:'Staff example'},
  {id:'3',time:'10:14',user:'—',where:'Workshop',event:'ACU online',details:'Controller example'},
  {id:'2',time:'10:06',user:'Demo Visitor',where:'Reception',event:'Access denied',details:'Visitor example'},
  {id:'1',time:'09:56',user:'—',where:'Workshop',event:'ACU not responding',details:'Earlier sample'},
].map(Object.freeze));
export const eventInitial=()=>({eventOpen:false,keyword:'',search:'',door:'all',selected:null,sort:'time',direction:'descending',advanced:false,eventType:'all',activeType:'all'});
export const net2EventDoors=Object.freeze([['all','All doors'],['reception','Reception'],['workshop','Workshop']].map(Object.freeze));
export const net2EventColumns=Object.freeze([['time','Date/time'],['user','User'],['where','Where'],['event','Event'],['details','Details']].map(Object.freeze));
export const net2EventTypes=Object.freeze([['all','All event types'],['Access permitted','Access permitted'],['Access denied','Access denied'],['ACU online','ACU online'],['ACU not responding','ACU not responding']].map(Object.freeze));
const sortNames=Object.fromEntries(net2EventColumns);
export function net2EventRows(state){
  return events.filter(row=>(state.door==='all'||row.where.toLowerCase()===state.door)
    && (state.activeType==='all'||row.event===state.activeType)
    && (!state.search||net2EventColumns.some(([field])=>row[field].toLowerCase().includes(state.search))))
    .sort((a,b)=>{
      const comparison=a[state.sort].localeCompare(b[state.sort],'en');
      return (state.direction==='ascending'?comparison:-comparison)||b.time.localeCompare(a.time,'en');
    });
}
export function pressNet2Events(state,key){
  if (key==='events-open')return {...state,...eventInitial(),eventOpen:true};
  if (!state.eventOpen||typeof key!=='string')return state;
  if (key==='events-back')return {...state,...eventInitial()};
  if (key==='events-clear')return {...state,...eventInitial(),eventOpen:true};
  if (key==='events-search')return {...state,search:state.keyword.trim().toLowerCase(),activeType:state.eventType,selected:null};
  if (key==='events-extend')return {...state,advanced:!state.advanced};
  if (key.startsWith('event-type=')){
    const eventType=key.slice(11);
    return state.advanced&&net2EventTypes.some(([id])=>id===eventType)?{...state,eventType}:state;
  }
  if (key.startsWith('event-sort=')){
    const sort=key.slice(11);
    if(!Object.hasOwn(sortNames,sort))return state;
    return {...state,sort,direction:state.sort===sort&&state.direction==='ascending'?'descending':'ascending'};
  }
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
  return {rows,doors:net2EventDoors,columns:net2EventColumns,types:net2EventTypes,filtered:state.door!=='all'||!!state.search||state.activeType!=='all',
    order:state.sort==='time'&&state.direction==='descending'?'Newest first':sortNames[state.sort]+' · '+state.direction,
    activeType:state.activeType,current:selected?`${selected.time} · ${selected.where} · ${selected.event}`:'',
    count:rows.length+' '+(rows.length===1?'sample event':'sample events')};
}
