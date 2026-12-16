/* The Curious Learning Lab — hero universe of 13 discovery worlds (loaded lazily). */
{
const T=THREE, J=window.CLL.J, canvas=document.getElementById('worlds'), labelsEl=document.getElementById('worldLabels'), stage=document.getElementById('stage');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let R; try{ R=new T.WebGLRenderer({canvas,antialias:true,alpha:true}); }catch(e){ window.CLL.fallback(); }
if(R){
R.setPixelRatio(Math.min(devicePixelRatio,1.75));
const scene=new T.Scene(), cam=new T.PerspectiveCamera(42,1,0.1,400); cam.position.set(0,3.2,15); cam.lookAt(0,0,0);
scene.add(new T.AmbientLight(0x9aa8ff,0.45)); const key=new T.DirectionalLight(0xffffff,1.25); key.position.set(-6,6,8); scene.add(key); const rim=new T.DirectionalLight(0xff8a7a,0.6); rim.position.set(8,-2,-6); scene.add(rim);

// stars
{ const N=1600, p=new Float32Array(N*3); for(let i=0;i<N;i++){ const v=new T.Vector3(Math.random()*2-1,Math.random()*2-1,Math.random()*2-1).normalize().multiplyScalar(60+Math.random()*80); p.set([v.x,v.y,v.z],i*3); }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(p,3)); scene.add(new T.Points(g,new T.PointsMaterial({color:0xdde4ff,size:0.25,transparent:true,opacity:0.8}))); }

// procedural world textures from each journey's colours
function noise(x,y,s){ const v=Math.sin(x*12.9898+y*78.233+s*37.7)*43758.5453; return v-Math.floor(v); }
function tex(j,i){ const W=256,H=128,c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,0,H); g.addColorStop(0,j.c[1]); g.addColorStop(0.5,j.c[0]); g.addColorStop(1,j.c[1]); x.fillStyle=g; x.fillRect(0,0,W,H);
  const style=['bands','spots','land','bands','land','spots','swirl','grid','grid','swirl','bands','spots','grid'][i];
  x.globalAlpha=0.35;
  if(style==='bands'){ for(let y=0;y<H;y+=6){ x.fillStyle=noise(y,1,i)>0.5?'#ffffff':'#000000'; x.globalAlpha=0.08+noise(y,2,i)*0.18; x.fillRect(0,y,W,3+noise(y,3,i)*5); } }
  if(style==='spots'){ for(let k=0;k<70;k++){ x.fillStyle=noise(k,1,i)>0.5?'#ffffff':'#000000'; x.globalAlpha=0.12; x.beginPath(); x.arc(noise(k,2,i)*W,noise(k,3,i)*H,2+noise(k,4,i)*12,0,7); x.fill(); } }
  if(style==='land'){ for(let k=0;k<26;k++){ x.fillStyle='#ffffff'; x.globalAlpha=0.16; x.beginPath(); x.ellipse(noise(k,2,i)*W,20+noise(k,3,i)*(H-40),8+noise(k,4,i)*26,5+noise(k,5,i)*14,noise(k,6,i)*3,0,7); x.fill(); } }
  if(style==='swirl'){ x.strokeStyle='#ffffff'; for(let k=0;k<18;k++){ x.globalAlpha=0.14; x.lineWidth=2+noise(k,1,i)*4; x.beginPath(); const cy=noise(k,2,i)*H; for(let t=0;t<=W;t+=8) x.lineTo(t,cy+Math.sin(t*0.05+k)*8); x.stroke(); } }
  if(style==='grid'){ x.strokeStyle='#ffffff'; x.globalAlpha=0.14; x.lineWidth=1.5; for(let t=0;t<W;t+=16){ x.beginPath(); x.moveTo(t,0); x.lineTo(t,H); x.stroke(); } for(let t=0;t<H;t+=16){ x.beginPath(); x.moveTo(0,t); x.lineTo(W,t); x.stroke(); } for(let k=0;k<20;k++){ x.globalAlpha=0.35; x.fillStyle='#ffffff'; x.fillRect(Math.floor(noise(k,1,i)*16)*16-1,Math.floor(noise(k,2,i)*8)*16-1,3,3); } }
  x.globalAlpha=1; return new T.CanvasTexture(c); }
function glowTex(col){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); const g=x.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,col); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); return new T.CanvasTexture(c); }

const worlds=[], pick=[];
// icon badge texture: journey colours + its own symbol (dinosaur, heart, chip…)
function badge(j){ const S=256,c=document.createElement('canvas'); c.width=c.height=S; const x=c.getContext('2d'); const t=new T.CanvasTexture(c);
  const g=x.createRadialGradient(S*0.36,S*0.3,S*0.05,S/2,S/2,S/2); g.addColorStop(0,'rgba(255,255,255,0.9)'); g.addColorStop(0.18,j.c[0]); g.addColorStop(0.85,j.c[1]); g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g; x.beginPath(); x.arc(S/2,S/2,S*0.47,0,7); x.fill();
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="'+S+'" height="'+S+'" fill="none" stroke="white" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+window.CLL.ICON[j.k]+'</svg>';
  const im=new Image(); im.onload=()=>{ x.save(); x.shadowColor='rgba(0,0,0,0.45)'; x.shadowBlur=10; x.drawImage(im,S*0.17,S*0.17,S*0.66,S*0.66); x.restore(); t.needsUpdate=true; };
  im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); return t; }
J.forEach((j,i)=>{ const g=new T.Group(); const r=j.live?1.6:0.74;
  let m;
  if(j.live){ // the one real planet: Space Explorer
    m=new T.Mesh(new T.SphereGeometry(r,48,24),new T.MeshStandardMaterial({map:tex(j,0),roughness:0.6,metalness:0.1,emissive:new T.Color(j.c[0]),emissiveIntensity:0.18})); g.add(m);
    const ring=new T.Mesh(new T.RingGeometry(r*1.35,r*2.05,96),new T.MeshBasicMaterial({color:0xffd58a,side:T.DoubleSide,transparent:true,opacity:0.55})); ring.rotation.x=-1.25; ring.rotation.y=0.3; g.add(ring);
    const moon=new T.Mesh(new T.SphereGeometry(0.18,20,12),new T.MeshStandardMaterial({color:0xdfe6ff})); g.add(moon); g.userData.moon=moon;
  } else { // glass discovery bubble with the journey's symbol inside
    m=new T.Mesh(new T.SphereGeometry(r,40,20),new T.MeshStandardMaterial({color:new T.Color(j.c[0]),transparent:true,opacity:0.22,roughness:0.08,metalness:0.2,depthWrite:false})); g.add(m);
    const icon=new T.Sprite(new T.SpriteMaterial({map:badge(j),transparent:true,depthWrite:false})); icon.scale.setScalar(r*1.75); g.add(icon); g.userData.icon=icon;
    const rim=new T.Mesh(new T.TorusGeometry(r*1.0,0.025,8,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.35})); g.add(rim); g.userData.rim=rim;
  }
  m.userData.k=j.k; pick.push(m);
  const s=new T.Sprite(new T.SpriteMaterial({map:glowTex(j.c[0]),transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:j.live?0.9:0.45})); s.scale.setScalar(r*(j.live?4.4:3.0)); g.add(s);
  scene.add(g);
  const el=document.createElement('button'); el.className='wl'+(j.live?' live':' dev'); el.type='button'; el.innerHTML=(j.live?'':`<small>IN DEVELOPMENT</small>`)+j.name+(j.live?' · Play now':''); el.setAttribute('aria-label',j.name+(j.live?', available now':', in development'));
  el.onclick=()=>window.CLL.open(j.k); labelsEl.appendChild(el);
  worlds.push({j,g,m,r,el,i,a:0,ry:0}); });

// layout: Space Explorer in the centre, 12 worlds on two tilted rings around it
const inner=worlds.filter(w=>!w.j.live);
inner.forEach((w,k)=>{ w.a=k/inner.length*Math.PI*2+0.13; w.ring=4.15; w.speed=0.045; });
let spinOff=0, drag=null, vel=0, hover=null;
function resize(){ const w=stage.clientWidth, h=stage.clientHeight; R.setSize(w,h,false); cam.aspect=w/h; const far=w/h<0.9?24:13.5; cam.position.set(0,1.2,far); cam.lookAt(0,0,0); cam.updateProjectionMatrix(); }
addEventListener('resize',resize); resize();

const ray=new T.Raycaster(), mv=new T.Vector2();
const hit=e=>{ const b=canvas.getBoundingClientRect(); mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1); ray.setFromCamera(mv,cam); const h=ray.intersectObjects(pick)[0]; return h&&h.object.userData.k; };
canvas.addEventListener('pointerdown',e=>{ drag={x:e.clientX,y:e.clientY,moved:0}; canvas.setPointerCapture(e.pointerId); canvas.style.cursor='grabbing'; });
canvas.addEventListener('pointermove',e=>{ if(drag){ const dx=e.clientX-drag.x; drag.moved+=Math.abs(dx); drag.x=e.clientX; vel=dx*0.004; spinOff+=vel; } else { hover=hit(e); canvas.style.cursor=hover?'pointer':'grab'; } });
canvas.addEventListener('pointerup',e=>{ canvas.style.cursor='grab'; if(drag&&drag.moved<6){ const k=hit(e); if(k) window.CLL.open(k); } drag=null; });

const v=new T.Vector3(); let t=0, last=performance.now(), visible=true;
new IntersectionObserver(es=>{ visible=es[0].isIntersecting; }).observe(stage);
function frame(now){ requestAnimationFrame(frame); if(!visible||document.hidden){ last=now; return; } const dt=Math.min((now-last)/1000,0.05); last=now; if(!reduced) t+=dt;
  if(!drag){ spinOff+=vel; vel*=0.94; }
  const w=stage.clientWidth, h=stage.clientHeight;
  worlds.forEach(o=>{ const s=o.j.live; if(s){ o.g.position.set(0,Math.sin(t*0.8)*0.15,0); if(o.g.userData.moon){ o.g.userData.moon.position.set(Math.cos(t*0.9)*2.6,Math.sin(t*0.9)*0.7,Math.sin(t*0.9)*2.6); } }
    else { const a=o.a+t*o.speed+spinOff; o.g.position.set(Math.cos(a)*o.ring*1.18,Math.sin(a)*o.ring*0.78+Math.sin(t+o.i)*0.06,-0.4); if(o.g.userData.rim) o.g.userData.rim.lookAt(cam.position); }
    o.m.rotation.y+=dt*0.25; const sc=hover===o.j.k?1.15:1; o.g.scale.lerp(v.set(sc,sc,sc),0.15);
    o.g.getWorldPosition(v); v.y-=o.r*1.15; v.project(cam); const front=o.g.position.z>-1||s;
    o.el.style.transform=`translate(-50%,0) translate(${(v.x*0.5+0.5)*w}px,${(-v.y*0.5+0.5)*h}px)`; o.el.classList.toggle('show',hover===o.j.k); if(s) o.el.style.opacity=1; o.el.style.zIndex=Math.round((o.g.position.z+10)*10); });
  R.render(scene,cam); }
requestAnimationFrame(frame);
}
}
