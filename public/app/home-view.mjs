// Display preferences only. Manuals, jobs and calculator inputs keep their own stores.
const KEY='findr:home-view:v1';
let preference;
function preferences(){
 if(preference)return preference;
 preference={toolboxOpen:false,extra:{install:false,about:false}};
 try{const value=JSON.parse(localStorage.getItem(KEY)||'null');preference.toolboxOpen=value?.toolboxOpen===true;for(const key of ['install','about'])preference.extra[key]=value?.extra?.[key]===true;}catch{}
 return preference;
}
export function mountHomeView(app,{notify=()=>{}}={}){
 const root=app.querySelector('#home-dashboard');if(!root)return;
 const state=preferences(),toolbox=root.querySelector('#home-toolbox');
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));}catch{notify('This view is active, but your browser could not save the preference.');}};
 const apply=()=>{
  root.dataset.layout='detailed';
  toolbox.open=state.toolboxOpen;
  root.querySelectorAll('[data-home-extra]').forEach(detail=>{detail.open=state.extra[detail.dataset.homeExtra]===true;});
 };
 root.addEventListener('toggle',event=>{
  const detail=event.target;
  if(detail===toolbox&&state.toolboxOpen!==detail.open){state.toolboxOpen=detail.open;save();}
  else if(detail.dataset.homeExtra&&state.extra[detail.dataset.homeExtra]!==detail.open){state.extra[detail.dataset.homeExtra]=detail.open;save();}
 },true);
 apply();
}
