/* Picture mode: used automatically when 3D graphics (WebGL) cannot start on a device.
   Every scene is shown as a picture rendered from the real 3D app; narration, missions,
   quizzes, games and tap-to-explore all keep working. */
window.SE=window.SE||{};
(function(){
const say=t=>SE.audio&&SE.audio.say(t);
const S0=SE.three||{};
const S=SE.three=Object.assign(S0,{});
const TAU=Math.PI*2;
let box,imgA,imgB,hotEl,front=true,cur=null,timers=[];
S.picMode=false;
S.initPic=function(canvas,labels){
  S.picMode=true; canvas.style.display='none'; labels.style.display='none';
  box=document.createElement('div'); box.id='picBox';
  box.innerHTML='<img alt="" class="pa"><img alt="" class="pb"><div class="hot"></div><div class="flash"></div>';
  canvas.parentNode.insertBefore(box,canvas.nextSibling);
  imgA=box.querySelector('.pa'); imgB=box.querySelector('.pb'); hotEl=box.querySelector('.hot');
  const st=document.createElement('style'); st.textContent=`#picBox{position:fixed;inset:0;background:#02040c;overflow:hidden}
#picBox img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .7s;animation:kb 24s ease-in-out infinite alternate}
#picBox img.on{opacity:1}
@keyframes kb{from{transform:scale(1)}to{transform:scale(1.06)}}
#picBox .hot{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}
#picBox .hot button{position:absolute;border-radius:999px;background:transparent;border:2px solid transparent;cursor:pointer}
#picBox .hot button:hover,#picBox .hot button:focus-visible{border-color:#5fe3ff;box-shadow:0 0 0 4px rgba(95,227,255,.25)}
#picBox .hot button.got{border-color:#47e08a;background:rgba(71,224,138,.25)}
#picBox .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .15s}
@media (prefers-reduced-motion:reduce){#picBox img{animation:none}}`;
  document.head.appendChild(st);
  addEventListener('resize',layoutHot);
};
// hotspot layer covers the same area as the "cover"-fitted 1280×800 picture
function layoutHot(){ if(!hotEl) return; const W=innerWidth,H=innerHeight,s=Math.max(W/1280,H/800); hotEl.style.width=1280*s+'px'; hotEl.style.height=800*s+'px'; }
function view(key){ if(!key) return; const next=front?imgB:imgA, prev=front?imgA:imgB; front=!front;
  next.onload=()=>{ next.classList.add('on'); prev.classList.remove('on'); };
  next.src=key.startsWith('data:')?key:'pic-'+key+'.jpg'; if(next.complete&&next.naturalWidth) next.onload();
  if(cur) cur.key=key; hot(key); }
function hot(key){ layoutHot(); hotEl.innerHTML=''; const list=(SE.PICS&&SE.PICS[key])||[];
  list.forEach(h=>{ if(!cur||!cur.tap) return; const b=document.createElement('button'); b.type='button'; b.setAttribute('aria-label',h.t.replace(/^sample\d/,'Glowing rock sample'));
    Object.assign(b.style,{left:h.x*100+'%',top:h.y*100+'%',width:h.w*100+'%',height:h.h*100+'%'});
    b.onclick=e=>{ e.stopPropagation(); cur.tap(h.t,b); }; hotEl.appendChild(b); }); }
const later=(fn,ms)=>{ const t=setTimeout(fn,ms); timers.push(t); return t; };
const every=(fn,ms)=>{ const t=setInterval(fn,ms); timers.push(t); return t; };
const nameToPlanet=t=>SE.ORDER.find(k=>SE.P[k].name===t);

/* --- feature narration (same words as the 3D version) --- */
const FSAY={
 sunHeat:'The side facing the Sun gets super hot. Mercury has almost no air to hold the heat, so the dark side gets freezing cold!',
 clouds:'We are flying down through the thick clouds of Venus. Below is a dry, rocky land with volcanoes. It is hotter than an oven here, because the thick clouds trap the heat like a heavy blanket. That is why Venus is even hotter than Mercury!',
 moon:'This is our Moon, going around Earth. The distance is not to scale: the real Moon is much farther away!',
 dayNight:'Look at the line between light and dark. On the bright side it is daytime. On the dark side it is night, and you can see city lights glowing!',
 olympus:'This is Olympus Mons, a giant volcano. It is the tallest volcano known in our Solar System, about two and a half times as tall as Mount Everest!',
 valles:'This long crack is Valles Marineris, a giant canyon. It is so long it would stretch across Australia!',
 redspot:'Look at the Great Red Spot. It is a giant storm, spinning round and round. It is bigger than the whole Earth, and it has been blowing for hundreds of years!',
 rings:'Look closely at the rings. They are made of billions of pieces of ice and rock, all flying around Saturn. Some are as tiny as sand, and some are as big as a house!',
 sideways:'See the yellow line? That is the way Uranus spins. Uranus is tipped right over on its side, so it rolls around the Sun like a ball!',
 winds:'Whoosh! Neptune has the fastest winds in the Solar System. They can blow faster than two thousand kilometres an hour, faster than a jet plane!',
 triton:'Meet Triton, Neptune’s biggest moon. It is icy and very cold. And it goes around Neptune backwards, the opposite way to Neptune’s spin!',
 craters:'Look at all the craters! They were made long ago when space rocks crashed into Mercury.'};
const FKEY={mercury:{craters:'mercury_craters',sunHeat:'mercury_heat'},venus:{clouds:'venus_surface'},earth:{moon:'earth_moon',dayNight:'earth_daynight'},mars:{olympus:'mars_olympus',valles:'mars_valles'},
 jupiter:{redspot:'planet_jupiter'},saturn:{rings:'saturn_rings'},uranus:{sideways:'uranus_sideways'},neptune:{winds:'neptune_winds',triton:'neptune_triton'}};

/* --- comparison lab: drawn in 2D at true relative sizes --- */
function compareImage(a,b){ const c=document.createElement('canvas'); c.width=1280; c.height=800; const x=c.getContext('2d');
  const g=x.createRadialGradient(640,400,50,640,400,800); g.addColorStop(0,'#141a40'); g.addColorStop(1,'#02040c'); x.fillStyle=g; x.fillRect(0,0,1280,800);
  for(let i=0;i<500;i++){ x.fillStyle=`rgba(255,255,255,${Math.random()*0.8})`; x.fillRect(Math.random()*1280,Math.random()*800,1.4,1.4); }
  const P=SE.P, m=Math.max(P[a].xE,P[b].xE), R=230; const ra=Math.max(3,P[a].xE/m*R), rb=Math.max(3,P[b].xE/m*R);
  const draw=(k,cx,r)=>{ const cy=380; if(k==='saturn'){ ring(cx,cy,r,true); } const src=k==='earth'&&SE.TEX?earthImg:S.planetCanvas(k);
    x.save(); x.beginPath(); x.arc(cx,cy,r,0,TAU); x.clip(); if(src&&(src.width||src.naturalWidth)) x.drawImage(src,(src.width||src.naturalWidth)*0.25,0,(src.width||src.naturalWidth)*0.5,(src.height||src.naturalHeight),cx-r*1.3,cy-r,r*2.6,r*2); else { x.fillStyle=P[k].color; x.fill(); }
    const sh=x.createRadialGradient(cx-r*0.4,cy-r*0.4,r*0.1,cx,cy,r*1.05); sh.addColorStop(0,'rgba(255,255,255,.15)'); sh.addColorStop(0.6,'rgba(0,0,0,0)'); sh.addColorStop(1,'rgba(0,0,0,.7)'); x.fillStyle=sh; x.fillRect(cx-r,cy-r,2*r,2*r); x.restore();
    if(k==='saturn') ring(cx,cy,r,false);
    x.fillStyle='#fff'; x.font='700 30px Nunito, sans-serif'; x.textAlign='center'; x.fillText(P[k].name,cx,cy+Math.max(r,20)+48); };
  function ring(cx,cy,r,back){ x.save(); x.translate(cx,cy); x.rotate(-0.3); x.strokeStyle='rgba(230,210,165,.85)'; x.lineWidth=Math.max(2,r*0.12); x.beginPath(); x.ellipse(0,0,r*2.1,r*0.5,0,back?Math.PI:0,back?TAU:Math.PI); x.stroke(); x.restore(); }
  const gap=60, total=2*ra+2*rb+gap; let left=640-total/2; draw(a,left+ra,ra); draw(b,left+2*ra+gap+rb,rb);
  x.fillStyle='rgba(200,210,240,.8)'; x.font='600 22px Nunito, sans-serif'; x.textAlign='center'; x.fillText('True sizes compared',640,740);
  return c.toDataURL('image/jpeg',0.85); }
let earthImg=null; if(SE.TEX){ earthImg=new Image(); earthImg.src=SE.TEX.earth; }

/* --- scene builders --- */
const B={
 home:()=>({key:'home'}), space:()=>({key:'space'}), universe:()=>({key:'universe'}), galaxy:()=>({key:'galaxy'}), earthmoon:()=>({key:'earthmoon'}), earthsun:()=>({key:'earthsun'}),
 stars:()=>({key:'stars',tap:t=>say(t+'.')}),
 planets3:()=>({key:'planets3',tap:t=>say(t)}),
 sunclose:o=>({key:o.safety?'sun_safe':'sun'}),
 daynight:()=>{ let fast=false; return {key:'daynight',spin(){ fast=!fast; say(fast?'Earth spins round and round. Day, then night, then day again!':'Normal speed.'); return fast; }}; },
 shadows:()=>({key:'shadows0',setSun(v){ view('shadows'+(v<0.33?0:v<0.66?1:2)); }}),
 solar:o=>({key:o.real?'solar_real':'solar',tap(t){ const k=nameToPlanet(t); if(k) S.onPlanetTap(k); else if(t==='Sun') say('The Sun. It is a star, not a planet!'); },
   overview(){}, setSpeed(){}, focus(k){ S.onPlanetTap(k); }}),
 zoom:()=>{ let st=0; return {key:'zoom0',stage:()=>st,next(){ if(st<4){ st++; view('zoom'+st); return st; } return -1; },restart(){ st=0; view('zoom0'); }}; },
 planet:o=>{ const k=o.planet; let cmp=false, on={}; const api={key:'planet_'+k,
   compareEarth(){ if(k==='earth') return false; cmp=!cmp; view(cmp?k+'_cmp':'planet_'+k); return cmp; }};
   S.planetFeat={}; Object.keys(FSAY).forEach(f=>{ S.planetFeat[f]=()=>{ const key=(FKEY[k]||{})[f]; if(!key) return false; on[f]=!on[f]; const toggles=['clouds','moon','sideways','winds','triton'].includes(f);
     view(toggles&&!on[f]?'planet_'+k:key); if(!toggles||on[f]) say(FSAY[f]); return toggles?on[f]:true; }; });
   S.planetFeat.rover=()=>S.onRover&&S.onRover(); return api; },
 compare:o=>({key:compareImage(o.a||'earth',o.b||'mars')}),
 core:o=>{ let exploded=o.mode==='explode', sel=-1, placed=0; const L=SE.LAYERS.map(l=>l.name);
   const api={key:o.mode==='closed'?'core_closed':exploded?'core_explode':'core_open',
     open(cb){ SE.audio.sfx('whoosh'); SE.audio.sfx('boom'); later(()=>view('core_open'),400); later(()=>cb&&cb(),2200); },
     select(i){ sel=i; if(i>=0) view('core_l'+i); S.onLayerTap(i); }, sel:()=>sel,
     zoomLayer(i){ exploded=false; api.select(i); },
     explode(on){ exploded=on===undefined?!exploded:on; view(exploded?'core_explode':'core_open'); SE.audio.sfx('whoosh'); return exploded; },
     toggle(){ return true; }, spinLayer(){}, showAll(){}, hideAllForBuild(){ placed=0; view('core_explode'); },
     placeLayer(){ placed++; SE.audio.sfx('tap'); if(placed>=4) later(()=>view('core_open'),400); },
     assembledView(){ exploded=false; view('core_open'); }, isExploded:()=>exploded,
     onFly(){ if(sel===0||api.key==='core_l0') view('core_surface'); },
     tap(t){ const i=L.indexOf(t); if(i>=0) api.select(i); }};
   if(o.layer!==undefined){ api.key='core_l'+o.layer; later(()=>S.onLayerTap(o.layer),50); }
   return api; },
 atmo:()=>{ const api={key:'atmo',sel(i){ view('atmo'+i); say(SE.ATMO[i].say); S.onPick('atmo',i); },tap(t){ const i=SE.ATMO.findIndex(a=>t.startsWith(a.name)); if(i>=0) api.sel(i); }}; return api; },
 weather:o=>{ let kind=o.kind||'sunny'; const fl=()=>box.querySelector('.flash');
   const api={key:'weather_'+kind,kind:()=>kind,set(k){ kind=k; view('weather_'+k); SE.audio.loop('rain',k==='rainy'||k==='stormy'); SE.audio.loop('wind',k==='windy'||k==='stormy'); },flash(){}};
   every(()=>{ if(kind!=='stormy') return; const f=fl(); f.style.opacity=0.8; setTimeout(()=>f.style.opacity=0,140); setTimeout(()=>SE.audio.sfx('thunder'),600); },4200);
   later(()=>api.set(kind),10); return api; },
 watercycle:()=>{ let stage=0, auto=true, t=0; const names=['Evaporation','Condensation','Precipitation','Collection'];
   const SAY=['Evaporation! The Sun warms the sea. Water turns into invisible vapour and floats up into the sky.','Condensation! High up, the air is cold. The vapour cools down and turns into tiny drops. They make a cloud.','Precipitation! The drops join together and get heavy. They fall as rain, or snow when it is cold.','Collection! The water runs down rivers and collects in lakes and the sea. Then the cycle starts again!'];
   const api={key:'water0',go(i,speak){ stage=i; t=0; view('water'+i); if(speak){ auto=false; say(SAY[i]); } S.onPick('water',i); },setAuto:a=>auto=a,
     tap(txt){ const i=names.findIndex(n=>txt.includes(n)); if(i>=0) api.go(i,true); }};
   every(()=>{ if(auto) api.go((stage+1)%4); },6500); return api; },
 moonclose:()=>{ let c=false; return {key:'moonclose',craters(){ view('moon_craters'); say('Zoom in on the craters. Some are tiny, and some are hundreds of kilometres wide!'); },
   compareEarth(){ c=!c; view(c?'moon_cmp':'moonclose'); if(c) say('Earth is about four times wider than the Moon. About fifty Moons could fit inside Earth!'); return c; }}; },
 phases:()=>{ let v=0.25, play=null; const api={key:'phase2',set(nv){ v=nv; view('phase'+(Math.round(v*8)%8)); S.onPhase&&S.onPhase(v,v*TAU); },
   play(){ if(play){ clearInterval(play); play=null; return false; } play=every(()=>api.set((v+1/8)%1),1600); return true; }}; return api; },
 moonland:()=>{ let landed=false; return {key:'moonland0',land(done){ if(landed) return; SE.audio.sfx('whoosh'); later(()=>{ view('moonland1'); SE.audio.sfx('boom'); landed=true; done&&done(); },1800); },
   lookEarth(){ view('moonland2'); }, isLanded:()=>landed}; },
 objects:o=>({key:'obj_'+(o.kind||'asteroid'),set(k){ view('obj_'+k); }}),
 rover:()=>{ let found=0; return {key:'rover',keys:{},found:()=>found,tap(t,b){ if(!t.startsWith('sample')||b.classList.contains('got')) return; b.classList.add('got'); found++; SE.audio.sfx('good'); S.onRoverSample&&S.onRoverSample(found); }}; },
 trophy:o=>({key:'trophy'+Math.min(7,(o.parts||[]).length)})
};

/* --- the same API the app uses for 3D --- */
S.enablePictures=function(){
  S.show=function(name,opt={}){ timers.forEach(t=>{ clearTimeout(t); clearInterval(t); }); timers=[]; SE.audio&&SE.audio.stopLoops&&SE.audio.stopLoops();
    cur=(B[name]||B.space)(opt)||{}; cur.name=name; const k=cur.key; cur.key=null; view(k); return cur; };
  S.cmd=function(c,...a){ if(cur&&cur[c]) return cur[c](...a); };
  S.current=()=>cur;
  S.fly=function(p,t,d,done){ if(cur&&cur.onFly) cur.onFly(); if(done) later(done,300); };
  S.tween=(d,f,done)=>{ f(1); done&&later(done,10); };
  S.setQuality=()=>{}; S.setPaused=()=>{};
  S.arSupported=async()=>false;
  S.label=()=>({el:document.createElement('div'),hide:false});
};
})();
