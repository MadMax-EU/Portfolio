const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const tween=(ms,f)=>new Promise(res=>{if(RM){f(1);return res()}const t0=performance.now();(function k(n){const t=clamp((n-t0)/ms);f(t);t<1?requestAnimationFrame(k):res()})(t0)});
function load(src){return new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
// Real loading progress: counts decoded pictures. Never waits longer than 6 s.
async function preload(list,on){let n=0;on(0);const all=Promise.all(list.map(i=>i.decode().catch(()=>{}).then(()=>on(++n/list.length))));await Promise.race([all,wait(6000)]);on(1)}
// Letters roll through random glyphs before they settle.
function shuffle(el,ms=800,set='ABCDEFGHKLMNPRSTUVXYZ0123456789/+·'){const s=el.dataset.t??=el.textContent;if(RM)return Promise.resolve();
 return tween(ms,t=>{let o='';for(let i=0;i<s.length;i++)o+=s[i]===' '||t*1.35-i/s.length*.35>=1-.0001||t>=1?s[i]:t*1.35<i/s.length*.35?'\u00a0':set[Math.random()*set.length|0];el.textContent=o})}
const seen=(els,f,o={threshold:.25})=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);f(e.target)}}),o);els.forEach(e=>io.observe(e))};
const dlg=document.createElement('dialog');
// A page with several languages replaces these two.
let UI={},tr=p=>p,BASE='';
const isP=id=>PUB.some(p=>p.id===id),HOME=()=>location.pathname+location.search;
let hashP=()=>{const id=location.hash.slice(1);return isP(id)?id:''},home=HOME;
function draw(id){const k=PUB.findIndex(p=>p.id===id),n=PUB.length,p=tr(PUB[k]);
 dlg.innerHTML=`<button class="d-x">${esc(UI.close)}</button>`+projectHTML(p,{b:BASE,ui:UI,prev:tr(PUB[(k+n-1)%n]),next:tr(PUB[(k+1)%n]),live:true,still:RM});
 dlg.setAttribute('aria-label',p.title);dlg.dataset.id=id;document.title=p.title+', Wiktor Buczak';if(!dlg.open)dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden';
 shuffle($('h2',dlg),600);$('.d-x',dlg).onclick=leave;
 $$('video',dlg).forEach(film);
 $$('.cmp',dlg).forEach(c=>{const r=$('input',c),set=v=>c.style.setProperty('--p',v+'%');r.oninput=()=>set(r.value);
  if(!RM)seen([c],()=>tween(1400,t=>{const v=50+38*Math.sin(t*Math.PI*2)*(1-t);r.value=v;set(v)}),{threshold:.4})})}
// Film bar: play or pause, position and time.
function film(v){const bar=v.parentNode.querySelector('.vb'),[b,r,s]=bar.children,ui=UI.film;let drag=false;
 const show=()=>{const d=v.duration||0;if(!drag)r.value=d?v.currentTime/d:0;r.style.setProperty('--p',r.value*100+'%');s.textContent=mmss(v.currentTime)+' / '+mmss(d);r.setAttribute('aria-valuetext',s.textContent)};
 const mark=()=>{bar.classList.toggle('on',!v.paused);b.setAttribute('aria-label',ui[v.paused?1:2])},tick=()=>{if(!v.isConnected)return;show();if(!v.paused)requestAnimationFrame(tick)};
 b.onclick=v.onclick=()=>v.paused?v.play().catch(()=>{}):v.pause();v.onplay=()=>{mark();tick()};v.onpause=mark;v.onloadedmetadata=v.onseeked=show;
 r.oninput=()=>{drag=true;if(v.duration)v.currentTime=r.value*v.duration;drag=false;show()};mark();show();if(!v.paused)tick()}
// Every project has its own address. Back closes the window, and a shared link opens it straight away.
function openProject(id){if(!isP(id))return;if(dlg.open)history.replaceState(history.state,'',HREF(id));else history.pushState({inside:1},'',HREF(id));draw(id)}
function leave(){if(history.state?.inside)history.back();else{history.replaceState(null,'',home());sync()}}
function sync(){const id=hashP();if(id){if(!dlg.open||dlg.dataset.id!==id)draw(id)}else if(dlg.open)dlg.close()}
dlg.addEventListener('cancel',e=>{e.preventDefault();leave()});
dlg.addEventListener('close',()=>{if(dlg.open)return;document.documentElement.style.overflow='';dlg.innerHTML='';document.title=UI.title||document.title;if(hashP())leave()});
document.body.append(dlg);
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(!b||e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;e.preventDefault();openProject(b.dataset.open)});
