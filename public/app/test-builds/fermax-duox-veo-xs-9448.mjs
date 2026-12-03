// Fermax DUOX PLUS VEO-XS 9448 · local picture-adjustment demo with synthetic image.
const pdf='https://fermax.com/.doc-download?lang=en&slug=970157eid-duox-veo-xs-monitor-es-en&t=1793678539449&type=handbook';
const kinds=['brightness','contrast','colour'];
const label=k=>k.charAt(0).toUpperCase()+k.slice(1);
const defaultValues=()=>({brightness:5,contrast:5,colour:5});
const initialState=()=>({stage:'idle',values:defaultValues(),kind:null,draft:null});
function press(s,k){
 if(k==='demo')return {...s,stage:'picture',kind:null,draft:null};
 if(k==='timeout')return {...s,stage:'idle',kind:null,draft:null};
 if(k==='menu'&&s.stage==='picture')return {...s,stage:'menu'};
 if(s.stage==='menu'&&kinds.includes(k))return {...s,stage:'adjust',kind:k,draft:s.values[k]};
 if(k==='cancel'&&s.stage==='menu')return {...s,stage:'picture'};
 if(s.stage!=='adjust')return s;
 if(k==='minus'||k==='plus')return {...s,draft:Math.max(0,Math.min(10,s.draft+(k==='plus'?1:-1)))};
 if(k==='apply')return {...s,stage:'picture',values:{...s.values,[s.kind]:s.draft},kind:null,draft:null};
 if(k==='cancel')return {...s,stage:'picture',kind:null,draft:null};
 return s;
}
function view(s){
 const title={idle:'VEO-XS',picture:'Sample picture',menu:'Video settings',adjust:s.kind?label(s.kind):''}[s.stage];
 const shown=s.stage==='adjust'?{...s.values,[s.kind]:s.draft}:{...s.values};
 return {title,lines:s.stage==='adjust'?[`${label(s.kind)} ${s.draft}/10`]:[title],shown,
  note:'The preview is a generated picture. Adjustments are temporary demo values only; there is no real camera, call, door release or account.'};
}
export const trainer={
 id:'fermax-duox-veo-xs-9448',title:'Fermax DUOX PLUS VEO-XS 9448',category:'Access control',packId:'fermax-access-control',
 image:'fermax-cityline.webp',illustration:'fermax-duox-veo-xs-9448-training.svg',fascia:'fermax-veoxs9448-picture',
 source:{title:'Fermax DUOX PLUS VEO-XS user manual · 970157eid',url:pdf},
 scope:'Start a generated picture, then practise changing brightness, contrast or colour through the video shortcut. Values only affect the sample.',
 controls:[{id:'demo',label:'Show sample picture',demo:true},{id:'menu',label:'Menu'},...kinds.map(id=>({id,label:label(id)})),{id:'minus',label:'Decrease'},{id:'plus',label:'Increase'},{id:'apply',label:'Apply'},{id:'cancel',label:'Cancel'}],
 workflows:[
  {label:'Compare sample image settings',description:'With the synthetic picture showing, tap Menu and choose a picture setting. Use the corresponding minus and plus buttons to preview changes.',pdfPage:23,sourceUrl:pdf+'#page=54'},
  {label:'Apply or cancel one sample adjustment',description:'Apply keeps the demo adjustment; Cancel restores the previous value. The picture is fictional and does not affect other equipment.',pdfPage:24,sourceUrl:pdf+'#page=55'},
 ],
 initialState,press,view,
};
