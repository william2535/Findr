// Cygnus SmartNet SN-Pro: documented Level 1 status reading with fictional fixtures only.
const pdf='https://www.cygnus-systems.com/filer/sharing/1711016924/754/';
const tabs=Object.freeze([['fires','Fires'],['faults','Faults'],['other','Other Events'],['disablements','Disablements'],['on-test','On Test']].map(Object.freeze));
const fixtures=Object.freeze({
 fires:Object.freeze([]),faults:Object.freeze([
  Object.freeze({label:'Sample detector communication warning',where:'Demo stairwell',time:'08:42'}),
  Object.freeze({label:'Sample power supervision fault',where:'Demo control panel',time:'10:04'})
 ]),other:Object.freeze([Object.freeze({label:'Sample low-battery event',where:'Demo east corridor',time:'10:21'})]),
 disablements:Object.freeze([]),'on-test':Object.freeze([]),
});
const initialState=()=>({tab:'fires'});
function press(s,k){const id=k.startsWith('tab-')?k.slice(4):null;return tabs.some(t=>t[0]===id)?{tab:id}:s;}
function view(s){
 const active=tabs.find(x=>x[0]===s.tab)[1],rows=fixtures[s.tab].map(r=>({...r}));
 const lines=rows.length?rows.map(r=>r.label):['No sample '+active.toLowerCase()+' shown'];
 return {title:'Level 1 · '+active,lines,rows,tabs:tabs.map(([id,label])=>({id,label,count:fixtures[id].length})),current:active,note:'Read-only status exercise with fictional fixtures. It does not acknowledge, clear, test, or change real or simulated equipment.'};
}
export const trainer={
 id:'cygnus-smartnet-sn-cie20-a',title:'Cygnus SmartNet SN-Pro 64',category:'Fire',packId:'cygnus-fire',
 image:'cygnus-smartnet-cie.webp',fascia:'cygnus-snpro64-status',
 source:{title:'Cygnus CIE Panel User Manual · 2000-MAN-0001-02.4',url:pdf},
 scope:'SN.CIE20.A. Read the User Level 1 blue-highlighted status tabs and distinguish sample current faults and other events. No equipment controls.',
 controls:tabs.map(([id,label])=>({id:'tab-'+id,label})),
 workflows:[
  {label:'Tell sample Faults and Other Events apart',description:'Open Faults and inspect the fictional rows, then switch to Other Events. The active tab is marked blue and the other rows stay unchanged.',pdfPage:25,sourceUrl:pdf+'#page=25'},
  {label:'Recognise the read-only status pages',description:'Fires, Disablements and On Test are empty in this fixture. Opening these tabs does not change the state of the demo equipment.',pdfPage:24,sourceUrl:pdf+'#page=24'},
 ],
 initialState,press,view,
};
