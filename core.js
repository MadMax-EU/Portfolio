// One list of projects feeds the page. Adding a project = adding one entry here.
const PROJECTS=[
{id:'csi',title:'SAR Video',img:'praga-c.jpg',line:'Prague seen by radar, where colour tells you when.',
 lead:'A radar satellite stared at Prague for 15.5 seconds. I split that look into early, middle and late, and painted them red, green and blue. Grey things shone all the time. Coloured things flashed for a moment.',
 cmp:['praga-g.jpg','praga-c.jpg'],cap:'Drag to compare the plain radar image with the colour one. Contains Umbra Open Data, CC BY 4.0.',
 facts:[['22.5 GB','in a single radar scene'],['15.5 s','of looking at one city'],['7.7 cm','azimuth resolution']],
 phys:'In complex radar data, azimuth frequency is time. Cutting the Doppler spectrum into three windows and inverting each one gives three images of the same city from three moments of the pass. A target moving towards the radar at speed v_r also lands in the wrong place:',
 fx:'Δy = R · v_r / V',file:'subaperture.py',
 code:`def rgb_bands(overlap=0.0, window="hann"):
    """Three sub-apertures: early (R), middle (G), late (B)."""
    w = min(1.0, (1.0 + overlap) / 3.0)
    cs = [w/2, 0.5, 1 - w/2] if overlap > 0 else [1/6, 0.5, 5/6]
    return [Band(c, w, window, l) for c, l in zip(cs, "RGB")]

def band_image(self, spec, band):
    """Complex sub-aperture image for one band."""
    w = xp.asarray(self.band_window(spec.shape[1], band))
    return xp.fft.ifft(
        xp.fft.ifftshift(spec * w[None, :], axes=1), axis=1)`},
{id:'insar',title:'Earthquake Fringes',img:'insar.jpg',line:'How far Turkey moved, read from the phase of a radar wave.',
 lead:'On 6 February 2023 two earthquakes tore the ground in southern Turkey. I compared radar passes from before and after. Each full cycle of colour is 2.77 cm of ground movement towards or away from the satellite.',
 one:'insar.jpg',cap:'Wrapped phase, descending track 21, 29 January to 10 February 2023. Contains modified Copernicus Sentinel data 2023, processed by ASF HyP3.',
 facts:[['573','interferograms in the study'],['1.6 m','largest east to west jump across the fault'],['2.77 cm','of motion in one colour cycle']],
 phys:'The satellite measures distance as a fraction of its 5.55 cm wave. Subtract the phase of two passes, remove orbit and terrain, and what is left is motion along the line of sight. Two opposite orbits then separate east–west from vertical.',
 fx:'d = − λ · Δφ / 4π',file:'turkey_analysis.py',
 code:`def decompose(D):
    A = []
    for trk in TRACKS:
        th, ph = D[trk]["theta"], D[trk]["phi"]
        eE = np.cos(th) * np.cos(ph)
        eU = np.sin(th)
        A.append((eE, eU, D[trk]["los_ref"]))
    (a1, b1, d1), (a2, b2, d2) = A
    det = a1 * b2 - a2 * b1
    ew = (d1 * b2 - d2 * b1) / det
    up = (a1 * d2 - a2 * d1) / det
    return ew.astype("float32"), up.astype("float32")`},
{id:'flood',title:'Flood From Orbit',img:'flood-rgb.jpg',line:'The 2024 Odra flood, mapped straight through the clouds.',
 lead:'In September 2024 clouds hid the flood from ordinary satellites. Radar sees through them. Calm water reflects the pulse away and turns black, so the flooded fields around Oława draw themselves.',
 cmp:['flood-0.jpg','flood-1.jpg'],cap:'Drag from 6 September to 18 September 2024. Contains modified Copernicus Sentinel data 2024.',
 facts:[['47.7 km²','under water on 18 September'],['5','radar scenes, 12 days apart'],['10 m','map grid']],
 phys:'Rough land scatters the radar pulse in all directions, about −8 to −12 dB. A flat water surface acts like a mirror and drops to −20 dB or less. A pixel counts as flooded only when it got darker, ended up dark enough, and was not water before.',
 fx:'Δσ⁰ < −3 dB  and  σ⁰ < −18.4 dB',file:'p3_composites.py',
 code:`diff = VV[d2] - VV[d1]
DIFF_THR = -3.0
flood = (valid & (diff < DIFF_THR) & (VV[d2] < water_thr)
         & ~perm_water & (np.nan_to_num(LS) == 0))
flood = ndimage.binary_opening(flood, iterations=1)
lab, n = ndimage.label(flood)
sizes = ndimage.sum(flood, lab, range(1, n + 1))
flood = np.isin(lab, np.where(sizes >= 50)[0] + 1)  # >= 0.5 ha`},
{id:'fly',title:'3D Flyover',img:'fly.jpg',line:'Radar brightness draped over the Owl Mountains.',
 lead:'Two satellites passed over the Owl Mountains in opposite directions. I laid both radar images on a terrain model and flew a camera around them in a seamless loop.',
 vid:'fly.mp4',cap:'Vertical exaggeration ×3. Contains modified Copernicus Sentinel data 2026, processed by ASF HyP3. Terrain: Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018.',
 facts:[['36 × 29 km','of real terrain'],['2','opposite orbits'],['221–1060 m','elevation range']],
 phys:'The colour is backscatter in decibels, not a photograph. Terrain correction removes most slope effects, so the difference between the orbits is subtle. Shape comes from the elevation model, with light added by a hillshade.',
 fx:'h = sin α · cos s + cos α · sin s · cos(φ − a)',file:'render_lib.py',
 code:`def hillshade(z, dx, z_exag=1.0, azimuth=315.0, altitude=40.0):
    zz = z.astype(np.float64) * z_exag
    gy, gx = np.gradient(zz, dx)
    dz_dx, dz_dn = gx, -gy
    slope = np.arctan(np.hypot(dz_dx, dz_dn))
    aspect = np.arctan2(dz_dx, dz_dn)
    az, alt = math.radians(azimuth), math.radians(altitude)
    hs = (math.sin(alt) * np.cos(slope) + math.cos(alt)
          * np.sin(slope) * np.cos(az - aspect + math.pi))
    return np.clip(hs, 0.0, 1.0).astype(np.float32)`},
{id:'rda',title:'Radar From Scratch',img:'rda.jpg',line:'Raw echoes in, sharp image out, every step my own.',
 lead:'Raw radar data looks like noise. I wrote a simulator that creates it and a processor that turns it back into sharp points, then measured how close the result comes to theory.',
 vid:'rda.mp4',cap:'The X-band run, from raw echoes to a focused scene. Fully simulated data.',
 facts:[['1.33 m','measured range resolution'],['1.33 m','what theory predicts'],['2','radar bands, C and X']],
 phys:'The radar sends a long chirp. Correlating the echo with a copy of that chirp squeezes it into a sharp peak whose width depends only on bandwidth. With 100 MHz the limit is 1.33 m. The same trick along the flight path uses Doppler.',
 fx:'ρ = 0.886 · c / 2B',file:'rda.py',
 code:`def azimuth_compress(cfg, S_rcmc, R, f_eta, f_dc, win="rect"):
    H = azimuth_filter(cfg, R, f_eta, f_dc, win)
    return sfft.ifft(S_rcmc * H, axis=0).astype(np.complex64)

# inside azimuth_filter
D  = cfg.D(f_eta)
Dc = float(cfg.D(f_dc))
phase = (4 * np.pi * cfg.f0 / C_LIGHT * R[None, :]
         * (D[:, None] - Dc)
         + 2 * np.pi * f_eta[:, None] * cfg.eta_shift)
return (W[:, None] * np.exp(1j * phase)).astype(np.complex64)`},
{id:'air',title:'Airport Changes',img:'air.jpg',line:'What moved at a passenger terminal between passes.',
 lead:'Four radar images of the same civil terminal, taken between February and August 2024. The pipeline lines them up to a fraction of a pixel and marks what appeared and what left.',
 one:'air.jpg',cap:'Passenger terminal only. Contains Umbra Open Data, CC BY 4.0. Boxes are candidates for an analyst to verify.',
 facts:[['50 cm','image resolution'],['4','dates in 2024'],['6 dB','smallest change that counts']],
 phys:'Speckle multiplies the signal, so differences are measured as ratios. In decibels a stable surface sits at zero, an arrival is positive and a departure negative.',
 fx:'LR = 10 · log₁₀(I₂ / I₁)',file:'change.py',
 code:`def log_ratio(i1, i2, eps=1.0):
    """10*log10(I2/I1) in dB"""
    return (10.0 * np.log10((i2 + eps) / (i1 + eps))).astype(np.float32)

v = lr[np.isfinite(lr)][::16]
sigma = 1.4826 * np.median(np.abs(v - np.median(v)))
thr = max(thr_db, k_mad * sigma)
bright = brightest_db > floor_db`},
{id:'mar',title:'Maritime defence',private:true,line:'Commercial project. Shown in person only.'}];
const PUB=PROJECTS.filter(p=>!p.private),DV=PROJECTS.find(p=>p.private);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,FINE=matchMedia('(hover:hover) and (pointer:fine)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const tween=(ms,f)=>new Promise(res=>{if(RM){f(1);return res()}const t0=performance.now();(function k(n){const t=clamp((n-t0)/ms);f(t);t<1?requestAnimationFrame(k):res()})(t0)});
function load(src){return new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
// Real loading progress: counts finished images. Never waits longer than 6 s.
async function preload(list,on){let n=0;on(0);const all=Promise.all(list.map(s=>load('img/'+s).then(()=>on(++n/list.length))));await Promise.race([all,wait(6000)]);on(1)}
// Letters roll through random glyphs before they settle.
function shuffle(el,ms=800,set='ABCDEFGHKLMNPRSTUVXYZ0123456789/+·'){const s=el.dataset.t??=el.textContent;if(RM)return Promise.resolve();
 return tween(ms,t=>{let o='';for(let i=0;i<s.length;i++)o+=s[i]===' '||t*1.35-i/s.length*.35>=1-.0001||t>=1?s[i]:t*1.35<i/s.length*.35?'\u00a0':set[Math.random()*set.length|0];el.textContent=o})}
const seen=(els,f,o={threshold:.25})=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);f(e.target)}}),o);els.forEach(e=>io.observe(e))};
const dlg=document.createElement('dialog');
// A page with several languages replaces these two.
let UI={close:'Close',phys:'The physics',code:'The code',cmp:'Compare the two images'},tr=p=>p;
function openProject(id){const q=PROJECTS.find(x=>x.id===id);if(!q||q.private)return;const p=tr(q);
 const media=p.cmp?`<div class="cmp"><img src="img/${p.cmp[0]}" alt=""><img src="img/${p.cmp[1]}" alt="${esc(p.title)}"><input id="cmp-${id}" type="range" min="0" max="100" value="50" aria-label="${esc(UI.cmp)}"></div>`:p.vid?`<video src="img/${p.vid}" ${RM?'controls':'autoplay'} muted loop playsinline aria-label="${esc(p.title)}"></video>`:`<img class="fit" src="img/${p.one}" alt="${esc(p.title)}">`;
 dlg.innerHTML=`<button class="d-x">${esc(UI.close)}</button><article class="d-in"><h2>${esc(p.title)}</h2><p class="d-lead">${esc(p.lead)}</p><div class="d-m">${media}</div><p class="d-cap">${esc(p.cap)}</p><dl class="d-f">${p.facts.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl><div class="d-c"><section><h3>${esc(UI.phys)}</h3><p>${esc(p.phys)}</p><div class="fx">${esc(p.fx)}</div></section><section><h3>${esc(UI.code)}<small>${p.file}</small></h3><pre tabindex="0">${esc(p.code)}</pre></section></div></article>`;
 dlg.setAttribute('aria-label',p.title);dlg.showModal();dlg.scrollTop=0;document.documentElement.style.overflow='hidden';
 const h=$('h2',dlg);shuffle(h,600);$('.d-x',dlg).onclick=()=>dlg.close();const r=$('.cmp input',dlg);
 if(r){const c=$('.cmp',dlg),set=v=>c.style.setProperty('--p',v+'%');r.oninput=()=>set(r.value);if(!RM)tween(1400,t=>{const v=50+38*Math.sin(t*Math.PI*2)*(1-t);r.value=v;set(v)})}}
dlg.addEventListener('close',()=>{if(dlg.open)return;document.documentElement.style.overflow='';dlg.innerHTML=''});
addEventListener('DOMContentLoaded',()=>{document.body.append(dlg);document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openProject(b.dataset.open)})});
