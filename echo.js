// Radar focusing maths shared by the pages that turn raw echo into an image.
// Radix-2 FFT over a strided line, so rows and columns share one routine.
const plans={};function plan(n){return plans[n]??=(()=>{const r=new Uint16Array(n),c=new Float32Array(n/2),s=new Float32Array(n/2),b=Math.log2(n);for(let i=0;i<n;i++){let x=i,y=0;for(let k=0;k<b;k++){y=y<<1|x&1;x>>=1}r[i]=y}for(let i=0;i<n/2;i++){c[i]=Math.cos(2*Math.PI*i/n);s[i]=Math.sin(2*Math.PI*i/n)}return{r,c,s,a:new Float32Array(n),b:new Float32Array(n)}})()}
function fft(re,im,off,st,n,inv){const P=plan(n),a=P.a,b=P.b,sg=inv?1:-1,k=inv?1/n:1;for(let i=0;i<n;i++){const j=off+P.r[i]*st;a[i]=re[j];b[i]=im[j]}
 for(let L=2;L<=n;L*=2){const h=L/2,q=n/L;for(let i=0;i<n;i+=L)for(let j=0;j<h;j++){const w=P.c[j*q],v=sg*P.s[j*q],u=i+j,t=u+h,x=a[t]*w-b[t]*v,y=a[t]*v+b[t]*w;a[t]=a[u]-x;b[t]=b[u]-y;a[u]+=x;b[u]+=y}}
 for(let i=0;i<n;i++){const j=off+i*st;re[j]=a[i]*k;im[j]=b[i]*k}}
// A scene seen by a radar: each axis is smeared by a chirp (quadratic phase in frequency).
// Matched filtering removes that phase. range = 0..1 and azimuth = 0..1 say how much is removed.
class Echo{constructor(img,W,H,kr,ka){this.W=W;this.H=H;this.kr=kr;this.ka=ka;const N=W*H;this.R=new Float32Array(N);this.I=new Float32Array(N);for(let i=0;i<N;i++){const f=Math.random()*6.283*.16;this.R[i]=img[i]*Math.cos(f);this.I[i]=img[i]*Math.sin(f)}
  for(let y=0;y<H;y++)fft(this.R,this.I,y*W,1,W,false);for(let x=0;x<W;x++)fft(this.R,this.I,x,W,H,false);this.r=new Float32Array(N);this.i=new Float32Array(N)}
 focus(range,az,out){const{W,H,R,I,r,i}=this,px=new Float32Array(W),py=new Float32Array(H);for(let x=0;x<W;x++){const f=(x<W/2?x:x-W)/W;px[x]=Math.PI*this.kr*(1-range)*f*f*W}for(let y=0;y<H;y++){const f=(y<H/2?y:y-H)/H;py[y]=Math.PI*this.ka*(1-az)*f*f*H}
  for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const p=px[x]+py[y],c=Math.cos(p),s=Math.sin(p);r[k]=R[k]*c-I[k]*s;i[k]=R[k]*s+I[k]*c}
  for(let x=0;x<W;x++)fft(r,i,x,W,H,true);for(let y=0;y<H;y++)fft(r,i,y*W,1,W,true);for(let k=0;k<W*H;k++)out[k]=Math.hypot(r[k],i[k]);return out}}
