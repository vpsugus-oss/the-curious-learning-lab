/* SPACE EXPLORER — app flow. Concept and design by Suganti Veerapandian. */
{
const $=s=>document.querySelector(s), A=SE.audio, S=SE.three, P=SE.P, ORDER=SE.ORDER;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const ICON={spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M11 5L6 9H3v6h3l5 4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  play:'<path d="M7 4l13 8-13 8z"/>',pause:'<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'};

/* ---------------- progress (local, this browser only) ---------------- */
const KEY='spaceExplorer.v1';
const blank=()=>({steps:{},missions:{},topics:{},levels:{},passport:{},badges:[],parts:[],time:0,narr:0,replays:0,nick:'',settings:{quality:'balanced',slow:false,volume:0.9,music:0.5,reduced:null,musicOn:true},log:[]});
let PR=blank(); try{ const s=JSON.parse(localStorage.getItem(KEY)||'null'); if(s) PR=Object.assign(blank(),s); }catch(e){}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(PR)); }catch(e){} };
function record(topic,ok){ if(!topic) return; const t=PR.topics[topic]||(PR.topics[topic]={c:0,w:0}); ok?t.c++:t.w++; save(); }
function award(b){ if(!PR.badges.includes(b)){ PR.badges.push(b); save(); return true; } return false; }
setInterval(()=>{ if(!document.hidden){ PR.time+=10; save(); } },10000);

/* ---------------- planet thumbnails ---------------- */
const imgs={}; ['earth','moon','sun'].forEach(k=>{ imgs[k]=new Image(); imgs[k].src=(SE.TEX&&SE.TEX[k])||'tex/'+k+'.jpg'; });
const thumbCache={};
function thumb(k,size=96){ const key=k+size; if(thumbCache[key]) return thumbCache[key];
  const c=document.createElement('canvas'); c.width=c.height=size; const x=c.getContext('2d'); const r=size*(k==='saturn'?0.3:0.46), cx=size/2;
  const src = imgs[k]&&imgs[k].complete&&imgs[k].naturalWidth ? imgs[k] : (P[k]? S.planetCanvas(k) : null);
  if(k==='saturn'){ x.save(); x.translate(cx,cx); x.rotate(-0.35); x.strokeStyle='rgba(225,205,160,.9)'; x.lineWidth=size*0.06; x.beginPath(); x.ellipse(0,0,r*1.9,r*0.5,0,Math.PI,2*Math.PI); x.stroke(); x.restore(); }
  x.save(); x.beginPath(); x.arc(cx,cx,r,0,7); x.clip(); if(src) x.drawImage(src,src.width*0.25,0,src.width*0.5,src.height,cx-r*1.3,cx-r,r*2.6,r*2); else { x.fillStyle=(P[k]&&P[k].color)||'#888'; x.fill(); }
  const g=x.createRadialGradient(cx-r*0.4,cx-r*0.4,r*0.1,cx,cx,r*1.05); g.addColorStop(0,'rgba(255,255,255,.18)'); g.addColorStop(0.6,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.65)'); x.fillStyle=g; x.fillRect(0,0,size,size); x.restore();
  if(k==='saturn'){ x.save(); x.translate(cx,cx); x.rotate(-0.35); x.strokeStyle='rgba(235,215,170,.95)'; x.lineWidth=size*0.06; x.beginPath(); x.ellipse(0,0,r*1.9,r*0.5,0,0,Math.PI); x.stroke(); x.restore(); }
  return thumbCache[key]=c.toDataURL(); }
const timg=(k,s)=>`<img alt="" src="${thumb(k,s)}">`;

/* ---------------- narration UI ---------------- */
const cosmoEl=$('#cosmo'), capEl=$('#caption'), whoEl=$('#who');
A.onSpeak=l=>{ capEl.textContent=l.t; whoEl.textContent=l.v==='c'?'COSMO':'NARRATOR'; whoEl.className=l.v==='c'?'':'n'; cosmoEl.classList.add('talk'); setPlayIcon(true); PR.narr++; };
A.onEnd=()=>{ cosmoEl.classList.remove('talk'); setPlayIcon(false); };
function setPlayIcon(speaking){ $('#playIco').innerHTML=speaking&&!A.isPaused()?ICON.pause:ICON.play; }
const say=(lines,done)=>A.say(lines,{onDone:done});
const C=t=>({v:'c',t}), N=t=>({v:'n',t});
$('#bPlay').onclick=()=>{ A.init(); if(A.isSpeaking()){ const p=A.pause(); setPlayIcon(!p); } else A.replay(); };
$('#bReplay').onclick=()=>{ A.init(); A.replay(); PR.replays++; };
$('#bSlow').onclick=()=>{ A.settings.slow=!A.settings.slow; PR.settings.slow=A.settings.slow; save(); $('#bSlow').classList.toggle('on',A.settings.slow); say([C(A.settings.slow?'Okay! I will talk slowly.':'Okay! Normal speed.')]); };
cosmoEl.onclick=()=>{ A.init(); A.replay(); };
const PRAISE=['Wonderful!','Great thinking, space explorer!','Fantastic!','You got it!','Super star!','Brilliant!'];
const praise=()=>PRAISE[Math.floor(Math.random()*PRAISE.length)];

/* ---------------- screens ---------------- */
const screens=['#home','#map','#brief','#games','#myspace','#complete'];
function showScreen(id){ screens.forEach(s=>$(s).classList.toggle('hidden',s!==id)); const inStep=!id; $('#stepbar').classList.toggle('hidden',!inStep); if(id){ hideStepUI(); } }
function hideStepUI(){ $('#tools').classList.add('hidden'); $('#panel').classList.add('hidden'); $('#bPanel').classList.add('hidden'); closeAct(); $('#bNext').classList.add('hidden'); $('#bBack').classList.add('hidden'); }
function fadeTo(fn){ const f=$('#fade'); f.classList.add('on'); setTimeout(()=>{ fn(); setTimeout(()=>f.classList.remove('on'),80); }, S.reduced?50:450); }
function scene(name,opt){ return S.show(name,opt||{}); }

/* ---------------- HOME ---------------- */
const HOME_OPTS=[['Explore the Universe','galaxy',()=>openMission(0)],['Meet the Planets','jupiter',()=>openMission(1)],['Journey Inside Earth','core',()=>openMission(3)],['Space Games','saturn',()=>goGames()],['My Space Achievements','badge',()=>goMySpace()]];
function goHome(speak=true){ state.m=-1; A.setMood('wonder'); fadeTo(()=>{ scene('home'); showScreen('#home');
  $('#homeOpts').innerHTML=HOME_OPTS.map((o,i)=>`<button class="opt" data-i="${i}">${o[1]==='core'?'<img alt="" src="'+coreThumb()+'">':o[1]==='badge'?'<img alt="" src="'+badgeThumb()+'">':o[1]==='galaxy'?'<img alt="" src="'+galThumb()+'">':timg(o[1],84)}${o[0]}</button>`).join('');
  $('#homeOpts').querySelectorAll('button').forEach(b=>b.onclick=()=>{ A.sfx('tap'); HOME_OPTS[b.dataset.i][2](); }); });
  if(speak) say([C('Hello, explorer! I am Cosmo. Today, we are going on an amazing journey. Fasten your space helmet. Let’s explore!'),C('Tap the big orange button to start your space journey.')]); }
function coreThumb(){ const c=document.createElement('canvas'); c.width=c.height=84; const x=c.getContext('2d'); [['#8b5a35',40],['#d9541e',37],['#ffa51f',22],['#ffe26a',8]].forEach(([col,r])=>{ x.fillStyle=col; x.beginPath(); x.arc(42,42,r,0,7); x.fill(); }); x.fillStyle='#2c6bd6'; x.beginPath(); x.moveTo(42,42); x.arc(42,42,41,Math.PI,Math.PI*2.5); x.fill(); x.fillStyle='#4a8f3c'; x.beginPath(); x.arc(60,58,12,0,7); x.fill(); return c.toDataURL(); }
function galThumb(){ const c=document.createElement('canvas'); c.width=c.height=84; const x=c.getContext('2d'); x.fillStyle='#0a0f2a'; x.fillRect(0,0,84,84); x.translate(42,42); for(let i=0;i<500;i++){ const t=Math.random(), a=(i%2)*Math.PI+t*6, r=t*38; x.fillStyle=`rgba(${190+Math.random()*60},${200+Math.random()*50},255,${0.9-t*0.6})`; x.fillRect(Math.cos(a)*r+(Math.random()-.5)*5,Math.sin(a)*r*0.7+(Math.random()-.5)*5,1.6,1.6);} const g=x.createRadialGradient(0,0,0,0,0,10); g.addColorStop(0,'#fff3d0'); g.addColorStop(1,'rgba(255,220,160,0)'); x.fillStyle=g; x.beginPath(); x.arc(0,0,10,0,7); x.fill(); return c.toDataURL(); }
function badgeThumb(){ const c=document.createElement('canvas'); c.width=c.height=84; const x=c.getContext('2d'); const g=x.createRadialGradient(30,28,4,42,42,40); g.addColorStop(0,'#fff3c4'); g.addColorStop(.5,'#ffb63d'); g.addColorStop(1,'#b86b00'); x.fillStyle=g; x.beginPath(); x.arc(42,42,38,0,7); x.fill(); x.fillStyle='#3a2200'; x.beginPath(); for(let i=0;i<10;i++){ const r=i%2?9:20, a=-Math.PI/2+i*Math.PI/5; x.lineTo(42+Math.cos(a)*r,42+Math.sin(a)*r);} x.fill(); return c.toDataURL(); }

/* ---------------- MISSION MAP ---------------- */
const M=SE.MISSIONS;
function nextMission(){ const i=M.findIndex(m=>!PR.missions[m.id]); return i<0?M.length-1:i; }
function goMap(speak=true){ A.setMood('wonder'); fadeTo(()=>{ if(!S.current()||S.current().name!=='home') scene('space'); showScreen('#map'); const nx=nextMission();
  $('#mpath').innerHTML=M.map((m,i)=>`${i?'<b></b>':''}<i class="${PR.missions[m.id]?'d':''}">${i+1}</i>`).join('');
  $('#mlist').innerHTML=M.map((m,i)=>{ const total=m.steps.length||5, done=m.steps.filter(s=>PR.steps[m.id+'.'+s.id]).length; return `<button class="mcard ${i===nx?'next':''}" data-i="${i}"><span class="n" style="background:${m.color}">${i+1}</span><span><h3>Mission ${i+1}: ${esc(m.title)}</h3><small>${m.challenge?'Final challenge · 5 levels':done+' of '+total+' stops explored'} · unlocks ${esc(m.part)}</small></span>${PR.missions[m.id]?'<span class="st">Done</span>':i===nx?'<span class="st nx">Next</span>':''}</button>`; }).join('');
  $('#mlist').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{ A.sfx('tap'); openMission(+b.dataset.i); }); });
  if(speak) say([C('Here is your mission map. Follow the glowing mission. Tap it to start!')]); }

/* ---------------- BRIEFING: Expectation → Journey → Outcome ---------------- */
const state={m:-1,s:0,quizOpen:false};
function openMission(i){ state.m=i; const m=M[i]; A.setMood(i===3?'deep':i===4?'bright':'wonder');
  fadeTo(()=>{ scene(m.challenge?'trophy':i===3?'core':i===4?'atmo':i===5?'moonclose':i===2?'planet':'space',{mode:'closed',planet:'earth',parts:PR.parts}); showScreen('#brief');
    $('#bKick').textContent='MISSION '+(i+1); $('#bTitle').textContent=m.title;
    $('#bExp').innerHTML=m.expect.map(e=>`<li>${esc(e)}</li>`).join('');
    $('#bJour').innerHTML=(m.challenge?SE.LEVELS.map(l=>({title:'Level: '+l.name,id:l.name})):m.steps).map(s=>`<li class="${PR.steps[m.id+'.'+s.id]?'d':''}">${esc(s.title)}</li>`).join('');
    $('#bOut').innerHTML=m.outcome.map(e=>`<li>${esc(e)}</li>`).join(''); });
  const n=m.challenge?5:m.steps.length;
  say([N(m.intro),C('Here is your plan. First: what you will learn. '+m.expect.join('. ')+'.'),C('Your journey has '+n+(m.challenge?' levels.':' stops.')),C('And by the end, you will be able to say: '+m.outcome.join('. ')+'.'),C('Ready? Tap Begin Mission!')]); }
$('#bBegin').onclick=()=>{ A.sfx('whoosh'); const m=M[state.m]; if(m.challenge) return startChallenge(); state.s=0; runStep(); };

/* ---------------- cinematic title cards ---------------- */
let cineTok=0;
function cinematicStop(){ cineTok++; $('#card').classList.remove('on'); $('#lbx').classList.remove('on'); }
function cinematic(cards,done){ const card=$('#card'), lb=$('#lbx'); lb.classList.add('on'); let i=0; const tok=++cineTok;
  const nextC=()=>{ if(tok!==cineTok) return; if(i>=cards.length){ card.classList.remove('on'); setTimeout(()=>lb.classList.remove('on'),900); done&&done(); return; } const c=cards[i++];
    card.innerHTML=(c.k?`<p>${esc(c.k)}</p>`:'')+(c.h?`<h1>${esc(c.h)}</h1>`:'')+(c.t?`<h2>${esc(c.t)}</h2>`:'')+(c.s?`<small>${esc(c.s)}</small>`:'');
    card.classList.add('on'); setTimeout(()=>{ if(tok!==cineTok) return; card.classList.remove('on'); setTimeout(nextC,S.reduced?100:1100); }, S.reduced?900:(c.d||2600)); };
  A.sfx('boom'); nextC(); }

/* ---------------- STEP RUNNER ---------------- */
function curStep(){ return M[state.m].steps[state.s]; }
function stepUI(){ const m=M[state.m], st=curStep(); $('#stepbar').classList.remove('hidden'); $('#stepTitle').textContent=st.title; $('#stepNum').textContent='Stop '+(state.s+1)+' of '+m.steps.length;
  $('#dots').innerHTML=m.steps.map((s,i)=>`<i class="${i===state.s?'c':PR.steps[m.id+'.'+s.id]?'d':''}"></i>`).join('');
  $('#bNext').classList.remove('hidden','glow'); $('#bBack').classList.remove('hidden'); }
function markStep(){ const m=M[state.m], st=curStep(); PR.steps[m.id+'.'+st.id]=true; if(st.planet&&st.planetStep) PR.passport[st.planet]=true; save(); }
function glowNext(){ $('#bNext').classList.add('glow'); }
function runStep(){ const m=M[state.m], st=curStep(); closeAct(); setTools([]); setPanel(null); screens.forEach(s=>$(s).classList.add('hidden'));
  fadeTo(()=>{ scene(st.scene,{planet:st.planet,mode:st.coreMode,layer:st.layer,glow:st.glow,safety:st.safety}); stepUI(); buildStep(st); }); }
$('#bNext').onclick=()=>{ A.sfx('tap'); if(state.m<0) return; const m=M[state.m]; if(m.challenge) return; markStep(); if(state.s<m.steps.length-1){ state.s++; runStep(); } else finishMission(); };
$('#bBack').onclick=()=>{ A.sfx('tap'); if(state.m<0) return; if(state.s>0){ state.s--; runStep(); } else openMission(state.m); };

function stepLines(st){ const L=[]; if(st.say) L.push(N(st.say)); if(st.compare) L.push(C('Here is a way to think about it: '+st.compare)); if(st.hint) L.push(C(st.hint)); return L; }
function qTool(st){ return tool('Quick check!',()=>quiz(st.q,{title:'Quick check',onDone:glowNext}),'big'); }
function afterNarr(st){ if(st.q&&st.q.length){ quiz(st.q,{title:'Quick check',onDone:glowNext}); } else glowNext(); }

function buildStep(st){
  if(st.planetStep) return planetStep(st.planet);
  // per-scene tools
  const T=[]; const sc=st.scene;
  if(sc==='solar'&&!st.activity){ T.push(...solarTools()); }
  if(sc==='sunclose'){ T.push(arTool('sun')); T.push(tool('Sun facts',()=>say([N('The Sun is about one hundred and nine times wider than Earth. Its surface is about five thousand five hundred degrees Celsius. Its light takes about eight minutes to reach us.')]))); setPanel(sunPanel()); }
  if(sc==='daynight'){ T.push(tool('Spin Earth faster',b=>{ const on=S.cmd('spin'); b.classList.toggle('on',on); })); }
  if(sc==='shadows'){ T.push(slider('Move the Sun',0.25,v=>S.cmd('setSun',v))); T.push(tool('Morning',()=>{ S.cmd('setSun',0.1); say([C('Morning! The Sun is low, so the shadow is long.')]); }),tool('Midday',()=>{ S.cmd('setSun',0.5); say([C('Midday! The Sun is high, so the shadow is short.')]); }),tool('Evening',()=>{ S.cmd('setSun',0.9); say([C('Evening! The shadow is long again, pointing the other way.')]); })); }
  if(sc==='planet'&&st.planet==='earth'){ T.push(tool('Day & night',()=>S.planetFeat.dayNight()),tool('Show the Moon',b=>b.classList.toggle('on',!!S.planetFeat.moon())),arTool('earth')); setPanel(planetPanel('earth')); }
  if(sc==='earthsun'||sc==='earthmoon'||sc==='planets3'||sc==='galaxy'||sc==='universe'||sc==='space'){ }
  if(sc==='stars') T.push(tool('Tap a star to hear its colour',()=>say([C('Tap any star, or its name.')])));
  if(sc==='core'&&st.layer!==undefined) T.push(...coreTools(st.layer));
  if(sc==='moonclose'){ T.push(tool('Zoom to craters',()=>S.cmd('craters')),tool('Compare with Earth',b=>b.classList.toggle('on',!!S.cmd('compareEarth'))),arTool('moon')); }
  if(st.activity) return activity(st,T);
  if(st.q) T.push(qTool(st));
  setTools(T); say(stepLines(st),()=>afterNarr(st));
}

/* ---------------- tools / panel helpers ---------------- */
function tool(label,fn,cls=''){ return {label,fn,cls}; }
function slider(label,v,fn){ return {slider:true,label,v,fn}; }
function setTools(list){ const el=$('#tools'); if(!list.length){ el.classList.add('hidden'); el.innerHTML=''; return; } el.classList.remove('hidden');
  el.innerHTML=list.map((t,i)=>t.slider?`<label class="tool">${esc(t.label)} <input type="range" min="0" max="1" step="0.01" value="${t.v}" data-i="${i}" aria-label="${esc(t.label)}"></label>`:`<button class="tool ${t.cls||''}" data-i="${i}">${t.img||''}${esc(t.label)}</button>`).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ A.init(); A.sfx('tap'); list[b.dataset.i].fn(b); });
  el.querySelectorAll('input').forEach(inp=>inp.oninput=()=>list[inp.dataset.i].fn(+inp.value)); }
let panelOpen=innerWidth>900;
function setPanel(html){ const p=$('#panel'), b=$('#bPanel'); if(!html){ p.classList.add('hidden'); b.classList.add('hidden'); p.innerHTML=''; return; } p.innerHTML=html; b.classList.remove('hidden'); p.classList.toggle('hidden',!panelOpen);
  p.querySelectorAll('[data-say]').forEach(x=>x.onclick=()=>{ A.init(); say([N(x.dataset.say)]); }); }
$('#bPanel').onclick=()=>{ panelOpen=!panelOpen; $('#panel').classList.toggle('hidden',!panelOpen); };
const hear=t=>`<button class="hear" data-say="${esc(t)}" aria-label="Hear this">${ICON.spk}</button>`;
function factRow(k,v,sayT,bar,col){ return `<div class="fr"><div class="k">${k}</div><div class="v">${esc(v)}${bar!==undefined?`<div class="bar"><i style="width:${Math.max(2,Math.min(100,bar))}%;background:${col||'var(--cyan)'}"></i></div>`:''}</div>${hear(sayT||v)}</div>`; }
function tempTxt(p){ return p.tDay!==undefined?`${p.tDay}°C day, ${p.tNight}°C night`:`about ${p.tAvg}°C`; }
function planetPanel(k){ const p=P[k]; const big=11.2;
  return `<h3>${p.name}</h3><div class="pr">Say it: ${esc(p.say)} · Planet number ${p.n}</div>`+
   factRow('Size',p.xE===1?'Our home size':p.xE>1?`${p.xE} times wider than Earth`:`${p.xE<0.5?'Less than half':'About '+Math.round(p.xE*100)+'%'} of Earth’s width`,`${p.name} is ${p.xE===1?'our home planet':p.xE>1?p.xE+' times wider than Earth':'smaller than Earth'}.`,Math.sqrt(p.xE/big)*100)+
   factRow('Heat',tempTxt(p),`The temperature on ${p.name} is ${tempTxt(p).replace('−','minus ')}.`,(p.tAvg+230)/7,p.tAvg>100?'#ff6a2b':p.tAvg>0?'#ffd84a':'#5f9bff')+
   factRow('From Sun',`Planet ${p.n} of 8`,`${p.name} is planet number ${p.n} from the Sun.`,p.n/8*100,'var(--gold)')+
   factRow('Moons',p.moonTxt,`${p.name} has ${p.moonTxt}.`)+
   factRow('Air',p.atm,`${p.atm}`)+
   factRow('Year',p.year,`One trip around the Sun takes ${p.year}.`)+
   factRow('Type',p.type,`${p.name} is a ${p.type}.`)+
   `<p class="pr">Moon counts change as scientists discover more. Checked 2026 (NASA, Minor Planet Center).</p>`; }
function sunPanel(){ return `<h3>The Sun</h3><div class="pr">A star, not a planet</div>`+factRow('Size','About 109 Earths wide','The Sun is about one hundred and nine Earths wide.',100,'var(--gold)')+factRow('Surface','About 5,500°C','The Sun’s surface is about five thousand five hundred degrees Celsius.',100,'#ff6a2b')+factRow('Light','Reaches Earth in about 8 minutes','Sunlight takes about eight minutes to reach Earth.')+factRow('Safety','Never look straight at the Sun','Never look straight at the Sun. It can hurt your eyes.'); }

/* ---------------- AR: same approach as the StickUp AR Explorer ----------------
   Google <model-viewer> opens each 3D model (.glb) in:
   - Android: in-page WebXR or Google Scene Viewer
   - iPhone / iPad: Apple AR Quick Look (model-viewer converts the model for iOS)
   - laptops: an interactive 3D model to spin and zoom */
const AR_NAMES={mercury:'Mercury',venus:'Venus',earth:'Earth',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn',uranus:'Uranus',neptune:'Neptune',moon:'the Moon',sun:'the Sun','earth-layers':'Earth’s layers'};
const MV_DIR=(()=>{ const s=[...document.scripts].find(x=>/three\.min\.js/.test(x.src)); return s?s.src.replace(/three\.min\.js.*$/,''):''; })();
let mvLoading=null;
function loadMV(){ if(window.customElements&&customElements.get('model-viewer')) return Promise.resolve();
  if(!mvLoading) mvLoading=new Promise((res,rej)=>{ const s=document.createElement('script'); s.src=MV_DIR+'model-viewer-umd.min.js'; s.onload=()=>res(); s.onerror=()=>{ mvLoading=null; rej(new Error('viewer')); }; document.head.appendChild(s); });
  return mvLoading; }
function arTool(k){ return tool('See it in my room (AR)',()=>startAR(k),'ar'); }
function closeARModal(){ const m=$('#arModal'); if(m) m.remove(); }
async function startAR(k){ A.init(); closeARModal(); const name=AR_NAMES[k]||k;
  const m=document.createElement('section'); m.id='arModal'; m.className='modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-label','See '+name+' in your room');
  m.innerHTML=`<div class="mbox" style="max-width:720px;position:relative"><button class="btn g x" id="arX">Close</button><h2>${esc(name.charAt(0).toUpperCase()+name.slice(1))} in your room</h2>
    <p style="color:var(--dim);margin:4px 0 12px">Spin it with your finger. On a phone or tablet, tap the yellow button to place it in your room with the camera. Ask a grown-up first!</p>
    <div id="arStage" style="position:relative;height:min(58vh,520px);border-radius:22px;overflow:hidden;background:radial-gradient(circle at 50% 40%,#1b2560,#060a1c)"><p style="position:absolute;inset:0;display:grid;place-items:center;color:var(--dim)">Loading the 3D model…</p></div>
    <p id="arMsg" style="margin:12px 0 0;color:var(--dim);font-size:15px"></p></div>`;
  document.body.appendChild(m); $('#arX').onclick=closeARModal; m.addEventListener('click',e=>{ if(e.target===m) closeARModal(); });
  say([C('Here is '+name+' as a 3D model. Spin it around! On a phone or tablet, ask a grown-up, then tap the yellow button to put it in your room.')]);
  try{ await loadMV(); }catch(e){ $('#arStage').innerHTML='<p style="padding:24px">The 3D viewer could not load. Check the internet connection and try again.</p>'; return; }
  if(!$('#arModal')) return;
  $('#arStage').innerHTML=`<model-viewer id="mv" src="model-${k}.glb" alt="3D model of ${esc(name)}" ar ar-modes="webxr scene-viewer quick-look" ar-scale="auto" ar-placement="floor" camera-controls auto-rotate auto-rotate-delay="0" rotation-per-second="20deg" touch-action="pan-y" shadow-intensity="0.6" exposure="1.1" interaction-prompt="auto" style="width:100%;height:100%;background:transparent;--poster-color:transparent">
      <button slot="ar-button" style="position:absolute;left:50%;bottom:16px;transform:translateX(-50%);min-height:56px;padding:0 24px;border-radius:999px;border:0;background:linear-gradient(180deg,#ffcf6b,#ff9a1f);color:#1d1000;font:900 18px 'Exo 2',sans-serif;box-shadow:0 10px 30px rgba(255,160,40,.45);cursor:pointer">Open in my room (AR)</button></model-viewer>`;
  const mv=$('#mv'), msg=$('#arMsg');
  mv.addEventListener('load',()=>{ if(!mv.canActivateAR){ msg.textContent='This device can’t open AR, but you can spin and zoom the 3D model. Try on a phone or tablet to see it in your room!'; } else { msg.textContent='Tap “Open in my room (AR)”, point the camera at the floor or a table, and the model will appear. Walk around it!'; } });
  mv.addEventListener('error',()=>{ msg.textContent='The 3D model could not be shown on this device.'; });
  mv.addEventListener('ar-status',e=>{ const s=e.detail&&e.detail.status; if(s==='session-started') A.stop(true); if(s==='failed') msg.textContent='AR could not start here. On Android, make sure “Google Play Services for AR” is installed. On iPhone, use Safari.'; if(s==='not-presenting') say([C('Welcome back, explorer!')]); });
}
addEventListener('keydown',e=>{ if(e.key==='Escape') closeARModal(); });
SE.startAR=startAR;

/* ---------------- activity card ---------------- */
function openAct(html,cls){ const a=$('#act'); a.className=cls||''; a.innerHTML=html; a.classList.remove('hidden'); state.quizOpen=true; a.scrollTop=0; }
function closeAct(){ $('#act').classList.add('hidden'); $('#act').innerHTML=''; state.quizOpen=false; }

/* quiz: questions answered one by one; first-try correctness recorded */
function quiz(qs,o={}){ let i=0, results=[];
  const show=()=>{ if(i>=qs.length){ closeAct(); o.onDone&&o.onDone(results); return; } const q=qs[i];
    if(q.type==='order') return orderAct(q,ok=>{ results.push(ok); i++; show(); },o);
    if(q.type==='tap3d') return tap3d(q,ok=>{ results.push(ok); i++; show(); });
    const opts=shuffle(q.opts.map((t,j)=>({t:typeof t==='string'?t:t.t,img:t.img,j})));
    openAct(`<div class="qh"><button class="hear" id="qSay" aria-label="Hear the question">${ICON.spk}</button><h3>${o.title?'<small style="display:block;color:var(--gold);font-size:14px;letter-spacing:.1em">'+esc(o.title.toUpperCase())+(qs.length>1?' · '+(i+1)+' OF '+qs.length:'')+'</small>':''}${esc(q.q)}</h3></div>
      <div class="ans">${opts.map(op=>`<button class="ab ${op.img?'pic':''}" data-j="${op.j}">${op.img?timg(op.img,116):''}<span>${esc(op.t)}</span></button>`).join('')}</div><div id="qWhy"></div>`);
    let first=true; const read=()=>say([C(q.q),...(opts.length<=3?[C(opts.map(x=>x.t).join('? Or ')+'?')]:[])]); read(); $('#qSay').onclick=read;
    $('#act').querySelectorAll('.ab').forEach(b=>b.onclick=()=>{ A.init(); const j=+b.dataset.j;
      if(j===q.a){ b.classList.add('ok'); A.sfx('good'); if(first){ results.push(true); record(q.topic,true); } $('#act').querySelectorAll('.ab').forEach(x=>x.disabled=true);
        $('#qWhy').innerHTML=`<div class="why">${esc(q.why)}</div><div class="row"><button class="nav" id="qNext"><span>${i<qs.length-1?'NEXT QUESTION':'DONE'}</span></button></div>`; say([C(praise()),N(q.why)]);
        $('#qNext').onclick=()=>{ A.sfx('tap'); i++; show(); }; }
      else { b.classList.add('no'); b.disabled=true; A.sfx('try'); if(first){ results.push(false); record(q.topic,false); first=false; } say([C('Almost there! Let’s try again.')]); } }); };
  show(); }
function orderAct(q,done,o={}){ let pos=0, first=true; const items=q.items.map((t,i)=>({t,i,img:q.imgs?q.imgs[i]:null})), sh=shuffle(items);
  openAct(`<div class="qh"><button class="hear" id="qSay" aria-label="Hear">${ICON.spk}</button><h3>${esc(q.q)}</h3></div><div class="row" id="slots">${items.map((_,i)=>`<div class="slot" data-s="${i}">${i+1}</div>`).join('')}</div>
    <div class="ans">${sh.map(it=>`<button class="ab ${it.img?'pic':''}" data-i="${it.i}">${it.img?timg(it.img,84):''}<span>${esc(it.t)}</span></button>`).join('')}</div><div id="qWhy"></div>`);
  const read=()=>say([C(q.q)]); read(); $('#qSay').onclick=read;
  $('#act').querySelectorAll('.ab').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i;
    if(i===pos){ const s=$('#act').querySelector(`[data-s="${pos}"]`); s.classList.add('f'); s.innerHTML=items[i].img?timg(items[i].img,60):esc(items[i].t); b.style.visibility='hidden'; A.sfx('good'); say([C(items[i].t)],null); pos++;
      if(pos===items.length){ record(q.topic,first); $('#qWhy').innerHTML=`<div class="why">${esc(q.why||'')}</div><div class="row"><button class="nav" id="qNext"><span>DONE</span></button></div>`; say([C(praise()),N(q.why||'')]); $('#qNext').onclick=()=>{ A.sfx('tap'); done(first); }; } }
    else { b.classList.add('no'); setTimeout(()=>b.classList.remove('no'),400); A.sfx('try'); first=false; say([C('Hmm, not that one yet. Try another!')]); } }); }
function tap3d(q,done){ if(!S.current()||S.current().name!=='solar') scene('solar'); let first=true;
  openAct(`<div class="qh"><button class="hear" id="qSay">${ICON.spk}</button><h3>${esc(q.q)}</h3></div><p style="color:var(--dim)">Tap the planet in space, or its name label.</p>`); const read=()=>say([C(q.q)]); read(); $('#qSay').onclick=read;
  const prev=S.onPlanetTap; S.onPlanetTap=k=>{ if(k===q.target){ S.onPlanetTap=prev; A.sfx('good'); record(q.topic,first); openAct(`<div class="why">${esc(q.why)}</div><div class="row"><button class="nav" id="qNext"><span>NEXT</span></button></div>`); say([C(praise()),N(q.why)]); $('#qNext').onclick=()=>done(first); }
    else { first=false; A.sfx('try'); say([C('That is '+P[k].name+'. Try again!')]); setTimeout(()=>S.cmd('overview'),1200); } }; }

/* ---------------- planet step ---------------- */
const PSAY={
 mercury:'This is Mercury. Mercury is the closest planet to the Sun. It is also the smallest planet in our Solar System. Can you see all those little holes? They are called craters! Mercury has almost no air to hold heat, so the sunny side is super hot and the dark side is freezing cold. Mercury has no moons.',
 venus:'This is Venus, planet number two. Venus is almost the same size as Earth. It is wrapped in thick yellow clouds that trap the heat, so Venus is the hottest planet of all, even hotter than Mercury! Venus has no moons, and it spins the opposite way to most planets.',
 earth:'This is Earth, planet number three. Our home! Earth has liquid water on its surface, air we can breathe, and life. Earth has one Moon. It spins to make day and night, and it goes around the Sun once every year.',
 mars:'This is Mars, planet number four. It is called the Red Planet, because its dust is rusty red. Mars has very thin air and two small moons. It has a giant volcano called Olympus Mons, and a huge canyon called Valles Marineris. Scientists are studying whether liquid water flowed on Mars long ago.',
 jupiter:'This is Jupiter, planet number five, the biggest planet of all! Jupiter is a gas giant, so it has no solid ground to stand on. See the stripes? They are bands of clouds. And that big red oval is the Great Red Spot, a giant storm. Jupiter has more than one hundred known moons!',
 saturn:'This is Saturn, planet number six. Saturn is a gas giant, famous for its beautiful rings. The rings are made of ice and rock. Saturn has no solid ground, and it has more known moons than any other planet: more than two hundred and eighty!',
 uranus:'This is Uranus, planet number seven. Uranus is an ice giant, and it is very, very cold. Look closely: Uranus spins on its side! It has faint rings and twenty nine known moons.',
 neptune:'This is Neptune, planet number eight, the farthest planet from the Sun. Neptune is a deep blue ice giant. It has the fastest winds in the Solar System, faint rings, and a big moon called Triton.'};
function planetTools(k){ const F=S.planetFeat, cmp=tool('Compare with Earth',b=>b.classList.toggle('on',!!S.cmd('compareEarth')));
  const t={mercury:[tool('Explore craters',()=>F.craters()),tool('Hot and cold sides',()=>F.sunHeat()),cmp],
    venus:[tool('Fly through the clouds',b=>{ const hidden=F.clouds(); b.classList.toggle('on',!!hidden); b.textContent=hidden?'Show the clouds again':'Fly through the clouds'; }),cmp],
    earth:[tool('Day & night',()=>F.dayNight()),tool('Show the Moon',b=>b.classList.toggle('on',!!F.moon()))],
    mars:[tool('Olympus Mons',()=>F.olympus()),tool('Valles Marineris',()=>F.valles()),tool('Drive the rover',()=>roverGame()),cmp],
    jupiter:[tool('Zoom into the Great Red Spot',()=>F.redspot()),cmp], saturn:[tool('Zoom into the rings',()=>F.rings()),cmp],
    uranus:[tool('Show the sideways spin',b=>b.classList.toggle('on',!!F.sideways())),cmp], neptune:[tool('Feel the winds',b=>b.classList.toggle('on',!!F.winds())),tool('Meet Triton',b=>b.classList.toggle('on',!!F.triton())),cmp]}[k];
  return [...t,arTool(k)]; }
function planetStep(k){ const p=P[k]; setPanel(planetPanel(k)); setTools(planetTools(k));
  say([N(PSAY[k]),C('Can you say '+p.name+'? '+p.say.replace(/-/g,' ')+'. Say it out loud!')],()=>{
    openAct(`<div class="qh"><h3>Say it out loud: “${esc(p.name)}”</h3></div><div class="row"><button class="btn g" id="sAgain">${'Hear it again'}</button><button class="nav" id="sDone"><span>I SAID IT!</span></button></div>`);
    $('#sAgain').onclick=()=>say([C(p.name+'. '+p.say.replace(/-/g,' ')+'. '+p.name+'.')],null);
    const go=()=>{ closeAct(); clearTimeout(tm); A.sfx('good'); say([C('Fantastic! Now explore '+p.name+' with the buttons. Spin it with your finger and zoom in. When you are ready, tap Quiz time!')],()=>{});
      setTools([...planetTools(k),tool('Quiz time!',()=>quiz(SE.PQ[k].map(q=>Object.assign({topic:k},q)),{title:p.name+' quiz',onDone:r=>{ PR.passport[k]=true; save(); const n=r.filter(Boolean).length; say([C(n===3?'Three out of three! '+p.name+' stamp added to your passport!':'Good exploring! '+p.name+' stamp added to your passport. You can come back to practise.'),C('Tap the big arrow to fly on!')]); glowNext(); }}),'big')]); };
    const tm=setTimeout(go,9000); $('#sDone').onclick=go; }); }

/* Mars rover mini-game */
function roverGame(){ const st=state.m>=0?curStep():null; scene('rover'); setPanel(null); A.setMood('bright');
  const keyBtn=(k,svg)=>`<button data-k="${k}" aria-label="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round">${svg}</svg></button>`;
  openAct(S.picMode?`<div class="qh"><h3>Find 3 glowing blue rock samples!</h3></div><p style="color:var(--dim);margin:4px 0 10px">Tap each glowing rock on the red ground. Found: <b id="rf">0</b> of 3</p><div class="row"><button class="btn g" id="rBack">${st&&st.planetStep?'Back to Mars':'Back to games'}</button></div>`:`<div class="qh"><h3>Drive the rover! Find 3 glowing rock samples.</h3></div><p style="color:var(--dim);margin:4px 0 10px">Use the arrows (or keyboard arrow keys). Found: <b id="rf">0</b> of 3</p>
    <div class="pad"><span></span>${keyBtn('f','<path d="M12 19V5M5 12l7-7 7 7"/>')}<span></span>${keyBtn('l','<path d="M19 12H5M12 5l-7 7 7 7"/>')}${keyBtn('b','<path d="M12 5v14M5 12l7 7 7-7"/>')}${keyBtn('r','<path d="M5 12h14M12 5l7 7-7 7"/>')}</div><div class="row"><button class="btn g" id="rBack">${st&&st.planetStep?'Back to Mars':'Back to games'}</button></div>`,'mini');
  const keys=S.current().keys; $('#act').querySelectorAll('[data-k]').forEach(b=>{ const k=b.dataset.k; const on=e=>{ e.preventDefault(); keys[k]=true; }, off=()=>{ keys[k]=false; };
    b.addEventListener('pointerdown',on); b.addEventListener('pointerup',off); b.addEventListener('pointerleave',off); b.addEventListener('pointercancel',off); });
  S.onRoverSample=n=>{ const f=$('#rf'); if(f) f.textContent=n; say([C(n<3?'You found a rock sample! Keep looking.':'You found all three samples! Scientists study rocks like these to learn if Mars had water long ago. Great driving!')]); if(n>=3){ award('Rover Driver'); } };
  say([C(S.picMode?'Look at the red ground of Mars. Tap the three glowing blue rocks to collect them!':'You are driving a Mars rover! Press the arrows to drive. Find three glowing rock samples.')]);
  $('#rBack').onclick=()=>{ closeAct(); A.setMood('wonder'); if(st&&st.planetStep){ scene('planet',{planet:'mars'}); planetStep('mars'); } else goGames(); }; }

/* ---------------- solar tools ---------------- */
let realMode=false;
function solarTools(){ return [tool('Overview',()=>S.cmd('overview')),tool(realMode?'Easy view':'Real distances',b=>{ realMode=!realMode; scene('solar',{real:realMode}); setTools(solarTools());
    say([C(realMode?'Now the distances are real! See how far apart the outer planets are. The planets are drawn hundreds of times bigger than real, or they would be invisible dots.':'Back to the easy view. Sizes and distances are changed so everything fits on your screen.')]); }),
  tool('Pause orbits',b=>{ const on=b.classList.toggle('on'); S.cmd('setSpeed',on?0:1); }),tool('Fast orbits',b=>{ const on=b.classList.toggle('on'); S.cmd('setSpeed',on?8:1); }),
  ...ORDER.map(k=>Object.assign(tool(P[k].name,()=>S.cmd('focus',k)),{img:timg(k,56)}))]; }
S.onPlanetTap=k=>{ const p=P[k]; say([C(p.name+'! Planet number '+p.n+'. '+p.special[0]+'.')]); };

/* ---------------- activities ---------------- */
function activity(st,T){ const a=st.activity;
  if(a==='zoom'){ const crumbs=['You','Earth','Solar System','Milky Way','Universe'];
    const lines=['Here you are, on planet Earth!','Zoom! This is Earth, our home planet, with the Moon nearby.','Zoom! Now we see the Solar System: the Sun and its eight planets. Earth is one of them.','Zoom! This is our galaxy, the Milky Way. Our whole Solar System is just one tiny dot inside it.','Zoom! The universe has many, many galaxies, more than anyone can count. This picture shows only a tiny part. Nobody has seen the edge of the universe!'];
    const upd=()=>{ const s=S.cmd('stage'); setTools([...crumbs.map((c,i)=>tool((i<=s?'● ':'○ ')+c,()=>{}, i===s?'on':'')),tool(s<4?'Zoom out!':'Play the size game!',()=>{ if(s<4){ A.sfx('whoosh'); fadeTo(()=>{ S.cmd('next'); upd(); say([N(lines[S.cmd('stage')])]); }); } else orderAct(st.act,()=>{ closeAct(); glowNext(); say([C('You are a universe expert! Tap the big arrow.')]); }); },'big')]); };
    upd(); say([N(st.say),N(lines[0])]); return; }
  if(a==='mnemonic') return mnemonic(st);
  if(a==='compare') return compareLab(st);
  if(a==='find3d'){ const rounds=[{q:'Find the biggest planet and tap it!',target:'jupiter',topic:'jupiter',why:'Jupiter is the biggest planet.'},{q:'Find the smallest planet and tap it!',target:'mercury',topic:'mercury',why:'Mercury is the smallest planet, closest to the Sun.'},{q:'Find the planet with big bright rings!',target:'saturn',topic:'saturn',why:'Saturn has the biggest, brightest rings.'},{q:'Find our home planet!',target:'earth',topic:'earth',why:'Earth, planet number three, is our home.'}];
    setTools(solarTools().slice(0,1)); say([N(st.say)],()=>quiz(rounds.map(r=>Object.assign({type:'tap3d'},r)),{onDone:r=>{ say([C('You found '+r.filter(Boolean).length+' out of 4 on the first try! Tap the big arrow.')]); glowNext(); S.onPlanetTap=k=>say([C(P[k].name+'!')]); }})); return; }
  if(a==='openEarth'){ setTools([tool('TAKE ME INSIDE EARTH!',b=>{ b.disabled=true; A.setMood('deep'); S.cmd('open',()=>{ setTools([]); setPanel(legendPanel()); say([N('Whoa! Earth is cut open, like a slice of cake. Now you can see the layers inside. There are four main layers: the crust, the mantle, the outer core, and the inner core. Tap any layer to hear about it.')],glowNext); }); say([N('Hold on! We are going inside the Earth!')]); },'big')]);
    S.onLayerTap=i=>{ if(i>=0){ say([N(SE.LAYERS[i].name+'. '+SE.LAYERS[i].state+'.')]); } }; say([N(st.say)]); return; }
  if(a==='buildEarth') return buildEarth(st);
  if(a==='atmoLayers'){ setTools([...SE.ATMO.map((l,i)=>tool(l.name,()=>S.cmd('sel',i))),qTool(st)]); setPanel(`<h3>Layers of the atmosphere</h3><div class="pr">From the ground up</div>`+SE.ATMO.map(l=>factRow(l.name,l.h,l.say)).join('')+`<p class="pr">Heights are average and change with place and season. Drawing not to scale.</p>`);
    S.onPick=(kind,i)=>{}; say(stepLines(st),()=>afterNarr(st)); return; }
  if(a==='weather'){ const W=SE.WEATHER; setTools([...Object.keys(W).map(k=>tool(W[k].name,b=>{ S.cmd('set',k); document.querySelectorAll('#tools .tool').forEach(x=>x.classList.remove('on')); b.classList.add('on'); say([N(W[k].say)]); })),tool('Why is weather different in different places?',()=>say([N(SE.WEATHER_WHY)]))]);
    say(stepLines(st),glowNext); return; }
  if(a==='watercycle'){ const names=['Evaporation','Condensation','Precipitation','Collection']; setTools([...names.map((n,i)=>tool((i+1)+'. '+n,()=>{ S.cmd('go',i,true); })),tool('Play the order game',()=>orderAct(st.act,()=>{ closeAct(); glowNext(); say([C('You know the water cycle! Tap the big arrow.')]); }),'big')]);
    say(stepLines(st),()=>orderAct(st.act,()=>{ closeAct(); glowNext(); say([C('You know the water cycle! Tap the big arrow.')]); })); return; }
  if(a==='weatherMatch'){ const ks=shuffle(Object.keys(SE.WEATHER)).slice(0,4); let n=0, right=0;
    const round=()=>{ if(n>=ks.length){ closeAct(); say([C('You matched '+right+' out of '+ks.length+' on the first try. Weather watcher!')]); glowNext(); return; } const k=ks[n]; S.cmd('set',k); const others=shuffle(Object.keys(SE.WEATHER).filter(x=>x!==k)).slice(0,2);
      const opts=shuffle([k,...others]); setTimeout(()=>quiz([{q:'What is the weather now?',opts:opts.map(x=>SE.WEATHER[x].name),a:opts.indexOf(k),why:SE.WEATHER[k].say,topic:'weather'}],{title:'Match the weather · '+(n+1)+' of '+ks.length,onDone:r=>{ if(r[0]) right++; n++; round(); }}),600); };
    say([N(st.say)],round); return; }
  if(a==='phases') return phases(st);
  if(a==='land'){ setTools([tool('Land on the Moon!',b=>{ b.disabled=true; S.cmd('land',()=>{ say([C('The Eagle has… just kidding! We have landed! Look at the grey dusty ground and the rocks. There is no air here, so the sky is black, even in the daytime. Now look up!')]);
      setTools([tool('Look at Earth',()=>{ S.cmd('lookEarth'); say([N('There is Earth, our home, hanging in the black sky. From the Moon, Earth looks about four times wider than the Moon looks from Earth.')]); }),tool('Compare sizes',()=>say([N('Earth is about four times wider than the Moon. About fifty Moons could fit inside Earth.')]))]); glowNext(); }); },'big')]);
    say([N(st.say)]); return; }
  if(a==='objects'){ const O=SE.OBJECTS; setTools(Object.keys(O).map(k=>tool(O[k].name,b=>{ S.cmd('set',k); document.querySelectorAll('#tools .tool').forEach(x=>x.classList.remove('on')); b.classList.add('on'); say([N(O[k].say)]); })));
    say(stepLines(st),()=>{ say([N(O.asteroid.say),C('Tap the buttons to meet the comet, meteor and meteorite. Then answer two questions!')],()=>setTools([...Object.keys(O).map(k=>tool(O[k].name,b=>{ S.cmd('set',k); say([N(O[k].say)]); })),tool('Quiz time!',()=>quiz(st.q,{title:'Quick check',onDone:glowNext}),'big')])); }); return; }
}

function legendPanel(){ return `<h3>Earth’s layers</h3><div class="pr">Tap a colour to explore</div><div class="legend">${SE.LAYERS.map((l,i)=>`<button data-l="${i}"><i style="background:${l.color}"></i><span><b>${l.name}</b><br><small style="color:var(--dim)">${esc(l.state)}</small></span></button>`).join('')}</div><p class="pr" style="margin-top:10px">Mantle and core sizes are to scale. The crust is drawn thicker so you can see it.</p>`; }
function bindLegend(){ $('#panel').querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.l; S.cmd('zoomLayer',i); say([N(SE.LAYERS[i].name+'. '+SE.LAYERS[i].state+'. '+SE.LAYERS[i].thick+'. Temperature: '+SE.LAYERS[i].temp.replace('°C',' degrees Celsius').replace('°C',' degrees Celsius')+'.')]); }); }
function layerPanel(i){ const l=SE.LAYERS[i]; return `<h3 style="color:${l.color}">${l.name}</h3><div class="pr">Layer ${i+1} of 4, from the outside in</div>`+factRow('Made of',l.state,l.name+' is '+l.state)+factRow('Thickness',l.thick,'The '+l.name+' is '+l.thick)+factRow('Heat',l.temp,'Temperature: '+l.temp.replace(/°C/g,' degrees Celsius'))+legendPanel().replace(/<h3>.*?<\/h3><div class="pr">.*?<\/div>/,''); }
function coreTools(i){ const T=SE.LAYERS.map((l,j)=>tool(l.name,()=>{ S.cmd('zoomLayer',j); setPanel(layerPanel(j)); bindLegend(); say([N(l.name+'. '+l.state+'. '+l.thick+'.')]); },j===i?'on':''));
  if(i===0) T.push(tool('Zoom to the surface',()=>{ S.fly([-0.42,1.0,0.42],[-0.05,0.75,0.25],2); say([C('Here is the top of the crust, where we live: mountains, oceans and cities! They are drawn much bigger so you can see them.')]); }));
  if(i===1) T.push(tool('Show the slow movement',()=>{ S.cmd('select',1); say([C('Watch the glowing dots go round and round. Hot rock rises slowly, cools, and sinks again. This very slow flow pushes Earth’s plates, which are big pieces of the crust.')]); }));
  if(i===2) T.push(tool('Show magnetic field',()=>{ S.cmd('select',2); S.fly([-4.2,2.4,5.2],[0,0,0],2); say([C('The blue lines show Earth’s invisible magnetic field. It is made by the swirling liquid metal in the outer core, and it helps protect us from some tiny particles from space.')]); }));
  if(i===3) T.push(tool('Spin the inner core',()=>S.cmd('spinLayer',3)),tool('Why is it solid?',()=>say([N('The inner core is super hot, about five thousand two hundred degrees. But all the rock and metal above press down on it so hard that the iron cannot melt. The pressure keeps it solid!')])));
  T.push(arTool('earth-layers'));
  setTimeout(()=>{ setPanel(layerPanel(i)); bindLegend(); },60); return T; }

/* exploded model controls are added in step 'explode' */
const _build=buildStep; buildStep=function(st){ if(st.id==='explode'&&st.scene==='core'){ const T=[tool('Separate / join layers',b=>{ const on=S.cmd('explode'); b.classList.toggle('on',on); say([C(on?'The layers are separated! Tap one to explore it.':'Earth is back together!')]); })];
    T.push(arTool('earth-layers'));
    SE.LAYERS.forEach((l,i)=>T.push(tool('Hide/show '+l.name,b=>{ const v=S.cmd('toggle',i); b.classList.toggle('on',!v); }),tool('Spin '+l.name,()=>{ S.cmd('spinLayer',i); say([C(l.name)]); })));
    setTools(T); setPanel(legendPanel()); bindLegend(); S.onLayerTap=i=>{ if(i>=0) say([N(SE.LAYERS[i].name+'. '+SE.LAYERS[i].state+'.')]); }; say(stepLines(st),glowNext); return; }
  if(st.scene==='core'&&st.layer!==undefined){ S.onLayerTap=()=>{}; }
  return _build(st); };

function buildEarth(st){ setTools([]); setPanel(legendPanel()); bindLegend(); setTimeout(()=>{ S.cmd('hideAllForBuild'); },1700);
  say([N(st.say)],()=>orderAct({q:'Build Earth! Tap from the outside to the centre.',items:SE.LAYERS.map(l=>l.name),topic:'layers',why:'Crust, mantle, outer core, inner core. You built the Earth!'},ok=>{ closeAct(); S.cmd('assembledView'); glowNext(); say([C('You rebuilt planet Earth! Tap the big arrow to finish the mission.')]); }));
  const watch=setInterval(()=>{ const s=document.querySelectorAll('#slots .slot.f').length; const cur=S.current(); if(!cur||cur.name!=='core'){ clearInterval(watch); return; } for(let i=0;i<s;i++){ if(!buildEarth.placed[i]){ buildEarth.placed[i]=true; cur.placeLayer(i); } } if(s>=4) clearInterval(watch); },200); buildEarth.placed=[]; }

/* mnemonic game */
function mnemonic(st){ setTools([]); let mode='learn', pos=0, hints=true, first=true, lit=-1;
  const render=()=>{ openAct(`<div class="qh"><button class="hear" id="mSay">${ICON.spk}</button><h3>${mode==='learn'?'My Very Excited Monkey Jumps Straight Under Night!':hints?'Practice: tap the planets in order. Use the words to help!':'Super challenge: no word hints!'}</h3></div>
    <div class="mn">${(mode==='learn'?ORDER:ORDER).map((k,i)=>`<button data-k="${k}" class="${mode==='learn'&&i===lit?'lit':''}" ${mode!=='learn'?'style="visibility:hidden"':''}><b>${SE.MNEMONIC[i]}</b>${timg(k,80)}<span>${P[k].name}</span></button>`).join('')}</div>
    ${mode!=='learn'?`<div class="row" id="slots">${ORDER.map((k,i)=>`<div class="slot ${i<pos?'f':''}">${i<pos?timg(k,56):hints?esc(SE.MNEMONIC[i]):i+1}</div>`).join('')}</div><div class="ans" id="pick">${shuffledOrder.filter(k=>ORDER.indexOf(k)>=pos).map(k=>`<button class="ab pic" data-k="${k}">${timg(k,72)}<span>${P[k].name}</span></button>`).join('')}</div>`:''}
    <div class="row">${mode==='learn'?'<button class="btn g" id="mPlay">Play the song again</button><button class="nav" id="mGo"><span>I’M READY TO PRACTISE</span></button>':''}</div><div id="mWhy"></div>`);
    $('#mSay').onclick=()=>mode==='learn'?sing():say([C(hints?'Tap the planets in order, from the Sun.':'No hints now! Tap the planets in order.')]);
    if(mode==='learn'){ $('#mPlay').onclick=sing; $('#mGo').onclick=()=>{ mode='practice'; pos=0; first=true; shuffledOrder=shuffle(ORDER); render(); say([C('Tap the planets in order from the Sun. The words will help you!')]); };
      $('#act').querySelectorAll('.mn button').forEach(b=>b.onclick=()=>{ const k=b.dataset.k, i=ORDER.indexOf(k); say([C(SE.MNEMONIC[i]+'. '+P[k].name+'!')]); }); }
    else $('#act').querySelectorAll('#pick .ab').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; if(ORDER.indexOf(k)===pos){ A.sfx('good'); say([C(SE.MNEMONIC[pos]+'… '+P[k].name+'!')]); pos++;
        if(pos===8){ record('order',first); if(hints){ hints=false; pos=0; first=true; shuffledOrder=shuffle(ORDER); setTimeout(()=>{ render(); say([C('Amazing! Now the super challenge, with no word hints. Can you remember them all by yourself?')]); },1400); }
          else { closeAct(); award('Planet Order Master'); A.sfx('badge'); say([C('You did it all by yourself! My Very Excited Monkey Jumps Straight Under Night! You are a Planet Order Master!')]); glowNext(); } return; } render(); }
      else { first=false; b.classList.add('no'); A.sfx('try'); setTimeout(()=>b.classList.remove('no'),400); say([C(hints?'Not yet! Look at the word: '+SE.MNEMONIC[pos]+'. Which planet starts with '+SE.MNEMONIC[pos][0]+'?':'Not that one. Think of the monkey sentence!')]); } }); };
  let shuffledOrder=shuffle(ORDER);
  function sing(){ let i=0; const lines=ORDER.map((k,j)=>C(SE.MNEMONIC[j]+'… '+P[k].name+'!')); lit=0; render();
    const step=()=>{ if(i>=8||mode!=='learn'){ lit=-1; if(mode==='learn') render(); return; } lit=i; render(); A.say([lines[i]],{onDone:()=>{ i++; setTimeout(step,150); }}); }; step(); }
  say([N(st.say)],sing); render(); }

/* comparison lab */
function compareLab(st){ let a='earth', b='jupiter';
  const tc=t=>t>100?'#ff6a2b':t>0?'#ffd84a':'#5f9bff';
  const render=()=>{ scene('compare',{a,b}); const A1=P[a], B1=P[b]; const mx=Math.max(A1.dia,B1.dia);
    const row=(k,va,vb)=>`<div class="r"><b>${k}</b><div>${va}</div><div>${vb}</div></div>`;
    const sz=p=>`<div class="th"><i style="width:${p.dia/mx*100}%;background:var(--cyan)"></i></div>`, tp=p=>`<div class="th"><i style="width:${(p.tAvg+230)/7}%;background:${tc(p.tAvg)}"></i></div>${p.tAvg}°C`, ds=p=>`<div class="th"><i style="width:${Math.sqrt(p.au/30.05)*100}%;background:var(--gold)"></i></div>#${p.n}`;
    openAct(`<div class="qh"><h3>Comparison lab</h3><button class="hear" id="cSay" aria-label="Hear the comparison">${ICON.spk}</button></div>
      <div class="cmp"><div class="r"><b>Pick two</b><div class="pick" data-w="a">${ORDER.map(k=>`<button class="${k===a?'on':''}" data-k="${k}" aria-label="${P[k].name}">${timg(k,56)}</button>`).join('')}</div><div class="pick" data-w="b">${ORDER.map(k=>`<button class="${k===b?'on':''}" data-k="${k}" aria-label="${P[k].name}">${timg(k,56)}</button>`).join('')}</div></div>
      ${row('',`<b>${A1.name}</b>`,`<b>${B1.name}</b>`)}${row('Size',sz(A1),sz(B1))}${row('Average heat',tp(A1),tp(B1))}${row('From the Sun',ds(A1),ds(B1))}${row('Rings',A1.rings?(A1.faint?'Faint rings':'Big bright rings'):'No rings',B1.rings?(B1.faint?'Faint rings':'Big bright rings'):'No rings')}${row('Giant storm',A1.storm?'Great Red Spot':'—',B1.storm?'Great Red Spot':'—')}${row('Moons',A1.moonTxt,B1.moonTxt)}${row('We live here',a==='earth'?'Yes!':'No',b==='earth'?'Yes!':'No')}</div>
      <p style="font-size:13px;color:var(--dim)">Heat bars use average temperatures. Mercury swings from about 430°C in the day to −180°C at night.</p><div class="row"><button class="btn g" id="cDone">I’m done comparing</button></div>`);
    $('#act').querySelectorAll('.pick button').forEach(x=>x.onclick=()=>{ const w=x.parentElement.dataset.w, k=x.dataset.k; if(w==='a'){ if(k===b) return; a=k; } else { if(k===a) return; b=k; } A.sfx('tap'); render(); speak(); });
    $('#cSay').onclick=speak; $('#cDone').onclick=()=>{ closeAct(); glowNext(); say([C('Great comparing! Tap the big arrow.')]); }; };
  const speak=()=>{ const A1=P[a], B1=P[b]; const big=A1.dia>B1.dia?A1:B1, small=big===A1?B1:A1, hot=A1.tAvg>B1.tAvg?A1:B1, cold=hot===A1?B1:A1, close=A1.n<B1.n?A1:B1;
    const L=[C(big.name+' is bigger. '+small.name+' is smaller.')];
    if(Math.abs(A1.tAvg-B1.tAvg)<10) L.push(C('They are both about the same temperature: super freezing!')); else L.push(C(hot.name+' is hotter. '+cold.name+' is colder.'));
    L.push(C(close.name+' is closer to the Sun.')); const ringed=[A1,B1].filter(p=>p.rings); if(ringed.length) L.push(C(ringed.map(p=>p.name).join(' and ')+(ringed.length>1?' both have rings.':' has rings.'))); if(a==='earth'||b==='earth') L.push(C('And Earth is the planet we live on!'));
    say(L); };
  say([N(st.say)],()=>{}); render(); setTimeout(speak,3800); }

/* moon phases */
function phases(st){ const names=[[0.03,'New Moon'],[0.22,'Waxing crescent'],[0.28,'First quarter'],[0.47,'Waxing gibbous'],[0.53,'Full Moon'],[0.72,'Waning gibbous'],[0.78,'Last quarter'],[0.97,'Waning crescent'],[1.01,'New Moon']];
  const nameOf=v=>names.find(n=>v<n[0])[1]; let lastName='';
  setTools([slider('Move the Moon',0.25,v=>S.cmd('set',v)),tool('Play',b=>b.classList.toggle('on',!!S.cmd('play'))),qTool(st)]);
  setPanel(`<h3>What we see from Earth</h3><div class="inset"><canvas id="ph" width="260" height="260"></canvas><div><b id="phN" style="font:900 22px 'Exo 2'"></b><p class="pr">The Moon is always round. We just see different amounts of its sunny side.</p><p class="pr">As seen from the northern half of Earth.</p></div></div>`);
  if($('#panel').classList.contains('hidden')){ panelOpen=true; $('#panel').classList.remove('hidden'); }
  S.onPhase=(v,th)=>{ const c=$('#ph'); if(!c) return; const x=c.getContext('2d'), r=120, cx=130; x.clearRect(0,0,260,260);
    x.save(); x.beginPath(); x.arc(cx,cx,r,0,7); x.clip(); if(imgs.moon.complete) x.drawImage(imgs.moon,256,0,512,512,cx-r,cx-r,r*2,r*2); x.restore();
    // shadow mask: dark part
    const k=(1-Math.cos(th))/2, waxing=v<0.5; x.save(); x.beginPath(); x.arc(cx,cx,r,0,7); x.clip(); x.fillStyle='rgba(0,0,8,0.9)';
    x.beginPath(); if(waxing){ x.arc(cx,cx,r,Math.PI/2,Math.PI*1.5); } else { x.arc(cx,cx,r,-Math.PI/2,Math.PI/2); }
    const ex=r*Math.abs(Math.cos(th)); x.ellipse(cx,cx,ex,r,0,waxing?-Math.PI/2:Math.PI/2,waxing?Math.PI/2:Math.PI*1.5,k<0.5===waxing?false:true); x.fill(); x.restore();
    const nm=nameOf(v); $('#phN').textContent=nm; if(nm!==lastName){ lastName=nm; if(!A.isSpeaking()) say([C(nm+'!')]); } };
  S.cmd('set',0.25); say(stepLines(st),()=>afterNarr(st)); }

/* ---------------- finish mission ---------------- */
function finishMission(){ const m=M[state.m]; PR.missions[m.id]=true; if(!PR.parts.includes(m.id)) PR.parts.push(m.id); award(m.badge); save(); A.sfx('badge'); A.setMood('bright');
  const topics=[...new Set(m.steps.flatMap(s=>(s.q||[]).map(q=>q.topic)).concat(m.steps.filter(s=>s.planetStep).map(s=>s.planet)).filter(Boolean))];
  const good=topics.filter(t=>{ const r=PR.topics[t]; return r&&r.c>0&&r.c>=r.w; });
  fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#complete');
    $('#cBody').innerHTML=`<div class="kicker">MISSION ${state.m+1} COMPLETE</div><div class="big">${esc(m.badge.toUpperCase())}</div><p class="sub">New spaceship part unlocked: <b>${esc(m.part)}</b></p>
      <div class="col c3" style="width:min(640px,100%)"><h3><em>✓</em>Now you can…</h3><ul>${m.outcome.map(o=>`<li>${esc(o)}</li>`).join('')}</ul>${topics.length?`<p class="pr" style="color:var(--dim);font-size:14px">Checks answered right first time: ${good.length} of ${topics.length} topics.</p>`:''}</div>
      <div class="row" style="margin-top:18px"><button class="go" id="cNext">${state.m<M.length-1?'NEXT MISSION':'MY SPACE'}</button><button class="btn g" id="cMap">Mission map</button></div>`;
    $('#cNext').onclick=()=>state.m<M.length-1?openMission(state.m+1):goMySpace(); $('#cMap').onclick=()=>goMap(); });
  say([N('Mission complete!'),C('You earned the '+m.badge+' badge, and a new part for your spaceship: the '+m.part+'!'),C('Now you can say: '+m.outcome.join('. ')+'.')]); }

/* ---------------- FINAL CHALLENGE ---------------- */
let ch={lv:0,res:[]};
function startChallenge(){ ch={lv:0,res:[]}; PR.levels={}; save(); levelIntro(); }
function levelIntro(){ const L=SE.LEVELS[ch.lv]; scene(ch.lv===1?'solar':'space'); showScreen(null); $('#stepbar').classList.remove('hidden'); $('#stepTitle').textContent='Level '+(ch.lv+1)+': '+L.name; $('#stepNum').textContent=L.qs.length+' questions';
  $('#dots').innerHTML=SE.LEVELS.map((l,i)=>`<i class="${i===ch.lv?'c':i<ch.lv?'d':''}"></i>`).join(''); setTools([]); setPanel(null); $('#bNext').classList.add('hidden'); $('#bBack').classList.add('hidden');
  cinematic([{k:'LEVEL '+(ch.lv+1),h:L.name.toUpperCase()}]);
  say([N('Level '+(ch.lv+1)+'. '+L.name+'.')],()=>quiz(L.qs,{title:'Level '+(ch.lv+1),onDone:r=>{ const n=r.filter(Boolean).length, pass=n/r.length>=0.7; PR.levels[ch.lv]={c:n,t:r.length,pass}; if(pass) award('Level: '+L.name); save();
    openAct(`<div class="qh"><h3>Level ${ch.lv+1}: ${n} of ${r.length} right first time</h3></div><p>${pass?'You passed! Badge earned: '+esc(L.name)+'.':'Good try! You can practise and try this level again.'}</p><div class="row">${!pass?'<button class="btn g" id="lAgain">Try this level again</button>':''}<button class="nav" id="lNext"><span>${ch.lv<4?'NEXT LEVEL':'SEE MY REPORT'}</span></button></div>`);
    say([C(pass?praise()+' You passed level '+(ch.lv+1)+'!':'Good try! You got '+n+' right. You can practise and try again, or keep going.')]);
    if($('#lAgain')) $('#lAgain').onclick=()=>levelIntro(); $('#lNext').onclick=()=>{ closeAct(); if(ch.lv<4){ ch.lv++; levelIntro(); } else challengeReport(); }; }})); }
function topicReport(){ const T=SE.TOPICS, mastered=[], practice=[]; Object.keys(PR.topics).forEach(k=>{ const r=PR.topics[k]; (r.c>r.w&&r.c>0?mastered:practice).push(T[k]||k); }); return {mastered,practice}; }
const REVISE={space:0,stars:0,planet:0,moon:5,galaxy:0,sun:1,solarsystem:0,scale:0,daynight:1,order:1,earth:2,atmosphere:4,crust:3,mantle:3,outercore:3,innercore:3,layers:3,weather:4,watercycle:4,objects:5,mercury:1,venus:1,mars:1,jupiter:1,saturn:1,uranus:1,neptune:1};
function challengeReport(){ const all=Object.values(PR.levels), passed=SE.LEVELS.every((_,i)=>PR.levels[i]&&PR.levels[i].pass); const c=all.reduce((a,b)=>a+b.c,0), t=all.reduce((a,b)=>a+b.t,0);
  if(passed){ PR.missions.m7=true; if(!PR.parts.includes('m7')) PR.parts.push('m7'); award('Junior Space Scientist'); award('Solar System Champion'); save(); A.sfx('badge'); }
  const {mastered,practice}=topicReport(); const rev=[...new Set(Object.keys(PR.topics).filter(k=>{ const r=PR.topics[k]; return !(r.c>r.w&&r.c>0); }).map(k=>REVISE[k]).filter(x=>x!==undefined))];
  fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#complete');
    $('#cBody').innerHTML=`<div class="kicker">SPACE EXPLORER CHALLENGE</div><div class="big">${c} / ${t}</div><p class="sub">answers right first time</p>
    <div class="grid2" style="width:100%">${SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `<div class="card"><b>Level ${i+1}: ${esc(l.name)}</b><div class="${r&&r.pass?'ok':'bad'}">${r?r.c+' of '+r.t+(r.pass?' · Passed':' · Practise'):'Not tried'}</div></div>`; }).join('')}</div>
    <div class="grid2" style="width:100%;margin-top:12px"><div class="card"><b class="ok">Topics mastered</b><p>${mastered.map(esc).join(', ')||'Keep exploring!'}</p></div><div class="card"><b class="bad">Topics to practise</b><p>${practice.map(esc).join(', ')||'None. Amazing!'}</p></div></div>
    ${rev.length?`<div class="card" style="width:100%;margin-top:12px"><b>Recommended revision</b><div class="row" style="justify-content:flex-start">${rev.map(i=>`<button class="btn g" data-m="${i}">Mission ${i+1}: ${esc(M[i].title)}</button>`).join('')}</div></div>`:''}
    ${passed?`<div class="cert"><div class="kicker">CERTIFICATE OF ACHIEVEMENT</div><h3>Junior Space Scientist</h3><p>${esc(PR.nick||'This Space Explorer')} passed all five levels of the Space Explorer Challenge, showing understanding of space, the planets, Earth’s layers, weather and the Moon.</p><p class="pr" style="color:var(--dim)">Space Explorer · Concept and design by Suganti Veerapandian</p></div>`:`<div class="card" style="margin-top:12px;width:100%"><b>Certificate</b><p>Pass all five levels to earn the Junior Space Scientist certificate. Practise the topics above, then try again!</p></div>`}
    <div class="row" style="margin-top:18px"><button class="go" id="cMy">MY SPACE</button>${passed?'':'<button class="btn" id="cRetry">Try the challenge again</button>'}</div>`;
    $('#cMy').onclick=goMySpace; if($('#cRetry')) $('#cRetry').onclick=startChallenge; document.querySelectorAll('#cBody [data-m]').forEach(b=>b.onclick=()=>openMission(+b.dataset.m)); });
  say(passed?[N('Challenge complete!'),C('You passed all five levels. You are a Junior Space Scientist! Look at your spaceship. It is ready to fly!')]:[C('You finished the challenge! You got '+c+' out of '+t+' right first time.'),C('Practise the topics on your report, and try again. You can do it!')]); }

/* ---------------- GAMES & MY SPACE ---------------- */
const GAMES=[['Planet Order Game','saturn',()=>gameStep(1,'order')],['Comparison Lab','jupiter',()=>gameStep(1,'compare')],['Find it in 3D','neptune',()=>gameStep(1,'find3d')],['Drive the Mars Rover','mars',()=>{ state.m=-1; showScreen(null); $('#stepbar').classList.add('hidden'); roverGame(); }],['Weather Simulator','earth',()=>gameStep(4,'weather')],['Build the Earth','core',()=>gameStep(3,'build')],['Space Explorer Challenge','badge',()=>openMission(6)]];
function gameStep(mi,id){ state.m=mi; state.s=M[mi].steps.findIndex(s=>s.id===id); runStep(); }
function goGames(){ fadeTo(()=>{ scene('space'); showScreen('#games'); $('#glist').innerHTML=GAMES.map((g,i)=>`<button class="mcard" data-i="${i}"><span class="n" style="background:none">${g[1]==='core'?'<img alt="" style="width:58px" src="'+coreThumb()+'">':g[1]==='badge'?'<img alt="" style="width:58px" src="'+badgeThumb()+'">':timg(g[1],116).replace('<img','<img style="width:58px;height:58px"')}</span><span><h3>${esc(g[0])}</h3></span></button>`).join('');
  $('#glist').querySelectorAll('.mcard').forEach(b=>b.onclick=()=>{ A.sfx('tap'); GAMES[b.dataset.i][2](); }); }); say([C('Space games! Which one do you want to play?')]); }
function goMySpace(){ state.m=-1; fadeTo(()=>{ scene('trophy',{parts:PR.parts}); showScreen('#myspace');
  const allB=[...M.map(m=>m.badge),...SE.LEVELS.map(l=>'Level: '+l.name),'Planet Order Master','Rover Driver','Solar System Champion'];
  const stamps=[...ORDER,'moon','sun'];
  $('#msBody').innerHTML=`<h3 style="margin-top:4px">My Space Passport</h3><div class="badges">${stamps.map(k=>{ const on=k==='moon'?PR.steps['m6.moonclose']:k==='sun'?PR.steps['m2.sunclose']:PR.passport[k]; return `<div class="bdg ${on?'':'lock'}">${timg(k,128)}<span>${k==='moon'?'Moon':k==='sun'?'Sun':P[k].name}</span></div>`; }).join('')}</div>
    <h3>My Badges</h3><div class="badges">${allB.map(b=>`<div class="bdg ${PR.badges.includes(b)?'':'lock'}"><div class="m">${esc(b.replace('Level: ','')[0])}</div><span>${esc(b)}</span></div>`).join('')}</div>
    <h3>My Spaceship</h3><p class="sub" style="margin:0">Parts unlocked: ${PR.parts.length} of 7. Finish missions to build it! Drag to spin it.</p>`; });
  say([C('This is your space! Here are your passport stamps, your badges, and your spaceship. You have '+PR.parts.length+' of seven spaceship parts.')]); }

/* ---------------- SETTINGS ---------------- */
function goSettings(){ const s=PR.settings; $('#settings').classList.remove('hidden');
  const seg=(id,opts,val)=>`<div class="seg" data-s="${id}">${opts.map(o=>`<button data-v="${o[0]}" class="${String(val)===String(o[0])?'on':''}">${o[1]}</button>`).join('')}</div>`;
  $('#setBox').innerHTML=`<button class="btn g x" id="sX">Close</button><h2>Settings</h2>
   <div class="set"><label>3D quality</label>${seg('quality',[['high','High'],['balanced','Balanced'],['low','Low (older devices)']],s.quality)}</div>
   <div class="set"><label>Display</label>${seg('pics',[['false','3D'],['true','Pictures (for slower devices)']],!!s.pics)}</div>
   <div class="set"><label>Motion</label>${seg('reduced',[['false','Full motion'],['true','Reduced motion']],S.reduced)}</div>
   <div class="set"><label>Voice speed</label>${seg('slow',[['false','Normal'],['true','Slow']],A.settings.slow)}</div>
   <div class="set"><label for="vVol">Voice volume</label><input type="range" id="vVol" min="0" max="1" step="0.05" value="${A.settings.volume}"></div>
   <div class="set"><label for="mVol">Music volume</label><input type="range" id="mVol" min="0" max="1" step="0.05" value="${A.settings.music}"></div>
   <div class="set"><button class="btn g" id="tVoice">Test the voices</button></div>
   <p class="pr" style="color:var(--dim)">${A.hasSpeech?'Narration uses the voices built into this device. For the most natural sound, use a device with “natural” or “enhanced” English voices installed.':'This browser has no speech voice, so words appear on screen.'}</p>`;
  $('#setBox').querySelectorAll('.seg').forEach(sg=>sg.querySelectorAll('button').forEach(b=>b.onclick=()=>{ const k=sg.dataset.s, v=b.dataset.v; sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    if(k==='quality'){ s.quality=v; S.setQuality(v); if(state.m>=0&&!$('#stepbar').classList.contains('hidden')&&!M[state.m].challenge) runStep(); else { const c=S.current(); S.show(c&&c.name==='home'?'home':'space'); } }
    if(k==='pics'){ s.pics=v==='true'; save(); location.reload(); return; }
    if(k==='reduced'){ S.reduced=v==='true'; s.reduced=S.reduced; } if(k==='slow'){ A.settings.slow=v==='true'; s.slow=A.settings.slow; $('#bSlow').classList.toggle('on',A.settings.slow); } save(); }));
  $('#vVol').oninput=e=>{ A.settings.volume=+e.target.value; s.volume=A.settings.volume; save(); }; $('#mVol').oninput=e=>{ A.setMusicVol(+e.target.value); s.music=+e.target.value; save(); };
  $('#tVoice').onclick=()=>{ A.init(); say([N('This is the narrator. Our universe is vast, and beautiful.'),C('And this is me, Cosmo!')]); }; $('#sX').onclick=()=>$('#settings').classList.add('hidden'); }

/* ---------------- GROWN-UPS ---------------- */
function goAdult(){ const a=3+Math.floor(Math.random()*6), b=6+Math.floor(Math.random()*4); $('#adult').classList.remove('hidden');
  $('#adultBox').innerHTML=`<button class="btn g x" id="aX">Close</button><h2>Grown-ups only</h2><p>Please answer to continue: what is ${a} × ${b}?</p><div class="set"><input type="number" id="gAns" inputmode="numeric" aria-label="Answer"><button class="btn" id="gGo">Continue</button></div><p id="gMsg" class="bad"></p>`;
  $('#aX').onclick=()=>$('#adult').classList.add('hidden'); $('#gGo').onclick=()=>{ if(+$('#gAns').value===a*b) dashboard(); else $('#gMsg').textContent='That is not right. Please ask a grown-up.'; };
  $('#gAns').onkeydown=e=>{ if(e.key==='Enter') $('#gGo').click(); }; }
function reportText(){ const {mastered,practice}=topicReport(); const L=SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `  Level ${i+1} ${l.name}: ${r?r.c+'/'+r.t+(r.pass?' passed':' practise'):'not attempted'}`; }).join('\n');
  return `SPACE EXPLORER — LEARNING PROGRESS REPORT\nLearner: ${PR.nick||'(not set)'}\nDate: ${new Date().toLocaleDateString()}\n\nMissions completed: ${M.filter(m=>PR.missions[m.id]).map(m=>m.title).join('; ')||'none yet'}\nStops explored: ${Object.keys(PR.steps).length}\nTime spent learning: ${Math.round(PR.time/60)} minutes\nNarrations played: ${PR.narr} (replays: ${PR.replays})\n\nChallenge:\n${L}\n\nTopics mastered: ${mastered.join(', ')||'—'}\nTopics to practise: ${practice.join(', ')||'—'}\nBadges: ${PR.badges.join(', ')||'—'}\n\nSuggested home activities:\n${SE.HOME_ACTIVITIES.map(x=>'  • '+x).join('\n')}\n\nSpace Explorer · Concept and design by Suganti Veerapandian`; }
function dashboard(){ const {mastered,practice}=topicReport(); const done=M.filter(m=>PR.missions[m.id]).length;
  const rows=Object.keys(PR.topics).map(k=>{ const r=PR.topics[k]; return `<tr><td>${esc(SE.TOPICS[k]||k)}</td><td class="ok">${r.c}</td><td class="bad">${r.w}</td><td>${r.c>r.w&&r.c>0?'<span class="ok">Mastered</span>':'<span class="bad">Practise</span>'}</td></tr>`; }).join('');
  $('#adultBox').innerHTML=`<button class="btn g x" id="aX">Close</button><h2>Grown-ups dashboard</h2><p class="pr" style="color:var(--dim)">Progress is saved only in this browser on this device. No personal data leaves the device.</p>
   <div class="grid2"><div class="card"><div class="big">${done}/7</div>missions completed</div><div class="card"><div class="big">${Math.round(PR.time/60)}</div>minutes learning</div><div class="card"><div class="big">${PR.narr}</div>narrations heard (${PR.replays} replays)</div><div class="card"><div class="big">${PR.badges.length}</div>badges earned</div></div>
   <h3>Missions</h3><table class="tbl"><tr><th>Mission</th><th>Stops explored</th><th>Status</th></tr>${M.map(m=>`<tr><td>${esc(m.title)}</td><td>${m.challenge?Object.keys(PR.levels).length+'/5 levels':m.steps.filter(s=>PR.steps[m.id+'.'+s.id]).length+'/'+m.steps.length}</td><td>${PR.missions[m.id]?'<span class="ok">Complete</span>':'—'}</td></tr>`).join('')}</table>
   <h3>Assessment (first-try answers)</h3><table class="tbl"><tr><th>Level</th><th>Score</th><th>Result</th></tr>${SE.LEVELS.map((l,i)=>{ const r=PR.levels[i]; return `<tr><td>${i+1}. ${esc(l.name)}</td><td>${r?r.c+'/'+r.t:'—'}</td><td>${r?(r.pass?'<span class="ok">Passed</span>':'<span class="bad">Practise</span>'):'Not tried'}</td></tr>`; }).join('')}</table>
   <h3>Topics</h3>${rows?`<div class="scroll"><table class="tbl"><tr><th>Topic</th><th>Right</th><th>Wrong</th><th>Status</th></tr>${rows}</table></div>`:'<p>No answers yet.</p>'}
   <p><b class="ok">Mastered:</b> ${mastered.map(esc).join(', ')||'—'}<br><b class="bad">Needs revision:</b> ${practice.map(esc).join(', ')||'—'}</p>
   <h3>Suggested home activities</h3><ul>${SE.HOME_ACTIVITIES.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <h3>Progress report</h3><div class="set"><label for="nick">Child’s first name or nickname (optional, for the report)</label><input type="text" id="nick" maxlength="20" value="${esc(PR.nick)}"></div><pre class="rep" id="rep">${esc(reportText())}</pre><div class="set"><button class="btn" id="cp">Copy report</button><span id="cpMsg"></span></div>
   <h3>About the science</h3><p>Facts were checked against NASA, ESA, USGS and NOAA sources. Simplified explanations are written for ages 5–7; for example, “the mantle moves like thick toothpaste” simplifies solid-state convection. Scale is exaggerated where labelled (Solar System easy view, Earth’s crust thickness, atmosphere layers, Earth–Moon distance). Moon counts for Jupiter (100+), Saturn (280+) and Uranus (29) reflect 2025–2026 announcements and keep changing.</p>
   <h3>Device notes</h3><p><b>This device:</b> ${window.SE_PICMODE?'Picture mode ('+esc(window.SE_PICMODE)+')':'3D mode is working'}${S.glMode?' · '+esc(S.glMode):''}.</p><p>3D runs on laptops, desktops, phones and tablets with WebGL. AR uses Google model-viewer: Android opens in-page AR or Google Scene Viewer, iPhone/iPad open Apple AR Quick Look, and laptops show a 3D model to spin. AR needs the website’s HTTPS address (for example the Vercel link). Narration uses the device’s built-in voices; music is generated live in the browser.</p>
   <h3>References</h3><ul class="refs">${SE.REFS.map(r=>`<li><a href="${r[1]}" target="_blank" rel="noopener">${esc(r[0])}</a></li>`).join('')}</ul>
   <div class="set" style="margin-top:20px"><button class="btn g" id="reset">Reset all progress</button><span id="rsMsg"></span></div>`;
  $('#aX').onclick=()=>$('#adult').classList.add('hidden');
  $('#nick').oninput=e=>{ PR.nick=e.target.value.slice(0,20); save(); $('#rep').textContent=reportText(); };
  $('#cp').onclick=async()=>{ try{ await navigator.clipboard.writeText(reportText()); $('#cpMsg').textContent='Copied!'; }catch(e){ const r=document.createRange(); r.selectNodeContents($('#rep')); getSelection().removeAllRanges(); getSelection().addRange(r); $('#cpMsg').textContent='Selected. Press Ctrl+C or Cmd+C to copy.'; } };
  let armed=false; $('#reset').onclick=()=>{ if(!armed){ armed=true; $('#rsMsg').textContent='Tap again to confirm.'; return; } PR=blank(); save(); $('#rsMsg').textContent='Progress reset.'; }; }

/* ---------------- top bar ---------------- */
$('#bHome').onclick=()=>{ A.sfx('tap'); goHome(); };
$('#bMap').onclick=()=>{ A.sfx('tap'); goMap(); };
$('#bStart').onclick=()=>{ A.sfx('whoosh'); goMap(); };
$('#bMusic').onclick=()=>{ A.init(); const on=A.toggleMusic(); PR.settings.musicOn=on; save(); $('#bMusic').classList.toggle('off',!on); };
$('#bSet').onclick=goSettings; $('#bAdult').onclick=goAdult;
addEventListener('keydown',e=>{ if(e.key==='Escape'){ $('#settings').classList.add('hidden'); $('#adult').classList.add('hidden'); } });

/* ---------------- boot & cinematic intro ---------------- */
(function boot(){ const s=PR.settings; A.settings.slow=s.slow; A.settings.volume=s.volume; A.settings.music=s.music; if(s.reduced!==null) S.reduced=s.reduced; $('#bSlow').classList.toggle('on',s.slow);
  if(!s.musicOn){ A.toggleMusic(false); $('#bMusic').classList.add('off'); }
  let ok=!s.pics, why=s.pics?'chosen':'';
  if(ok){ if(typeof THREE==='undefined'||!THREE.OrbitControls||!S.init){ ok=false; why='lib'; }
    else { try{ S.init($('#c'),$('#labels'),s.quality); }catch(e){ ok=false; why='gl: '+((e&&e.message)||'WebGL unavailable'); } } }
  if(!ok){ S.initPic($('#c'),$('#labels')); S.enablePictures(); window.SE_PICMODE=why;
    if(why!=='chosen') $('#loadTxt').textContent='Picture mode: 3D is not available on this device, so you will explore with pictures. Everything else works!'; }
  S.show('home'); let pct=0; const lb=$('#loadBar'); const tick=setInterval(()=>{ pct=Math.min(100,pct+12); lb.style.width=pct+'%'; if(pct>=100){ clearInterval(tick); $('#loadTxt').textContent='Ready for launch!'; $('#bBegin0').classList.remove('hidden'); $('#bBegin0').focus(); } },120);
  $('#bBegin0').onclick=()=>{ A.init(); $('#intro').remove(); intro(); }; })();
function intro(){ const skip=$('#skip'); skip.classList.remove('hidden'); let done=false; S.show('universe'); S.fly([0,10,120],[0,0,0],0.01); $('#labels').style.visibility='hidden';
  const end=()=>{ if(done) return; done=true; skip.classList.add('hidden'); cinematicStop(); $('#labels').style.visibility=''; goHome(); };
  skip.onclick=()=>{ A.stop(); end(); };
  cinematic([{t:'Look up at the night sky…',d:3400},{t:'Every star is a sun. Around them are worlds we are only beginning to explore.',d:4200},{h:'SPACE EXPLORER',p:'THE UNIVERSE IS YOUR CLASSROOM',d:3600},{s:'CONCEPT AND DESIGN BY SUGANTI VEERAPANDIAN',d:3000}],end);
  setTimeout(()=>{ if(!done) S.fly([0,4,24],[0,0,0],9); },200);
  say([N('Look up at the night sky.'),N('Every star is a sun. And around them are worlds we are only beginning to explore.'),N('This is your journey. Space Explorer.')]); }
}
