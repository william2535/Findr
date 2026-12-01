// A sparse field of gold dust and fine light trails on an unpainted background.
// Decorative only: these lights never represent equipment, activity or progress.
export function createAmbientSparks({host=window,doc=document,random=Math.random}={}){
 const canvas=doc.createElement('canvas');
 canvas.id='findr-ambient-sparks';canvas.className='ambient-sparks';
 canvas.setAttribute('aria-hidden','true');
 let ctx;try{ctx=canvas.getContext('2d');}catch{}
 if(!ctx)return{destroy(){}};
 doc.body.prepend(canvas);

 const reduced=host.matchMedia('(prefers-reduced-motion: reduce)');
 const TAU=Math.PI*2,FRAME_INTERVAL=1000/30;
 let width=0,height=0,frame=0,timer=0,resizeFrame=0;
 let motes=[],trails=[],destroyed=false,pageActive=true,started=0,lastPaint=-Infinity;
 const clamp=value=>Math.max(0,Math.min(1,value));
 const ease=value=>{const t=clamp(value);return t*t*(3-2*t);};
 const envelope=t=>ease(t/.22)*ease((1-t)/.32);
 const clear=()=>ctx.clearRect(0,0,width,height);
 const typing=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(doc.activeElement?.tagName||'')||doc.activeElement?.isContentEditable;
 const allowed=()=>!destroyed&&pageActive&&!doc.hidden&&!reduced.matches&&!typing();

 function stop(){
  host.clearTimeout(timer);host.cancelAnimationFrame(frame);host.cancelAnimationFrame(resizeFrame);
  timer=frame=resizeFrame=0;motes=[];trails=[];lastPaint=-Infinity;
  clear();canvas.dataset.active='false';
 }
 function size(){
  width=Math.max(1,doc.documentElement?.clientWidth||host.innerWidth);height=Math.max(1,host.innerHeight);
  // At most two physical pixels per CSS pixel and four million backing pixels.
  // A large desktop may use a sub-1 scale; phone/tablet points remain crisp.
  const scale=Math.min(2,Math.max(1,host.devicePixelRatio||1),Math.sqrt(4000000/(width*height)));
  canvas.width=Math.max(1,Math.floor(width*scale));canvas.height=Math.max(1,Math.floor(height*scale));
  canvas.style.width=width+'px';canvas.style.height=height+'px';
  ctx.setTransform(scale,0,0,scale,0,0);ctx.lineCap='round';ctx.lineJoin='round';
 }
 function bounds(){
  const viewport=host.visualViewport,top=viewport?.offsetTop||0;
  const bottom=Math.min(height,top+(viewport?.height||height));
  const header=doc.querySelector('.header')?.getBoundingClientRect();
  return{top:Math.min(bottom-48,Math.max(top+32,(header?.bottom||top)+24)),bottom};
 }
 function gutter(slot){
  const room=Math.min(28,Math.max(3,(width-1180)/2-12));
  const inset=8+random()*room;
  return slot%2===0?inset:width-inset;
 }
 function moteCount(){return width<600?15:width<1100?19:23;}
 function openBackground(x,y){
  const hit=doc.elementFromPoint(x,y);
  if(!hit)return false;
  if(hit===doc.body||hit.id==='app'||hit.id==='home-dashboard')return true;
  // A direct hit on empty layout/card padding is safe. Text, icons and form
  // controls return their own foreground element and keep the path clear.
  if(!['MAIN','SECTION','ARTICLE','DIV','A','LI','UL','OL','ASIDE','DETAILS'].includes(hit.tagName))return false;
  if(hit.isContentEditable||hit.getAttribute?.('role')==='button')return false;
  if(Array.from(hit.childNodes||[]).some(node=>node.nodeType===3&&node.textContent.trim()))return false;
  const style=host.getComputedStyle?.(hit);
  return !style||((style.backgroundColor==='transparent'||/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/.test(style.backgroundColor))&&style.backgroundImage==='none');
 }
 function backgroundPoint(slot,rise){
  const area=bounds(),low=Math.min(area.bottom-24,area.top+rise+12);
  const high=Math.max(low,area.bottom-28);
  const y=()=>low+random()*(high-low);
  // Float through empty central space on phones too, including transparent
  // card padding. Keep some edge motes and check the whole short path once
  // at birth, rather than adding layout work to every animation frame.
  if(slot%3!==2){
   const inset=Math.min(32,width*.08);
   for(let attempt=0;attempt<8;attempt++){
    const x=inset+random()*Math.max(1,width-inset*2),py=y();
    if([-10,0,10].every(dx=>[0,.5,1].every(t=>openBackground(x+dx,py-rise*t))))return{x,y:py};
   }
  }
  return{x:gutter(slot),y:y()};
 }
 function mote(now,slot,initial=false){
  const life=8500+random()*5500,depth=.25+random()*.75,rise=24+depth*36;
  const point=backgroundPoint(slot,rise);
  return{...point,slot,birth:now-(initial?(slot+.35)/motes.length*life:0),life,rise,
   sway:1.5+random()*2.5,phase:random()*TAU,radius:.35+depth*.65,alpha:.2+depth*.32};
 }
 function trail(now,slot,initial=false){
  const area=bounds(),life=10500+random()*4500;
  const travel=Math.min(180+random()*80,Math.max(40,(area.bottom-area.top)*.5));
  const low=area.top+travel,high=Math.max(low,area.bottom-24);
  return{slot,birth:now-(initial?(slot*.38+.12)*life:0),life,x:gutter(slot),
   y:low+random()*(high-low),travel,bend:width<600?2.5:5+random()*5,
   phase:random()*Math.PI,alpha:.19+random()*.1};
 }
 function start(){
  timer=0;if(!allowed())return;
  started=host.performance.now();lastPaint=-Infinity;
  const count=moteCount();
  motes=Array(count);motes=Array.from({length:count},(_,slot)=>mote(started,slot,true));
  trails=Array.from({length:width<600?1:2},(_,slot)=>trail(started,slot,true));
  canvas.dataset.active='true';canvas.dataset.kind='ambient';
  canvas.dataset.motes=String(motes.length);canvas.dataset.trails=String(trails.length);
  frame=host.requestAnimationFrame(draw);
 }
 function drawMote(p,now,arrival){
  const t=clamp((now-p.birth)/p.life),alpha=envelope(t)*arrival*p.alpha;
  const x=p.x+Math.sin(t*Math.PI+p.phase)*p.sway,y=p.y-p.rise*t;
  const halo=p.radius*5,glow=ctx.createRadialGradient(x,y,0,x,y,halo);
  glow.addColorStop(0,`rgba(255,232,150,${alpha*.42})`);
  glow.addColorStop(.35,`rgba(255,218,80,${alpha*.12})`);
  glow.addColorStop(1,'rgba(255,205,50,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(x,y,halo,0,TAU);ctx.fill();
  ctx.fillStyle=`rgba(255,235,164,${alpha})`;
  ctx.beginPath();ctx.arc(x,y,p.radius,0,TAU);ctx.fill();
 }
 function drawTrail(p,now,arrival){
  const t=clamp((now-p.birth)/p.life),alpha=envelope(t)*arrival*p.alpha;
  const from=Math.max(0,t-.27);
  const position=u=>({x:p.x+Math.sin(u*Math.PI+p.phase)*p.bend,y:p.y-u*p.travel});
  const a=position(from),b=position(t);
  function stroke(thickness,opacity){
   const light=ctx.createLinearGradient(a.x,a.y,b.x,b.y);
   light.addColorStop(0,'rgba(255,210,64,0)');
   light.addColorStop(.52,`rgba(255,216,80,${opacity*.26})`);
   light.addColorStop(.88,`rgba(255,229,132,${opacity})`);
   light.addColorStop(1,`rgba(255,240,183,${opacity*.52})`);
   ctx.strokeStyle=light;ctx.lineWidth=thickness;ctx.beginPath();ctx.moveTo(a.x,a.y);
   for(let i=1;i<=18;i++){const point=position(from+(t-from)*i/18);ctx.lineTo(point.x,point.y);}
   ctx.stroke();
  }
  // A narrow low-opacity halo, then one tapered hairline; no bloom or blur layer.
  stroke(3,alpha*.1);stroke(.65,alpha);
 }
 function draw(now){
  frame=0;if(!allowed()){stop();return;}
  if(now-lastPaint>=FRAME_INTERVAL-.25){
   lastPaint=now;clear();const arrival=ease((now-started)/1700);
   motes=motes.map(p=>now-p.birth>=p.life?mote(now,p.slot):p);
   trails=trails.map(p=>now-p.birth>=p.life?trail(now,p.slot):p);
   for(const p of trails)drawTrail(p,now,arrival);
   for(const p of motes)drawMote(p,now,arrival);
  }
  frame=host.requestAnimationFrame(draw);
 }
 function sync(){stop();if(allowed()){size();timer=host.setTimeout(start,280);}}
 function hide(){pageActive=false;stop();}
 function show(){pageActive=true;sync();}
 // Safari toolbar resizes preserve a running field and one animation chain.
 function resize(){
  if(destroyed||!pageActive||resizeFrame)return;
  resizeFrame=host.requestAnimationFrame(()=>{
   resizeFrame=0;const previousWidth=width,previousHeight=height;size();
   if(motes.length&&allowed()){
    const scaleX=width/previousWidth,scaleY=height/previousHeight;
    for(const p of [...motes,...trails]){p.x*=scaleX;p.y*=scaleY;}
    // Refresh density only when the viewport crosses a phone/tablet breakpoint.
    const count=moteCount();
    if(count!==motes.length){sync();return;}
    host.cancelAnimationFrame(frame);lastPaint=-Infinity;draw(host.performance.now());
   }
  });
 }
 size();sync();
 doc.addEventListener('visibilitychange',sync);doc.addEventListener('focusin',sync);doc.addEventListener('focusout',sync);
 host.addEventListener('resize',resize);host.addEventListener('pagehide',hide);host.addEventListener('pageshow',show);
 reduced.addEventListener('change',sync);
 return{destroy(){
  destroyed=true;stop();
  doc.removeEventListener('visibilitychange',sync);doc.removeEventListener('focusin',sync);doc.removeEventListener('focusout',sync);
  host.removeEventListener('resize',resize);host.removeEventListener('pagehide',hide);host.removeEventListener('pageshow',show);
  reduced.removeEventListener('change',sync);canvas.remove();
 }};
}
