// One list of projects feeds the page. Adding a project = adding one entry here.
const PROJECTS=[
{id:'csi',title:'SAR Video',img:'praga-c',line:'Prague seen by radar, where colour tells you when.',
 lead:'A radar satellite stared at Prague for 15.5 seconds. I split that look into early, middle and late, and painted them red, green and blue. Grey things shone all the time. Coloured things flashed for a moment.',

 mine:"Python pipeline: reading the complex data, splitting the Doppler spectrum, balancing the colours and rendering the film. Tested on a simulated scene with moving and vibrating targets.",note:"Colour alone does not prove that something moved. In a city most of it comes from roofs and walls that reflect the radar in one direction only.",m:[{alt:"Radar film in two parts. On the left all of Prague with the bend of the Vltava, on the right Charles Bridge. Red, green and blue spots light up and fade as the satellite flies past.",cap:"Left: the whole city. Right: Charles Bridge. The film runs through the 15.5 seconds of the pass and back again."},{alt:"Radar image of central Prague, first in grey, then with red, green and blue marking the early, middle and late part of the pass.",cap:"Drag to compare the plain radar image with the colour one. Contains Umbra Open Data, CC BY 4.0."}],media:[{vid:'praga.mp4',poster:'praga-v'},{cmp:['praga-g','praga-c']}],tools:"Python, NumPy, CuPy, sarpy, OpenCV",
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
{id:'insar',title:'Earthquake Fringes',img:'insar',line:'How far Turkey moved, read from the phase of a radar wave.',
 lead:'On 6 February 2023 two earthquakes tore the ground in southern Turkey. I compared radar passes from before and after. Each full cycle of colour is 2.77 cm of ground movement towards or away from the satellite.',

 mine:"Choice of image pairs, joining the frames into one map, setting the reference, and splitting the motion into east–west and vertical. The interferograms and phase unwrapping come from the HyP3 service. The project also covers the Żelazny Most tailings dam in Poland, with 567 interferograms from one year.",note:"1.6 m is not the full slip. Right at the fault the phase is unreadable, so I compare the ground 3 to 15 km away on both sides. Studies based on satellite images put the largest offsets at the fault itself at 7.5 m for the first earthquake and 8.7 m for the second. The reference I chose adds an uncertainty of 10 to 20 cm.",m:[{alt:"Interferogram of southern Turkey. Bands of colour crowd together towards the fault and break up into noise along it.",cap:"Wrapped phase, descending track 21, 29 January to 10 February 2023. Contains modified Copernicus Sentinel data 2023, processed by ASF HyP3."}],media:[{img:'insar',size:[1250,920]}],tools:"ASF HyP3, Python, NumPy, rasterio, matplotlib",
 facts:[['6','interferograms from two flight directions'],['≈ 1.6 m','east–west offset near Pazarcık, measured 3⁠–⁠15 km from the fault'],['2.77 cm','of motion in one colour cycle']],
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
{id:'flood',title:'Flood From Orbit',img:'flood-rgb',line:'The 2024 Odra flood, mapped by radar.',
 lead:'In September 2024 the Odra flooded the fields around Oława. Radar works at night and through cloud, so it does not have to wait for clear skies. Calm water reflects the pulse away and turns black, so the flooded fields draw themselves.',

 mine:"Choice of satellite track, flood detection, threshold selection from the histogram, and the maps. Calibration and terrain correction were done in ESA SNAP, run by a script.",note:"47.7 km² is a cautious minimum. Flooded forest and built-up areas do not turn dark, so they are missing here. I compared the result with the Copernicus emergency map of the same day in the area both maps cover: it confirms 95% of the water I marked, but shows more than twice as much flooding in total.",m:[{alt:"Radar image of the Odra valley near Oława, first on 6 September 2024 with the river in its bed, then on 18 September with wide black areas of water on the fields.",cap:"Drag from 6 September to 18 September 2024. Contains modified Copernicus Sentinel data 2024."}],media:[{cmp:['flood-0','flood-1']}],tools:"ESA SNAP, Python, rasterio, SciPy",
 facts:[['47.7 km²','of open water on 18 September, at the least'],['5','radar scenes, 12 days apart'],['10 m','map grid']],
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
{id:'fly',title:'3D Flyover',img:'fly',line:'Radar brightness draped over the Owl Mountains.',
 lead:'Two satellites passed over the Owl Mountains in opposite directions. I laid both radar images on a terrain model and flew a camera around them in a seamless loop.',

 mine:"Choice of dry days for both passes, putting the images and the terrain on one grid, and the program that draws the relief and moves the camera. The terrain-corrected radar images come from the HyP3 service.",m:[{alt:"Flight around a round block of terrain, the Owl Mountains, with radar brightness shown in shades of orange.",cap:"Vertical exaggeration ×3. Sentinel-1C on 30 September and Sentinel-1D on 2 October 2026. Contains modified Copernicus Sentinel data 2026, processed by ASF HyP3. Terrain: Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018."}],media:[{vid:'fly.mp4',poster:'fly'}],tools:"ASF HyP3, Python, PyVista, rasterio",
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
{id:'rda',title:'Radar From Scratch',img:'rda',line:'Raw echoes in, sharp image out, every step my own.',
 lead:'Raw radar data looks like noise. I wrote a simulator that creates it and a processor that turns it back into sharp points, then measured how close the result comes to theory.',

 mine:"Simulator, processor and a tool that measures how sharp the result is. The algorithm follows the textbook by Cumming and Wong.",note:"The scene holds only single points, with no terrain and no errors in the flight path. Real data is harder. The resolution is measured without a smoothing window; the film uses a Hamming window, which blurs the points a little.",m:[{alt:"Animation: a noisy field of raw radar echoes gathers step by step into a few sharp bright points.",cap:"The X-band run, from raw echoes to a focused scene. Fully simulated data."}],media:[{vid:'rda.mp4',poster:'rda'}],tools:"Python, NumPy, SciPy",
 facts:[['1.33 m','slant range resolution, exactly as theory predicts'],['1.59 m','azimuth resolution, theory says 1.60 m'],['2','radar bands, C and X']],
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
{id:'air',title:'Airport Changes',img:'air',line:'What moved at a passenger terminal between passes.',
 lead:'Four radar images of the same civil terminal, taken between February and August 2024. The program lines them up to a fraction of a pixel, measures what changed and marks the objects that were not there every time.',

 mine:"The whole processing chain: picking matching scenes from the open Umbra catalogue, aligning them, reducing the noise, measuring the change and finding the objects.",note:"The boxes are candidates that an analyst still has to check. One aircraft can break up into several bright parts, and four dates show separate moments, not a trend.",m:[{alt:"Radar image of a passenger terminal with two piers, on 17 February and on 23 August 2024. The buildings stay the same, the bright shapes on the apron change.",cap:"Drag from 17 February to 23 August 2024."},{alt:"The same terminal on 23 August 2024, with orange boxes around objects the size of an aircraft and thin blue boxes around smaller ones.",cap:"Objects the program found on 23 August 2024. Passenger terminal only. Contains Umbra Open Data, CC BY 4.0.",key:["Aircraft-sized object", "Vehicle or ground equipment"]}],media:[{cmp:['air-0','air-1']},{img:'air',size:[1500,1000]}],tools:"Python, scikit-image, SciPy, rasterio",
 facts:[['50 cm','image resolution'],['4','dates in 2024'],['6 dB','lowest threshold for a change']],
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

const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
// The build script and the page share the two renderers below, so the static text and the live text cannot drift apart.
const AVIF=true;
const pic=(b,n,alt,o='')=>`<picture>${AVIF?`<source type="image/avif" srcset="${b}img/${n}.avif">`:''}<img src="${b}img/${n}.jpg" alt="${esc(alt)}"${o}></picture>`;
// The address of a project: #id by default; the live site and the build use real folders.
let HREF=id=>'#'+id;
const ICON='<svg viewBox="0 0 12 12" aria-hidden="true"><path class="pl" d="M2.5 1v10l8-5z"/><path class="pa" d="M2 1h3v10H2zM7 1h3v10H7z"/></svg>',mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const LAZY=' loading="lazy" decoding="async"';
const cardHTML=(p,b,tag)=>`<a class="p" href="${HREF(p.id)}" data-open="${p.id}" aria-label="${esc(p.title+'. '+p.line)}"><span class="box"><i></i><i></i><i></i><i></i><b>${p.media.some(m=>m.vid)?ICON:''}<span>${esc(tag)}</span></b></span><span class="fr">${pic(b,p.img,p.m.at(-1).alt,LAZY)}</span><span class="tx"><strong class="roll">${esc(p.title)}</strong><em>${esc(p.line)}</em></span></a>`;
function mediaHTML(p,b,ui,live,still){return p.media.map((m,i)=>{const t=p.m[i],box=m.cmp?`<div class="cmp">${pic(b,m.cmp[0],t.alt,LAZY)}${pic(b,m.cmp[1],'',LAZY+' class="top"')}<input type="range" min="0" max="100" value="50" aria-label="${esc(ui.cmp)}"></div>`
 :m.vid?`<video src="${b}img/${m.vid}" poster="${b}img/${m.poster}.jpg" ${live?still?'preload="metadata"':'autoplay':'controls preload="none"'} muted loop playsinline aria-label="${esc(t.alt)}"></video>`+(live?`<b class="vt">${ICON}${esc(ui.film[0])}</b><div class="vb"><button type="button">${ICON}</button><input type="range" min="0" max="1" step="any" value="0" aria-label="${esc(ui.film[3])}"><span></span></div>`:''):pic(b,m.img,t.alt,` class="fit" width="${m.size[0]}" height="${m.size[1]}"`+LAZY);
 const key=t.key?`<ul class="d-k">${t.key.map((k,j)=>`<li class="k${j}">${esc(k)}</li>`).join('')}</ul>`:'';return `<div class="d-m">${box}</div>${key}<p class="d-cap">${esc(t.cap)}</p>`}).join('')}
// o: base path, interface texts, neighbours, live page or static copy, reduced motion
const vr=s=>esc(s).replace(/\bv_r\b/g,'v<sub>r</sub>');
const projectHTML=(p,{b,ui,prev,next,live,still})=>`<article class="d-in"${live?'':` id="${p.id}"`}><h2>${esc(p.title)}</h2><p class="d-lead">${esc(p.lead)}</p>${mediaHTML(p,b,ui,live,still)}<dl class="d-f">${p.facts.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('')}</dl><div class="d-c d-w"><section><h3>${esc(ui.mine)}</h3><p>${esc(p.mine)}</p><p class="d-t"><b>${esc(ui.tools)}:</b> ${esc(p.tools)}</p></section>${p.note?`<section><h3>${esc(ui.note)}</h3><p>${esc(p.note)}</p></section>`:''}</div><div class="d-c"><section><h3>${esc(ui.phys)}</h3><p>${vr(p.phys)}</p><div class="fx">${vr(p.fx)}</div></section><section><h3>${esc(ui.code)}<small>${p.file}</small></h3><pre tabindex="0">${esc(p.code)}</pre></section></div>${prev?`<nav class="d-n" aria-label="${esc(ui.prev+' / '+ui.next)}"><a href="${HREF(prev.id)}" data-open="${prev.id}"><span>${esc(ui.prev)}</span><b>${esc(prev.title)}</b></a><a href="${HREF(next.id)}" data-open="${next.id}"><span>${esc(ui.next)}</span><b>${esc(next.title)}</b></a></nav>`:''}</article>`;
