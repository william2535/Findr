// SPC Comfort SPCK620 / SPCK623. No codes, proximity IDs, arm/unset, or configuration.
const guide='https://www.spcsupportinfo.com/connectspcdata/userdata/documentation/SPCK620_623_User_Manual_en.pdf';
const roles=Object.freeze([{id:'status',label:'Status only'},{id:'user',label:'User · Read-only menu'}]);
const events=Object.freeze({
  '03':['10:16 · Demo hall restored','10:11 · Sample zone report','09:55 · Demo cabinet status'],
  '02':['15:05 · Demo reception report','14:41 · Sample status update'],
});
const init=(role='status')=>({role,page:role==='user'?'menu':'status',day:'03',index:0,sample:false});
const show=(s,k)=>k==='demo-day-02'||k==='demo-day-03'||k==='demo-next'?s.page==='history':true;
function press(s,k){
  const role=roles.find(r=>'practice-role:'+r.id===k);
  if(role)return init(role.id);
  if(k==='demo-status')return {...init(),sample:true};
  if(k==='demo-normal')return init();
  if(s.role!=='user')return s;
  if(k==='exit')return init('user');
  if(k==='select'&&s.page==='menu')return {...s,page:'history',index:0};
  if(s.page!=='history')return s;
  if(k==='demo-day-02'||k==='demo-day-03')return {...s,day:k.slice(-2),index:0};
  if(k==='demo-next')return {...s,index:(s.index+1)%events[s.day].length};
  return s;
}
function view(s){
  const note='Fictional records only. The date shortcuts and Next demo event replace numeric entry and timed text rotation. No real login or panel controls.';
  if(s.page==='history'){
    const rows=events[s.day];
    return {title:'EVENT LOG',lines:[s.day+' Dec 2026 · Demo history',rows[s.index],'Most recent: '+rows[0]],selectedRow:1,current:rows[s.index],note};
  }
  if(s.page==='menu')return {title:'User menu',lines:['EVENT LOG'],selectedRow:0,current:'EVENT LOG',note:'Only the documented read-only Event Log is included. Other menus are not simulated.'};
  return {title:s.sample?'Fictional keypad status':'SPC Comfort standby',lines:s.sample?['Fictional keypad status','Demo hall · status update']:['SPC Comfort standby','Offline training'],note};
}
export const trainer={
  id:'acre-vanderbilt-spc-comfort-keypad',title:'Vanderbilt SPC Comfort · SPCK620 / SPCK623',category:'Intruder',packId:'acre-vanderbilt-security',
  image:'acre-vanderbilt-spc-comfort-keypad.webp',fascia:'spc-comfort-lcd',
  source:{title:'Vanderbilt SPCK620/623 Comfort Keypad Operation Manual · A6V10271018',url:guide},
  scope:'Read the fictional User Event Log on the Comfort keypad. This does not represent SPCK420/421 or any real access credentials.',
  roles,controlAvailable:show,
  controls:[
    {id:'select',label:'Select'},{id:'exit',label:'Back'},
    {id:'demo-status',label:'Show sample status',demo:true},{id:'demo-normal',label:'Show normal standby',demo:true},
    {id:'demo-day-02',label:'Demo date: 2 December',demo:true},{id:'demo-day-03',label:'Demo date: 3 December',demo:true},
    {id:'demo-next',label:'Next demo event',demo:true},
  ],
  workflows:[
    {label:'Open the documented User Event Log',description:'Choose the User practice mode and select Event Log. Status-only mode does not expose that practice menu.',pdfPage:32},
    {label:'Compare fictional events from two days',description:'Choose a demo date. The newest record stays on the lower line; the Next demo event control replaces the original timed rotation.',pdfPage:32},
  ],
  initialState:init,press,view,
};
