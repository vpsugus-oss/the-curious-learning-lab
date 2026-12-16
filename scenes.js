/* 3D engine and scenes — Three.js r128. */
window.SE = window.SE || {};
(function(){
const T = THREE, S = SE.three = {};
const PI=Math.PI, TAU=PI*2, rnd=Math.random;
let R, scene, cam, ctl, clock, bgSphere, starPts, cur=null, root=null, labelsEl, tweens=[], pickables=[], Q={dpr:1.5,seg:64,stars:5000,belt:1200,tex:768,shadows:true};
S.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
S.quality = 'balanced';
S.onPlanetTap = ()=>{}; S.onLayerTap=()=>{}; S.onPick=()=>{};

/* ---------------- noise ---------------- */
function h2(i,j,s){ const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453; return v-Math.floor(v); }
function vnoise(x,y,per,s){
  const xi=Math.floor(x), yi=Math.floor(y), xf=x-xi, yf=y-yi;
  const u=xf*xf*(3-2*xf), v=yf*yf*(3-2*yf), m=i=>((i%per)+per)%per;
  const a=h2(m(xi),yi,s), b=h2(m(xi+1),yi,s), c=h2(m(xi),yi+1,s), d=h2(m(xi+1),yi+1,s);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,oct,per,s=1){ let t=0,a=0.5,f=1,n=0; for(let o=0;o<oct;o++){ t+=a*vnoise(x*f,y*f,per*f,s+o); n+=a; a*=0.5; f*=2; } return t/n; }
S.fbm=fbm;
const mix=(a,b,t)=>a+(b-a)*t, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function mixc(c1,c2,t){ return [mix(c1[0],c2[0],t),mix(c1[1],c2[1],t),mix(c1[2],c2[2],t)]; }
function cvs(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

/* ---------------- textures ---------------- */
const loader = new T.TextureLoader(), texCache={};
function file(name){ if(!texCache[name]){ texCache[name]=loader.load((SE.TEX&&SE.TEX[name])||'tex/'+name+'.jpg'); texCache[name].anisotropy=4; } return texCache[name]; }
S.file=file;
function genPlanet(k){
  const W=Q.tex, H=W/2, c=cvs(W,H), x=c.getContext('2d'), img=x.createImageData(W,H), d=img.data, per=6;
  for(let j=0;j<H;j++){ const v=j/H, lat=(v-0.5)*PI;
    for(let i=0;i<W;i++){ const u=i/W, nx=u*per, ny=v*per/2; let col;
      if(k==='mercury'){ const n=fbm(nx*2,ny*2,5,per*2,3); const g=95+110*n; col=[g*1.02,g*0.98,g*0.93]; }
      else if(k==='venus'){ const w=fbm(nx,ny*1.4,4,per,5); const b=Math.sin(v*PI*9+w*7); const t=fbm(nx*2+w*3,ny*5,4,per*2,8);
        col=mixc(mixc([200,160,95],[244,220,165],0.5+0.35*b),[226,190,120],t*0.6); }
      else if(k==='venusSurface'){ const n=fbm(nx*2.5,ny*2.5,6,per*2.5,9); const r=fbm(nx*6,ny*6,3,per*6,2); col=mixc([95,55,28],[205,125,62],n*0.85+r*0.25); }
      else if(k==='mars'){ const n=fbm(nx*1.5,ny*1.5,6,per*1.5,11); const dk=fbm(nx*0.7,ny*0.9,4,Math.round(per*0.7)||1,13);
        col=mixc([140,62,34],[222,128,78],n); if(dk>0.55) col=col.map(c=>c*mix(1,0.62,sstep(0.55,0.68,dk)));
        const cap=Math.abs(lat)+ (fbm(nx*3,ny*3,3,per*3,4)-0.5)*0.25; if(cap>1.28) col=mixc(col,[245,240,235],sstep(1.28,1.36,cap)); }
      else if(k==='jupiter'){ const w=fbm(nx*0.8,ny*2,4,Math.round(per*0.8)||1,21)-0.5; const t=fbm(nx*2+w*4,ny*9,5,per*2,23);
        const b=0.6*Math.sin(v*PI*16+w*4+Math.sin(v*PI*4)*1.2)+0.4*Math.sin(v*PI*43+w*7+t*3);
        col=mixc([236,226,206],[176,124,86],sstep(-0.7,0.9,b)*0.85); col=mixc(col,[214,166,118],t*0.4);
        const pole=sstep(0.95,1.4,Math.abs(lat)); col=mixc(col,[140,130,125],pole*0.7); }
      else if(k==='saturn'){ const w=fbm(nx*0.6,ny*3,3,Math.round(per*0.6)||1,31)-0.5; const b=Math.sin(v*PI*22+w*2);
        col=mixc([236,214,160],[196,164,104],0.5+0.3*b); col=mixc(col,[210,190,140],fbm(nx*3,ny*12,3,per*3,33)*0.3);
        col=mixc(col,[150,160,150],sstep(1.1,1.5,Math.abs(lat))*0.6); }
      else if(k==='uranus'){ const b=Math.sin(v*PI*10+fbm(nx,ny*4,3,per,41)*2); col=mixc([168,226,232],[196,240,242],0.5+0.15*b); col=mixc(col,[215,248,250],sstep(1.0,1.5,Math.abs(lat))*0.5); }
      else if(k==='neptune'){ const w=fbm(nx,ny*3,4,per,51)-0.5; const b=Math.sin(v*PI*12+w*4); col=mixc([38,72,200],[78,126,238],0.5+0.4*b);
        const s=fbm(nx*3+w*6,ny*14,4,per*3,53); if(s>0.66) col=mixc(col,[235,240,255],sstep(0.66,0.8,s)*0.85); }
      else if(k==='rock'){ const n=fbm(nx*3,ny*3,6,per*3,61); const g=70+120*n; col=[g,g*0.96,g*0.9]; }
      else if(k==='marsGround'){ const n=fbm(nx*6,ny*6,6,per*6,71); col=mixc([120,52,28],[214,128,82],n); }
      const p=(j*W+i)*4; d[p]=col[0]; d[p+1]=col[1]; d[p+2]=col[2]; d[p+3]=255;
    }
  }
  x.putImageData(img,0,0);
  const circ=(u,v,rx,ry,stops)=>{ for(const off of [-W,0,W]){ x.save(); x.translate(u*W+off,v*H); x.scale(1,ry/rx); const g=x.createRadialGradient(0,0,0,0,0,rx); stops.forEach(s=>g.addColorStop(s[0],s[1])); x.fillStyle=g; x.beginPath(); x.arc(0,0,rx,0,TAU); x.fill(); x.restore(); } };
  if(k==='mercury'||k==='rock'){ for(let n=0;n<(k==='rock'?120:420);n++){ const r=2+Math.pow(rnd(),3)*W*0.035, u=rnd(), v=0.06+rnd()*0.88;
      circ(u,v,r,r,[[0,'rgba(0,0,0,0.30)'],[0.7,'rgba(0,0,0,0.18)'],[0.86,'rgba(255,255,255,0.22)'],[1,'rgba(255,255,255,0)']]); } }
  if(k==='mars'){ // Olympus Mons & Tharsis volcanoes, Valles Marineris
    circ(0.128,0.40,W*0.026,W*0.026,[[0,'rgba(90,40,25,0.9)'],[0.12,'rgba(230,160,110,0.8)'],[0.5,'rgba(190,100,60,0.45)'],[0.9,'rgba(110,50,30,0.35)'],[1,'rgba(0,0,0,0)']]);
    [[0.20,0.44],[0.215,0.5],[0.23,0.56]].forEach(p=>circ(p[0],p[1],W*0.011,W*0.011,[[0,'rgba(80,35,20,0.8)'],[0.3,'rgba(220,150,100,0.5)'],[1,'rgba(0,0,0,0)']]));
    x.strokeStyle='rgba(70,28,16,0.85)'; x.lineCap='round';
    for(let s=0;s<3;s++){ x.lineWidth=W*0.006-s*W*0.0015; x.beginPath(); for(let t=0;t<=40;t++){ const u=0.28+t/40*0.17, v=0.555+Math.sin(t*0.5+s)*0.006+s*0.004; t?x.lineTo(u*W,v*H):x.moveTo(u*W,v*H);} x.stroke(); } }
  if(k==='jupiter'){ circ(0.62,0.635,W*0.05,W*0.032,[[0,'rgba(196,92,58,1)'],[0.55,'rgba(206,110,70,0.95)'],[0.8,'rgba(240,200,170,0.8)'],[1,'rgba(240,220,200,0)']]);
    for(let n=0;n<7;n++) circ(rnd(),0.66+rnd()*0.08,W*0.008,W*0.005,[[0,'rgba(255,255,255,0.8)'],[1,'rgba(255,255,255,0)']]); }
  if(k==='neptune'){ circ(0.32,0.62,W*0.03,W*0.018,[[0,'rgba(15,30,110,0.95)'],[0.8,'rgba(25,45,140,0.6)'],[1,'rgba(0,0,0,0)']]); circ(0.34,0.67,W*0.02,W*0.004,[[0,'rgba(255,255,255,0.9)'],[1,'rgba(255,255,255,0)']]); }
  return c;
}
const ptex={};
function planetTex(k){ if(!ptex[k]){ ptex[k]=new T.CanvasTexture(genPlanet(k)); ptex[k].anisotropy=4; } return ptex[k]; }
S.planetCanvas = k=>{ planetTex(k); return ptex[k].image; };
function glowTex(inner,outer){ const c=cvs(256,256), x=c.getContext('2d'), g=x.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,inner); g.addColorStop(0.25,outer); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,256,256); return new T.CanvasTexture(c); }
function glow(inner,outer,size){ const s=new T.Sprite(new T.SpriteMaterial({map:glowTex(inner,outer),blending:T.AdditiveBlending,depthWrite:false,transparent:true})); s.scale.set(size,size,1); return s; }
function ringTex(kind){
  const c=cvs(1024,4), x=c.getContext('2d');
  for(let i=0;i<1024;i++){ const f=i/1024; let a=0,col='220,200,160';
    if(kind==='saturn'){ if(f<0.17)a=0.15+0.1*rnd(); else if(f<0.52)a=0.75+0.2*Math.sin(f*120)*0.5+0.1*rnd(); else if(f<0.575)a=0.05; else if(f<0.93)a=0.55+0.15*rnd(); if(f>0.85&&f<0.86)a=0.08; if(f>0.93)a=0; col=f<0.52?'225,205,165':'200,185,150'; }
    else { const bands=[0.1,0.3,0.45,0.6,0.85]; a=bands.some(b=>Math.abs(f-b)<0.012)?(kind==='jupiter'?0.18:0.5):0.03; col=kind==='uranus'?'170,175,180':'160,165,175'; }
    x.fillStyle=`rgba(${col},${a})`; x.fillRect(i,0,1,4); }
  return new T.CanvasTexture(c);
}
function sunTex(){ if(texCache.sunspots) return texCache.sunspots;
  const c=cvs(1024,512), x=c.getContext('2d'), t=new T.CanvasTexture(c); texCache.sunspots=t;
  const im=new Image(); im.onload=()=>{ x.drawImage(im,0,0,1024,512);
    [[0.2,0.42],[0.23,0.44],[0.55,0.58],[0.7,0.4],[0.72,0.41],[0.9,0.6]].forEach(p=>{ const r=6+rnd()*8; const g=x.createRadialGradient(p[0]*1024,p[1]*512,0,p[0]*1024,p[1]*512,r*2);
      g.addColorStop(0,'rgba(40,10,0,0.95)'); g.addColorStop(0.45,'rgba(90,30,0,0.75)'); g.addColorStop(1,'rgba(120,40,0,0)'); x.fillStyle=g; x.beginPath(); x.arc(p[0]*1024,p[1]*512,r*2,0,TAU); x.fill(); });
    t.needsUpdate=true; };
  im.src=(SE.TEX&&SE.TEX.sun)||'tex/sun.jpg'; return t; }

/* ---------------- materials ---------------- */
function earthMat(){
  return new T.ShaderMaterial({ uniforms:{day:{value:file('earth')},night:{value:file('earth_night')},sunDir:{value:new T.Vector3(1,0.2,0.6).normalize()},amb:{value:0.06}},
    vertexShader:`varying vec2 vUv;varying vec3 vN;varying vec3 vW;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader:`uniform sampler2D day;uniform sampler2D night;uniform vec3 sunDir;uniform float amb;varying vec2 vUv;varying vec3 vN;varying vec3 vW;
    void main(){vec3 n=normalize(vN);float d=dot(n,normalize(sunDir));float l=smoothstep(-0.12,0.3,d);vec3 dc=texture2D(day,vUv).rgb;float nl=texture2D(night,vUv).r;
    vec3 v=normalize(cameraPosition-vW);float rim=pow(1.-max(dot(v,n),0.),3.);vec3 h=normalize(normalize(sunDir)+v);float ocean=step(dc.b,dc.r+0.06)<.5?1.:0.;float sp=pow(max(dot(n,h),0.),40.)*ocean*l*0.5;
    vec3 c=dc*(amb+l*1.1)+vec3(1.,.78,.45)*nl*(1.-l)*1.1+vec3(.35,.6,1.)*rim*(.15+.7*l)+sp;gl_FragColor=vec4(c,1.);}`});
}
function atmoGlow(r,color='0.35,0.6,1.0',pow=4.0,scale=1.12){
  const m=new T.ShaderMaterial({vertexShader:`varying vec3 vN;void main(){vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 vN;void main(){float i=pow(0.72-dot(vN,vec3(0,0,1.)),${pow.toFixed(1)});gl_FragColor=vec4(${color},1.)*i;}`,blending:T.AdditiveBlending,side:T.BackSide,transparent:true,depthWrite:false});
  return new T.Mesh(new T.SphereGeometry(r*scale,Q.seg,Q.seg/2),m);
}
const TILT={mercury:0.03,venus:0.05,earth:0.41,mars:0.44,jupiter:0.05,saturn:0.47,uranus:1.71,neptune:0.49};
/* planet group: {g, body, tilt, spin} */
function makePlanet(k,r,o={}){
  const g=new T.Group(), tilt=new T.Group(); g.add(tilt); tilt.rotation.z=TILT[k]||0;
  let body;
  if(k==='earth'){ body=new T.Mesh(new T.SphereGeometry(r,Q.seg,Q.seg/2),earthMat()); tilt.add(body);
    if(o.clouds!==false){ const cl=new T.Mesh(new T.SphereGeometry(r*1.012,Q.seg,Q.seg/2),new T.MeshLambertMaterial({color:0xffffff,alphaMap:file('earth_clouds'),transparent:true,depthWrite:false,opacity:0.9})); body.add(cl); g.userData.clouds=cl; }
    if(o.glow!==false){ const a=atmoGlow(r); g.add(a); g.userData.atmo=a; } }
  else if(k==='moon'){ body=new T.Mesh(new T.SphereGeometry(r,Q.seg,Q.seg/2),new T.MeshStandardMaterial({map:file('moon'),bumpMap:file('moon'),bumpScale:0.02*r,roughness:1,metalness:0})); tilt.add(body); }
  else { const map=planetTex(k==='venus'&&o.surface?'venusSurface':k);
    body=new T.Mesh(new T.SphereGeometry(r,Q.seg,Q.seg/2),new T.MeshStandardMaterial({map,roughness:0.95,metalness:0,bumpMap:(k==='mercury'||k==='mars')?map:null,bumpScale:0.015*r})); tilt.add(body);
    if(k==='venus'){ const cl=new T.Mesh(new T.SphereGeometry(r*1.02,Q.seg,Q.seg/2),new T.MeshStandardMaterial({map:planetTex('venus'),transparent:true,opacity:1,roughness:1}));
      body.material.map=planetTex('venusSurface'); tilt.add(cl); g.userData.clouds=cl; if(o.glow!==false){ const a=atmoGlow(r,'1.0,0.85,0.5',4.0,1.08); g.add(a);} }
    if(['jupiter','saturn','uranus','neptune'].includes(k)){
      const dims={saturn:[1.24,2.27],jupiter:[1.4,1.8],uranus:[1.6,2.05],neptune:[1.7,2.55]}[k];
      const rg=new T.RingGeometry(r*dims[0],r*dims[1],Q.seg*2,1); const pos=rg.attributes.position, uv=rg.attributes.uv, v3=new T.Vector3();
      for(let i=0;i<pos.count;i++){ v3.fromBufferAttribute(pos,i); uv.setXY(i,(v3.length()-r*dims[0])/(r*(dims[1]-dims[0])),0.5); }
      const ring=new T.Mesh(rg,new T.MeshStandardMaterial({map:ringTex(k),transparent:true,side:T.DoubleSide,depthWrite:false,roughness:1,emissive:0x222018}));
      ring.rotation.x=-PI/2; tilt.add(ring); g.userData.ring=ring; }
    if(o.glow!==false && (k==='uranus'||k==='neptune')) g.add(atmoGlow(r,k==='uranus'?'0.6,0.95,1.0':'0.3,0.5,1.0',4.0,1.07));
  }
  g.userData.body=body; g.userData.k=k; g.userData.spin=(k==='venus'?-1:1);
  return g;
}
S.makePlanet=makePlanet;

/* smooth generated sky: soft Milky Way band and nebulae drawn only with gradients, so it stays sharp at any size */
function skyTex(){ const W=2048,H=1024,c=cvs(W,H),x=c.getContext('2d');
  x.fillStyle='#03050f'; x.fillRect(0,0,W,H);
  const blob=(px,py,r,col,a)=>{ for(const off of [-W,0,W]){ const g=x.createRadialGradient(px+off,py,0,px+off,py,r); g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`); x.fillStyle=g; x.fillRect(px+off-r,py-r,2*r,2*r); } };
  let seed=7; const R=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
  for(let i=0;i<260;i++){ const t=i/260, px=t*W, py=H*0.5+Math.sin(t*TAU*1+0.6)*H*0.16+(R()-0.5)*70; blob(px,py,50+R()*90,R()<0.5?'140,155,215':'180,165,210',0.010+R()*0.012); }
  for(let i=0;i<120;i++){ const t=R(), px=t*W, py=H*0.5+Math.sin(t*TAU+0.6)*H*0.16+(R()-0.5)*30; blob(px,py,14+R()*26,'235,225,250',0.025); }
  [['110,60,200',0.035],['40,90,190',0.035],['190,60,140',0.025],['40,120,160',0.025]].forEach(([col,a],i)=>{ for(let k=0;k<3;k++) blob(R()*W,H*(0.2+R()*0.6),160+R()*220,col,a); });
  const t=new T.CanvasTexture(c); t.anisotropy=4; return t; }

/* ---------------- core setup ---------------- */
S.setQuality=function(q){ S.quality=q;
  Object.assign(Q, q==='high'?{dpr:Math.min(devicePixelRatio,2),seg:96,stars:8000,belt:2000,tex:1024,shadows:true}:q==='low'?{dpr:1,seg:32,stars:2000,belt:400,tex:512,shadows:false}:{dpr:Math.min(devicePixelRatio,2),seg:64,stars:6000,belt:1200,tex:768,shadows:true});
  if(R){ R.setPixelRatio(Q.dpr); resize(); } };
S.init=function(canvas,labels,quality){
  labelsEl=labels; S.setQuality(quality||'balanced');
  // try several ways to start 3D: some laptops refuse 'high-performance' graphics but accept the default
  const tries=[{antialias:true},{antialias:true,powerPreference:'high-performance'},{antialias:false},{antialias:false,precision:'mediump'},{antialias:false,precision:'mediump',depth:true,stencil:false,powerPreference:'low-power'}];
  let lastErr=null; for(const o of tries){ try{ R=new T.WebGLRenderer(Object.assign({canvas},o)); S.glMode=JSON.stringify(o); break; }catch(e){ lastErr=e; R=null; } }
  if(!R) throw lastErr||new Error('WebGL could not start');
  R.setPixelRatio(Q.dpr);
  R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene(); cam=new T.PerspectiveCamera(50,1,0.01,6000); cam.position.set(0,2,10);
  ctl=new T.OrbitControls(cam,canvas); ctl.enableDamping=true; ctl.dampingFactor=0.08; ctl.rotateSpeed=0.6; ctl.enablePan=false; ctl.zoomSpeed=0.8;
  // backdrop
  bgSphere=new T.Mesh(new T.SphereGeometry(3000,64,32),new T.MeshBasicMaterial({map:skyTex(),side:T.BackSide,depthWrite:false,fog:false}));
  scene.add(bgSphere);
  const N=Q.stars, p=new Float32Array(N*3), c=new Float32Array(N*3);
  for(let i=0;i<N;i++){ const v=new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(2500); p.set([v.x,v.y,v.z],i*3);
    const t=rnd(); const col=t<0.15?[0.7,0.8,1]:t<0.85?[1,1,1]:[1,0.85,0.65]; const b=0.4+rnd()*0.6; c.set(col.map(x=>x*b),i*3); }
  const sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(p,3)); sg.setAttribute('color',new T.BufferAttribute(c,3));
  starPts=new T.Points(sg,new T.PointsMaterial({size:1.5*Math.max(1,Q.dpr/1.5),sizeAttenuation:false,vertexColors:true,fog:false})); scene.add(starPts);
  { const N2=Math.round(N*0.12), p2=new Float32Array(N2*3); for(let i=0;i<N2;i++){ const v=new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).normalize().multiplyScalar(2450); p2.set([v.x,v.y,v.z],i*3); }
    const g2=new T.BufferGeometry(); g2.setAttribute('position',new T.BufferAttribute(p2,3)); const big=new T.Points(g2,new T.PointsMaterial({size:3.2*Math.max(1,Q.dpr/1.5),sizeAttenuation:false,map:glowTex('rgba(255,255,255,1)','rgba(200,220,255,0.45)'),transparent:true,depthWrite:false,fog:false})); starPts.add(big); }
  clock=new T.Clock(); addEventListener('resize',resize); resize();
  // picking
  let down=null;
  canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{ if(!down) return; if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<8) pick(e); down=null; });
  loop();
};
function resize(){ if(!R) return; const w=R.domElement.clientWidth||innerWidth, h=R.domElement.clientHeight||innerHeight; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
const ray=new T.Raycaster(), mv=new T.Vector2();
function pick(e){ const r=R.domElement.getBoundingClientRect(); mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(mv,cam);
  const hits=ray.intersectObjects(pickables,true); for(const h of hits){ let o=h.object; while(o&&!o.userData.onTap) o=o.parent; if(o&&o.visible!==false){ o.userData.onTap(h); return; } } }
function tappable(o,fn){ o.userData.onTap=fn; pickables.push(o); return o; }

let paused=false, last=0;
S.setPaused=p=>{paused=p;};
function loop(t){
  requestAnimationFrame(loop);
  if(paused||document.hidden) return;
  const dt=Math.min(clock.getDelta(),0.05), el=clock.elapsedTime;
  for(let i=tweens.length-1;i>=0;i--){ const tw=tweens[i]; tw.t+=dt/tw.d; const k=tw.t>=1?1:(tw.t<0.5?4*tw.t**3:1-((-2*tw.t+2)**3)/2); tw.f(k); if(tw.t>=1){ tweens.splice(i,1); tw.done&&tw.done(); } }
  if(cur&&cur.update) cur.update(dt*(S.reduced?0.35:1),el);
  ctl.update();
  R.render(scene,cam);
  updateLabels();
}
S.tween=(d,f,done)=>{ if(S.reduced) d=Math.min(d,0.3); const tw={t:0,d:Math.max(d,0.001),f,done}; tweens.push(tw); return tw; };
const V=(a)=>Array.isArray(a)?new T.Vector3(...a):a.clone();
S.fly=function(pos,target,d=2.2,done){ const p0=cam.position.clone(), t0=ctl.target.clone(), t1=V(target); let p1=V(pos); if(cam.aspect<0.9){ p1=t1.clone().add(p1.clone().sub(t1).multiplyScalar(Math.min(2.1,0.9/cam.aspect))); }
  S.tween(d,k=>{ cam.position.lerpVectors(p0,p1,k); ctl.target.lerpVectors(t0,t1,k); },done); };
S.cam=()=>cam; S.ctl=()=>ctl;

/* ---------------- labels ---------------- */
let labels=[];
S.label=function(text,anchor,o={}){
  const el=document.createElement(o.onClick?'button':'div'); el.className='lbl '+(o.cls||''); el.textContent=text;
  if(o.onClick){ el.type='button'; el.addEventListener('click',ev=>{ev.stopPropagation(); o.onClick();}); }
  labelsEl.appendChild(el); const L={el,anchor,off:o.off||0,v:new T.Vector3(),hide:false}; labels.push(L); return L; };
function updateLabels(){ const w=R.domElement.clientWidth, h=R.domElement.clientHeight;
  for(const L of labels){ if(L.hide){ L.el.style.display='none'; continue; }
    if(L.anchor.isObject3D){ if(!L.anchor.visible&&!L.anchor.userData.labelAlways){ L.el.style.display='none'; continue;} L.anchor.getWorldPosition(L.v); } else L.v.copy(L.anchor);
    L.v.y+=L.off; L.v.project(cam);
    if(L.v.z>1||L.v.z<-1){ L.el.style.display='none'; continue; }
    L.el.style.display=''; L.el.style.transform=`translate(-50%,-100%) translate(${(L.v.x*0.5+0.5)*w}px,${(-L.v.y*0.5+0.5)*h}px)`; } }
function clearLabels(){ labels.forEach(L=>L.el.remove()); labels=[]; }

/* ---------------- scene switching ---------------- */
function disposeTree(o){ o.traverse(n=>{ if(n.geometry) n.geometry.dispose(); if(n.material){ (Array.isArray(n.material)?n.material:[n.material]).forEach(m=>{ for(const key of ['map','alphaMap','bumpMap']){ const t=m[key]; if(t&&!Object.values(texCache).includes(t)&&!Object.values(ptex).includes(t)) t.dispose(); } m.dispose(); }); } }); }
S.show=function(name,opt={}){
  if(cur&&cur.dispose) cur.dispose();
  SE.audio && SE.audio.stopLoops && SE.audio.stopLoops();
  if(root){ scene.remove(root); disposeTree(root); }
  clearLabels(); tweens=[]; pickables=[];
  scene.background=null; scene.fog=null; bgSphere.visible=true; starPts.visible=true;
  ctl.enabled=true; ctl.autoRotate=false; ctl.minDistance=0.5; ctl.maxDistance=2000; ctl.enableZoom=true; ctl.enableRotate=true; ctl.minPolarAngle=0; ctl.maxPolarAngle=PI;
  root=new T.Group(); scene.add(root);
  cur = (B[name]||B.space)(root,opt) || {};
  cur.name=name; fitAspect(); return cur;
};
function fitAspect(){ if(cam.aspect>=0.9) return; const f=Math.min(2.1,0.9/cam.aspect); const d=cam.position.clone().sub(ctl.target).multiplyScalar(f); cam.position.copy(ctl.target).add(d); ctl.maxDistance*=f; }
S.fitAspect=fitAspect;
S.cmd=function(c,...a){ if(cur&&cur[c]) return cur[c](...a); };
S.current=()=>cur;

/* ---------------- shared bits ---------------- */
function lights(g,dir=[5,2,4],amb=0.14,int=1.4){ const d=new T.DirectionalLight(0xfff4e6,int); d.position.set(...dir); g.add(d); g.add(new T.AmbientLight(0x8899bb,amb)); return d; }
function sunObj(r,withGlow=true){ const g=new T.Group(); const m=new T.Mesh(new T.SphereGeometry(r,Q.seg,Q.seg/2),new T.MeshBasicMaterial({map:sunTex(),color:0xffe0b0})); g.add(m);
  if(withGlow){ g.add(glow('rgba(255,250,220,1)','rgba(255,170,40,0.55)',r*5.5)); g.add(glow('rgba(255,200,80,0.35)','rgba(255,120,20,0.12)',r*11)); }
  g.userData.body=m; return g; }
function nebula(g,n=6,spread=900){ const cols=[['rgba(140,90,255,0.16)','rgba(80,40,200,0.05)'],['rgba(60,140,255,0.14)','rgba(30,60,200,0.04)'],['rgba(255,90,170,0.12)','rgba(160,30,120,0.035)']];
  for(let i=0;i<n;i++){ const c=cols[i%3]; const s=glow(c[0],c[1],300+rnd()*500); const v=new T.Vector3(rnd()*2-1,(rnd()*2-1)*0.5,rnd()*2-1).normalize().multiplyScalar(spread); s.position.copy(v); g.add(s); } }
function lumpy(r,detail,amt,seed){ const geo=new T.IcosahedronGeometry(r,detail); const p=geo.attributes.position, v=new T.Vector3();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const n=v.clone().normalize(); const f=1+amt*(fbm(n.x*1.5+5,n.y*1.5+n.z*0.7+5,4,64,seed)-0.5)*2; v.copy(n.multiplyScalar(r*f)); p.setXYZ(i,v.x,v.y,v.z); }
  geo.computeVertexNormals(); return geo; }
function orbitLine(r,color=0x88aaff,op=0.28){ const pts=[]; for(let i=0;i<=128;i++){ const a=i/128*TAU; pts.push(new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r)); }
  return new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color,transparent:true,opacity:op})); }
function galaxyPoints(n,radius,arms=4){ const p=new Float32Array(n*3), c=new Float32Array(n*3);
  for(let i=0;i<n;i++){ const core=rnd()<0.25; let r,a; if(core){ r=Math.pow(rnd(),2)*radius*0.25; a=rnd()*TAU; } else { r=Math.pow(rnd(),0.8)*radius; a=(i%arms)/arms*TAU + r/radius*4.2 + (rnd()-0.5)*0.6*(1-r/radius*0.5); }
    const y=(rnd()-0.5)*radius*0.04*(core?3:1); p.set([Math.cos(a)*r,y,Math.sin(a)*r],i*3);
    const t=r/radius; const col=core?[1,0.88,0.7]:(rnd()<0.3?[1,0.6,0.8]:[0.65+0.35*t*0,0.75,1]); c.set(col,i*3); }
  const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(p,3)); geo.setAttribute('color',new T.BufferAttribute(c,3));
  return new T.Points(geo,new T.PointsMaterial({size:radius*0.008,vertexColors:true,transparent:true,opacity:0.85,blending:T.AdditiveBlending,depthWrite:false})); }
function galaxySpriteTex(type){ const c=cvs(128,128), x=c.getContext('2d'); x.translate(64,64);
  if(type===0){ const g=x.createRadialGradient(0,0,0,0,0,60); g.addColorStop(0,'rgba(255,240,210,1)'); g.addColorStop(0.3,'rgba(255,200,150,0.5)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.scale(1,0.6); x.fillStyle=g; x.beginPath(); x.arc(0,0,60,0,TAU); x.fill(); }
  else { for(let i=0;i<500;i++){ const t=rnd(), arm=i%2, a=arm*PI+t*5, r=t*56; x.fillStyle=`rgba(${170+rnd()*80},${190+rnd()*60},255,${0.5*(1-t)})`; x.fillRect(Math.cos(a)*r+(rnd()-0.5)*8,Math.sin(a)*r*0.55+(rnd()-0.5)*6,2,2); }
    const g=x.createRadialGradient(0,0,0,0,0,14); g.addColorStop(0,'rgba(255,245,220,1)'); g.addColorStop(1,'rgba(255,220,180,0)'); x.fillStyle=g; x.beginPath(); x.arc(0,0,14,0,TAU); x.fill(); }
  return new T.CanvasTexture(c); }
const spin=(g,dt,s=0.12)=>{ const b=g.userData.body; if(b) b.rotation.y+=dt*s*(g.userData.spin||1); if(g.userData.clouds) g.userData.clouds.rotation.y+=dt*s*0.25*(g.userData.k==='venus'?-1:1); };

/* ---------------- SCENE BUILDERS ---------------- */
const B = {};

B.home=(g)=>{
  lights(g,[-6,2,5],0.18,1.5);
  const e=makePlanet('earth',3.2); e.position.set(3.6,-0.8,-3); g.add(e); e.userData.body.material.uniforms.sunDir.value.set(-1,0.25,0.6).normalize();
  const m=makePlanet('moon',0.8); m.position.set(-5,2.6,-12); g.add(m);
  const sat=makePlanet('saturn',1.4,{glow:false}); sat.position.set(-14,-3,-40); g.add(sat);
  const mars=makePlanet('mars',0.6); mars.position.set(-9,5,-30); g.add(mars);
  nebula(g,7);
  // space station ring (foreground, left)
  const st=new T.Group(); const metal=new T.MeshStandardMaterial({color:0xc8ccd6,metalness:0.7,roughness:0.35}); const dark=new T.MeshStandardMaterial({color:0x2a3142,metalness:0.6,roughness:0.5});
  const ring=new T.Mesh(new T.TorusGeometry(2.4,0.22,16,Q.seg),metal); st.add(ring);
  const hub=new T.Mesh(new T.CylinderGeometry(0.45,0.45,1.6,24),dark); hub.rotation.x=PI/2; st.add(hub);
  for(let i=0;i<4;i++){ const sp=new T.Mesh(new T.CylinderGeometry(0.06,0.06,2.4,8),metal); sp.rotation.z=i*PI/2; sp.position.set(Math.cos(i*PI/2+PI/2)*1.2*0,0,0); sp.rotation.z=i*PI/4*2; st.add(sp); }
  const lightsMat=new T.MeshBasicMaterial({color:0x7fe7ff}); for(let i=0;i<24;i++){ const b=new T.Mesh(new T.SphereGeometry(0.04,6,6),lightsMat); const a=i/24*TAU; b.position.set(Math.cos(a)*2.4,Math.sin(a)*2.4,0.23); st.add(b); }
  const panelMat=new T.MeshStandardMaterial({color:0x1c3d8a,metalness:0.4,roughness:0.3,emissive:0x0a1a40});
  [-1,1].forEach(s=>{ const p=new T.Mesh(new T.BoxGeometry(2.2,0.02,0.9),panelMat); p.position.set(0,0,s*1.6); p.rotation.x=PI/2; st.add(p); });
  st.position.set(6.5,3.2,-9); st.rotation.set(0.6,-0.5,0.2); st.scale.setScalar(0.8); g.add(st);
  // little ship
  const ship=new T.Group(); const body=new T.Mesh(new T.CylinderGeometry(0.12,0.2,0.9,16),metal); body.rotation.z=-PI/2; ship.add(body);
  const nose=new T.Mesh(new T.ConeGeometry(0.12,0.35,16),new T.MeshStandardMaterial({color:0xff7a2e,metalness:0.3,roughness:0.4})); nose.rotation.z=-PI/2; nose.position.x=0.62; ship.add(nose);
  const flame=glow('rgba(150,220,255,1)','rgba(60,120,255,0.4)',0.7); flame.position.x=-0.55; ship.add(flame); ship.position.set(-1,2,0); g.add(ship);
  cam.position.set(0,0.4,7.5); ctl.target.set(0,0.2,0); ctl.enableZoom=false; ctl.autoRotate=false; ctl.minPolarAngle=1.2; ctl.maxPolarAngle=1.9;
  let t=0; return {update(dt){ t+=dt; spin(e,dt,0.05); spin(m,dt,0.02); spin(sat,dt,0.1); st.rotation.z+=dt*0.08; ship.position.set(-1+Math.sin(t*0.3)*4,1.8+Math.sin(t*0.5)*0.3,-2+Math.cos(t*0.3)*2); ship.rotation.y=Math.atan2(-Math.cos(t*0.3)*1.2*0.3*-1, Math.cos(t*0.3))*0; ship.lookAt(-1+Math.sin(t*0.3+0.05)*4,1.8,-2+Math.cos(t*0.3+0.05)*2); ship.rotateY(-PI/2); cam.position.x=Math.sin(t*0.05)*0.6; }};
};

B.space=(g)=>{ lights(g); nebula(g,10,700); const j=makePlanet('jupiter',4); j.position.set(40,-6,-120); g.add(j); const e=makePlanet('earth',1); e.position.set(-6,-1,-14); g.add(e);
  cam.position.set(0,0,8); ctl.target.set(0,0,0); ctl.autoRotate=true; ctl.autoRotateSpeed=0.25; ctl.minDistance=2; ctl.maxDistance=60;
  return {update(dt){ spin(e,dt,0.05); spin(j,dt,0.1); }}; };

B.universe=(g)=>{ const tex=[galaxySpriteTex(0),galaxySpriteTex(1),galaxySpriteTex(1)];
  for(let i=0;i<(S.quality==='low'?120:320);i++){ const s=new T.Sprite(new T.SpriteMaterial({map:tex[i%3],blending:T.AdditiveBlending,depthWrite:false,transparent:true,rotation:rnd()*TAU}));
    const v=new T.Vector3(rnd()*2-1,rnd()*2-1,rnd()*2-1).multiplyScalar(220); s.position.copy(v); const sc=4+rnd()*10; s.scale.set(sc,sc,1); g.add(s); }
  const mw=galaxyPoints(S.quality==='low'?6000:15000,12); mw.rotation.x=0.5; g.add(mw); S.label('Our galaxy, the Milky Way',new T.Vector3(0,2,0),{cls:'hl'});
  starPts.visible=false; cam.position.set(0,10,60); ctl.target.set(0,0,0); ctl.autoRotate=true; ctl.autoRotateSpeed=0.3; ctl.maxDistance=300; ctl.minDistance=15;
  S.label('Each smudge of light is a whole galaxy',new T.Vector3(60,-30,-80),{cls:'note'});
  return {update(dt){ mw.rotation.y+=dt*0.05; }}; };

B.stars=(g)=>{ const list=[['Blue star (hottest)',0x9db4ff,'rgba(200,220,255,1)','rgba(90,130,255,0.5)',1.6],['White star',0xffffff,'rgba(255,255,255,1)','rgba(200,210,255,0.4)',1.2],['Yellow star, like our Sun',0xfff1b0,'rgba(255,248,210,1)','rgba(255,200,60,0.5)',1.0],['Orange star',0xffb36b,'rgba(255,220,170,1)','rgba(255,140,40,0.5)',1.1],['Red star (coolest)',0xff6a4a,'rgba(255,190,160,1)','rgba(255,70,40,0.5)',1.8]];
  list.forEach((s,i)=>{ const o=new T.Group(); const m=new T.Mesh(new T.SphereGeometry(s[4]*0.5,32,16),new T.MeshBasicMaterial({color:s[1]})); o.add(m); o.add(glow(s[2],s[3],s[4]*3.4)); o.position.set((i-2)*3.2,Math.sin(i*1.7)*0.6,0); g.add(o);
    tappable(m,()=>SE.audio.say(s[0]+'.')); S.label(s[0],o,{off:s[4]*0.8,onClick:()=>SE.audio.say(s[0]+'.')}); });
  nebula(g,6,600); cam.position.set(0,1,12); ctl.target.set(0,0,0); ctl.minDistance=4; ctl.maxDistance=40;
  let t=0; return {update(dt){ t+=dt; g.children.forEach((c,i)=>{ if(c.children[1]) c.children[1].material.opacity=0.85+0.15*Math.sin(t*3+i); }); }}; };

B.planets3=(g)=>{ lights(g,[-10,2,4],0.15,1.6); const s=sunObj(3); s.position.set(-22,0,-6); g.add(s);
  const items=[['earth',1,-3],['mars',0.53,0.2],['jupiter',2.6,5.2]]; const ps=items.map(([k,r,x])=>{ const p=makePlanet(k,r); p.position.set(x,0,0); g.add(p); S.label(SE.P[k].name,p,{off:r+0.3,onClick:()=>SE.audio.say(SE.P[k].name)}); tappable(p,()=>SE.audio.say(SE.P[k].name)); return p; });
  S.label('Planets shine with reflected sunlight',new T.Vector3(1,-3,0),{cls:'note'});
  cam.position.set(1,1.5,11); ctl.target.set(1,0,0); ctl.minDistance=4; ctl.maxDistance=40;
  return {update(dt){ ps.forEach(p=>spin(p,dt,0.15)); }}; };

B.earthmoon=(g,o)=>{ lights(g,[-10,1,3],0.12,1.6); const s=sunObj(2); s.position.set(-60,4,-20); g.add(s);
  const e=makePlanet('earth',1.6); g.add(e); e.userData.body.material.uniforms.sunDir.value.set(-1,0.05,0.3).normalize();
  const pivot=new T.Group(); g.add(pivot); const m=makePlanet('moon',0.43); m.position.set(7,0,0); pivot.add(m); pivot.rotation.z=0.09;
  const ol=orbitLine(7,0xffffff,0.2); pivot.add(ol);
  S.label('Earth',e,{off:2}); S.label('Moon',m,{off:0.7}); S.label('Distance not to scale',new T.Vector3(0,-2.6,0),{cls:'note'});
  cam.position.set(0,5,14); ctl.target.set(0,0,0); ctl.minDistance=4; ctl.maxDistance=40;
  return {update(dt){ spin(e,dt,0.15); pivot.rotation.y+=dt*0.15; m.userData.body.rotation.y-=dt*0.15; }}; };

B.galaxy=(g)=>{ const gp=galaxyPoints(S.quality==='low'?10000:30000,40,4); g.add(gp); g.add(glow('rgba(255,240,210,0.9)','rgba(255,190,120,0.25)',22));
  const here=new T.Object3D(); here.position.set(26,0.5,8); gp.add(here); here.userData.labelAlways=true;
  const dot=glow('rgba(255,255,200,1)','rgba(255,220,80,0.6)',2.5); dot.position.copy(here.position); gp.add(dot);
  S.label('Our Sun is about here',here,{cls:'hl',off:1}); nebula(g,4,800);
  cam.position.set(0,45,55); ctl.target.set(0,0,0); ctl.minDistance=20; ctl.maxDistance=200; ctl.autoRotate=true; ctl.autoRotateSpeed=0.25;
  S.label('Not to scale: drawing of a spiral galaxy like ours',new T.Vector3(0,-14,30),{cls:'note'});
  return {update(dt){ gp.rotation.y+=dt*0.03; }}; };

B.sunclose=(g,o)=>{ const s=sunObj(4); g.add(s);
  const promG=new T.Group(); g.add(promG); const pm=new T.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:0.8,blending:T.AdditiveBlending,depthWrite:false});
  const proms=[]; [0.4,2.1,3.9,5.2].forEach((a,i)=>{ const p0=new T.Vector3(Math.cos(a)*3.95,Math.sin(a)*3.95,0), p2=new T.Vector3(Math.cos(a+0.25)*3.95,Math.sin(a+0.25)*3.95,0), p1=new T.Vector3(Math.cos(a+0.125)*(5.6+i*0.3),Math.sin(a+0.125)*(5.6+i*0.3),0);
    const tube=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(p0,p1,p2),24,0.12,8,false),pm); promG.add(tube); proms.push(tube); });
  const plabel=new T.Object3D(); plabel.position.set(Math.cos(0.525)*5.8,Math.sin(0.525)*5.8,0); promG.add(plabel); plabel.userData.labelAlways=true;
  const flare=glow('rgba(255,255,255,1)','rgba(255,240,180,0.6)',3); g.add(flare); flare.material.opacity=0;
  const spotA=new T.Object3D(); s.userData.body.add(spotA); const sp=new T.Vector3(); // anchor sunspot near texture spot
  { const u=0.55,v=0.58, phi=u*TAU, th=v*PI; spotA.position.set(-4*Math.cos(phi)*Math.sin(th),4*Math.cos(th),4*Math.sin(phi)*Math.sin(th)); spotA.userData.labelAlways=true; }
  S.label('Prominence',plabel,{cls:'small'}); const fl=S.label('Solar flare!',flare,{cls:'small'}); fl.hide=true; const sl=S.label('Sunspots',spotA,{cls:'small'});
  if(o.safety) S.label('Never look straight at the real Sun!',new T.Vector3(0,-5.6,0),{cls:'warn'});
  cam.position.set(0,0.5,15); ctl.target.set(0,0,0); ctl.minDistance=6.5; ctl.maxDistance=40;
  let t=0, ft=2; const w=new T.Vector3();
  return {update(dt){ t+=dt; s.userData.body.rotation.y+=dt*0.03; promG.quaternion.copy(cam.quaternion); proms.forEach((p,i)=>{ const k=1+0.06*Math.sin(t*0.8+i); p.scale.set(k,k,1); });
    ft-=dt; if(ft<0){ ft=4+rnd()*3; const a=rnd()*TAU; w.set(Math.cos(a)*3.9,Math.sin(a)*3.9,0).applyQuaternion(cam.quaternion); flare.position.copy(w); flare.material.opacity=1; fl.hide=false; SE.audio.sfx('tap'); }
    flare.material.opacity=Math.max(0,flare.material.opacity-dt*0.6); if(flare.material.opacity<0.05) fl.hide=true;
    spotA.getWorldPosition(w); sl.hide = w.clone().sub(cam.position).dot(w)>0; }}; };

/* Solar system */
const EASY={d:[5.5,7.6,9.9,12.4,19,27,35,42],belt:[14.4,16.6],sun:3.2};
B.solar=(g,o={})=>{
  const realMode=!!o.real; lights(g,[0,0,0],0.22,0); const pl=new T.PointLight(0xfff2dd,2.2,0,0); g.add(pl);
  const sun=sunObj(realMode?1.2:EASY.sun); g.add(sun); tappable(sun.userData.body,()=>{ SE.audio.say('The Sun. It is a star, not a planet!'); });
  S.label('Sun',sun,{off:realMode?1.6:3.8,onClick:()=>SE.audio.say('The Sun. It is a star, not a planet!')});
  const ps={}, ang={};
  SE.ORDER.forEach((k,i)=>{ const P=SE.P[k]; const r=realMode?0.12*P.xE:0.45*Math.pow(P.xE,0.6)+0.15; const d=realMode?P.au*10:EASY.d[i];
    const p=makePlanet(k,r,{glow:true}); g.add(p); ps[k]={p,r,d,w:TAU/(P.yearD/365.25*24)}; ang[k]=[0.3,2.2,4.1,1.1,5.2,3.3,0.8,2.7][i];
    g.add(orbitLine(d)); tappable(p,()=>focus(k));
    ps[k].lbl=S.label(P.name,p,{off:Math.max(r*1.25,0.35),onClick:()=>focus(k)}); });
  if(!realMode){ const moon=makePlanet('moon',0.16); const mp=new T.Group(); ps.earth.p.add(mp); moon.position.set(1.1,0,0); mp.add(moon); ps.earth.moonPivot=mp;
    const gal=new T.Group(); ps.jupiter.p.add(gal); [2.6,3.0,3.5,4.1].forEach((r,i)=>{ const m=new T.Mesh(new T.SphereGeometry(0.1,12,8),new T.MeshStandardMaterial({color:[0xe8d27a,0xd6cfc2,0xa79e8f,0x7a6f63][i]})); m.position.set(Math.cos(i*1.6)*r,0,Math.sin(i*1.6)*r); gal.add(m); }); ps.jupiter.gal=gal;
    const ti=new T.Mesh(new T.SphereGeometry(0.12,12,8),new T.MeshStandardMaterial({color:0xd9a550})); const tp=new T.Group(); ps.saturn.p.add(tp); ti.position.set(4.6,0,0); tp.add(ti); ps.saturn.tp=tp; }
  // asteroid belt
  const belt=new T.InstancedMesh(new T.IcosahedronGeometry(realMode?0.03:0.05,0),new T.MeshStandardMaterial({color:0x8a8178,roughness:1}),Q.belt);
  const br=realMode?[22,32]:EASY.belt, M=new T.Matrix4(), q=new T.Quaternion(), sc=new T.Vector3();
  for(let i=0;i<Q.belt;i++){ const a=rnd()*TAU, r=mix(br[0],br[1],rnd()); const s=0.4+rnd()*1.4; sc.set(s,s*(0.6+rnd()*0.6),s); q.setFromEuler(new T.Euler(rnd()*3,rnd()*3,0)); M.compose(new T.Vector3(Math.cos(a)*r,(rnd()-0.5)*0.5,Math.sin(a)*r),q,sc); belt.setMatrixAt(i,M); }
  g.add(belt); S.label('Asteroid belt',new T.Vector3(0,0.6,-(br[0]+br[1])/2),{cls:'small'});
  const note=S.label(realMode?'Real distances. Planets drawn hundreds of times bigger, and the Sun smaller, so you can see them.':'Easy view: sizes and distances changed so everything fits.',new T.Vector3(0,-6,0),{cls:'note'});
  const far=realMode?[0,180,260]:[0,26,46]; cam.position.set(...far); ctl.target.set(0,0,0); ctl.minDistance=2; ctl.maxDistance=realMode?900:160;
  let speed=1, follow=null; const tmp=new T.Vector3();
  function focus(k){ const P=ps[k]; follow=k; const pp=P.p.position; const dist=Math.max(P.r*6,1.6)*(k==='saturn'?1.5:1);
    const toSun=pp.clone().negate().normalize(), side=new T.Vector3(-toSun.z,0,toSun.x); const cp=pp.clone().add(toSun.multiplyScalar(dist*0.8)).add(side.multiplyScalar(dist*0.6)); cp.y+=dist*0.3;
    S.fly(cp,[pp.x,pp.y,pp.z],1.8); SE.audio.sfx('tap'); S.onPlanetTap(k); }
  const api={ps,focus,
    setSpeed(s){ speed=s; }, overview(){ follow=null; S.fly(far,[0,0,0],1.6); },
    update(dt){ sun.userData.body.rotation.y+=dt*0.04;
      SE.ORDER.forEach(k=>{ const P=ps[k]; ang[k]+=P.w*dt*speed*0.6; P.p.position.set(Math.cos(ang[k])*P.d,0,-Math.sin(ang[k])*P.d); spin(P.p,dt,0.4); });
      if(ps.earth.moonPivot) ps.earth.moonPivot.rotation.y+=dt*speed*1.2; if(ps.jupiter.gal) ps.jupiter.gal.rotation.y+=dt*speed*0.8; if(ps.saturn.tp) ps.saturn.tp.rotation.y+=dt*speed*0.4;
      belt.rotation.y+=dt*0.01*speed;
      if(follow){ const pp=ps[follow].p.position; tmp.copy(pp).sub(ctl.target); ctl.target.add(tmp); cam.position.add(tmp); } },
    planetAt:k=>ps[k].p };
  return api;
};

/* zoom-out journey */
B.zoom=(g)=>{
  const sub=new T.Group(); g.add(sub); let inner=null, stage=0;
  const stages=[
    ()=>{ lights(sub,[3,2,5],0.2,1.5); const e=makePlanet('earth',6); e.position.set(0,-6,0); sub.add(e); e.userData.body.rotation.y=-1.2; e.userData.body.material.uniforms.sunDir.value.set(0.4,0.8,0.6).normalize();
      const pin=new T.Object3D(); pin.position.set(0,0.02,2.2); sub.add(pin); S.label('You are here!',pin,{cls:'hl'}); cam.position.set(0,1.4,5.5); ctl.target.set(0,0,0); return {update:dt=>spin(e,dt,0.01)}; },
    ()=>{ lights(sub,[-10,2,4],0.15,1.6); const e=makePlanet('earth',1.4); sub.add(e); const m=makePlanet('moon',0.38); m.position.set(5,0.4,-2); sub.add(m); S.label('Earth',e,{off:1.7}); S.label('Moon',m,{off:0.6}); cam.position.set(0,2,10); ctl.target.set(1,0,0); return {update:dt=>spin(e,dt,0.1)}; },
    ()=>{ const a=B.solar(sub,{}); cam.position.set(0,40,70); ctl.target.set(0,0,0); return a; },
    ()=>{ const a=B.galaxy(sub); cam.position.set(0,60,80); return a; },
    ()=>{ const a=B.universe(sub); cam.position.set(0,20,110); return a; }];
  function go(i){ clearLabels(); pickables=[]; while(sub.children.length){ const c=sub.children[0]; sub.remove(c); disposeTree(c); } starPts.visible=true; ctl.autoRotate=false; ctl.minDistance=1; ctl.maxDistance=500; stage=i; inner=stages[i](); fitAspect(); }
  go(0);
  return {stage:()=>stage, next(){ if(stage<4){ go(stage+1); return stage; } return -1; }, restart(){ go(0); }, update(dt,t){ inner&&inner.update&&inner.update(dt,t); }};
};

/* single planet close-up */
B.planet=(g,o)=>{
  const k=o.planet, P=SE.P[k], r=2; const dl=lights(g,[-6,1.5,5],k==='earth'?0.05:0.16,1.6);
  const p=makePlanet(k,r); g.add(p); tappable(p,()=>SE.audio.say(P.name+'!'));
  if(k==='earth'){ p.userData.body.material.uniforms.sunDir.value.set(-6,1.5,5).normalize(); if(o.glow){ p.userData.atmo.scale.setScalar(1.03); } }
  const sun=sunObj(1.2); sun.position.set(-48,12,40); g.add(sun);
  const extras=new T.Group(); g.add(extras);
  cam.position.set(0,0.8,k==='saturn'?9:7); ctl.target.set(0,0,0); ctl.minDistance=r*1.15; ctl.maxDistance=40;
  let t=0, earthCmp=null, moonSys=null, triton=null, winds=null, axis=null, hot=null, rover=null;
  const api={k,update(dt){ t+=dt; spin(p,dt,k==='jupiter'||k==='saturn'?0.35:k==='venus'?0.05:0.15); if(moonSys) moonSys.rotation.y+=dt*0.3; if(triton) triton.rotation.y-=dt*0.4;
      if(winds) winds.children.forEach((w,i)=>{ w.rotation.y+=dt*(1.6+i%3*0.4); }); if(rover) rover.update(dt); },
    compareEarth(){ if(earthCmp){ g.remove(earthCmp); earthCmp=null; S.fly([0,0.8,7],[0,0,0],1.2); return false; }
      const er=r/P.xE; earthCmp=makePlanet('earth',er); const gap=r+er+Math.max(0.6,er*0.3); earthCmp.position.set(gap,0,0); g.add(earthCmp); earthCmp.userData.body.material.uniforms.sunDir.value.set(-6,1.5,5).normalize();
      S.label('Earth',earthCmp,{off:er+0.2}); const span=gap+er+r; S.fly([gap/2,span*0.2,span*1.25+2],[gap/2,0,0],1.6); return true; },
    feature(f){ return FEAT[f]&&FEAT[f](); } };
  const LL=(u,v,rr=r)=>{ const phi=u*TAU, th=v*PI; return new T.Vector3(-rr*Math.cos(phi)*Math.sin(th),rr*Math.cos(th),rr*Math.sin(phi)*Math.sin(th)); };
  const mark=(u,v,name)=>{ const a=new T.Object3D(); a.position.copy(LL(u,v,r*1.01)); p.userData.body.add(a); a.userData.labelAlways=true; const L=S.label(name,a,{cls:'hl'}); return {a,L}; };
  const faceCam=(u,v,dist=4.2)=>{ // rotate body so (u,v) faces camera, then fly
    const local=LL(u,v,1).normalize(); const body=p.userData.body; body.updateMatrixWorld(); const wp=local.clone().applyQuaternion(body.getWorldQuaternion(new T.Quaternion()));
    S.fly(wp.clone().multiplyScalar(dist).add(new T.Vector3(0,0.3,0)),[0,0,0],1.8); };
  const FEAT={
    sunHeat(){ if(hot){ hot.forEach(L=>L.el.remove()); labels=labels.filter(L=>!hot.includes(L)); hot=null; return; }
      hot=[S.label('Sunny side: about 430°C, super hot!',new T.Vector3(-1.6,1.4,1.2),{cls:'hot'}),S.label('Dark side: about −180°C, freezing!',new T.Vector3(1.8,-1.3,-0.6),{cls:'cold'})];
      S.fly([0.5,0.6,7],[0,0,0],1.2); SE.audio.say('The side facing the Sun gets super hot. Mercury has almost no air to hold the heat, so the dark side gets freezing cold!'); },
    clouds(){ const c=p.userData.clouds; if(!c) return; const show=c.material.opacity<0.5; S.tween(1.4,k=>{ c.material.opacity=show?k:1-k; });
      if(!show){ S.fly([0,0.9,4.6],[0,0,0],2.5); SE.audio.say('We are flying down through the thick clouds of Venus. Below is a dry, rocky land with volcanoes. It is hotter than an oven here, because the thick clouds trap the heat like a heavy blanket. That is why Venus is even hotter than Mercury!'); }
      else { S.fly([0,0.8,7],[0,0,0],1.6); } return !show; },
    moon(){ if(moonSys){ g.remove(moonSys); moonSys=null; return false; } moonSys=new T.Group(); const m=makePlanet('moon',r*0.27); m.position.set(r*4.5,0,0); moonSys.add(m); moonSys.add(orbitLine(r*4.5,0xffffff,0.2)); g.add(moonSys); S.label('Moon',m,{off:0.7});
      S.fly([0,6,13],[0,0,0],1.6); SE.audio.say('This is our Moon, going around Earth. The distance is not to scale: the real Moon is much farther away!'); return true; },
    dayNight(){ SE.audio.say('Look at the line between light and dark. On the bright side it is daytime. On the dark side it is night, and you can see city lights glowing!'); S.fly([3,0.5,5.5],[0,0,0],1.6); },
    olympus(){ faceCam(0.128,0.40); if(!api._om) api._om=mark(0.128,0.40,'Olympus Mons'); SE.audio.say('This is Olympus Mons, a giant volcano. It is the tallest volcano known in our Solar System, about two and a half times as tall as Mount Everest!'); },
    valles(){ faceCam(0.36,0.555); if(!api._vm) api._vm=mark(0.36,0.555,'Valles Marineris'); SE.audio.say('This long crack is Valles Marineris, a giant canyon. It is so long it would stretch across Australia!'); },
    rover(){ S.onRover&&S.onRover(); },
    redspot(){ faceCam(0.62,0.635,3.3); if(!api._rs) api._rs=mark(0.62,0.635,'Great Red Spot'); SE.audio.say('Zooming in on the Great Red Spot. It is a giant storm, spinning round and round. It is bigger than the whole Earth, and it has been blowing for hundreds of years!'); },
    rings(){ S.fly([5.2,0.35,1.2],[2.6,0,-2],2.5); SE.audio.say('Look closely at the rings. They are made of billions of pieces of ice and rock, all flying around Saturn. Some are as tiny as sand, and some are as big as a house!'); },
    sideways(){ if(axis){ g.remove(axis); axis=null; return false; } axis=new T.Group(); const l=new T.Mesh(new T.CylinderGeometry(0.03,0.03,r*3.4,8),new T.MeshBasicMaterial({color:0xffd84a})); axis.add(l); axis.rotation.z=TILT.uranus; g.add(axis);
      S.fly([0,1,8],[0,0,0],1.4); SE.audio.say('See the yellow line? That is the way Uranus spins. Uranus is tipped right over on its side, so it rolls around the Sun like a ball!'); return true; },
    winds(){ if(winds){ g.remove(winds); winds=null; return false; } winds=new T.Group(); const wm=new T.MeshBasicMaterial({color:0xddeeff,transparent:true,opacity:0.55,blending:T.AdditiveBlending,depthWrite:false});
      for(let i=0;i<14;i++){ const w=new T.Group(); const lat=(rnd()-0.5)*2.2, rr=r*1.04; const arc=new T.Mesh(new T.TorusGeometry(rr*Math.cos(lat),0.015,4,48,0.5+rnd()*0.6),wm); arc.rotation.x=PI/2; arc.position.y=rr*Math.sin(lat); w.add(arc); w.rotation.y=rnd()*TAU; winds.add(w); }
      g.add(winds); S.fly([0,0.4,3.6],[0,0,0],2); SE.audio.say('Whoosh! Neptune has the fastest winds in the Solar System. They can blow faster than two thousand kilometres an hour, faster than a jet plane!'); return true; },
    triton(){ if(triton){ g.remove(triton); triton=null; return false; } triton=new T.Group(); const m=new T.Mesh(new T.SphereGeometry(r*0.21,32,16),new T.MeshStandardMaterial({color:0xd8c9c0,map:planetTex('rock'),roughness:1})); m.position.set(r*3.6,0,0); triton.add(m); triton.add(orbitLine(r*3.6,0xffffff,0.2)); triton.rotation.z=0.4; g.add(triton);
      S.label('Triton',m,{off:0.6}); S.fly([0,5,11],[0,0,0],1.6); SE.audio.say('Meet Triton, Neptune’s biggest moon. It is icy and very cold. And it goes around Neptune backwards, the opposite way to Neptune’s spin!'); return true; },
    craters(){ S.fly([0.4,0.9,2.9],[0,0,0],2); SE.audio.say('Look at all the craters! They were made long ago when space rocks crashed into Mercury.'); }
  };
  S.planetFeat=FEAT;
  return api;
};

/* comparison lab */
B.compare=(g,o)=>{ lights(g,[-6,2,5],0.2,1.5); const a=o.a||'earth', b=o.b||'mars'; const ra=SE.P[a].xE, rb=SE.P[b].xE, m=Math.max(ra,rb), s=2.2/m;
  const A=makePlanet(a,ra*s), Bp=makePlanet(b,rb*s); if(a==='earth')A.userData.body.material.uniforms.sunDir.value.set(-6,2,5).normalize(); if(b==='earth')Bp.userData.body.material.uniforms.sunDir.value.set(-6,2,5).normalize();
  const gap=ra*s+rb*s+(a==='saturn'||b==='saturn'?2.6:1); A.position.x=-gap/2; Bp.position.x=gap/2; g.add(A,Bp);
  S.label(SE.P[a].name,A,{off:ra*s+0.25}); S.label(SE.P[b].name,Bp,{off:rb*s+0.25}); S.label('True sizes compared',new T.Vector3(0,-2.9,0),{cls:'note'});
  cam.position.set(0,0.6,gap+5); ctl.target.set(0,0,0); ctl.minDistance=1; ctl.maxDistance=40;
  return {update(dt){ spin(A,dt,0.2); spin(Bp,dt,0.2); }}; };

/* day & night */
B.daynight=(g)=>{ lights(g,[-10,0,2],0.05,1.6); const s=sunObj(3); s.position.set(-30,0,4); g.add(s);
  const e=makePlanet('earth',2.4); g.add(e); e.userData.body.material.uniforms.sunDir.value.set(-1,0,0.13).normalize(); e.userData.tilt=0;
  const pin=new T.Group(); const pm=new T.Mesh(new T.ConeGeometry(0.12,0.4,12),new T.MeshBasicMaterial({color:0xff3b6b})); pm.rotation.x=PI; pm.position.y=0.2; pin.add(pm); const head=new T.Mesh(new T.SphereGeometry(0.13,12,8),new T.MeshBasicMaterial({color:0xff3b6b})); head.position.y=0.45; pin.add(head);
  const holder=new T.Object3D(); holder.position.set(0,0,2.4); holder.lookAt(0,0,10); holder.rotateX(PI/2); holder.add(pin); e.userData.body.add(holder);
  const yl=S.label('You',head,{cls:'hl',off:0.2}); const dn=S.label('',new T.Vector3(0,-3.4,0),{cls:'big'});
  S.label('Sunlight',new T.Vector3(-7,1.8,1),{cls:'small'}); S.label('Day side',new T.Vector3(-1.6,2.8,1),{cls:'small'}); S.label('Night side',new T.Vector3(1.8,2.8,-0.5),{cls:'small'});
  cam.position.set(0,2.5,9); ctl.target.set(0,0,0); ctl.minDistance=4; ctl.maxDistance=30;
  let fast=1; const w=new T.Vector3(), sd=new T.Vector3(-1,0,0.13).normalize(); let wasDay=null;
  return {spin(){ fast=fast>1?1:8; return fast>1; },
    update(dt){ e.userData.body.rotation.y+=dt*0.12*fast; head.getWorldPosition(w); const day=w.normalize().dot(sd)>0; dn.el.textContent=day?'Daytime for you!':'Night-time for you!'; dn.el.className='lbl big '+(day?'dayc':'nightc');
      if(wasDay!==null&&day!==wasDay&&fast>1) SE.audio.sfx('tap'); wasDay=day; }}; };

/* shadows */
B.shadows=(g)=>{ bgSphere.visible=false; starPts.visible=false; scene.background=new T.Color(0x8fd0ff); scene.fog=new T.Fog(0x8fd0ff,30,90);
  const hemi=new T.HemisphereLight(0xcfe9ff,0x5a7a3a,0.55); g.add(hemi);
  const sl=new T.DirectionalLight(0xfff1d6,1.2); sl.castShadow=Q.shadows; sl.shadow.mapSize.set(1024,1024); Object.assign(sl.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:80}); g.add(sl); g.add(sl.target);
  const ground=new T.Mesh(new T.CircleGeometry(60,64),new T.MeshLambertMaterial({color:0x6fae4a})); ground.rotation.x=-PI/2; ground.receiveShadow=true; g.add(ground);
  const tree=new T.Group(); const tr=new T.Mesh(new T.CylinderGeometry(0.25,0.35,2.4,10),new T.MeshLambertMaterial({color:0x7a4a2a})); tr.position.y=1.2; tree.add(tr);
  [[0,3.2,0,1.5],[0.7,2.7,0.3,1.1],[-0.7,2.8,-0.2,1.1]].forEach(c=>{ const f=new T.Mesh(new T.SphereGeometry(c[3],16,12),new T.MeshLambertMaterial({color:0x2e8b3e})); f.position.set(c[0],c[1],c[2]); tree.add(f); });
  tree.traverse(n=>{ if(n.isMesh){ n.castShadow=true; } }); tree.position.set(-2,0,0); g.add(tree);
  const kid=new T.Group(); const bm=new T.MeshLambertMaterial({color:0xff7a2e}); const body=new T.Mesh(new T.CylinderGeometry(0.28,0.34,0.9,12),bm); body.position.y=0.85; kid.add(body); const hd=new T.Mesh(new T.SphereGeometry(0.24,16,12),new T.MeshLambertMaterial({color:0xf1c27d})); hd.position.y=1.55; kid.add(hd);
  [-0.12,0.12].forEach(x=>{ const l=new T.Mesh(new T.CylinderGeometry(0.08,0.08,0.45,8),new T.MeshLambertMaterial({color:0x2b4a8a})); l.position.set(x,0.22,0); kid.add(l); }); kid.traverse(n=>{ if(n.isMesh) n.castShadow=true; }); kid.position.set(2,0,0.5); g.add(kid);
  const sun=glow('rgba(255,255,230,1)','rgba(255,220,120,0.6)',8); g.add(sun);
  let a=0.5; const set=v=>{ a=v; const ang=mix(0.15,PI-0.15,v); sun.position.set(Math.cos(ang)*40,Math.sin(ang)*28,-10); sl.position.copy(sun.position); sl.intensity=0.5+0.9*Math.sin(ang); };
  set(0.25); cam.position.set(0,6,13); ctl.target.set(0,1,0); ctl.maxPolarAngle=1.45; ctl.minDistance=6; ctl.maxDistance=25;
  return {setSun:set, getSun:()=>a}; };

/* Earth & Moon around the Sun */
B.earthsun=(g)=>{ const pl=new T.PointLight(0xfff2dd,2.2,0,0); g.add(pl); g.add(new T.AmbientLight(0x8899bb,0.12)); const s=sunObj(2.5); g.add(s);
  const orb=new T.Group(); g.add(orb); const e=makePlanet('earth',0.8,{glow:true}); e.position.set(14,0,0); orb.add(e); g.add(orbitLine(14,0x88aaff,0.4));
  const mp=new T.Group(); e.add(mp); const m=makePlanet('moon',0.22); m.position.set(2.2,0,0); mp.add(m); mp.add(orbitLine(2.2,0xffffff,0.3));
  S.label('Sun',s,{off:3}); S.label('Earth',e,{off:1}); S.label('Moon',m,{off:0.4}); const cnt=S.label('',new T.Vector3(0,-4,0),{cls:'big'}); S.label('Sped up, and not to scale',new T.Vector3(0,-6,0),{cls:'note'});
  cam.position.set(0,18,26); ctl.target.set(0,0,0); ctl.minDistance=6; ctl.maxDistance=80; let days=0;
  return {update(dt){ const sp=12; days+=dt*sp*2.2; orb.rotation.y=days/365.25*TAU; mp.rotation.y=days/27.3*TAU; e.userData.body.rotation.y+=dt*2; s.userData.body.rotation.y+=dt*0.05;
    const wp=new T.Vector3(); s.getWorldPosition(wp); e.userData.body.material.uniforms.sunDir.value.copy(wp.sub(e.getWorldPosition(new T.Vector3())).normalize());
    cnt.el.textContent='Day '+(Math.floor(days)%365+1)+' of the year'; }}; };

/* EARTH LAYERS — cutaway */
function sectionTex(){ if(texCache.section) return texCache.section; const N=512, c=cvs(N,N), x=c.getContext('2d'), im=x.createImageData(N,N), d=im.data;
  for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const px=(i/N)*2-1, py=1-(j/N)*2, r=Math.hypot(px,py), a=Math.atan2(py,px); let col=[0,0,0];
    const n=fbm(px*6+8,py*6+8,4,64,7);
    if(r<0.19){ col=mixc([255,250,215],[255,214,90],r/0.19); col=mixc(col,[255,240,170],n*0.3); }
    else if(r<0.546){ const sw=fbm(a*3+r*9,r*12,4,64,3); col=mixc([255,176,40],[240,120,20],(r-0.19)/0.356); col=mixc(col,[255,215,110],sstep(0.5,0.8,sw)*0.6); }
    else if(r<0.94){ const t=(r-0.546)/0.394; col=mixc([235,95,25],[150,40,22],t); const bl=fbm(px*4,py*4,5,64,12); col=mixc(col,[255,140,40],sstep(0.55,0.8,bl)*0.45*(1-t)); }
    else if(r<=1.0){ const t=(r-0.94)/0.06; const strata=Math.sin(r*600+n*8)*0.5+0.5; col=mixc([120,80,50],[160,115,72],strata*0.6); if(t>0.82) col=mixc(col,[90,150,70],0.5); }
    const p=(j*N+i)*4; d[p]=col[0]; d[p+1]=col[1]; d[p+2]=col[2]; d[p+3]=r<=1.0?255:0; }
  x.putImageData(im,0,0); texCache.section=new T.CanvasTexture(c); return texCache.section; }
function shellTex(i){ const key='shell'+i; if(texCache[key]) return texCache[key]; const W=512,H=256,c=cvs(W,H),x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data;
  const pal=[[[200,70,25],[255,140,40]],[[240,140,20],[255,210,90]],[[255,220,90],[255,252,220]]][i-1];
  for(let j=0;j<H;j++)for(let k=0;k<W;k++){ const n=fbm(k/W*8,j/H*4,5,8,20+i); const col=mixc(pal[0],pal[1],n); const p=(j*W+k)*4; d[p]=col[0];d[p+1]=col[1];d[p+2]=col[2];d[p+3]=255; }
  x.putImageData(im,0,0); return texCache[key]=new T.CanvasTexture(c); }
B.core=(g,o={})=>{
  lights(g,[-4,3,6],0.35,1.2);
  const L=SE.LAYERS, groups=[], shells=[], faces=[];
  let w = o.mode==='closed'?0.0001:PI/2;
  const sec=sectionTex();
  function shellGeo(rad){ const geo=new T.SphereGeometry(rad,Q.seg,Q.seg/2,w,TAU-w); const uv=geo.attributes.uv; for(let i=0;i<uv.count;i++){ uv.setX(i,(w+uv.getX(i)*(TAU-w))/TAU); } return geo; }
  function faceGeo(r0,r1){ const geo=new T.RingGeometry(Math.max(r0,0.0005),r1,Q.seg,2,PI/2,PI); const p=geo.attributes.position, uv=geo.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,(p.getX(i)+1)/2,(p.getY(i)+1)/2); return geo; }
  L.forEach((ly,i)=>{ const grp=new T.Group(); g.add(grp); groups.push(grp);
    const mat = i===0? new T.MeshStandardMaterial({map:file('earth'),roughness:0.85}) : new T.MeshStandardMaterial({map:shellTex(i),roughness:0.7,emissive:new T.Color(ly.color),emissiveIntensity:i===3?0.7:0.35});
    const sh=new T.Mesh(shellGeo(ly.r[1]),mat); grp.add(sh); shells.push(sh);
    const fm=new T.MeshBasicMaterial({map:sec,side:T.DoubleSide,transparent:true});
    const fA=new T.Mesh(faceGeo(ly.r[0],ly.r[1]),fm), fB=new T.Mesh(faceGeo(ly.r[0],ly.r[1]),fm); fB.rotation.y=w; grp.add(fA,fB); faces.push([fA,fB]);
    grp.userData.i=i; tappable(grp,()=>select(i));
    const an=new T.Object3D(); const rm=(ly.r[0]+ly.r[1])/2; an.position.set(-Math.max(rm,0.06),i===0?0.02:-0.02,0.001); an.position.applyAxisAngle(new T.Vector3(0,1,0),PI/4*0+0.0); an.position.set(-rm*Math.cos(0.5),rm*Math.sin(0.5)*0.0+(i===3?0:0),0); grp.add(an); an.userData.labelAlways=true;
    grp.userData.lbl=S.label(ly.name,an,{cls:'layer l'+i,onClick:()=>select(i)});
    grp.userData.lbl.hide = o.mode==='closed'; });
  // label anchors: put them along face A at different heights
  groups.forEach((grp,i)=>{ const an=grp.userData.lbl.anchor; const rm=i===3?0.0:(L[i].r[0]+L[i].r[1])/2; const ang=[0.55,0.95,1.25,0][i]; an.position.set(-rm*Math.cos(ang),rm*Math.sin(ang),0.01); });
  // clouds + glow for closed globe
  const clouds=new T.Mesh(new T.SphereGeometry(1.012,Q.seg,Q.seg/2),new T.MeshLambertMaterial({color:0xffffff,alphaMap:file('earth_clouds'),transparent:true,depthWrite:false})); g.add(clouds);
  const atmo=atmoGlow(1); g.add(atmo); clouds.visible=atmo.visible=o.mode==='closed';
  // mantle convection + outer core flow particles on face A
  const flowG=new T.Group(); g.add(flowG); const cells=[], fl=[];
  const mantleP=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xffe08a,size:0.022,map:glowTex('rgba(255,255,255,1)','rgba(255,220,140,0.6)'),alphaTest:0.01,transparent:true,opacity:0.9,blending:T.AdditiveBlending,depthWrite:false}));
  const NM=S.quality==='low'?80:220, mp=new Float32Array(NM*3); for(let i=0;i<NM;i++){ cells.push({c:Math.floor(rnd()*5),a:rnd()*TAU,rr:0.3+rnd()*0.7}); } mantleP.geometry.setAttribute('position',new T.BufferAttribute(mp,3)); flowG.add(mantleP);
  const coreP=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xfff6c0,size:0.02,map:glowTex('rgba(255,255,255,1)','rgba(255,240,180,0.6)'),alphaTest:0.01,transparent:true,opacity:0.95,blending:T.AdditiveBlending,depthWrite:false}));
  const NC=S.quality==='low'?80:200, cp=new Float32Array(NC*3); for(let i=0;i<NC;i++) fl.push({a:rnd()*TAU,r:mix(0.22,0.52,rnd()),s:0.6+rnd()*0.8}); coreP.geometry.setAttribute('position',new T.BufferAttribute(cp,3)); flowG.add(coreP);
  flowG.visible=false; mantleP.position.z=coreP.position.z=0.005;
  // magnetic field
  const mag=new T.Group(); const mm=new T.LineBasicMaterial({color:0x6fe8ff,transparent:true,opacity:0.6});
  for(let a=0;a<8;a++) for(const Lv of [1.5,2.1,2.9,3.8]){ const pts=[]; for(let th=0.05;th<PI-0.05;th+=0.03){ const r=Lv*Math.sin(th)**2; if(r<1.02) continue; const az=a/8*TAU; pts.push(new T.Vector3(r*Math.sin(th)*Math.cos(az),r*Math.cos(th),r*Math.sin(th)*Math.sin(az))); }
    if(pts.length>2) mag.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),mm)); }
  mag.visible=false; g.add(mag);
  // surface details for crust zoom (exaggerated)
  const surf=new T.Group(); groups[0].add(surf); const mtM=new T.MeshStandardMaterial({color:0x7a6a55,roughness:1}), snow=new T.MeshStandardMaterial({color:0xffffff});
  const place=(obj,phi,th,h=0)=>{ const n=new T.Vector3(-Math.cos(phi)*Math.sin(th),Math.cos(th),Math.sin(phi)*Math.sin(th)); obj.position.copy(n.clone().multiplyScalar(1+h)); obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n); surf.add(obj); return obj; };
  for(let i=0;i<5;i++){ const m=new T.Mesh(new T.ConeGeometry(0.035,0.07,8),mtM); place(m,PI/2+0.06+i*0.035,0.9+rnd()*0.06,0.03); const s=new T.Mesh(new T.ConeGeometry(0.013,0.025,8),snow); place(s,PI/2+0.06+i*0.035,0.9,0.062); }
  for(let i=0;i<8;i++){ const b=new T.Mesh(new T.BoxGeometry(0.012,0.02+rnd()*0.03,0.012),new T.MeshStandardMaterial({color:0xd8dde8,emissive:0x223344})); place(b,PI/2+0.1+rnd()*0.08,1.15+rnd()*0.05,0.015); }
  const surfL=new T.Object3D(); place(surfL,PI/2+0.12,0.88,0.1); surfL.userData.labelAlways=true; const sL=S.label('Mountains and cities (drawn much bigger)',surfL,{cls:'small'}); sL.hide=true; surf.visible=false;
  const note=S.label('Crust drawn thicker so you can see it',new T.Vector3(0,-1.35,0),{cls:'note'}); note.hide=o.mode==='closed';
  cam.position.set(-2.4,1.3,2.6); ctl.target.set(0,0,0); ctl.minDistance=0.35; ctl.maxDistance=12;
  if(o.mode==='closed'){ cam.position.set(-1.6,0.6,3.2); }
  let sel=-1, t=0, exploded=false;
  function rebuild(){ groups.forEach((grp,i)=>{ shells[i].geometry.dispose(); shells[i].geometry=shellGeo(L[i].r[1]); faces[i][1].rotation.y=w; }); }
  function select(i){ sel=i; groups.forEach((grp,j)=>{ const on=(i<0||j===i); [shells[j].material,faces[j][0].material].forEach(m=>{ m.transparent=true; m.opacity=on?1:0.22; m.depthWrite=on; }); grp.userData.lbl.el.classList.toggle('on',j===i); });
    flowG.visible = (i===1||i===2) && !exploded; mantleP.visible=i===1; coreP.visible=i===2; mag.visible=i===2; surf.visible=i===0; sL.hide=i!==0;
    S.onLayerTap(i); }
  const homePos=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]], rowPos=[[-3.1,0,0],[-0.9,0,0],[0.85,0,0],[2.05,0,0]];
  const api={
    open(done){ clouds.visible=atmo.visible=false; SE.audio.sfx('whoosh'); SE.audio.sfx('boom');
      S.fly([-2.4,1.3,2.6],[0,0,0],2.6); S.tween(2.6,k=>{ w=Math.max(0.0001,k*PI/2); rebuild(); },()=>{ groups.forEach(gp=>gp.userData.lbl.hide=false); note.hide=false; done&&done(); }); },
    select, sel:()=>sel,
    zoomLayer(i){ const targets=[[ [-1.1,0.75,0.6],[-0.55,0.62,0] ],[ [-1.35,0.6,1.3],[-0.55,0.35,0] ],[ [-0.9,0.45,1.0],[-0.25,0.2,0] ],[ [-0.4,0.25,0.75],[0,0,0] ]][i];
      if(exploded) api.explode(false); S.fly(targets[0],targets[1],2); select(i); },
    explode(on=!exploded){ exploded=on; select(-1); groups.forEach((grp,i)=>{ const p0=grp.position.clone(), p1=new T.Vector3(...(on?rowPos[i]:homePos[i])); S.tween(1.6,k=>grp.position.lerpVectors(p0,p1,k)); });
      S.fly(on?[0,1.6,6.2]:[-2.4,1.3,2.6],[on?-0.2:0,0,0],1.6); SE.audio.sfx('whoosh'); return on; },
    toggle(i){ const grp=groups[i]; grp.visible=!grp.visible; grp.userData.lbl.hide=!grp.visible; return grp.visible; },
    spinLayer(i){ const grp=groups[i]; const r0=grp.rotation.y; S.tween(1.5,k=>grp.rotation.y=r0+k*TAU); },
    showAll(){ groups.forEach(g2=>{ g2.visible=true; g2.userData.lbl.hide=false; }); },
    hideAllForBuild(){ groups.forEach(g2=>{ g2.visible=false; g2.userData.lbl.hide=true; }); },
    placeLayer(i){ const grp=groups[i]; grp.visible=true; grp.userData.lbl.hide=false; const p0=new T.Vector3(...rowPos[i]).add(new T.Vector3(0,2.5,0)); grp.position.copy(p0); S.tween(1,k=>grp.position.lerpVectors(p0,new T.Vector3(0,0,0),k)); },
    assembledView(){ exploded=false; S.fly([-2.4,1.3,2.6],[0,0,0],1.4); },
    isExploded:()=>exploded,
    update(dt){ t+=dt; if(clouds.visible){ clouds.rotation.y+=dt*0.03; } if(o.mode==='closed'&&w<0.01){ groups.forEach(gp=>gp.rotation.y+=dt*0.08); clouds.rotation.y=groups[0].rotation.y*1.1; }
      if(flowG.visible){ const a=mantleP.geometry.attributes.position; cells.forEach((c,i)=>{ c.a+=dt*0.35*(c.c%2?1:-1); const cr=0.18*c.rr, cc=0.743, ca=PI/2+(c.c+0.5)/5*PI; const cx=-Math.sin(ca-PI/2)*cc*-1, cy=Math.cos(ca-PI/2)*cc;
          const x0=Math.cos(ca)*cc, y0=Math.sin(ca)*cc; a.setXYZ(i,x0+Math.cos(c.a)*cr,y0+Math.sin(c.a)*cr,0); }); a.needsUpdate=true;
        const b=coreP.geometry.attributes.position; fl.forEach((f,i)=>{ f.a+=dt*f.s*0.9; const ang=PI/2+((f.a%TAU)/TAU)*PI; const rr=f.r+Math.sin(t*2+i)*0.02; b.setXYZ(i,Math.cos(ang)*rr,Math.sin(ang)*rr,0); }); b.needsUpdate=true; }
      if(mag.visible) mm.opacity=0.45+0.25*Math.sin(t*2);
      if(sel>=0){ const m=shells[sel].material; if(m.emissive) m.emissiveIntensity=(sel===3?0.7:0.35)+0.25*Math.sin(t*4); } }
  };
  if(o.layer!==undefined) setTimeout(()=>api.zoomLayer(o.layer),50);
  if(o.mode==='explode') setTimeout(()=>api.explode(true),50);
  return api;
};

/* atmosphere layers */
B.atmo=(g)=>{ lights(g,[-3,6,6],0.25,1.3); const Rr=10; const e=makePlanet('earth',Rr,{glow:false}); g.add(e); e.userData.body.rotation.y=2.2; e.userData.body.material.uniforms.sunDir.value.set(-0.3,1,0.6).normalize(); e.userData.body.material.uniforms.amb.value=0.25;
  const th=0.55, shells=[]; SE.ATMO.forEach((a,i)=>{ const m=new T.Mesh(new T.SphereGeometry(Rr+th*(i+1),Q.seg*2,Q.seg),new T.MeshBasicMaterial({color:new T.Color(a.color),transparent:true,opacity:0.22,depthWrite:false,side:T.FrontSide}));
    g.add(m); shells.push(m); const an=new T.Object3D(); const rr=Rr+th*(i+0.5); an.position.set(rr*Math.sin(0.3),rr*Math.cos(0.3),0.2); g.add(an); an.userData.labelAlways=true;
    m.userData.lbl=S.label(a.name+'  ·  '+a.h,an,{cls:'layer a'+i,onClick:()=>sel(i)}); });
  // objects in layers
  const cm=new T.MeshLambertMaterial({color:0xffffff}); for(let i=0;i<9;i++){ const c=new T.Group(); for(let j=0;j<4;j++){ const s=new T.Mesh(new T.SphereGeometry(0.09+rnd()*0.06,10,8),cm); s.position.set(j*0.1,rnd()*0.05,rnd()*0.06); c.add(s);} const a=-0.35+i*0.08; c.position.set(Math.sin(a)*(Rr+0.18),Math.cos(a)*(Rr+0.18),0.5); g.add(c); }
  const plane=new T.Group(); const pb=new T.Mesh(new T.CylinderGeometry(0.02,0.02,0.2,8),new T.MeshBasicMaterial({color:0xffffff})); pb.rotation.z=PI/2; plane.add(pb); const pw=new T.Mesh(new T.BoxGeometry(0.05,0.005,0.22),new T.MeshBasicMaterial({color:0xffffff})); plane.add(pw); g.add(plane);
  const ozone=new T.Mesh(new T.TorusGeometry(Rr+th*1.5,0.03,6,200),new T.MeshBasicMaterial({color:0x9effd8,transparent:true,opacity:0.45})); ozone.position.z=0; g.add(ozone);
  const metM=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:0,blending:T.AdditiveBlending}); const mets=[]; for(let i=0;i<4;i++){ const m=new T.Mesh(new T.CylinderGeometry(0.012,0.002,0.5,6),metM.clone()); g.add(m); mets.push({m,t:rnd()*3}); }
  const aur=new T.Group(); for(let i=0;i<10;i++){ const p=new T.Mesh(new T.PlaneGeometry(0.12,0.5),new T.MeshBasicMaterial({color:i%3?0x55ff99:0x9a6bff,transparent:true,opacity:0.45,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false})); const a=-0.55+i*0.025; p.position.set(Math.sin(a)*(Rr+th*3.5),Math.cos(a)*(Rr+th*3.5),0.3); p.rotation.z=-a; aur.add(p);} g.add(aur);
  const iss=new T.Group(); iss.add(new T.Mesh(new T.BoxGeometry(0.16,0.04,0.04),new T.MeshStandardMaterial({color:0xdddddd}))); const sp=new T.Mesh(new T.BoxGeometry(0.02,0.005,0.3),new T.MeshStandardMaterial({color:0x2a4d9a,emissive:0x0a1a40})); iss.add(sp); g.add(iss);
  const sat=iss.clone(); g.add(sat);
  S.label('Not to scale: layers drawn the same thickness so you can see them',new T.Vector3(0,Rr+th*5+0.4,0),{cls:'note'});
  cam.position.set(0.6,Rr+1.6,6.2); ctl.target.set(0.9,Rr+1.4,0); ctl.minDistance=3; ctl.maxDistance=30;
  function sel(i){ shells.forEach((s,j)=>{ s.material.opacity=j===i?0.5:0.12; s.userData.lbl.el.classList.toggle('on',j===i); }); SE.audio.say(SE.ATMO[i].say); S.onPick('atmo',i); }
  let t=0; return {sel,update(dt){ t+=dt; const pa=-0.2+((t*0.03)%0.5); plane.position.set(Math.sin(pa)*(Rr+0.45),Math.cos(pa)*(Rr+0.45),0.4); plane.rotation.z=-pa;
    mets.forEach(o=>{ o.t-=dt; if(o.t<0){ o.t=2+rnd()*3; o.a=-0.4+rnd()*0.8; o.k=0; } o.k=(o.k||0)+dt*0.8; const r=Rr+th*3.2-o.k*0.9; o.m.position.set(Math.sin(o.a+o.k*0.1)*r,Math.cos(o.a+o.k*0.1)*r,0.3); o.m.rotation.z=-(o.a)-0.6; o.m.material.opacity=o.k<1?Math.sin(o.k*PI):0; });
    aur.children.forEach((p,i)=>{ p.material.opacity=0.3+0.25*Math.sin(t*2+i); });
    const ia=0.5-((t*0.04)%1.2); iss.position.set(Math.sin(ia)*(Rr+th*3.6),Math.cos(ia)*(Rr+th*3.6),0.3); const sa=-0.6+((t*0.02)%1.2); sat.position.set(Math.sin(sa)*(Rr+th*4.5),Math.cos(sa)*(Rr+th*4.5),0.3); }}; };

/* weather simulator & landscape */
function landscape(g,opt={}){
  bgSphere.visible=false; starPts.visible=false; scene.background=new T.Color(0x87c6f5); scene.fog=new T.Fog(0x87c6f5,25,85);
  const hemi=new T.HemisphereLight(0xdff1ff,0x4a6a2a,0.6); g.add(hemi);
  const sl=new T.DirectionalLight(0xfff1d6,1.1); sl.position.set(-18,22,8); sl.castShadow=Q.shadows; sl.shadow.mapSize.set(1024,1024); Object.assign(sl.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:80}); g.add(sl);
  const geo=new T.PlaneGeometry(90,90,80,80); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i); let h=(fbm(x*0.05+50,y*0.05+50,4,64,3)-0.5)*3; if(opt.mountain){ const d=Math.hypot(x-12,y+6); h+=Math.max(0,14-d*1.05); } if(opt.sea&&x<-6) h=Math.min(h,-0.6-(-6-x)*0.05); p.setZ(i,h); }
  geo.computeVertexNormals(); const cols=new Float32Array(p.count*3); for(let i=0;i<p.count;i++){ const h=p.getZ(i); const c=h>9?[0.95,0.95,0.97]:h>5?[0.5,0.45,0.4]:(opt.sea&&p.getX(i)<-4&&h<-0.2)?[0.85,0.8,0.6]:[0.36+0.06*Math.sin(i),0.6,0.27]; cols.set(c,i*3); } geo.setAttribute('color',new T.BufferAttribute(cols,3));
  const ground=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true})); ground.rotation.x=-PI/2; ground.receiveShadow=true; g.add(ground);
  let sea=null; if(opt.sea){ sea=new T.Mesh(new T.PlaneGeometry(50,90),new T.MeshPhongMaterial({color:0x2a7fd0,shininess:80,transparent:true,opacity:0.92})); sea.rotation.x=-PI/2; sea.position.set(-31,-0.4,0); g.add(sea); }
  const sun=glow('rgba(255,255,230,1)','rgba(255,220,120,0.6)',10); sun.position.set(-30,30,-30); g.add(sun);
  return {sl,hemi,ground,sea,sun};
}
function cloud(scale=1,color=0xffffff){ const c=new T.Group(); const m=new T.MeshLambertMaterial({color,transparent:true,opacity:0.96}); for(let i=0;i<7;i++){ const s=new T.Mesh(new T.SphereGeometry((0.9+rnd()*0.8)*scale,14,10),m); s.position.set((i-3)*0.9*scale,rnd()*0.6*scale,(rnd()-0.5)*1.2*scale); c.add(s);} c.userData.m=m; return c; }
function treeObj(){ const t=new T.Group(); const tr=new T.Mesh(new T.CylinderGeometry(0.15,0.22,1.6,8),new T.MeshLambertMaterial({color:0x6b4226})); tr.position.y=0.8; t.add(tr); const f=new T.Mesh(new T.ConeGeometry(0.9,2.2,10),new T.MeshLambertMaterial({color:0x2f7d3a})); f.position.y=2.4; t.add(f); t.traverse(n=>n.isMesh&&(n.castShadow=true)); return t; }
B.weather=(g,o={})=>{ const L=landscape(g); const house=new T.Group(); const hb=new T.Mesh(new T.BoxGeometry(2.4,1.8,2),new T.MeshLambertMaterial({color:0xf3e3c3})); hb.position.y=0.9; house.add(hb);
  const roof=new T.Mesh(new T.ConeGeometry(2,1.3,4),new T.MeshLambertMaterial({color:0xc0392b})); roof.position.y=2.45; roof.rotation.y=PI/4; house.add(roof); const door=new T.Mesh(new T.BoxGeometry(0.5,0.9,0.05),new T.MeshLambertMaterial({color:0x6b4226})); door.position.set(0,0.45,1.02); house.add(door);
  house.traverse(n=>n.isMesh&&(n.castShadow=true)); house.position.set(1,0.3,2); g.add(house);
  const trees=[]; [[-4,0,0],[-6,0,3],[5,0,-1],[6.5,0,3],[-3,0,-4]].forEach(p=>{ const t=treeObj(); t.position.set(...p); t.position.y=0.2; g.add(t); trees.push(t); });
  const clouds=new T.Group(); g.add(clouds); for(let i=0;i<8;i++){ const c=cloud(0.8+rnd()*0.4); c.position.set(-25+i*7+rnd()*3,12+rnd()*3,-12-rnd()*10); clouds.add(c); }
  const NR=S.quality==='low'?600:1800, rp=new Float32Array(NR*6); for(let i=0;i<NR;i++){ const x=(rnd()-0.5)*40,y=rnd()*14,z=(rnd()-0.5)*30; rp.set([x,y,z,x-0.05,y-0.5,z],i*6); }
  const rg=new T.BufferGeometry(); rg.setAttribute('position',new T.BufferAttribute(rp,3)); const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xaed4ff,transparent:true,opacity:0.6})); g.add(rain);
  const NS=S.quality==='low'?500:1400, sp=new Float32Array(NS*3); for(let i=0;i<NS;i++) sp.set([(rnd()-0.5)*40,rnd()*14,(rnd()-0.5)*30],i*3); const sg=new T.BufferGeometry(); sg.setAttribute('position',new T.BufferAttribute(sp,3));
  const snow=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:0.12})); g.add(snow);
  const NL=60, lp=new Float32Array(NL*3); for(let i=0;i<NL;i++) lp.set([(rnd()-0.5)*40,rnd()*5,(rnd()-0.5)*20],i*3); const lg=new T.BufferGeometry(); lg.setAttribute('position',new T.BufferAttribute(lp,3));
  const leaves=new T.Points(lg,new T.PointsMaterial({color:0x7ab648,size:0.18})); g.add(leaves);
  const bolt=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffffff})); g.add(bolt); bolt.visible=false; const flashL=new T.AmbientLight(0xdde8ff,0); g.add(flashL);
  const snowCap=new T.Mesh(new T.CircleGeometry(60,32),new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:0})); snowCap.rotation.x=-PI/2; snowCap.position.y=0.45; g.add(snowCap);
  cam.position.set(0,5,16); ctl.target.set(0,2.5,0); ctl.maxPolarAngle=1.5; ctl.minDistance=6; ctl.maxDistance=30;
  let kind='sunny', wind=0, lt=3, t=0;
  const SKY={sunny:0x87c6f5,cloudy:0xa9b6c4,rainy:0x7f8c99,windy:0x9fcbea,stormy:0x3b4452,snowy:0xc9d3de};
  function set(k){ kind=k; const sky=new T.Color(SKY[k]); scene.background=sky; scene.fog.color=sky;
    const nCl={sunny:2,cloudy:8,rainy:8,windy:5,stormy:8,snowy:7}[k]; clouds.children.forEach((c,i)=>{ c.visible=i<nCl; c.userData.m.color.set(k==='stormy'?0x4a5260:k==='rainy'?0x9aa3ad:k==='snowy'?0xe8edf2:0xffffff); c.position.y=k==='sunny'?14:12; });
    rain.visible=k==='rainy'||k==='stormy'; rain.material.opacity=k==='stormy'?0.8:0.55; snow.visible=k==='snowy'; leaves.visible=k==='windy'||k==='stormy'; wind=k==='windy'?1:k==='stormy'?0.7:0.08;
    L.sun.visible=k==='sunny'||k==='windy'; L.sl.intensity=k==='sunny'?1.2:k==='windy'?1.0:0.35; L.hemi.intensity=k==='stormy'?0.35:0.6; snowCap.material.opacity=k==='snowy'?0.85:0;
    SE.audio.loop('rain',rain.visible); SE.audio.loop('wind',wind>0.5); }
  set(o.kind||'sunny');
  return {set,kind:()=>kind,flash(){ lt=0; },update(dt){ t+=dt; clouds.children.forEach(c=>{ c.position.x+=dt*(0.4+wind*5); if(c.position.x>30) c.position.x=-30; });
    trees.forEach((tr,i)=>{ tr.rotation.z=Math.sin(t*(1.5+wind*3)+i)*0.02*(1+wind*8); });
    if(rain.visible){ const a=rain.geometry.attributes.position; const sp=(kind==='stormy'?26:18)*dt; for(let i=0;i<NR;i++){ let y=a.getY(i*2)-sp, x=a.getX(i*2)+wind*sp*0.4; if(y<0){ y=14; x=(rnd()-0.5)*40; } a.setXYZ(i*2,x,y,a.getZ(i*2)); a.setXYZ(i*2+1,x-0.05-wind*0.3,y-0.5,a.getZ(i*2)); } a.needsUpdate=true; }
    if(snow.visible){ const a=snow.geometry.attributes.position; for(let i=0;i<NS;i++){ let y=a.getY(i)-dt*1.4, x=a.getX(i)+Math.sin(t+i)*dt*0.4; if(y<0) y=14; a.setXYZ(i,x,y,a.getZ(i)); } a.needsUpdate=true; }
    if(leaves.visible){ const a=leaves.geometry.attributes.position; for(let i=0;i<NL;i++){ let x=a.getX(i)+dt*(6+wind*8); if(x>20) x=-20; a.setXYZ(i,x,1+Math.abs(Math.sin(t*2+i))*4,a.getZ(i)); } a.needsUpdate=true; }
    if(kind==='stormy'){ lt-=dt; if(lt<0){ lt=2.5+rnd()*3; const pts=[]; let x=(rnd()-0.5)*20, y=10, z=-6; while(y>0){ pts.push(new T.Vector3(x,y,z)); x+=(rnd()-0.5)*1.6; y-=0.8+rnd()*0.8; } pts.push(new T.Vector3(x,0,z)); bolt.geometry.dispose(); bolt.geometry=new T.BufferGeometry().setFromPoints(pts); bolt.visible=true; flashL.intensity=2.2; setTimeout(()=>SE.audio.sfx('thunder'),500+rnd()*700); } }
    if(flashL.intensity>0){ flashL.intensity=Math.max(0,flashL.intensity-dt*8); if(flashL.intensity<0.5) bolt.visible=false; } }};
};

/* water cycle */
B.watercycle=(g)=>{ const L=landscape(g,{sea:true,mountain:true}); L.sun.position.set(-26,26,-20);
  const cl=cloud(1.6); cl.position.set(4,13,-6); g.add(cl); cl.scale.setScalar(0.3);
  const NE=S.quality==='low'?60:160, ep=new Float32Array(NE*3), ed=[]; for(let i=0;i<NE;i++){ ed.push({t:rnd()}); } const eg=new T.BufferGeometry(); eg.setAttribute('position',new T.BufferAttribute(ep,3));
  const evap=new T.Points(eg,new T.PointsMaterial({color:0xbfe6ff,size:0.28,transparent:true,opacity:0.85})); g.add(evap);
  const NR=500, rp=new Float32Array(NR*6); const rg=new T.BufferGeometry(); rg.setAttribute('position',new T.BufferAttribute(rp,3)); const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0x8fc8ff,transparent:true,opacity:0.7})); g.add(rain);
  for(let i=0;i<NR;i++){ const x=4+(rnd()-0.5)*9, y=rnd()*12, z=-6+(rnd()-0.5)*5; rp.set([x,y,z,x,y-0.5,z],i*6); }
  const river=new T.CatmullRomCurve3([new T.Vector3(8,7,-4),new T.Vector3(4,3,-1),new T.Vector3(0,0.5,1),new T.Vector3(-4,0,2),new T.Vector3(-8,-0.3,2)]);
  const rv=new T.Mesh(new T.TubeGeometry(river,60,0.35,6,false),new T.MeshPhongMaterial({color:0x3d8fe0,shininess:60})); rv.scale.y=0.25; rv.position.y=0.3; g.add(rv);
  const NW=80, wp=new Float32Array(NW*3), wd=[]; for(let i=0;i<NW;i++) wd.push(rnd()); const wg=new T.BufferGeometry(); wg.setAttribute('position',new T.BufferAttribute(wp,3)); const flow=new T.Points(wg,new T.PointsMaterial({color:0xd8f0ff,size:0.25})); g.add(flow);
  const names=['Evaporation','Condensation','Precipitation','Collection'], anchors=[[-14,5,0],[-2,14.5,-6],[9,6.5,-6],[-3,1.8,3]];
  const lbls=names.map((n,i)=>S.label((i+1)+'. '+n,new T.Vector3(...anchors[i]),{cls:'stage',onClick:()=>go(i,true)}));
  cam.position.set(-4,8,27); ctl.target.set(-1,6,-2); ctl.maxPolarAngle=1.5; ctl.minDistance=8; ctl.maxDistance=45;
  let stage=0, st=0, auto=true;
  const SAY=['Evaporation! The Sun warms the sea. Water turns into invisible vapour and floats up into the sky.','Condensation! High up, the air is cold. The vapour cools down and turns into tiny drops. They make a cloud.','Precipitation! The drops join together and get heavy. They fall as rain, or snow when it is cold.','Collection! The water runs down rivers and collects in lakes and the sea. Then the cycle starts again!'];
  function go(i,speak){ stage=i; st=0; lbls.forEach((l,j)=>l.el.classList.toggle('on',j===i)); if(speak){ auto=false; SE.audio.say(SAY[i]); } S.onPick('water',i); }
  go(0);
  return {go,setAuto:a=>auto=a,update(dt,t){ st+=dt; if(auto&&st>6.5) go((stage+1)%4);
    const ea=eg.attributes.position; ed.forEach((d,i)=>{ if(stage===0||stage===1){ d.t+=dt*0.18; if(d.t>1) d.t=0; } const x=mix(-18+(i%10)*1.2,4+((i%7)-3),d.t), y=mix(-0.3,12.5,d.t), z=mix(-4+(i%5)*2,-6,d.t); ea.setXYZ(i,x+Math.sin(t*2+i)*0.3,y,z); }); ea.needsUpdate=true; evap.visible=stage<=1; evap.material.opacity=stage===0?0.9:0.4;
    const target=stage===0?0.5:stage===1?1:stage===2?1:0.6; cl.scale.setScalar(mix(cl.scale.x,target,dt*1.5)); cl.userData.m.color.set(stage===2?0x9aa3ad:0xffffff);
    rain.visible=stage===2; if(rain.visible){ const a=rg.attributes.position; for(let i=0;i<NR;i++){ let y=a.getY(i*2)-dt*14; if(y<2) y=12; a.setY(i*2,y); a.setY(i*2+1,y-0.5); } a.needsUpdate=true; }
    flow.visible=stage===3||stage===2; const fa=wg.attributes.position; wd.forEach((d,i)=>{ wd[i]=(d+dt*0.15)%1; const pt=river.getPoint(wd[i]); fa.setXYZ(i,pt.x,pt.y*0.25+0.45,pt.z); }); fa.needsUpdate=true;
    if(L.sea) L.sea.position.y=-0.4+Math.sin(t)*0.03; }};
};

/* Moon */
B.moonclose=(g)=>{ lights(g,[-8,2,3],0.06,1.8); const m=makePlanet('moon',2.4); g.add(m); tappable(m,()=>SE.audio.say('The Moon!'));
  cam.position.set(0,0.6,7.5); ctl.target.set(0,0,0); ctl.minDistance=2.7; ctl.maxDistance=30; let ec=null;
  return {update(dt){ spin(m,dt,0.04); },
    compareEarth(){ if(ec){ g.remove(ec); ec=null; S.fly([0,0.6,7.5],[0,0,0],1.2); return false; } ec=makePlanet('earth',2.4*3.67); ec.position.set(14,0,-2); ec.userData.body.material.uniforms.sunDir.value.set(-8,2,3).normalize(); g.add(ec); S.label('Earth',ec,{off:9.2}); S.label('Moon',m,{off:2.8});
      S.fly([7,3,30],[7,0,0],1.8); SE.audio.say('Earth is about four times wider than the Moon. About fifty Moons could fit inside Earth!'); return true; },
    craters(){ S.fly([-1.4,1.6,3.2],[0,0,0],2); SE.audio.say('Zoom in on the craters. Some are tiny, and some are hundreds of kilometres wide!'); } }; };
B.phases=(g)=>{ g.add(new T.AmbientLight(0x8899bb,0.04)); const dl=new T.DirectionalLight(0xffffff,1.8); dl.position.set(50,0,0); g.add(dl);
  const s=sunObj(4); s.position.set(70,0,0); g.add(s); S.label('Sunlight comes from here',new T.Vector3(30,2,0),{cls:'small'});
  const e=makePlanet('earth',1.2); g.add(e); e.userData.body.material.uniforms.sunDir.value.set(1,0,0);
  const m=makePlanet('moon',0.45); g.add(m); g.add(orbitLine(6,0xffffff,0.25)); S.label('Earth',e,{off:1.5}); const ml=S.label('Moon',m,{off:0.6}); S.label('Distance not to scale',new T.Vector3(0,-2.2,7),{cls:'note'});
  cam.position.set(-4,13,11); ctl.target.set(0,0,0); ctl.minDistance=6; ctl.maxDistance=50;
  let th=PI*0.5, playing=false;
  function set(v){ th=v*TAU; m.position.set(Math.cos(th)*6,0,-Math.sin(th)*6); m.userData.body.rotation.y=th+PI/2; S.onPhase&&S.onPhase(v,th); }
  set(0.25); return {set,play(){ playing=!playing; return playing; },update(dt){ spin(e,dt,0.2); if(playing){ let v=(th/TAU+dt*0.04)%1; set(v); } }}; };
B.moonland=(g)=>{ const dl=new T.DirectionalLight(0xffffff,1.7); dl.position.set(-30,12,10); g.add(dl); g.add(new T.AmbientLight(0x8899bb,0.08));
  const RM=60; const moon=new T.Mesh(new T.SphereGeometry(RM,Q.seg*2,Q.seg),new T.MeshStandardMaterial({map:file('moon'),bumpMap:file('moon'),bumpScale:0.4,roughness:1})); moon.position.set(0,-RM,0); g.add(moon);
  const rm=new T.MeshStandardMaterial({map:planetTex('rock'),roughness:1}); for(let i=0;i<40;i++){ const b=new T.Mesh(lumpy(0.08+rnd()*0.3,1,0.5,i),rm); const a=rnd()*TAU, d=2+rnd()*14; b.position.set(Math.cos(a)*d,-d*d/(2*RM)-0.05,Math.sin(a)*d); g.add(b); }
  const e=makePlanet('earth',5); e.position.set(-40,26,-110); g.add(e); e.userData.body.material.uniforms.sunDir.value.set(-0.2,0.3,1).normalize(); const el=S.label('Earth',e,{off:6.5});
  const lander=new T.Group(); const gold=new T.MeshStandardMaterial({color:0xd4a72c,metalness:0.8,roughness:0.35}); const lb=new T.Mesh(new T.BoxGeometry(1,0.6,1),gold); lb.position.y=0.9; lander.add(lb); const top=new T.Mesh(new T.CylinderGeometry(0.45,0.55,0.6,8),new T.MeshStandardMaterial({color:0xcfd3da,metalness:0.6,roughness:0.4})); top.position.y=1.5; lander.add(top);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([x,z])=>{ const l=new T.Mesh(new T.CylinderGeometry(0.04,0.04,1.2,6),gold); l.position.set(x*0.6,0.45,z*0.6); l.rotation.set(z*0.4,0,-x*0.4); lander.add(l); });
  g.add(lander); lander.position.set(3,20,-6);
  cam.position.set(0,30,40); ctl.target.set(0,0,-6); ctl.minDistance=1; ctl.maxDistance=80; let landed=false;
  return {land(done){ if(landed) return; SE.audio.sfx('whoosh'); S.tween(4,k=>{ lander.position.y=mix(20,0.05,k); },()=>{ SE.audio.sfx('boom'); landed=true; done&&done(); }); S.fly([0,1.6,4],[0,1.4,-6],4); },
    lookEarth(){ S.fly([0,1.6,4],[-10,8,-30],2); }, isLanded:()=>landed, update(dt){ spin(e,dt,0.05); }}; };

/* space objects */
B.objects=(g,o={})=>{ lights(g,[-10,3,4],0.2,1.6); const holder=new T.Group(); g.add(holder); let cur2=null, t=0;
  const sun=sunObj(2); sun.position.set(-60,8,-20); g.add(sun);
  const make={
    asteroid(){ const m=new T.Mesh(lumpy(1.6,4,0.45,3),new T.MeshStandardMaterial({map:planetTex('rock'),bumpMap:planetTex('rock'),bumpScale:0.05,roughness:1})); holder.add(m); cam.position.set(0,1,6); ctl.target.set(0,0,0);
      return {update(dt){ m.rotation.x+=dt*0.15; m.rotation.y+=dt*0.2; }}; },
    comet(){ const nuc=new T.Mesh(lumpy(0.5,3,0.5,9),new T.MeshStandardMaterial({color:0x5a554f,roughness:1})); holder.add(nuc); holder.add(glow('rgba(220,240,255,0.9)','rgba(120,180,255,0.3)',3.5));
      const N=S.quality==='low'?800:2500, p=new Float32Array(N*3), d=[]; for(let i=0;i<N;i++) d.push({t:rnd(),o:new T.Vector3((rnd()-0.5),(rnd()-0.5),(rnd()-0.5)),ion:i%3===0});
      const geo=new T.BufferGeometry(); geo.setAttribute('position',new T.BufferAttribute(p,3)); const pts=new T.Points(geo,new T.PointsMaterial({size:0.08,color:0xcfe6ff,transparent:true,opacity:0.7,blending:T.AdditiveBlending,depthWrite:false})); holder.add(pts);
      const away=new T.Vector3(1,-0.12,0.3).normalize(); S.label('Tail points away from the Sun',new T.Vector3(6,0.4,2),{cls:'small'}); cam.position.set(2,2,10); ctl.target.set(3,0,0);
      return {update(dt){ nuc.rotation.y+=dt*0.3; const a=geo.attributes.position; d.forEach((q,i)=>{ q.t+=dt*0.12; if(q.t>1) q.t=0; const len=q.t*12; const curve=q.ion?0:q.t*q.t*2.2; const spread=0.15+q.t*(q.ion?0.4:1.3);
        a.setXYZ(i,away.x*len+q.o.x*spread,away.y*len+q.o.y*spread-curve*0.2,away.z*len+q.o.z*spread+curve); }); a.needsUpdate=true; }}; },
    meteor(){ const e=makePlanet('earth',12,{glow:true}); e.position.set(0,-12.6,0); holder.add(e); e.userData.body.material.uniforms.sunDir.value.set(-0.6,0.7,0.3).normalize();
      const ms=[]; for(let i=0;i<5;i++){ const m=new T.Mesh(new T.CylinderGeometry(0.025,0.003,1.2,6),new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,blending:T.AdditiveBlending})); const gl=glow('rgba(255,250,220,1)','rgba(255,170,60,0.5)',0.5); m.add(gl); gl.position.y=-0.6; holder.add(m); ms.push({m,t:rnd()*2}); }
      S.label('Shooting stars burn up high in our air',new T.Vector3(0,-1.4,0),{cls:'small'}); cam.position.set(0,0.6,5); ctl.target.set(0,-0.3,0);
      return {update(dt){ spin(e,dt,0.01); ms.forEach(q=>{ q.t-=dt; if(q.t<0){ q.t=1.4+rnd()*1.5; q.s=new T.Vector3(-3+rnd()*6,2.5,-1-rnd()*2); q.k=0; } q.k=(q.k||0)+dt; const p=q.s.clone().add(new T.Vector3(1.8,-1.6,0).multiplyScalar(q.k)); q.m.position.copy(p); q.m.rotation.z=0.85; q.m.material.opacity=q.k<1?Math.sin(q.k*PI):0; q.m.children[0].material.opacity=q.m.material.opacity; }); }}; },
    meteorite(){ bgSphere.visible=false; starPts.visible=false; scene.background=new T.Color(0x9fc9ec); scene.fog=new T.Fog(0x9fc9ec,15,50); g.add(new T.HemisphereLight(0xffffff,0x6b5a40,0.5));
      const gr=new T.Mesh(new T.CircleGeometry(40,48),new T.MeshLambertMaterial({color:0xb08a5a})); gr.rotation.x=-PI/2; holder.add(gr);
      const rim=new T.Mesh(new T.TorusGeometry(1.6,0.25,8,40),new T.MeshLambertMaterial({color:0x9a7a50})); rim.rotation.x=PI/2; rim.position.y=0.05; holder.add(rim);
      const rk=new T.Mesh(lumpy(0.6,3,0.4,5),new T.MeshStandardMaterial({color:0x2b2622,metalness:0.4,roughness:0.6,bumpMap:planetTex('rock'),bumpScale:0.04})); rk.position.y=0.3; holder.add(rk); S.label('Meteorite',rk,{off:0.8,cls:'hl'});
      cam.position.set(0,2.4,4.5); ctl.target.set(0,0.3,0); return {update(){}}; } };
  function set(k){ while(holder.children.length){ const c=holder.children[0]; holder.remove(c); disposeTree(c); } clearLabels(); bgSphere.visible=true; starPts.visible=true; scene.background=null; scene.fog=null; g.children.filter(c=>c.isHemisphereLight).forEach(c=>g.remove(c)); cur2=make[k](); }
  set(o.kind||'asteroid'); return {set,update(dt){ cur2&&cur2.update(dt); }}; };

/* Mars rover */
B.rover=(g)=>{ bgSphere.visible=false; starPts.visible=false; scene.background=new T.Color(0xd9a77c); scene.fog=new T.Fog(0xd9a77c,18,70);
  g.add(new T.HemisphereLight(0xffe0c0,0x7a3a1c,0.7)); const sl=new T.DirectionalLight(0xfff0e0,1); sl.position.set(-10,20,5); g.add(sl);
  const geo=new T.PlaneGeometry(120,120,100,100); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i); p.setZ(i,(fbm(x*0.04+20,y*0.04+20,5,64,5)-0.5)*5 + Math.max(0,(Math.hypot(x+30,y+40)-0)*-0.0)+ (Math.hypot(x-25,y+35)<14? (14-Math.hypot(x-25,y+35))*0.8:0)); } geo.computeVertexNormals();
  const ground=new T.Mesh(geo,new T.MeshLambertMaterial({map:planetTex('marsGround')})); ground.rotation.x=-PI/2; g.add(ground);
  const ray2=new T.Raycaster(); const hAt=(x,z)=>{ ray2.set(new T.Vector3(x,50,z),new T.Vector3(0,-1,0)); const h=ray2.intersectObject(ground); return h.length?h[0].point.y:0; };
  const rm=new T.MeshStandardMaterial({map:planetTex('rock'),color:0xb56a45,roughness:1}); for(let i=0;i<60;i++){ const b=new T.Mesh(lumpy(0.2+rnd()*0.6,1,0.5,i+3),rm); const x=(rnd()-0.5)*80, z=(rnd()-0.5)*80; b.position.set(x,hAt(x,z),z); g.add(b); }
  const rover=new T.Group(); const white=new T.MeshStandardMaterial({color:0xeeeeee,metalness:0.3,roughness:0.5}), dark=new T.MeshStandardMaterial({color:0x333333,roughness:0.8});
  const bd=new T.Mesh(new T.BoxGeometry(1.4,0.45,2),white); bd.position.y=0.75; rover.add(bd); const deck=new T.Mesh(new T.BoxGeometry(1.5,0.06,1.3),new T.MeshStandardMaterial({color:0x2a3a6a,emissive:0x0a1430})); deck.position.set(0,1.0,-0.3); rover.add(deck);
  const mast=new T.Mesh(new T.CylinderGeometry(0.05,0.05,1.1,8),white); mast.position.set(0.45,1.5,0.7); rover.add(mast); const headM=new T.Mesh(new T.BoxGeometry(0.4,0.25,0.25),white); headM.position.set(0.45,2.1,0.75); rover.add(headM);
  const eyeM=new T.MeshBasicMaterial({color:0x3ad0ff}); [-0.09,0.09].forEach(x=>{ const ey=new T.Mesh(new T.CircleGeometry(0.055,16),eyeM); ey.position.set(0.45+x,2.1,0.88); rover.add(ey); });
  const wheels=[]; [-0.8,0,0.8].forEach(z=>[-0.8,0.8].forEach(x=>{ const w=new T.Mesh(new T.CylinderGeometry(0.3,0.3,0.25,16),dark); w.rotation.z=PI/2; w.position.set(x,0.3,z); rover.add(w); wheels.push(w); }));
  g.add(rover);
  const samples=[]; for(let i=0;i<3;i++){ const s=new T.Group(); const r=new T.Mesh(lumpy(0.25,2,0.4,30+i),new T.MeshStandardMaterial({color:0x8fd3ff,emissive:0x1f6fa0,roughness:0.5})); s.add(r); s.add(glow('rgba(160,230,255,0.9)','rgba(60,160,255,0.3)',1.6)); const a=i*2.1+0.6, d=9+i*4; s.position.set(Math.cos(a)*d,0,Math.sin(a)*d); s.position.y=hAt(s.position.x,s.position.z)+0.3; g.add(s); samples.push(s); }
  const keys={}; let heading=0, found=0; const onK=(e,v)=>{ const m={ArrowUp:'f',ArrowDown:'b',ArrowLeft:'l',ArrowRight:'r',w:'f',s:'b',a:'l',d:'r'}[e.key]; if(m){ keys[m]=v; e.preventDefault(); } };
  const kd=e=>onK(e,true), ku=e=>onK(e,false); addEventListener('keydown',kd); addEventListener('keyup',ku);
  ctl.enabled=false; cam.position.set(0,4,-7);
  const api={keys,samples,rover,found:()=>found,dispose(){ removeEventListener('keydown',kd); removeEventListener('keyup',ku); ctl.enabled=true; },
    update(dt,t){ const sp=(keys.f?4:0)-(keys.b?2.5:0); heading+=((keys.l?1.4:0)-(keys.r?1.4:0))*dt; const dx=Math.sin(heading)*sp*dt, dz=Math.cos(heading)*sp*dt;
      const nx=clamp(rover.position.x+dx,-55,55), nz=clamp(rover.position.z+dz,-55,55); rover.position.set(nx,hAt(nx,nz),nz); rover.rotation.y=heading; wheels.forEach(w=>w.rotation.x+=sp*dt*2);
      if(!S.freeCam){ const back=new T.Vector3(-Math.sin(heading)*7,4,-Math.cos(heading)*7).add(rover.position); cam.position.lerp(back,Math.min(1,dt*3)); ctl.target.lerp(rover.position.clone().add(new T.Vector3(0,1,0)),Math.min(1,dt*4)); cam.lookAt(ctl.target); }
      samples.forEach(s=>{ if(!s.visible) return; s.rotation.y+=dt; s.position.y=hAt(s.position.x,s.position.z)+0.5+Math.sin(t*2)*0.15; if(s.position.distanceTo(rover.position)<2.2){ s.visible=false; found++; SE.audio.sfx('good'); S.onRoverSample&&S.onRoverSample(found); } }); }};
  return api; };

/* trophy room: spaceship assembled from earned parts */
B.trophy=(g,o={})=>{ lights(g,[-4,5,6],0.3,1.4); nebula(g,5,600); const have=o.parts||[];
  const ship=new T.Group(); g.add(ship); const metal=new T.MeshStandardMaterial({color:0xdfe3ea,metalness:0.6,roughness:0.3}), orange=new T.MeshStandardMaterial({color:0xff7a2e,metalness:0.3,roughness:0.4}), gold=new T.MeshStandardMaterial({color:0xffd84a,metalness:0.9,roughness:0.25,emissive:0x332200}), ghost=new T.MeshBasicMaterial({color:0x6fa8ff,wireframe:true,transparent:true,opacity:0.18});
  const body=new T.Mesh(new T.CylinderGeometry(0.6,0.7,3,24),metal); ship.add(body);
  const parts=[
    ['m1',()=>{ const c=new T.Mesh(new T.ConeGeometry(0.6,1.2,24)); c.position.y=2.1; return c; },orange],
    ['m2',()=>{ const gg=new T.Group(); [-1,1].forEach(s=>{ const w=new T.Mesh(new T.BoxGeometry(1.4,0.9,0.1)); w.position.set(s*0.95,-0.4,0); w.rotation.z=s*-0.35; gg.add(w); }); return gg; },metal],
    ['m3',()=>{ const gg=new T.Group(); [0.6,0.1,-0.4].forEach(y=>{ const w=new T.Mesh(new T.CircleGeometry(0.16,20)); w.position.set(0,y,0.66); gg.add(w); }); return gg; },new T.MeshStandardMaterial({color:0x7fe7ff,emissive:0x2aa6d6})],
    ['m4',()=>{ const gg=new T.Group(); const e=new T.Mesh(new T.CylinderGeometry(0.5,0.7,0.6,20)); e.position.y=-1.8; gg.add(e); const f=glow('rgba(160,220,255,1)','rgba(80,140,255,0.5)',2.4); f.position.y=-2.6; gg.add(f); return gg; },orange],
    ['m5',()=>{ const gg=new T.Group(); const a=new T.Mesh(new T.CylinderGeometry(0.03,0.03,0.9,8)); a.position.y=3.1; gg.add(a); const b=new T.Mesh(new T.SphereGeometry(0.09,12,8)); b.position.y=3.6; gg.add(b); return gg; },metal],
    ['m6',()=>{ const gg=new T.Group(); [-1,1].forEach(s=>{ const b=new T.Mesh(new T.CylinderGeometry(0.22,0.25,1.8,16)); b.position.set(s*0.85,-1.0,0.3); gg.add(b); const n=new T.Mesh(new T.ConeGeometry(0.22,0.4,16)); n.position.set(s*0.85,0.1,0.3); gg.add(n); }); return gg; },metal],
    ['m7',()=>{ const gg=new T.Group(); for(let i=0;i<3;i++){ const f=new T.Mesh(new T.BoxGeometry(0.08,0.8,0.7)); const a=i/3*TAU; f.position.set(Math.cos(a)*0.72,-1.6,Math.sin(a)*0.72); f.rotation.y=-a; gg.add(f); } return gg; },gold]];
  parts.forEach(([id,fn,mat])=>{ const o2=fn(); const on=have.includes(id); o2.traverse(n=>{ if(n.isMesh&&!n.userData.keep&&!(n.material&&n.material.map)) n.material=on?mat:ghost; }); if(!on) o2.traverse(n=>{ if(n.isSprite) n.visible=false; }); ship.add(o2); });
  cam.position.set(0,1,9); ctl.target.set(0,0.4,0); ctl.autoRotate=true; ctl.autoRotateSpeed=1; ctl.minDistance=5; ctl.maxDistance=20;
  let t=0; return {update(dt){ t+=dt; ship.position.y=Math.sin(t)*0.15; ship.rotation.z=Math.sin(t*0.7)*0.04; }}; };

/* ---------------- AR (WebXR markerless where supported) ---------------- */
S.arSupported=async function(){ try{ return !!(navigator.xr && await navigator.xr.isSessionSupported('immersive-ar')); }catch(e){ return false; } };
S.startAR=async function(k,overlay,onEnd){
  const session=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test'],optionalFeatures:['dom-overlay'],domOverlay:{root:overlay}});
  R.xr.enabled=true; R.xr.setReferenceSpaceType('local'); await R.xr.setSession(session);
  const arScene=new T.Scene(); arScene.add(new T.HemisphereLight(0xffffff,0x444444,1.2)); const dl=new T.DirectionalLight(0xffffff,0.8); dl.position.set(1,2,1); arScene.add(dl);
  const planet=k==='sun'?sunObj(0.15,false):makePlanet(k,0.15,{glow:false}); planet.visible=false; arScene.add(planet);
  const reticle=new T.Mesh(new T.RingGeometry(0.06,0.08,32).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x7fe7ff})); reticle.matrixAutoUpdate=false; reticle.visible=false; arScene.add(reticle);
  const viewer=await session.requestReferenceSpace('viewer'); const hts=await session.requestHitTestSource({space:viewer}); const ref=R.xr.getReferenceSpace();
  const xrCam=new T.PerspectiveCamera(); let scale=1;
  session.addEventListener('select',()=>{ if(reticle.visible){ planet.position.setFromMatrixPosition(reticle.matrix); planet.position.y+=0.2*scale; planet.visible=true; SE.audio.sfx('good'); } });
  const api={ bigger(){ scale=Math.min(4,scale*1.3); planet.scale.setScalar(scale); }, smaller(){ scale=Math.max(0.3,scale/1.3); planet.scale.setScalar(scale); }, spin(){ const b=planet.userData.body; if(b) b.rotation.y+=PI/4; }, end(){ session.end(); } };
  paused=true;
  R.setAnimationLoop((time,frame)=>{ if(frame){ const hits=frame.getHitTestResults(hts); if(hits.length){ const pose=hits[0].getPose(ref); reticle.visible=true; reticle.matrix.fromArray(pose.transform.matrix); } else reticle.visible=false; }
    spin(planet,0.016,0.3); R.render(arScene,cam); });
  session.addEventListener('end',()=>{ R.setAnimationLoop(null); R.xr.enabled=false; paused=false; resize(); onEnd&&onEnd(); });
  return api;
};
S.renderer=()=>R; S.scene=()=>scene;
})();
