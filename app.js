// The page itself: texts, lettering, ribbon, hero, private project, language, theme, sound, terrain, start screen.
{
BASE=new URL(document.documentElement.dataset.base,location.href).href;const LIVE=document.documentElement.dataset.base==='/';

const COL=[0,1,2,3,4].map(i=>`var(--b${i})`);
L=()=>TXT[document.documentElement.lang]||TXT.en,store=(k,v)=>{try{localStorage[k]=v}catch{}};
tr=p=>({...p,...L().p?.[p.id]});
$('#full')?.remove();
// On the live site every language and project is a real folder, so links show their own picture and title.
const path=(k,id)=>BASE+(k==='en'?'':k+'/')+(id?id+'/':'');
if(LIVE){HREF=id=>path(document.documentElement.lang,id);home=()=>path(document.documentElement.lang);hashP=()=>{const id=location.pathname.split('/').filter(Boolean).pop()||'';return isP(id)?id:''};const old=location.hash.slice(1);if(isP(old))history.replaceState(null,'',HREF(old))}

// Fills every text for the current language. Headings only store theirs, so they can roll into it.
function fill(){const t=L();document.title=t.title;UI={...t.ui,title:t.title};$$('[data-t]:not(.l):not(strong)').forEach(e=>{if(t[e.dataset.t])e.textContent=t[e.dataset.t]});$$('[data-n]').forEach(e=>e.textContent=t.nav[e.dataset.n]);$$('[data-h]').forEach(e=>e.textContent=t.h[e.dataset.h]);
 [['#sk','skills'],['#ex','exp']].forEach(([s,k])=>$(s).innerHTML=t[k].map(x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`).join(''));
 $$('[data-l]').forEach(h=>{const v=t[h.dataset.l];h.setAttribute('aria-label',v.join(' '));$$('.l',h).forEach((e,i)=>e.dataset.t=e.textContent=v[i])});
 $$('.p').forEach(e=>{const p=tr(PUB.find(x=>x.id===e.dataset.open));e.href=HREF(p.id);e.setAttribute('aria-label',p.title+'. '+p.line);$('img',e).alt=p.m.at(-1).alt;const s=$('strong',e);s.dataset.t=s.textContent=p.title;$('em',e).textContent=p.line;$('.box b span',e).textContent=t.tag[p.id]});
 $('.sf .box b').textContent=t.seaTag;$('.hero .im').alt=t.hero;$('#cvl').textContent=t.ui.cv;$('#cvl').href=BASE+t.cvf;$('#lb').setAttribute('aria-label',t.lang);$('#sb').setAttribute('aria-label',t.snd[0]);$('#sl').textContent=t.snd[SND.heard?2:1];const li=document.documentElement.dataset.theme==='light';$('#tb').setAttribute('aria-label',t.theme[+li]);fit()}
// Longer words in another language shrink the heading until its widest line fits.
function fit(){for(const h of $$('[data-l]')){h.style.fontSize='';const w=h.clientWidth,m=Math.max(...$$('.l',h).map(textWidth));if(m>w)h.style.fontSize=parseFloat(getComputedStyle(h).fontSize)*w/m*.985+'px'}
 for(const s of $$('.tx strong')){s.style.fontSize='';const w=s.clientWidth,m=textWidth(s);if(m>w)s.style.fontSize=parseFloat(getComputedStyle(s).fontSize)*w/m*.985+'px'}}
const rg=document.createRange();function textWidth(e){const now=e.textContent;if(e.dataset.t)e.textContent=e.dataset.t;rg.selectNodeContents(e);const w=rg.getBoundingClientRect().width;e.textContent=now;return w}
fill();document.fonts.ready.then(fit);let fw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==fw){fw=innerWidth;fit()}});

// Lettering: lines roll through random glyphs when they arrive and again under the pointer.
const busy=new WeakSet,roll=async(e,ms=900)=>{if(busy.has(e))return;busy.add(e);e.classList.add('go');await shuffle(e,ms);busy.delete(e);if(e.textContent!==e.dataset.t)e.textContent=e.dataset.t};
const lines=$$('.l.roll');lines.forEach((e,i)=>{seen([e],()=>roll(e,900+(i%2)*300),{threshold:.2})});
if(FINE)$$('h1,h2').forEach(h=>h.addEventListener('pointerenter',()=>$$('.l',h).forEach((e,i)=>roll(e,550+i*150))));
$$('.p').forEach(e=>{const s=$('strong',e);seen([e],()=>{e.classList.add('lock');roll(s,800)},{threshold:.25});e.addEventListener('pointerenter',()=>{if(FINE){SND.play('hover');roll(s,450)}});e.addEventListener('focus',()=>roll(s,450))});

// Five parallel bands along a right-angled route, with concentric corners.
function bands(svg,pts,w,gap,R){const step=w+gap;let mid='';const html=COL.map((c,k)=>{const o=(2-k)*step,n=pts.length,seg=[];
 for(let i=0;i<n-1;i++){const dx=Math.sign(pts[i+1][0]-pts[i][0]),dy=Math.sign(pts[i+1][1]-pts[i][1]);seg.push([dx,dy,-dy,dx])}
 const q=pts.map((p,i)=>{const a=seg[Math.max(0,i-1)],b=seg[Math.min(n-2,i)];return i&&i<n-1?[p[0]+o*(a[2]+b[2]),p[1]+o*(a[3]+b[3])]:[p[0]+o*b[2],p[1]+o*b[3]]});
 let d=`M${q[0]}`;for(let i=1;i<n-1;i++){const a=seg[i-1],b=seg[i],turn=a[0]*b[1]-a[1]*b[0],r=Math.max(2,R-o*turn);d+=`L${q[i][0]-a[0]*r},${q[i][1]-a[1]*r}A${r},${r} 0 0 ${turn>0?1:0} ${q[i][0]+b[0]*r},${q[i][1]+b[1]*r}`}
 d+=`L${q[n-1]}`;const dash='pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"';if(k===2)mid=`<path d="${d}" style="stroke:var(--bg)" stroke-width="${5*step+gap}" ${dash}/>`;return `<path d="${d}" style="stroke:${c}" stroke-width="${w}" ${dash}/>`}).join('');svg.innerHTML=mid+html;return $$('path',svg)}
let rib=[];const drawRib=()=>{const max=document.documentElement.scrollHeight-innerHeight,t=RM?1:clamp((scrollY+innerHeight*.98)/(max+innerHeight));rib.forEach((p,i)=>p.style.strokeDashoffset=clamp(1-t*1.03+(i-1)*.004))};
function route(){const W=$('#page').clientWidth,H=$('#page').offsetHeight,gut=Math.max(56,Math.min(150,W*.09)),w=gut*.125,y1=$('.hero').offsetHeight,cv=$('#cv').offsetTop;
 rib=bands($('#rib'),[[W-gut*.5,-20],[W-gut*.5,y1+gut*.55],[gut*.5,y1+gut*.55],[gut*.5,cv+gut*.4],[W-gut*.5,cv+gut*.4],[W-gut*.5,H]],w,w*.28,gut*1.05);drawRib()}
addEventListener('scroll',drawRib,{passive:true});new ResizeObserver(route).observe($('#page'));

// Hero: the frame shows the colour image under it and names the moment that shines brightest there.
const hero=$('.hero'),bx=$('#bx'),lab=$('b',bx),csi=$('#hc');let hue=null;load(TEX.hue).then(i=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;hue=c.getContext('2d',{willReadFrequently:true});hue.drawImage(i,0,0)});
const spots=[[.71,.6],[.77,.63],[.41,.42],[.62,.77],[.2,.1],[.83,.8],[.68,.1]];let si=0,sw=0,last=-1e9,on=false,ready=false,fi=0;const B={x:0,y:0,w:0,h:0,tx:0,ty:0};
hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();B.tx=e.clientX-r.left;B.ty=e.clientY-r.top;last=performance.now()});
function frame(n){const W=hero.clientWidth,H=hero.clientHeight,s=Math.max(W/1410,H/940),ox=(W-1410*s)/2,oy=(H-940*s)/2,bw=clamp(W*.24,Math.min(150,H*.34),Math.max(380,H*.42)),bh=bw*.72;
 if(n-last>2600){if(n-sw>2600){sw=n;for(let k=0;k<spots.length;k++){si=(si+1)%spots.length;B.tx=ox+spots[si][0]*1410*s;B.ty=oy+spots[si][1]*940*s;if(B.tx>bw/2+8&&B.tx<W-bw/2-60)break}}B.tx=clamp(B.tx,bw/2+8,W-bw/2-Math.max(64,Math.min(158,W*.1)));B.ty=clamp(B.ty,bh/2+Math.min(100,H*.24),H*.58)}
 // Neither the frame nor its label may reach the ribbon, wherever the pointer goes.
 const gut=Math.max(56,Math.min(150,W*.09)),edge=W-gut*.8825-10,tx=Math.max(bw/2+8,Math.min(B.tx,edge-Math.max(bw/2,lab.offsetWidth-bw/2)));
 const k=RM?1:.085;B.x=lerp(B.x||tx,tx,k);B.y=lerp(B.y||B.ty,B.ty,k);B.w=lerp(B.w||bw,bw,k);B.h=lerp(B.h||bh,bh,k);const l=B.x-B.w/2,t=B.y-B.h/2;bx.style.cssText=`width:${B.w}px;height:${B.h}px;transform:translate(${l}px,${t}px)`;csi.style.clipPath=`inset(${t}px ${W-l-B.w}px ${H-t-B.h}px ${l}px)`;
 if(hue&&fi++%10===0){const f=.2/s,x=clamp((l-ox)*f,0,281)|0,y=clamp((t-oy)*f,0,187)|0,d=hue.getImageData(x,y,clamp(B.w*f,1,282-x)|0||1,clamp(B.h*f,1,188-y)|0||1).data,m=[0,0,0];for(let i=0;i<d.length;i+=4){const a=(d[i]+d[i+1]+d[i+2])/3;for(let j=0;j<3;j++)m[j]+=Math.max(0,d[i+j]-a-14)}lab.textContent=L().shone[m.indexOf(Math.max(...m))]}
 if(on&&!RM)requestAnimationFrame(frame)}
new IntersectionObserver(e=>{const o=e[0].isIntersecting,was=on;on=o;if(o&&!was&&ready)requestAnimationFrame(frame)}).observe(hero);

// Echo to colour: weak returns are steel and teal, a focused letter is bone.
const RAMP={dark:[[0,[18,22,23]],[.3,[38,62,62]],[.62,[79,195,180]],[1,[236,229,214]]],light:[[0,[236,229,214]],[.3,[190,205,192]],[.62,[27,138,126]],[1,[18,22,23]]]};let LUT;
function ramp(){const st=RAMP[document.documentElement.dataset.theme||'dark'],o=new Uint8Array(768);for(let i=0;i<256;i++){const v=i/255;let k=0;while(v>st[k+1][0])k++;const t=(v-st[k][0])/(st[k+1][0]-st[k][0]);for(let c=0;c<3;c++)o[i*3+c]=lerp(st[k][1][c],st[k+1][1][c],t)}LUT=o}ramp();
function paint(g,img,buf,gain){const p=img.data;for(let k=0,i=0;k<buf.length;k++,i+=4){const v=Math.min(255,buf[k]*gain*255|0)*3;p[i]=LUT[v];p[i+1]=LUT[v+1];p[i+2]=LUT[v+2];p[i+3]=255}g.putImageData(img,0,0)}
// Draws text for the page rectangle w x h into a W x H grid and returns it as a radar scene.
function scene(W,H,w,h,write,kr,ka){const c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d');k.fillRect(0,0,W,H);k.fillStyle='#fff';k.scale(W/w,H/h);write(k);const d=k.getImageData(0,0,W,H).data,m=new Float32Array(W*H);for(let i=0;i<m.length;i++)m[i]=d[i*4]/255;return new Echo(m,W,H,kr*W/2,ka*H/2)}

const GATE={en:['Click to focus','The radar is listening','Enter without sound'],pl:['Kliknij, by wyostrzyć','Radar nasłuchuje','Wejdź bez dźwięku'],de:['Zum Scharfstellen klicken','Radar auf Empfang','Ohne Ton fortfahren']};
let sea=()=>{},seaNew=()=>{},land=()=>{};
// Private project: it sharpens as the pointer rests on it, but the last step is missing.
{const cv=$('#nz'),box=$('.sf'),g=cv.getContext('2d');let E=null,buf,img,f=0,goal=.1,vis=false,run=false,lt=0,t0=0;
 const make=()=>{E=scene(512,256,box.clientWidth,box.clientHeight,k=>{const w=box.clientWidth,h=box.clientHeight,s=Math.min(w*1.62/L().ask.length,h*.42);k.font=`900 ${s}px Urbanist`;k.textAlign='center';k.fillText(L().ask,w/2,h*.44)},.62,.62);buf=new Float32Array(512*256);cv.width=512;cv.height=256;img=g.createImageData(512,256);show()};
 const show=()=>{const n=Math.sin(t0*.0011)*.03;E.focus(clamp(f*1.7+n),clamp(f*1.7-.62+n),buf);paint(g,img,buf,1.25)};
 const loop=n=>{if(!vis||dlg.open){run=false;return}if(n-lt>45){lt=n;t0=n;if(!FINE){const r=box.getBoundingClientRect();goal=clamp(1-Math.abs(r.top+r.height/2-innerHeight/2)/innerHeight*1.6)*.74}f=lerp(f,goal,.05);show()}requestAnimationFrame(loop)};
 box.addEventListener('pointerenter',()=>{goal=.74;SND.play('sonar',0,2500)});box.addEventListener('pointerleave',()=>goal=.1);
 document.fonts.load('900 40px Urbanist').finally(()=>{make();sea=show;seaNew=make;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!run&&!RM){run=true;requestAnimationFrame(loop)}}).observe(box)})}

// Language menu and theme button. Flags are redrawn in the steel palette.
{const F={en:'<path fill="#4b5251" d="M0 0h24v16H0z"/><path stroke="#ece5d6" stroke-width="3.2" d="M0 0l24 16M24 0L0 16"/><path stroke="#4fc3b4" stroke-width="1.1" d="M0 0l24 16M24 0L0 16"/><path stroke="#ece5d6" stroke-width="5.4" d="M12 0v16M0 8h24"/><path stroke="#4fc3b4" stroke-width="3" d="M12 0v16M0 8h24"/>',pl:'<path fill="#ece5d6" d="M0 0h24v8H0z"/><path fill="#4fc3b4" d="M0 8h24v8H0z"/>',de:'<path fill="#121617" d="M0 0h24v5.4H0z"/><path fill="#4fc3b4" d="M0 5.3h24v5.4H0z"/><path fill="#b3b0a4" d="M0 10.6h24V16H0z"/>'},flag=k=>`<svg class="flag" viewBox="0 0 24 16" aria-hidden="true">${F[k]}</svg>`,root=document.documentElement,lb=$('#lb'),lm=$('#lm');
 const head=()=>{lb.innerHTML=flag(root.lang)+`<span>${root.lang.toUpperCase()}</span>`;lm.innerHTML=Object.entries(LANGS).map(([k,v])=>`<li role="none"><button role="menuitemradio" aria-checked="${k===root.lang}" data-k="${k}" lang="${k}">${flag(k)}${v}</button></li>`).join('')};head();
 // Each language has its own address, so a link opens in the language it was copied in.
 const setLang=(k,push)=>{root.lang=k;if(push&&LIVE)history.pushState(null,'',path(k));head();fill();seaNew()};
 addEventListener('popstate',()=>{if(LIVE){const m=location.pathname.slice(new URL(BASE).pathname.length).split('/')[0],k=TXT[m]?m:'en';if(k!==root.lang){setLang(k);if(dlg.open)draw(dlg.dataset.id)}}sync()});
 const open=o=>{lm.hidden=!o;lb.setAttribute('aria-expanded',o);if(o)$('[aria-checked=true]',lm).focus()};lb.onclick=()=>open(lm.hidden);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('.lg'))open(false)});
 $('.lg').onkeydown=e=>{const b=$$('button',lm),i=b.indexOf(document.activeElement);if(e.key==='Escape'&&!lm.hidden){open(false);lb.focus()}else if(!lm.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();b[(i+(e.key==='ArrowDown'?1:b.length-1))%b.length].focus()}};
 lm.onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(!k)return;open(false);lb.focus();if(k===root.lang)return;setLang(k,true);$$('.roll.go').forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)roll(e,900)})};
 // The new theme opens as a circle from the button.
 $('#tb').onclick=async()=>{const set=()=>{const l=root.dataset.theme!=='light';if(l)root.dataset.theme='light';else delete root.dataset.theme;store('theme',l?'light':'dark');SND.play('theme',l);$('#tb').setAttribute('aria-label',L().theme[+l]);ramp();land();sea()};if(RM||!document.startViewTransition){set();return}
  const r=$('#tb').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));const v=document.startViewTransition(set);v.finished.catch(()=>{});try{await v.ready;root.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${R}px at ${x}px ${y}px)`]},{duration:700,easing:'cubic-bezier(.4,0,.1,1)',pseudoElement:'::view-transition-new(root)'})}catch{}};}

// Sound: the button, the project page, the private project and the scroll position.
// The icon shows what can be heard, not what is planned. On touch screens the label appears for a moment after a tap.
{const sb=$('#sb');let tm;SND.watch(()=>{sb.setAttribute('aria-pressed',SND.heard);$('#sl').textContent=L().snd[SND.heard?2:1]});
 sb.onclick=()=>{SND.set(!SND.heard);sb.classList.add('say');clearTimeout(tm);tm=setTimeout(()=>sb.classList.remove('say'),1600)};
 new MutationObserver(()=>SND.play(dlg.open?'open':'close')).observe(dlg,{attributes:true,attributeFilter:['open']});
 new IntersectionObserver(e=>{if(e[0].isIntersecting)SND.play('sonar',0,2500)},{threshold:.5}).observe($('.sf'));
 addEventListener('scroll',()=>SND.depth(clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))),{passive:true})}

// Top bar: which side the ribbon is on, whether the big name is gone, and the current section.
{const R=document.documentElement,A=$$('#bar a'),bar=()=>{const y=scrollY+40,h=$('.hero').offsetHeight,c=$('#cv').offsetTop,g=Math.max(56,Math.min(150,innerWidth*.09));R.classList.toggle('past',scrollY>h*.62);R.classList.toggle('mid',y>h+g*.2&&y<c+g*.4);
  const now=scrollY+innerHeight*.45,k=now>c?2:now>h?1:0;A.forEach((a,i)=>i&&i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))};
 addEventListener('scroll',bar,{passive:true});new ResizeObserver(bar).observe($('#page'));
 A.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();$(a.hash).scrollIntoView({behavior:RM?'auto':'smooth'});history.replaceState(null,'',a.hash==='#top'?location.pathname+location.search:a.hash)}))}

// Background terrain: contour lines of the Owl Mountains elevation model.
const ground=(()=>{const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:true}),NX=400,NY=316;let U={},cnt=0,ok=false,sm=0;
 const VS=`attribute vec2 a;attribute vec2 d;uniform mat4 M;varying float h,s,z,q;void main(){float x=(a.x-200.)*.05,y=(a.y-158.)*.05;h=d.x;s=d.y;q=length(vec2(x/9.8,y/7.7));gl_Position=M*vec4(x,h*1.7,y,1.);z=gl_Position.w;}`;
 const FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;varying float h,s,z,q;uniform float L;uniform vec3 G,S,C1,C2,C3;float line(float v,float w){float f=fwidth(v);return (1.-smoothstep(w*.5,w*.5+1.,abs(fract(v-.5)-.5)/f))*smoothstep(.9,.35,f);}void main(){vec3 bg=G,c=bg+S*smoothstep(.45,.95,s);c=mix(c,C1,line(h*30.,.6)*.75);c=mix(c,C2,line(h*6.,1.)*.8);float g=abs(h-L)/fwidth(h);c=mix(c,C3,(1.-smoothstep(.6,1.8,g))*.62);float f=smoothstep(1.,.7,q)*smoothstep(15.,5.,z);gl_FragColor=vec4(mix(bg,c,f),1.);}`;
 const sub=(a,b)=>a.map((v,i)=>v-b[i]),crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 function mat(e,c,asp,fov){const f=1/Math.tan(fov/2),n=.05,F=60,z=nor(sub(e,c)),x=nor(crs([0,1,0],z)),y=crs(z,x),V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1],P=[f/asp,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=P[k*4+j]*V[i*4+k];o[i*4+j]=s}return o}
 async function setup(){const T=await load(TEX.terrain);if(!gl||!T||!gl.getExtension('OES_element_index_uint')||!gl.getExtension('OES_standard_derivatives'))return;const c=document.createElement('canvas');c.width=NX;c.height=NY;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(T,0,0,NX,NY);const p=g.getImageData(0,0,NX,NY).data;let Z=new Float32Array(NX*NY);for(let i=0;i<Z.length;i++)Z[i]=(p[i*4]*256+p[i*4+1])/65535;
  // Two smoothing passes keep the contour lines calm.
  for(let r=0;r<2;r++){const o=new Float32Array(Z);for(let y=1;y<NY-1;y++)for(let x=1;x<NX-1;x++){const i=y*NX+x;o[i]=(Z[i]*4+(Z[i-1]+Z[i+1]+Z[i-NX]+Z[i+NX])*2+Z[i-NX-1]+Z[i-NX+1]+Z[i+NX-1]+Z[i+NX+1])/16}Z=o}
  const v=new Float32Array(NX*NY*4);for(let y=0,i=0;y<NY;y++)for(let x=0;x<NX;x++,i++){const dx=(Z[y*NX+Math.min(NX-1,x+1)]-Z[y*NX+Math.max(0,x-1)])*17,dy=(Z[Math.min(NY-1,y+1)*NX+x]-Z[Math.max(0,y-1)*NX+x])*17;v.set([x,y,Z[i],clamp((dx*.62-dy*.35+.72)/Math.hypot(dx,dy,1))],i*4)}
  const ix=new Uint32Array((NX-1)*(NY-1)*6);for(let y=0;y<NY-1;y++)for(let x=0;x<NX-1;x++){const i=y*NX+x;ix.set([i,i+NX,i+1,i+1,i+NX,i+NX+1],cnt);cnt+=6}
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);['a','d'].forEach((n,i)=>{const l=gl.getAttribLocation(P,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,16,i*8)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ix,gl.STATIC_DRAW);['M','L','G','S','C1','C2','C3'].forEach(n=>U[n]=gl.getUniformLocation(P,n));gl.enable(gl.DEPTH_TEST);ok=true;land=()=>{tone();draw(last)};land()}
 const TONE={dark:{G:[.0706,.0863,.0902],S:[.035,.045,.045],C1:[.225,.262,.258],C2:[.33,.375,.365],C3:[.31,.765,.706]},light:{G:[.9255,.898,.8392],S:[-.045,-.045,-.05],C1:[.74,.725,.67],C2:[.6,.6,.56],C3:[.106,.541,.494]}};let last=0;
 function tone(){const t=TONE[document.documentElement.dataset.theme||'dark'];for(const n in t)gl.uniform3fv(U[n],t[n]);gl.clearColor(...t.G,1)}
 function draw(n){if(!ok)return;last=n;const d=Math.min(devicePixelRatio,1.5),w=innerWidth*d|0,h=innerHeight*d|0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);const max=document.documentElement.scrollHeight-innerHeight,goal=clamp(scrollY/max);sm=RM?goal:lerp(sm,goal,.05);
  // A slow quarter turn over the whole page, plus a barely visible drift.
  const a=-.5+sm*2.1+(RM?0:n*.000012),e=[Math.sin(a)*5.6,4.3,Math.cos(a)*5.6],c=[Math.sin(a+1.2)*.8,.1,Math.cos(a+1.2)*.8],asp=w/h;gl.clear(16640);gl.uniformMatrix4fv(U.M,false,mat(e,c,asp,asp<1?1.2:.85));gl.uniform1f(U.L,.12+sm*.6);gl.drawElements(gl.TRIANGLES,cnt,gl.UNSIGNED_INT,0)}
 let lt=0;if(RM){addEventListener('scroll',()=>draw(0),{passive:true});addEventListener('resize',()=>draw(0))}else(function k(n){if(n-lt>30&&!dlg.open&&scrollY>innerHeight*.3){lt=n;draw(n)}requestAnimationFrame(k)})(0);
 return setup()})();

// Loader: the name is focused out of raw echo, exactly where the real heading stands.
async function loader(ld){const [tl,tp]=$$('p span',ld),box=$('.box',ld);let got=0;const files=preload($$('.hero img'),p=>got=p);
 // A link to one project goes straight there, without the start screen.
 if(hashP()){ld.remove();route();ready=true;frame(0);if(!RM)requestAnimationFrame(frame);sync();if(SND.on)SND.arm();return}
 if(RM){await files;ld.remove();route();ready=true;frame(0);return}const sound=await SND.ready();
 try{await Promise.race([document.fonts.load('900 40px Urbanist'),wait(2500)])}catch{}
 scrollTo(0,0);const w=innerWidth,h=innerHeight,W=w<h?512:1024,H=512,sp=$$('.ht .l'),cs=getComputedStyle(sp[0]),R=sp.map(s=>{const r=document.createRange();r.selectNodeContents(s);return r.getBoundingClientRect()});
 const cv=$('canvas',ld),g=cv.getContext('2d'),buf=new Float32Array(W*H);cv.width=W;cv.height=H;const img=g.createImageData(W,H);
 const E=scene(W,H,w,h,k=>{k.font=`900 ${cs.fontSize} Urbanist`;k.letterSpacing=cs.letterSpacing;sp.forEach((s,i)=>{const m=k.measureText(s.textContent);k.fillText(s.textContent,R[i].left,R[i].top+(R[i].height-m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2+m.fontBoundingBoxAscent)})},.62,.62);
 const x0=Math.max(6,Math.min(...R.map(r=>r.left))-18),x1=Math.max(...R.map(r=>r.right))+22,y0=R[0].top+8,y1=R[1].bottom+4;Object.assign(box.style,{left:x0+'px',top:y0+'px',width:x1-x0+'px',height:y1-y0+'px'});
 // Sound needs one click. Until then the raw echo shimmers; after nine seconds the page opens in silence.
 if(SND.on&&!sound){const b=$('b',box),was=b.textContent,T=GATE[document.documentElement.lang]||GATE.en;b.textContent=T[0];tl.textContent=T[1];tp.innerHTML='<button id="qt"></button>';const q=$('#qt',ld),go=document.createElement('button');q.textContent=T[2];go.id='go';go.setAttribute('aria-label',T[0]);ld.prepend(go);ld.classList.add('wait');go.focus({preventScroll:true});let idle=true,lt=0;
  (function k(n){if(!idle)return;if(n-lt>60){lt=n;const w=.05+.04*Math.sin(n*.0013);E.focus(w,w*.5,buf);paint(g,img,buf,.95)}requestAnimationFrame(k)})(0);
  const how=await Promise.race([new Promise(r=>{go.onclick=()=>{SND.wake();r('go')};q.onclick=()=>r('quiet')}),wait(9000)]);idle=false;if(how==='quiet')SND.set(false);else if(how)await SND.ready();else SND.arm();
  go.remove();tp.textContent='0%';ld.classList.remove('wait');box.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(1.3)'}],{duration:320,easing:'ease-in'});await wait(120);b.textContent=was}
 const voice=SND.load();const t0=performance.now();let v=0;await new Promise(res=>(function k(n){const t=clamp((n-t0-250)/3000),e=t<.5?2*t*t:1-2*(1-t)*(1-t);v=Math.min(e,lerp(v,.25+got*.75,.3),1);if(got===1&&t===1)v=1;voice.set(v);E.focus(clamp(v*2),clamp(v*2-1),buf);paint(g,img,buf,lerp(1.9,1.05,v));tl.textContent=L().load[v<.03?0:v<.5?1:v<.985?2:3];tp.textContent=Math.round(v*100)+'%';v<1?requestAnimationFrame(k):res()})(t0));
 // The frame locks on the name, then travels into the city.
 voice.hit();box.animate([{opacity:0,transform:'scale(1.35)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.1,1)',fill:'forwards'});await wait(900);
 route();Object.assign(B,{x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0});ready=true;requestAnimationFrame(frame);box.remove();await ld.animate([{opacity:1},{opacity:0}],{duration:650,easing:'ease-out',fill:'forwards'}).finished;ld.remove()}loader($('#ld'));
}
