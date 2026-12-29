// All sounds are synthesised here, so the page needs no audio files.
// synth(ctx,out) works with a live or an offline audio context.
const lerpS=(a,b,t)=>a+(b-a)*t;
function synth(A,out){
 const now=()=>A.currentTime,bus=A.createGain(),room=A.createConvolver(),wet=A.createGain(),lim=A.createDynamicsCompressor();
 lim.threshold.value=-14;lim.ratio.value=8;lim.connect(out);bus.connect(lim);wet.gain.value=.55;bus.connect(room);room.connect(wet);wet.connect(lim);
 // Room: two seconds of noise that fades and loses its highs.
 {const n=A.sampleRate*2.2|0,b=A.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=(Math.random()*2-1-l)*(.5-.42*t);d[i]=l*Math.pow(1-t,3.2)}}room.buffer=b}
 const hiss=A.createBuffer(1,A.sampleRate*4,A.sampleRate);{const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 // One tone: frequency glides from f0 to f1, level rises in a and falls over d seconds.
 const tone=(f0,f1,a,d,v,at=0,type='sine')=>{const t=now()+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+a+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d);o.connect(g);g.connect(bus);o.start(t);o.stop(t+a+d+.02)};
 // A band of noise whose centre moves, for air and movement.
 const air=(f0,f1,a,d,v,q=1.2)=>{const t=now(),s=A.createBufferSource(),b=A.createBiquadFilter(),g=A.createGain();s.buffer=hiss;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+a+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d);s.connect(b);b.connect(g);g.connect(bus);s.start(t,Math.random()*2);s.stop(t+a+d+.02)};
 // One bass voice through a resonant low-pass: notes [[Hz,seconds]], each opens the filter and slides into the next.
 const acid=(notes,cut,q,v)=>{const o=A.createOscillator(),f=A.createBiquadFilter(),f2=A.createBiquadFilter(),g=A.createGain();o.type='sawtooth';f.type=f2.type='lowpass';f.Q.value=q;f2.Q.value=1;let t=now()+.005;const t0=t;o.frequency.setValueAtTime(notes[0][0],t);g.gain.setValueAtTime(0,t);
  notes.forEach(([hz,d],i)=>{if(i)o.frequency.setTargetAtTime(hz,t,.018);const c=cut*(.7+.3*(i+1)/notes.length);f.frequency.setTargetAtTime(c,t,.004);f.frequency.setTargetAtTime(150,t+.025,d*.45);g.gain.setTargetAtTime(v,t,.004);g.gain.setTargetAtTime(v*.35,t+d*.6,.02);t+=d});
  f2.frequency.value=cut*1.5;g.gain.setTargetAtTime(0,t,.05);o.connect(f);f.connect(f2);f2.connect(g);g.connect(bus);o.start(t0);o.stop(t+.5)};
 let bed=null;
 return{
  hover(){tone(520,430,.003,.07,.13);tone(260,240,.003,.09,.09)},
  open(){air(260,2600,.16,.42,.2);tone(110,220,.03,.5,.22);tone(587,880,.05,.45,.06,.06)},
  close(){air(2200,240,.05,.4,.14);tone(220,110,.02,.35,.18)},
  theme(l){tone(l?587:880,l?587:880,.004,.35,.08);tone(l?880:587,l?880:587,.004,.55,.08,.11)},
  sonar(){tone(740,705,.008,1.9,.2);tone(1480,1410,.006,.5,.035);tone(738,703,.01,1.5,.06,.85);tone(736,700,.01,1.2,.022,1.7)},
  // Loading: the sound does what the picture does. Scattered tones and static pull together
  // into one clear chord while set(v) runs from 0 to 1, and hit() lands when the frame locks.
  load(){const t0=now(),g=A.createGain(),lp=A.createBiquadFilter(),all=[],V=[];lp.type='lowpass';lp.Q.value=1.1;lp.frequency.value=260;g.gain.setValueAtTime(0,t0);g.gain.setTargetAtTime(.5,t0,.35);lp.connect(g);g.connect(bus);
   const chord=[36.71,73.42,110,146.83,220,293.66,329.63,440,587.33],lv=[.34,.2,.14,.12,.09,.07,.05,.045,.03];
   chord.forEach((f,i)=>{for(const s of[-1,1]){const o=A.createOscillator(),w=A.createGain(),p=A.createStereoPanner(),from=i?f*Math.pow(2,s*(.35+Math.random()*.55)):f;o.type=i<2?'sawtooth':i<5?'triangle':'sine';o.frequency.value=from;o.detune.value=s*(3+i*.5);w.gain.value=lv[i]*(i<3?.6:.25);p.pan.value=i<2?0:s*.7;o.connect(w);w.connect(p);p.connect(lp);o.start();all.push(o);V.push({o,w,f,from,l:lv[i]})}});
   const st=A.createBufferSource(),bp=A.createBiquadFilter(),sg=A.createGain();st.buffer=hiss;st.loop=true;bp.type='bandpass';bp.Q.value=.9;bp.frequency.value=900;sg.gain.value=0;sg.gain.setTargetAtTime(.1,t0,.3);st.connect(bp);bp.connect(sg);sg.connect(bus);st.start();all.push(st);
   let next=t0+.12,done=false;
   return{set(v){if(done)return;const t=now(),e=v*v*(3-2*v);V.forEach(x=>{x.o.frequency.setTargetAtTime(x.from*Math.pow(x.f/x.from,e),t,.05);x.w.gain.setTargetAtTime(x.l*(.35+.65*e),t,.08)});lp.frequency.setTargetAtTime(260+3400*e*e,t,.06);bp.frequency.setTargetAtTime(700+3600*v,t,.08);sg.gain.setTargetAtTime(.1*(1-e)+.01,t,.08);
     // Radar pulses come faster and longer in pitch as the scene sharpens.
     if(t>=next){next=t+lerpS(.46,.13,v);const k=1+v*1.6;tone(190*k,760*k,.012,.1,.035+.03*v)}},
    hit(){if(done)return;done=true;const t=now();for(const x of V)x.o.frequency.setTargetAtTime(x.f,t,.02);
     tone(130,34,.004,1.7,.48);tone(65,36.7,.004,2.4,.3,.02,'triangle');air(2600,120,.004,.55,.32,.7);acid([[36.71,.12],[73.42,.5]],1500,9,.13);tone(1174.7,1174.7,.004,2,.045,.03);tone(1760,1758,.004,1.4,.02,.06);
     lp.frequency.cancelScheduledValues(t);lp.frequency.setTargetAtTime(4200,t,.01);lp.frequency.setTargetAtTime(240,t+.12,.8);g.gain.setTargetAtTime(.62,t,.01);g.gain.setTargetAtTime(0,t+.35,.95);sg.gain.setTargetAtTime(0,t,.05);all.forEach(x=>x.stop(t+6))},
    stop(){if(done)return;done=true;const t=now();g.gain.setTargetAtTime(0,t,.12);sg.gain.setTargetAtTime(0,t,.12);all.forEach(x=>x.stop(t+1))}}},
  // Background: a low chord and distant air. depth 0..1 opens the sound while scrolling.
  bed(on){if(on===!!bed)return;if(!on){const b=bed;bed=null;b.g.gain.cancelScheduledValues(now());b.g.gain.setTargetAtTime(0,now(),.35);b.n.forEach(x=>x.stop(now()+2.5));return}
   const g=A.createGain(),lp=A.createBiquadFilter(),n=[];lp.type='lowpass';lp.frequency.value=420;lp.Q.value=.4;g.gain.value=0;g.gain.setTargetAtTime(.26,now(),1.1);lp.connect(g);g.connect(bus);
   for(const[f,v]of[[73.42,.13],[110.2,.1],[146.6,.075],[220.6,.035],[293.4,.02]]){const o=A.createOscillator(),w=A.createGain(),l=A.createOscillator(),k=A.createGain();o.type=f<120?'triangle':'sine';o.frequency.value=f;w.gain.value=v;l.frequency.value=.05+Math.random()*.09;k.gain.value=v*.5;l.connect(k);k.connect(w.gain);o.connect(w);w.connect(lp);o.start();l.start();n.push(o,l)}
   const s=A.createBufferSource(),b=A.createBiquadFilter(),w=A.createGain();s.buffer=hiss;s.loop=true;b.type='bandpass';b.frequency.value=340;b.Q.value=.6;w.gain.value=.035;s.connect(b);b.connect(w);w.connect(lp);s.start();n.push(s);bed={g,lp,n}},
  depth(v){bed?.lp.frequency.setTargetAtTime(380+v*900,now(),.5)}}}

// Sound is on by default. Browsers hold audio back until the visitor clicks or presses a key,
// so ready() says whether it may play yet and arm() starts it with the first gesture.
// `on` is what the visitor wants, `heard` is whether the browser really lets it play; watch() reports changes.
const SND=(()=>{let A,S,on=true,last={},V=null,tell=()=>{};try{on=localStorage.sound!=='off'}catch{}if(matchMedia('(prefers-reduced-motion:reduce)').matches)on=false;
 const make=()=>{if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A=new C;A.addEventListener('statechange',()=>tell());const g=A.createGain();g.gain.value=.8;g.connect(A.destination);S=synth(A,g)}return S};
 const wake=()=>{if(make()&&A.state!=='running')A.resume().catch(()=>{});return S},live=()=>on&&S&&A.state==='running'&&!document.hidden;
 document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():on&&A.resume()});
 return{get on(){return on},get heard(){return on&&A?.state==='running'},watch(f){tell=f;f()},wake,
  async ready(){if(!on||!make())return false;wake();for(let i=0;i<6&&A.state!=='running';i++)await new Promise(r=>setTimeout(r,40));return A.state==='running'},
  arm(){const f=e=>{if(e.target.closest?.('#sb'))return;['click','keydown','pointerup'].forEach(e=>removeEventListener(e,f,true));if(on&&wake())S.bed(true)};['click','keydown','pointerup'].forEach(e=>addEventListener(e,f,true))},
  play(k,a,gap=60){if(!live())return;const n=performance.now();if(n-(last[k]||-1e9)<gap)return;last[k]=n;S[k](a)},
  depth:v=>S?.depth(v),
  load(){V?.stop();V=on&&A?.state==='running'?S.load():null;return{set:v=>V?.set(v),hit(){V?.hit();V=null;if(on)setTimeout(()=>on&&S?.bed(true),1800)}}},
  set(v){on=v;try{localStorage.sound=v?'on':'off'}catch{}if(!v){V?.stop();V=null;S?.bed(false);tell();return}if(wake()){S.sonar();S.bed(true)}tell()}}})();
