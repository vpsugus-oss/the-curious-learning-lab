/* Audio engine: documentary narration (speech synthesis), original generative score, sound effects. */
window.SE = window.SE || {};
(function(){
const A = SE.audio = {};
let ctx=null, master, musicBus, sfxBus, verb, musicOn=true, musicTimer=null, mood='wonder', chordIx=0;
A.settings = {volume:0.9, slow:false, music:0.5};
A.onSpeak = ()=>{}; A.onEnd = ()=>{};
A.stats = {plays:0, replays:0};

/* ---------------- Web Audio setup ---------------- */
function impulse(sec){
  const len=ctx.sampleRate*sec, b=ctx.createBuffer(2,len,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6);}
  return b;
}
A.init = function(){
  if(ctx) { if(ctx.state==='suspended') ctx.resume(); return; }
  try{ ctx = new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
  master=ctx.createGain(); master.gain.value=1;
  const comp=ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
  verb=ctx.createConvolver(); verb.buffer=impulse(4.5);
  const verbGain=ctx.createGain(); verbGain.gain.value=0.55; verb.connect(verbGain); verbGain.connect(master);
  musicBus=ctx.createGain(); musicBus.gain.value=A.settings.music*0.5; musicBus.connect(master); musicBus.connect(verb);
  sfxBus=ctx.createGain(); sfxBus.gain.value=0.8; sfxBus.connect(master); sfxBus.connect(verb);
  if(musicOn) startMusic();
};
const MOODS = {
  // chord progressions (MIDI notes) — wide cinematic voicings
  wonder:[[50,57,62,66,69],[47,54,59,62,66],[43,50,55,59,62],[45,52,57,61,64]],   // D, Bm, G, A
  deep:[[38,45,50,53,57],[34,41,46,50,53],[41,48,53,57,60],[36,43,48,52,55]],     // Dm, Bb, F, C (low)
  bright:[[48,55,60,64,67],[43,50,55,59,62],[45,52,57,60,64],[41,48,53,57,60]],   // C, G, Am, F
  tension:[[45,52,57,60,64],[41,48,53,57,60],[43,50,55,58,62],[40,47,52,55,59]]
};
const hz = m=>440*Math.pow(2,(m-69)/12);
function pad(notes,t,dur){
  notes.forEach((m,i)=>{
    [-6,6].forEach(det=>{
      const o=ctx.createOscillator(); o.type= i===0?'triangle':'sawtooth'; o.frequency.value=hz(m); o.detune.value=det;
      const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.setValueAtTime(mood==='deep'?420:700,t); f.frequency.linearRampToValueAtTime(mood==='deep'?650:1300,t+dur*0.5); f.frequency.linearRampToValueAtTime(500,t+dur);
      const g=ctx.createGain(); const peak=(i===0?0.06:0.022);
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+2.2); g.gain.setValueAtTime(peak,t+dur-1.5); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+2.5);
      o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t+dur+3);
    });
  });
  // sub bass
  const s=ctx.createOscillator(); s.type='sine'; s.frequency.value=hz(notes[0]-12);
  const sg=ctx.createGain(); sg.gain.setValueAtTime(0.0001,t); sg.gain.exponentialRampToValueAtTime(0.09,t+1.5); sg.gain.exponentialRampToValueAtTime(0.0001,t+dur+1.5);
  s.connect(sg); sg.connect(musicBus); s.start(t); s.stop(t+dur+2);
  // shimmering arpeggio (celesta-like)
  for(let k=0;k<6;k++){
    if(Math.random()<0.35) continue;
    const m=notes[1+Math.floor(Math.random()*(notes.length-1))]+24, tt=t+1+k*(dur/6)+Math.random()*0.3;
    bell(hz(m),tt,0.025,musicBus);
  }
}
function bell(f,t,vol,bus){
  const o=ctx.createOscillator(), o2=ctx.createOscillator(), g=ctx.createGain();
  o.type='sine'; o.frequency.value=f; o2.type='sine'; o2.frequency.value=f*2.01;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.01); g.gain.exponentialRampToValueAtTime(0.0001,t+2.2);
  o.connect(g); o2.connect(g); g.connect(bus||sfxBus); o.start(t); o2.start(t); o.stop(t+2.4); o2.stop(t+2.4);
}
function startMusic(){
  if(!ctx||musicTimer) return;
  const step=()=>{ const prog=MOODS[mood]; const dur=7.5; pad(prog[chordIx%prog.length],ctx.currentTime+0.05,dur); chordIx++; musicTimer=setTimeout(step,dur*1000); };
  step();
}
function stopMusic(){ clearTimeout(musicTimer); musicTimer=null; }
A.setMood = m=>{ mood=MOODS[m]?m:'wonder'; };
A.toggleMusic = function(on){ musicOn = on===undefined?!musicOn:on; if(musicOn){A.init();startMusic();} else stopMusic(); return musicOn; };
A.musicOn = ()=>musicOn;
A.setMusicVol = v=>{ A.settings.music=v; if(musicBus) musicBus.gain.value=v*0.5; };
function duck(on){ if(!musicBus) return; const t=ctx.currentTime; musicBus.gain.cancelScheduledValues(t); musicBus.gain.setTargetAtTime(A.settings.music*(on?0.18:0.5),t,0.4); }

/* ---------------- SFX ---------------- */
function noise(sec){ const b=ctx.createBuffer(1,ctx.sampleRate*sec,ctx.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1; const s=ctx.createBufferSource(); s.buffer=b; return s; }
A.sfx = function(kind){
  if(!ctx) return; const t=ctx.currentTime;
  if(kind==='whoosh'){ const n=noise(1.6), f=ctx.createBiquadFilter(), g=ctx.createGain(); f.type='bandpass'; f.Q.value=1.2; f.frequency.setValueAtTime(200,t); f.frequency.exponentialRampToValueAtTime(2400,t+0.8); f.frequency.exponentialRampToValueAtTime(300,t+1.5);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.35,t+0.6); g.gain.exponentialRampToValueAtTime(0.0001,t+1.5); n.connect(f); f.connect(g); g.connect(sfxBus); n.start(t); }
  if(kind==='boom'){ const o=ctx.createOscillator(), g=ctx.createGain(); o.frequency.setValueAtTime(90,t); o.frequency.exponentialRampToValueAtTime(38,t+1.2); g.gain.setValueAtTime(0.5,t); g.gain.exponentialRampToValueAtTime(0.0001,t+2); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t+2.1); }
  if(kind==='thunder'){ const n=noise(3.5), f=ctx.createBiquadFilter(), g=ctx.createGain(); f.type='lowpass'; f.frequency.value=320; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.9,t+0.08); g.gain.exponentialRampToValueAtTime(0.25,t+0.6); g.gain.exponentialRampToValueAtTime(0.0001,t+3.3); n.connect(f); f.connect(g); g.connect(sfxBus); n.start(t+0.15); }
  if(kind==='rain'){ return A.loop('rain'); }
  if(kind==='good'){ [72,76,79,84].forEach((m,i)=>bell(hz(m),t+i*0.09,0.12)); }
  if(kind==='try'){ [67,64].forEach((m,i)=>bell(hz(m),t+i*0.14,0.07)); }
  if(kind==='tap'){ bell(hz(84),t,0.05); }
  if(kind==='badge'){ [60,64,67,72,76,79,84].forEach((m,i)=>bell(hz(m),t+i*0.08,0.1)); A.sfx('boom'); }
};
let loops={};
A.loop = function(kind,on=true){
  if(!ctx) return;
  if(loops[kind]){ const L=loops[kind]; L.g.gain.setTargetAtTime(0.0001,ctx.currentTime,0.3); setTimeout(()=>{try{L.s.stop()}catch(e){}},1500); delete loops[kind]; }
  if(!on) return;
  const s=noise(4); s.loop=true; const f=ctx.createBiquadFilter(), g=ctx.createGain();
  if(kind==='rain'){ f.type='highpass'; f.frequency.value=1200; } else { f.type='bandpass'; f.frequency.value=380; f.Q.value=0.6; }
  g.gain.value=0.0001; g.gain.setTargetAtTime(kind==='rain'?0.12:0.2,ctx.currentTime,0.6);
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start(); loops[kind]={s,g};
};
A.stopLoops = ()=>Object.keys(loops).forEach(k=>A.loop(k,false));

/* ---------------- Narration ---------------- */
const synth = window.speechSynthesis;
let voices=[], queue=[], current=null, paused=false, lastLines=[], token=0;
function loadVoices(){ try{ voices = synth? synth.getVoices().filter(v=>/^en/i.test(v.lang)) : []; }catch(e){ voices=[]; } }
if(synth){ loadVoices(); synth.onvoiceschanged = loadVoices; }
const FEMALE=/zira|hazel|susan|female|samantha|karen|moira|tessa|aria|jenny|\bana\b|emma|michelle|sonia|libby|natasha|clara|heera|veena|catherine|linda|heather|elizabeth|ava|allison|serena|kate|fiona|victoria|nicky|joanna|salli|kimberly|ivy|amy|olivia|google us english$|google uk english female|swara|neerja|aditi|isha|kalpana/i;
const MALE_PREF=[/(Andrew|Brian|Guy|Christopher|Eric|Roger|Steffan|Ryan|Thomas|Davis|Tony|Jason|William|Prabhat|Wayne|Liam|Neil).*Natural/i,/Natural.*(Andrew|Brian|Guy|Christopher|Eric|Roger|Steffan|Ryan|Thomas|Davis|Tony|Jason|William|Prabhat|Liam)/i,/Google UK English Male/i,/Microsoft (George|Ryan|David|Mark|Ravi|James|Richard|Sean)/i,/\b(Daniel|Arthur|Oliver|Alex|Fred|Aaron|Gordon|Lee|Rishi|Tom|Reed|Eddy)\b/i,/\bmale\b/i];
let chosen=null;
function pick(){
  if(!voices.length) loadVoices();
  if(chosen&&voices.includes(chosen)) return chosen;
  for(const r of MALE_PREF){ const v=voices.find(v=>r.test(v.name)&&!FEMALE.test(v.name)); if(v) return chosen=v; }
  const any=voices.find(v=>!FEMALE.test(v.name)); return chosen=any||voices[0]||null;
}
A.hasSpeech = !!synth;
/* lines: [{v:'n'|'c', t:'text'}] */
A.say = function(lines, opts={}){
  if(typeof lines==='string') lines=[{v:'n',t:lines}];
  lines = lines.filter(l=>l&&l.t).flatMap(l=>l.t.split(/(?<=[.!?…])\s+(?=[A-Z0-9“"'])/).filter(Boolean).map(t=>({v:l.v,t})));
  if(!opts.noStore) lastLines = lines;
  A.stop(true); paused=false; queue = lines.slice(); token++;
  A.stats.plays++;
  next(token, opts.onDone);
};
function next(tk, done){
  if(tk!==token) return;
  const l = queue.shift();
  if(!l){ current=null; duck(false); A.onEnd(); if(done) done(); return; }
  A.onSpeak(l);
  if(!synth){ // silent fallback: show caption, wait reading time
    current={l}; setTimeout(()=>next(tk,done), Math.max(1800, l.t.length*65)); return; }
  const u = new SpeechSynthesisUtterance(l.t);
  const v = pick(); if(v){ u.voice=v; u.lang=v.lang; }
  const slow = A.settings.slow;
  // one male voice for the whole journey; Cosmo speaks a touch brighter and quicker
  if(l.v==='c'){ u.rate = slow?0.78:0.97; u.pitch=1.0; } else { u.rate = slow?0.72:0.9; u.pitch=0.85; }
  u.volume = A.settings.volume;
  let finished=false;
  const fin=()=>{ if(finished) return; finished=true; clearTimeout(guard); setTimeout(()=>next(tk,done),260); };
  u.onend=fin; u.onerror=fin;
  // guard against browsers that never fire onend
  let guard; const gf=()=>{ if(paused||(synth.speaking&&Date.now()-started<60000)){ guard=setTimeout(gf,700); return; } fin(); }; const started=Date.now(); guard=setTimeout(gf, 4000 + l.t.length*110*(slow?1.4:1));
  current={l,u}; duck(true);
  try{ synth.speak(u); }catch(e){ fin(); }
}
A.stop = function(silent){ token++; queue=[]; current=null; paused=false; try{ synth&&synth.cancel(); }catch(e){} duck(false); if(!silent) A.onEnd(); };
A.pause = function(){ if(!synth||!current) return false;
  if(paused){ try{synth.resume();}catch(e){} paused=false; return false; }
  try{synth.pause();}catch(e){} paused=true; return true; };
A.isPaused = ()=>paused;
A.isSpeaking = ()=>!!current;
A.replay = function(){ if(lastLines.length){ A.stats.replays++; A.say(lastLines); } };
})();
