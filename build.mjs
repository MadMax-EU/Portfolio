// Writes the static pages: / in English, /pl/ and /de/. Run "node build.mjs" after every change to the texts.
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import{fileURLToPath}from'node:url';
const D=path.dirname(fileURLToPath(import.meta.url)),rd=f=>fs.readFileSync(path.join(D,f),'utf8'),SITE='https://wiktorbuczak.eu/';
const c={};vm.createContext(c);vm.runInContext(rd('projects.js')+rd('i18n.js')+';globalThis.X={TXT,PUB,cardHTML,projectHTML,pic,esc,href:f=>{HREF=f}}',c);
const{TXT,PUB,cardHTML,projectHTML,pic,esc,href}=c.X,tpl=rd('template.html'),dirOf=(l,id)=>(l==='en'?'':l+'/')+(id?id+'/':''),url=(l,id)=>SITE+dirOf(l,id),langs=Object.keys(TXT);
const LOC={en:'en_GB',pl:'pl_PL',de:'de_DE'},item=x=>`<li><b>${esc(x[0])}</b><span>${esc(x[1])}</span></li>`;
const alts=id=>langs.map(l=>`<link rel="alternate" hreflang="${l}" href="${url(l,id)}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${url('en',id)}">`;
// The home page of each language, then one page per project. A project page is the same page with that project open.
for(const l of langs)for(const id of['',...PUB.map(p=>p.id)]){const t=TXT[l],b='/',P=PUB.map(p=>({...p,...t.p?.[p.id]})),n=P.length,cur=P.findIndex(p=>p.id===id),title=id?P[cur].title+', Wiktor Buczak':t.title,desc=id?P[cur].lead:t.desc,og=`${SITE}img/og${id?'-'+id:''}${l==='en'?'':'-'+l}.jpg`;href(i=>b+dirOf(l,i));
 const art=i=>projectHTML(P[i],{b,ui:t.ui,prev:P[(i+n-1)%n],next:P[(i+1)%n]});
 const person={'@context':'https://schema.org','@type':'Person',name:'Wiktor Buczak',url:SITE,description:t.lead,email:'mailto:wb@wiktorbuczak.eu',sameAs:['https://www.linkedin.com/in/wiktor-buczak'],affiliation:{'@type':'CollegeOrUniversity',name:'Polish Air Force University'},knowsLanguage:['pl','en','de'],knowsAbout:['Synthetic aperture radar','SAR interferometry','Remote sensing','Change detection','GNSS']};
 const v={lang:l,base:b,lead:esc(t.lead),seaP:esc(t.seaP),seaTag:esc(t.seaTag),cvP:esc(t.cvP),cvf:t.cvf,free:esc(t.free),'ui.cv':esc(t.ui.cv),
  head:`<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">\n<link rel="canonical" href="${url(l,id)}">${alts(id)}\n<meta property="og:type" content="website"><meta property="og:url" content="${url(l,id)}"><meta property="og:locale" content="${LOC[l]}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">\n<link rel="icon" href="${b}favicon.ico" sizes="32x32"><link rel="icon" href="${b}icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="${b}apple-touch-icon.png">\n<script type="application/ld+json">${JSON.stringify(person).replace(/</g,'\\u003c')}</script>`,
  // Without scripts the start screen and the controls go away and the full project texts open at the end of the page.
  noscript:'<noscript><style>#ld,#ctl,#gl,#nz,#bx{display:none!important}#full{display:block!important;background:var(--bg)}.fr img{filter:none!important}.p .box{inset:0!important;opacity:1!important}'+(id?'.hero,main{display:none!important}':'')+'</style></noscript>',
  hero:pic(b,'praga-g',t.hero,' class="im"')+pic(b,'praga-c','',' class="im" id="hc"'),
  cards:P.map(p=>cardHTML(p,b,t.tag[p.id])).join('\n'),skills:t.skills.map(item).join(''),exp:t.exp.map(item).join(''),
  full:`<noscript><p class="d-in">${langs.filter(k=>k!==l).map(k=>`<a href="${b}${dirOf(k,id)}" hreflang="${k}">${{en:'English',pl:'Polski',de:'Deutsch'}[k]}</a>`).join(' · ')}${id?` · <a href="${b}${dirOf(l)}">Wiktor Buczak</a>`:''}</p></noscript>\n`+(id?art(cur):P.map((p,i)=>art(i)).join('\n'))};
 for(const k of['nav','work','sea','cv','h'])t[k].forEach((x,i)=>v[k+'.'+i]=esc(x));
 const out=tpl.replace(/\{\{([\w.]+)\}\}/g,(m,k)=>{if(!(k in v))throw Error('No text for '+m);return v[k]}),dir=path.join(D,dirOf(l,id));
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),out)}
const x=['',...PUB.map(p=>p.id)].flatMap(id=>langs.map(l=>`<url><loc>${url(l,id)}</loc>${langs.map(k=>`<xhtml:link rel="alternate" hreflang="${k}" href="${url(k,id)}"/>`).join('')}</url>`)).join('');
fs.writeFileSync(path.join(D,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${x}</urlset>\n`);
console.log('Built',langs.join(', '));
