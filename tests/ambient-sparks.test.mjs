import test from 'node:test';
import assert from 'node:assert/strict';
import {createAmbientSparks} from '../public/app/ambient-sparks.mjs';

function fixture({reduced=false,noContext=false}={}){
 let time=0,id=0;const frames=new Map(),timers=new Map(),events=new Map(),mediaEvents=new Map();
 const calls=[];const gradient=kind=>(...v)=>{calls.push([kind,...v]);return{addColorStop:(...args)=>calls.push(['stop',...args])};};
 const ctx={clearRect:(...v)=>calls.push(['clear',...v]),setTransform:(...v)=>calls.push(['transform',...v]),createRadialGradient:gradient('radial'),createLinearGradient:gradient('linear'),beginPath(){},arc:(...v)=>calls.push(['arc',...v]),fill(){},moveTo:(...v)=>calls.push(['move',...v]),lineTo:(...v)=>calls.push(['line',...v]),stroke(){}};
 const listen=(map,type,fn)=>{if(!map.has(type))map.set(type,new Set());map.get(type).add(fn);};
 const remove=(map,type,fn)=>map.get(type)?.delete(fn);
 const canvas={dataset:{},style:{},setAttribute:(k,v)=>{canvas[k]=v;},getContext:()=>noContext?null:ctx,remove:()=>{canvas.removed=true;}};
 const body={prepend:()=>{canvas.appended=true;}};
 const doc={body,hidden:false,activeElement:null,createElement:()=>canvas,querySelector:()=>({getBoundingClientRect:()=>({bottom:150})}),elementFromPoint:()=>body,addEventListener:(type,fn)=>listen(events,type,fn),removeEventListener:(type,fn)=>remove(events,type,fn)};
 const media={matches:reduced,addEventListener:(type,fn)=>listen(mediaEvents,type,fn),removeEventListener:(type,fn)=>remove(mediaEvents,type,fn)};
 const host={innerWidth:390,innerHeight:844,devicePixelRatio:3,performance:{now:()=>time},matchMedia:()=>media,requestAnimationFrame:fn=>{frames.set(++id,fn);return id;},cancelAnimationFrame:key=>frames.delete(key),setTimeout:(fn,wait)=>{timers.set(++id,{fn,due:time+wait});return id;},clearTimeout:key=>timers.delete(key),addEventListener:(type,fn)=>listen(events,type,fn),removeEventListener:(type,fn)=>remove(events,type,fn)};
 const fire=type=>events.get(type)?.forEach(fn=>fn());
 const advance=ms=>{time+=ms;for(const [key,t]of [...timers])if(t.due<=time){timers.delete(key);t.fn();}const tick=[...frames];frames.clear();for(const [,fn]of tick)fn(time);};
 return {host,doc,media,canvas,ctx,calls,frames,timers,events,mediaEvents,fire,advance,changeMotion:value=>{media.matches=value;mediaEvents.get('change')?.forEach(fn=>fn());},create:()=>createAmbientSparks({host,doc,random:()=>.5})};
}

test('portrait phone maintains a sparse decorative field across particle lifetimes',()=>{
 const f=fixture(),controller=f.create();assert.equal(f.canvas.appended,true);assert.equal(f.canvas['aria-hidden'],'true');assert.equal(f.canvas.width,780);assert.equal(f.canvas.height,1688);assert.equal(f.ctx.lineCap,'round');
 f.advance(300);assert.equal(f.canvas.dataset.active,'true');assert.equal(f.canvas.dataset.kind,'ambient');
 const motes=Number(f.canvas.dataset.motes),trails=Number(f.canvas.dataset.trails);assert.equal(motes,15);assert.ok(trails>0&&trails<=2);
 f.advance(15000);f.advance(1000);assert.equal(f.canvas.dataset.active,'true');assert.equal(Number(f.canvas.dataset.motes),motes);assert.equal(Number(f.canvas.dataset.trails),trails);assert.equal(f.frames.size,1);assert.equal(f.timers.size,0);
 const points=f.calls.filter(c=>['arc','move','line','radial','linear'].includes(c[0]));assert.ok(points.length>0);assert.ok(points.every(c=>c.slice(1).every(Number.isFinite)));controller.destroy();
});

test('phone motes reach empty central card space as well as the outer edges',()=>{
 const f=fixture(),card={tagName:'A',childNodes:[]};
 f.doc.elementFromPoint=()=>card;
 f.host.getComputedStyle=()=>({backgroundColor:'rgba(0, 0, 0, 0)',backgroundImage:'none'});
 const controller=f.create();f.advance(300);f.advance(2000);
 const points=f.calls.filter(c=>c[0]==='arc');
 assert.ok(points.some(([,x])=>x>f.host.innerWidth*.2&&x<f.host.innerWidth*.8),'Phone should show motes through the middle');
 assert.ok(points.some(([,x])=>x<f.host.innerWidth*.1||x>f.host.innerWidth*.9),'Keep some motes around the outside');
 controller.destroy();
});

test('central paths avoid text, controls, opaque cards and text crossed during travel',()=>{
 const obstacles=[
  {tagName:'P',childNodes:[]},
  {tagName:'BUTTON',childNodes:[]},
  {tagName:'svg',childNodes:[]},
  {tagName:'DIV',childNodes:[{nodeType:3,textContent:'Keep this label readable'}]},
  {tagName:'A',childNodes:[],backgroundColor:'rgb(20, 25, 31)'},
  {tagName:'DIV',childNodes:[],isContentEditable:true},
  {tagName:'DIV',childNodes:[],getAttribute:()=> 'button'},
 ];
 for(const obstacle of obstacles){
  const f=fixture();f.doc.elementFromPoint=()=>obstacle;
  f.host.getComputedStyle=hit=>({backgroundColor:hit.backgroundColor||'rgba(0, 0, 0, 0)',backgroundImage:'none'});
  const controller=f.create();f.advance(300);f.advance(2000);
  assert.ok(f.calls.filter(c=>c[0]==='arc').every(([,x])=>x<f.host.innerWidth*.1||x>f.host.innerWidth*.9),`Avoid ${obstacle.tagName} foreground`);
  controller.destroy();
 }
 const f=fixture();
 // The birth point is clear, but its upward path would cross a text line.
 f.doc.elementFromPoint=(x,y)=>y>500?f.doc.body:{tagName:'P'};
 const controller=f.create();f.advance(300);f.advance(2000);
 assert.ok(f.calls.filter(c=>c[0]==='arc').every(([,x])=>x<f.host.innerWidth*.1||x>f.host.innerWidth*.9));
 controller.destroy();
});

test('real lifecycle conditions stop all drawing and resume without piled-up timers',()=>{
 const f=fixture(),controller=f.create();f.advance(300);assert.equal(f.frames.size,1);
 f.doc.hidden=true;f.fire('visibilitychange');assert.equal(f.canvas.dataset.active,'false');assert.equal(f.frames.size,0);assert.equal(f.timers.size,0);
 f.doc.hidden=false;f.fire('visibilitychange');f.fire('visibilitychange');assert.equal(f.timers.size,1);f.advance(300);assert.equal(f.canvas.dataset.active,'true');
 f.fire('pagehide');assert.equal(f.frames.size,0);f.fire('pageshow');assert.equal(f.timers.size,1);controller.destroy();assert.equal(f.frames.size,0);assert.equal(f.timers.size,0);assert.equal(f.canvas.removed,true);assert.ok([...f.events.values(),...f.mediaEvents.values()].every(set=>set.size===0));
});

test('reduced motion never schedules particles and changing preference clears immediately',()=>{
 const f=fixture({reduced:true}),controller=f.create();assert.equal(f.timers.size,0);assert.equal(f.frames.size,0);f.advance(5000);assert.equal(f.calls.some(c=>c[0]==='arc'),false);
 f.changeMotion(false);f.advance(300);assert.equal(f.canvas.dataset.active,'true');f.changeMotion(true);assert.equal(f.canvas.dataset.active,'false');assert.equal(f.frames.size,0);assert.equal(f.timers.size,0);controller.destroy();
});

test('typing suppresses background particles and leaving the editor resumes them',()=>{
 const f=fixture(),controller=f.create();f.advance(300);f.doc.activeElement={tagName:'TEXTAREA'};f.fire('focusin');assert.equal(f.canvas.dataset.active,'false');assert.equal(f.timers.size,0);
 f.doc.activeElement={tagName:'BUTTON'};f.fire('focusin');f.advance(300);assert.equal(f.canvas.dataset.active,'true');controller.destroy();
});

test('repeated Safari toolbar resizes preserve the field and one animation chain',()=>{
 const f=fixture(),controller=f.create();f.advance(300);f.host.innerHeight=780;f.fire('resize');f.fire('resize');f.advance(16);assert.equal(f.canvas.height,1560);assert.equal(f.canvas.dataset.active,'true');assert.equal(f.frames.size,1);assert.equal(f.timers.size,0);controller.destroy();
});

test('high-refresh displays paint at thirty frames per second without accumulating callbacks',()=>{
 const f=fixture(),controller=f.create();f.advance(300);
 const before=f.calls.filter(c=>c[0]==='clear').length;
 for(let tick=0;tick<120;tick++)f.advance(1000/120);
 const paints=f.calls.filter(c=>c[0]==='clear').length-before;
 assert.ok(paints>=29&&paints<=31,`Expected about 30 paints during 120 animation frames, got ${paints}`);assert.equal(f.frames.size,1);assert.equal(f.timers.size,0);controller.destroy();
});

test('pagehide remains paused through focus, visibility and resize events until pageshow',()=>{
 const f=fixture(),controller=f.create();f.advance(300);f.fire('resize');f.fire('pagehide');
 assert.equal(f.canvas.dataset.active,'false');assert.equal(f.frames.size,0);assert.equal(f.timers.size,0);
 const before=f.calls.filter(c=>c[0]==='arc').length;
 for(const event of ['focusin','focusout','visibilitychange','resize','resize'])f.fire(event);
 f.advance(2000);assert.equal(f.calls.filter(c=>c[0]==='arc').length,before);assert.equal(f.frames.size,0);assert.equal(f.timers.size,0);
 f.fire('pageshow');assert.equal(f.timers.size,1);f.advance(300);assert.equal(f.canvas.dataset.active,'true');assert.equal(f.frames.size,1);controller.destroy();
});

test('large displays keep the backing canvas within four million pixels',()=>{
 const f=fixture();f.host.innerWidth=3840;f.host.innerHeight=2160;
 const controller=f.create();assert.ok(f.canvas.width>0&&f.canvas.height>0);assert.ok(f.canvas.width*f.canvas.height<=4000000);assert.ok(f.canvas.width<f.host.innerWidth);assert.equal(f.canvas.style.width,'3840px');assert.equal(f.canvas.style.height,'2160px');controller.destroy();
});

test('canvas unavailable is a harmless no-op rather than a startup failure',()=>{
 const f=fixture({noContext:true});assert.doesNotThrow(()=>f.create().destroy());assert.equal(f.canvas.appended,undefined);assert.equal(f.timers.size,0);
});

test('spark count stays at 15 on phones and increases proportionally on larger screens',()=>{
 for(const [width,expected] of [[390,15],[768,19],[1366,23]]){
  const f=fixture();f.host.innerWidth=width;
  const controller=f.create();f.advance(300);
  assert.equal(Number(f.canvas.dataset.motes),expected,`Unexpected mote count at ${width}px`);
  controller.destroy();
 }
});
