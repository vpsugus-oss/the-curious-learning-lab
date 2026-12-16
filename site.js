/* The Curious Learning Lab — site logic */
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---- Contact details: add an email address here when ready (leave empty to hide). ---- */
const CONTACT_EMAIL = '';

const ICON={
 space:'<circle cx="24" cy="24" r="10"/><ellipse cx="24" cy="24" rx="20" ry="6" transform="rotate(-20 24 24)"/><circle cx="40" cy="9" r="1.5"/>',
 ocean:'<path d="M4 30c4-4 8-4 12 0s8 4 12 0 8-4 12 0"/><path d="M4 38c4-4 8-4 12 0s8 4 12 0 8-4 12 0"/><path d="M18 18c4-5 12-5 16 0-4 5-12 5-16 0z"/><path d="M34 18l5-4v8z"/>',
 dino:'<path d="M8 36c2-8 8-12 16-12 3-6 8-10 14-10 3 0 5 2 5 4l-6 2c0 6-4 10-8 12l2 8M16 36v6M28 38v4"/><path d="M8 36c-2 0-4-2-4-4"/><path d="M20 24l2-4 3 3 2-4 3 3"/>',
 body:'<path d="M24 40S8 30 8 19a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 11-16 21-16 21z"/><path d="M12 24h7l3-5 4 10 3-5h7"/>',
 earth:'<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c6 6 6 28 0 34M24 7c-6 6-6 28 0 34"/>',
 animals:'<ellipse cx="24" cy="31" rx="8" ry="7"/><circle cx="13" cy="20" r="4"/><circle cx="35" cy="20" r="4"/><circle cx="19" cy="12" r="4"/><circle cx="29" cy="12" r="4"/>',
 science:'<path d="M19 6h10M21 6v12L10 38a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4L27 18V6"/><path d="M14 30h20"/><circle cx="21" cy="35" r="1.5"/><circle cx="28" cy="34" r="1"/>',
 computer:'<rect x="12" y="12" width="24" height="24" rx="3"/><rect x="19" y="19" width="10" height="10"/><path d="M18 6v6M24 6v6M30 6v6M18 36v6M24 36v6M30 36v6M6 18h6M6 24h6M6 30h6M36 18h6M36 24h6M36 30h6"/>',
 phone:'<rect x="14" y="5" width="20" height="38" rx="4"/><path d="M21 37h6"/><path d="M20 14c3-3 5-3 8 0M18 11c4-4 8-4 12 0"/>',
 brain:'<path d="M24 10c-3-4-10-3-11 2-5 1-6 7-3 10-3 4 0 9 4 9 1 5 7 6 10 3z"/><path d="M24 10c3-4 10-3 11 2 5 1 6 7 3 10 3 4 0 9-4 9-1 5-7 6-10 3z"/><path d="M24 10v24"/><path d="M17 19c2 0 4 2 4 4M31 19c-2 0-4 2-4 4"/>',
 electricity:'<path d="M27 4L11 27h12l-3 17 17-24H25z"/>',
 car:'<path d="M6 30v-6l5-9h22l7 9h2v6"/><path d="M6 30h36"/><circle cx="14" cy="32" r="4"/><circle cx="34" cy="32" r="4"/><path d="M14 16v8M24 16v8"/>',
 engine:'<rect x="16" y="8" width="16" height="20" rx="2"/><path d="M16 18h16"/><rect x="20" y="20" width="8" height="5"/><path d="M24 25v8"/><circle cx="24" cy="38" r="5"/><path d="M24 4v4"/>'
};
const orb=(j,s,cls='')=>`<span class="orb ${j.k==='space'?'ring':''} ${cls}" style="--a:${j.c[0]};--b:${j.c[1]};--s:${s}px" aria-hidden="true"><svg viewBox="0 0 48 48">${ICON[j.k]}</svg></span>`;

const J=[
 {n:'01',k:'space',name:'Space Explorer',live:true,c:['#ffb03c','#5b2dd6'],tag:'The universe is your classroom.',
  desc:'Travel through space, discover the Solar System, explore the eight planets, understand the Sun and journey deep inside Earth.',
  topics:['What is the universe?','What is a galaxy?','What is the Solar System?','The Sun and its importance','All eight planets','Planetary order and characteristics','Planet comparisons','Earth’s atmosphere','Earth’s four internal layers','The Moon','Asteroids, comets and meteors','Weather and the water cycle'],
  goals:['Name the eight planets in order and say something special about each','Explain that the Sun is a star and Earth’s spin makes day and night','Name Earth’s crust, mantle, outer core and inner core and put them in order'],
  exp:'Interactive 3D Solar System, individual planet exploration, an Earth cutaway, audio narration, games, quizzes and AR where supported.'},
 {n:'02',k:'ocean',name:'Ocean Explorer',c:['#19d3c5','#1546b8'],tag:'Dive deep. Discover more.',
  desc:'Dive from the sunlit surface to the deep, dark sea and meet the animals and habitats of the ocean.',
  topics:['What is an ocean?','The five oceans','Ocean zones and depths','Surface water and deep ocean','Marine animals','Sharks, whales, dolphins and turtles','Coral reefs','Underwater plants','How fish breathe','Ocean food chains','Deep-sea creatures','Ocean currents','Tides and waves','Ocean pollution and conservation'],
  goals:['Name the five oceans and describe how the ocean changes as it gets deeper','Explain how fish breathe and how ocean food chains connect animals','Suggest simple ways to help keep the ocean clean'],
  exp:'A 3D underwater adventure where children dive from the ocean surface into the deep sea, discover marine animals and explore different ocean habitats.'},
 {n:'03',k:'dino',name:'Dinosaur Kingdom Explorer',c:['#9be15d','#1f7a4d'],tag:'Travel back to the age of dinosaurs.',
  desc:'Step into a prehistoric world, meet famous dinosaurs and learn how scientists uncover the past.',
  topics:['What were dinosaurs?','When did dinosaurs live?','Triassic, Jurassic and Cretaceous periods','Herbivores and carnivores','Tyrannosaurus rex','Triceratops','Brachiosaurus','Stegosaurus','Velociraptor','Dinosaur habitats','Fossils','How scientists discover dinosaurs','Why non-avian dinosaurs became extinct'],
  goals:['Tell plant-eating dinosaurs from meat-eaters','Describe what a fossil is and how scientists find them','Explain that birds are living relatives of dinosaurs'],
  exp:'An immersive prehistoric world where children encounter dinosaurs, explore habitats and become junior fossil detectives.'},
 {n:'04',k:'body',name:'Human Body Explorer',c:['#ff8a7a','#b3245b'],tag:'The amazing world inside you.',
  desc:'Look inside the human body and discover how the heart, lungs, brain and bones work together.',
  topics:['The human body','Brain','Heart','Lungs','Stomach','Digestive system','Skeleton','Muscles','Blood circulation','Five senses','How we breathe','How food becomes energy','How the body protects itself'],
  goals:['Name major organs and say what each one does','Follow the journey of food and of a breath of air','Describe the five senses and how the body keeps itself safe'],
  exp:'A 3D human body exploration laboratory with transparent body views, interactive organs and animated body systems. All anatomy will be age-appropriate and scientifically accurate.'},
 {n:'05',k:'earth',name:'Earth Explorer',c:['#4fd08a','#1b5fd1'],tag:'Discover the planet we call home.',
  desc:'Spin a 3D globe and zoom into mountains, rivers, deserts and glaciers across the seven continents.',
  topics:['Seven continents','Five oceans','Countries and maps','Mountains','Volcanoes','Rivers','Waterfalls','Forests','Deserts','Glaciers','Rocks and minerals','Natural resources','Earthquakes','Natural disasters','Environmental protection'],
  goals:['Find the seven continents and five oceans on a globe','Describe different landforms and habitats','Explain simple ways to protect our planet'],
  exp:'An interactive 3D globe that children can rotate, zoom into and explore.'},
 {n:'06',k:'animals',name:'Animal Kingdom Explorer',c:['#ffd35c','#d9772b'],tag:'Meet the creatures of our world.',
  desc:'Go on a 3D safari and rainforest adventure to meet animals, hear their sounds and learn how they live.',
  topics:['Mammals','Birds','Reptiles','Amphibians','Fish','Insects','Animal habitats','Animal sounds','Animal diets','Carnivores, herbivores and omnivores','Food chains','Life cycles','Adaptation','Endangered species'],
  goals:['Sort animals into groups such as mammals, birds and reptiles','Match animals to their habitats and diets','Explain why some animals are endangered'],
  exp:'An immersive 3D safari and rainforest adventure.'},
 {n:'07',k:'science',name:'Amazing Science Explorer',c:['#b77bff','#3b2bbf'],tag:'Ask why. Discover how.',
  desc:'A virtual science lab for safe, simulated experiments with light, sound, magnets and forces.',
  topics:['Matter','Solids, liquids and gases','Light','Shadows','Sound','Magnets','Forces','Motion','Gravity','Floating and sinking','Simple experiments','Everyday scientific discoveries'],
  goals:['Tell solids, liquids and gases apart','Predict and test what floats and what sinks','Explain pushes, pulls and gravity in simple words'],
  exp:'A virtual science laboratory where children can conduct safe simulated experiments.'},
 {n:'08',k:'computer',name:'Inside the Computer',c:['#5fe3ff','#2338a8'],tag:'What makes a computer work?',
  desc:'Open up a computer in 3D and discover what each part does, from keyboard to processor.',
  topics:['What is a computer?','Monitor','Keyboard','Mouse','CPU','Memory','Storage','Motherboard','Computer input and output','How computers process information','What is software?','What is hardware?','How the internet connects computers'],
  goals:['Name the main parts of a computer and their jobs','Explain input, processing and output','Tell hardware from software'],
  exp:'A 3D computer disassembly laboratory where children can explore the parts inside a computer and discover what each component does.'},
 {n:'09',k:'phone',name:'Inside the Phone & Tablet',c:['#7ad9ff','#6a2bd6'],tag:'Discover the technology in your hands.',
  desc:'Explore a phone and tablet layer by layer and see how a finger touch becomes a signal.',
  topics:['Touchscreen','Display','Battery','Processor','Camera','Microphone','Speaker','Sensors','Memory','Storage','Wireless connectivity','How touchscreens work','How a phone takes photographs','How devices connect to the internet','Safe and responsible device use'],
  goals:['Name the main parts inside a phone or tablet','Explain how a touchscreen notices a finger','Practise safe and responsible device habits'],
  exp:'A virtual smartphone and tablet that children can explore layer by layer, showing how a finger touch becomes an electronic signal and how the device responds.'},
 {n:'10',k:'brain',name:'Inside the Brain',c:['#ff9ad5','#7a2bd6'],tag:'The amazing control centre of you.',
  desc:'Discover how the brain senses, remembers, feels and moves the body.',
  topics:['What is the brain?','Main parts of the brain','How the brain receives information','How we see, hear, smell and feel','Memory','Learning','Thinking','Emotions','Movement','How the brain communicates with the body','Why sleep is important'],
  goals:['Name main parts of the brain and what they help us do','Explain how messages travel between the brain and body','Understand why sleep matters for learning'],
  exp:'An immersive 3D brain exploration with animated neural connections and interactive demonstrations of the senses, using age-appropriate neuroscience without oversimplifying facts.'},
 {n:'11',k:'electricity',name:'Electricity Explorer',c:['#ffe066','#e0632b'],tag:'Discover the power that lights our world.',
  desc:'Build safe, simulated circuits and learn how electricity reaches our homes.',
  topics:['What is electricity?','Static electricity','Electric current','Batteries','Circuits','Conductors and insulators','Switches','Bulbs','How electricity reaches homes','Renewable electricity','Electrical safety'],
  goals:['Build a simple circuit in a safe simulation','Sort materials into conductors and insulators','Follow key electrical safety rules'],
  exp:'A virtual electrical laboratory where children build simple circuits and see how switches, batteries and bulbs work. All experiments are safe simulations with strict safety messages.'},
 {n:'12',k:'car',name:'Car Explorer',c:['#ff6b5b','#2f3fd6'],tag:'What makes a car move?',
  desc:'Open up a 3D car to discover its parts, how it moves and how to stay safe on the road.',
  topics:['Different types of cars','Car body','Wheels and tyres','Steering wheel','Brakes','Headlights','Dashboard','Seatbelts','Sensors','Electric cars','How cars move','Road safety'],
  goals:['Name the main parts of a car and their jobs','Explain how brakes and seatbelts keep us safe','Practise simple road-safety rules'],
  exp:'An interactive 3D car exploration where children open different sections and discover the functions of car components.'},
 {n:'13',k:'engine',name:'Engine Explorer',c:['#c0c8d8','#c2410c'],tag:'Discover the power inside an engine.',
  desc:'Watch an animated engine cutaway and see how energy becomes movement.',
  topics:['What is an engine?','Why engines are needed','Main engine components','Pistons','Cylinders','Crankshaft','Spark plugs','Fuel','Air','Combustion','Four-stroke engine cycle','How energy creates movement','Petrol and diesel engines','Introduction to electric motors'],
  goals:['Name the main parts of an engine','Describe the four-stroke cycle in simple steps','Explain how a combustion engine differs from an electric motor'],
  exp:'An animated 3D engine cutaway where children can watch internal parts move and understand how an engine works, clearly distinguishing combustion engines from electric motors.'}
];
window.CLL={J,ICON,orb:j=>orb(j,0),open:k=>openJ(k)};

/* ---- journey cards ---- */
$('#jgrid').innerHTML=J.map(j=>j.live?
 `<article class="jc live" style="--glow:${j.c[0]}">${orb(j,150,'float')}<div><p class="num">Journey ${j.n}</p><h3>${j.name}</h3><p class="tl">${esc(j.tag)}</p><p class="d" style="margin-top:8px">${esc(j.desc)}</p><p class="status live" style="margin-top:12px"><i></i>Available now</p></div><div class="cta" style="margin:0;flex-direction:column"><a class="btn" href="space-explorer.html">Start Space Explorer</a><button class="btn ghost" data-open="${j.k}">Programme details</button></div></article>`:
 `<button class="jc" data-open="${j.k}" style="--glow:${j.c[1]}" aria-label="${esc(j.name)}, in development. Open programme details.">${orb(j,84)}<span class="num">Journey ${j.n}</span><h3>${j.name}</h3><p class="tl">${esc(j.tag)}</p><p class="d">${esc(j.desc)}</p><span class="row"><span class="status dev" style="margin:0"><i></i>In development</span><span class="more">Details →</span></span></button>`).join('');

/* ---- journey modal (deep-linkable: #journey-02 …) ---- */
const modal=$('#jmodal'), body=$('#jmBody'); let lastFocus=null;
function openJ(k,push=true){ const j=J.find(x=>x.k===k); if(!j) return; lastFocus=document.activeElement;
  body.innerHTML=`<button class="x" id="jmX" aria-label="Close">×</button><div class="mhead">${orb(j,120)}<div><p class="status ${j.live?'live':'dev'}" style="margin:0"><i></i>Journey ${j.n} · ${j.live?'Available now':'In development'}</p><h3 id="jmTitle">${j.name}</h3><p class="tag" style="margin:0">${esc(j.tag)}</p></div></div>
   <p style="font-size:18px">${esc(j.desc)}</p>
   <div class="mgrid"><div class="mbox"><h4>${j.live?'Learning objectives':'Planned learning objectives'}</h4><ul>${j.goals.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div><div class="mbox"><h4>${j.live?'The experience':'Expected experience'}</h4><p style="margin:0;font-size:15px">${esc(j.exp)}</p></div></div>
   <div class="mbox" style="margin-top:18px"><h4>Topics children ${j.live?'discover':'will discover'}</h4><div class="topics">${j.topics.map(t=>`<span>${esc(t)}</span>`).join('')}</div></div>
   ${j.live?`<div class="cta"><a class="btn" href="space-explorer.html">Start Space Explorer</a></div>`:`<p class="note">This journey is being designed and built. It is not playable yet. Space Explorer is available to explore today.</p><div class="cta"><a class="btn" href="space-explorer.html">Try Space Explorer instead</a><button class="btn ghost" id="jmBack">Back to all journeys</button></div>`}`;
  modal.hidden=false; document.body.style.overflow='hidden'; body.focus();
  if(push){ try{ history.replaceState(null,'','#journey-'+j.n); }catch(e){} }
  $('#jmX').onclick=closeJ; const b=$('#jmBack'); if(b) b.onclick=closeJ; }
function closeJ(){ modal.hidden=true; document.body.style.overflow=''; try{ history.replaceState(null,'','#journeys'); }catch(e){} if(lastFocus) lastFocus.focus(); }
modal.addEventListener('click',e=>{ if(e.target===modal) closeJ(); });
document.addEventListener('click',e=>{ const t=e.target.closest('[data-open]'); if(t){ e.preventDefault(); openJ(t.dataset.open); } });
addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(!modal.hidden) closeJ(); if(!$('#lightbox').hidden) closeLB(); } });
function fromHash(){ const m=location.hash.match(/^#journey-(\d\d)$/); if(m){ const j=J.find(x=>x.n===m[1]); if(j) openJ(j.k,false); } }
addEventListener('hashchange',fromHash); fromHash();

/* ---- roadmap (planned order, no dates) ---- */
const R=[
 {h:'Now',t:'Launch: Space Explorer',st:'Available now',ks:['space'],now:true,p:'The first complete journey: 3D Solar System, eight planets, Earth’s layers, weather, the Moon, narration, games and a challenge.'},
 {h:'Next',t:'Nature worlds',st:'In development',ks:['ocean','dino','earth','animals'],p:'Oceans, dinosaurs, our planet and its animals, built on the same see, hear, explore, try and explain approach.'},
 {h:'Then',t:'Inside us',st:'In development',ks:['body','brain'],p:'Age-appropriate journeys through the human body and the brain.'},
 {h:'Later',t:'How things work',st:'In development',ks:['science','computer','phone','electricity','car','engine'],p:'Safe, simulated labs for science, technology, electricity and machines.'}];
$('#road').innerHTML=R.map(r=>`<li class="${r.now?'now':''}"><span class="st">${r.h} · ${r.st}</span><h3>${r.t}</h3><p style="margin:0;color:var(--dim);font-size:15px">${r.p}</p><div class="orbs">${r.ks.map(k=>{ const j=J.find(x=>x.k===k); return `<span>${orb(j,26)}${j.name}</span>`; }).join('')}</div></li>`).join('');

/* ---- learning approach pillars ---- */
const PL=[
 {h:'See it',p:'Explore realistic 3D models and environments.',bg:'linear-gradient(135deg,#2f6bff,#19d3c5)',cls:'d-see',demo:'<svg viewBox="0 0 48 48"><path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z"/><circle cx="24" cy="24" r="6"/></svg>'},
 {h:'Hear it',p:'Listen to friendly explanations and stories.',bg:'linear-gradient(135deg,#8a4dff,#ff6b9a)',cls:'d-hear',demo:'<span class="w"></span><span class="w" style="animation-delay:.7s"></span><span class="w" style="animation-delay:1.4s"></span><svg viewBox="0 0 48 48" style="position:relative"><path d="M20 12l-8 7H6v10h6l8 7z" fill="#fff"/><path d="M30 18a9 9 0 0 1 0 12"/></svg>'},
 {h:'Explore it',p:'Interact, rotate, zoom and discover.',bg:'linear-gradient(135deg,#ff9a3c,#ff6b5b)',cls:'d-explore',demo:'<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="9"/><ellipse cx="24" cy="24" rx="20" ry="7"/></svg>'},
 {h:'Try it',p:'Complete activities, experiments and challenges.',bg:'linear-gradient(135deg,#19d3c5,#2b8f5e)',cls:'d-try',demo:'<span class="h"></span><span class="p"></span>'},
 {h:'Explain it',p:'Show understanding through questions and reflection.',bg:'linear-gradient(135deg,#ffc93c,#ff8a3c)',cls:'d-explain',demo:'<span class="b">Saturn has rings of ice!</span>'}];
$('#pillars').innerHTML=PL.map((x,i)=>`<div class="pl"><div class="demo ${x.cls}" style="--bg:${x.bg}" aria-hidden="true">${x.demo}</div><span class="n">0${i+1}</span><h3>${x.h}</h3><p>${x.p}</p></div>`).join('');

/* ---- certificates: original images, shown unaltered. Drop the files into assets/certificates/ ---- */
const CERTS=[
 {file:'certificate-ar-vr-english-language-teaching.jpg',title:'Experiencing Augmented Reality and Virtual Reality in English Language Teaching',rows:[['Provider','OpenLearning / IMPROVE'],['Issued','16 December 2026']]},
 {file:'certificate-instructional-design-usm.jpg',title:'Instructional Design',rows:[['Institution','Universiti Sains Malaysia (USM)'],['Programme','APEX / i-CRED'],['Issued','1 December 2026']]}];
$('#cgrid').innerHTML=CERTS.map((c,i)=>`<article class="cert"><button class="frame" data-cert="${i}" aria-label="Enlarge certificate: ${esc(c.title)}"><img src="${c.file}" alt="Certificate: ${esc(c.title)}" data-i="${i}"></button><div class="info"><h3>${esc(c.title)}</h3><dl>${c.rows.map(r=>`<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><span class="kind">Completed professional learning course</span></div></article>`).join('');
$$('#cgrid img').forEach(img=>img.addEventListener('error',()=>{ const fr=img.parentElement; const c=CERTS[img.dataset.i]; const d=document.createElement('div'); d.className='frame'; d.innerHTML=`<div class="ph"><b>${esc(c.title)}</b><small>${esc(c.rows[0][1])}</small><small>Certificate image coming soon</small></div>`; fr.replaceWith(d); }));
const lb=$('#lightbox'); function closeLB(){ lb.hidden=true; document.body.style.overflow=''; }
document.addEventListener('click',e=>{ const b=e.target.closest('[data-cert]'); if(!b) return; const img=b.querySelector('img'); if(!img) return; $('#lbImg').src=img.src; $('#lbImg').alt=img.alt; lb.hidden=false; document.body.style.overflow='hidden'; $('#lbX').focus(); });
$('#lbX').onclick=closeLB; lb.addEventListener('click',e=>{ if(e.target===lb) closeLB(); });

/* ---- contact ---- */
$('#contactBox').innerHTML=CONTACT_EMAIL?`<p style="margin:0;color:var(--dim)">Write to Suganti</p><p class="em">${esc(CONTACT_EMAIL)}</p><a class="btn" href="mailto:${esc(CONTACT_EMAIL)}">Send an email</a>`:
 `<p style="margin:0;font:700 20px Fredoka,sans-serif">Contact details are coming soon.</p><p style="color:var(--dim);margin:8px 0 16px">In the meantime, step inside the first journey.</p><a class="btn" href="space-explorer.html">Start Space Explorer</a>`;

/* ---- nav ---- */
const mb=$('#menuBtn'), links=$('#links'); mb.onclick=()=>{ const o=links.classList.toggle('open'); mb.setAttribute('aria-expanded',o); };
links.addEventListener('click',e=>{ if(e.target.tagName==='A'){ links.classList.remove('open'); mb.setAttribute('aria-expanded',false); } });
const secs=['home','about','journeys','space-explorer','approach','learning-journey','contact'].map(id=>document.getElementById(id));
const io=new IntersectionObserver(es=>es.forEach(en=>{ if(en.isIntersecting) $$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+en.target.id)); }),{rootMargin:'-45% 0px -50% 0px'}); secs.forEach(s=>s&&io.observe(s));

/* ---- hero: CSS fallback orbs, then lazy-load the 3D worlds ---- */
const fb=$('#orbsFallback'); fb.innerHTML=J.map(j=>`<button data-open="${j.k}" aria-label="${esc(j.name)}" style="border-radius:50%">${orb(j,j.live?130:64,'float')}</button>`).join('');
function fallback(){ fb.classList.add('on'); $('#worlds').style.display='none'; }
function load3D(){ const c=document.createElement('canvas'); const ok=!!(window.WebGLRenderingContext&&(c.getContext('webgl')||c.getContext('experimental-webgl'))); if(!ok) return fallback();
  const s=document.createElement('script'); s.src='three.min.js'; s.onerror=fallback;
  s.onload=()=>{ const w=document.createElement('script'); w.src='worlds.js'; w.onerror=fallback; document.body.appendChild(w); }; document.body.appendChild(s); }
if('requestIdleCallback' in window) requestIdleCallback(load3D,{timeout:1200}); else setTimeout(load3D,300);
window.CLL.fallback=fallback;
}
