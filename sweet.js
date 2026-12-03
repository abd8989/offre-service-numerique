'use strict';
const $=id=>document.getElementById(id);
const file=(type,band='rgb')=>'assets/'+(band==='rgb'?'sweet_urban_V6_':'sweet_urban_'+band+'_')+type+'_optix_reference_oblique_production.webp';
let labBand='rgb', demoBand='rgb';
const bandRenders={rgb:window.SWEET_FOG_LAB_V6||{}};
const bandPhases={rgb:window.SWEET_FOG_PHASES||{}};
const nmOf=band=>band==='rgb'?550:Number(band.slice(3));
const nirLoads=new Map();
function loadNirRegistry(band){
  if(band==='rgb')return Promise.resolve();
  if(!/^nir\d{3,4}$/.test(band)||nmOf(band)<800||nmOf(band)>1700)return Promise.reject(new Error('Invalid wavelength'));
  if(!nirLoads.has(band)){nirLoads.set(band,new Promise(resolve=>{const el=document.createElement('script');el.src='assets/foglab-'+band+'-data.js';const done=()=>{bandRenders[band]=window['SWEET_FOG_LAB_'+band.toUpperCase()]||{};bandPhases[band]=window['SWEET_FOG_PHASES_'+band.toUpperCase()]||{};resolve();};el.onload=done;el.onerror=done;document.head.append(el);}));}
  return nirLoads.get(band);
}
const nirNote=band=>siteText(
  `Proche infrarouge · ${nmOf(band)} nm — même scène, propriétés optiques recalculées.`,
  `Near infrared · ${nmOf(band)} nm — same scene, recalculated optical properties.`);
function setNirContext(kind,band){
  const context=$(kind+'-nir-context');
  if(context) context.hidden=band==='rgb';
  $(kind+'-spectral-note').textContent=band==='rgb'?rgbNote():nirNote(band);
}
const rgbNote=()=>siteText('RGB : propriétés optiques du brouillard à 550 nm.','RGB: fog optical properties at 550 nm.');
const c=$('compare'),x=$('x'),y=$('y');
function set(a,b){x.value=Math.max(0,Math.min(100,a));y.value=Math.max(0,Math.min(100,b));c.style.setProperty('--x',x.value+'%');c.style.setProperty('--y',y.value+'%');}
function move(e){const r=c.getBoundingClientRect();set((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);}
let active=null;c.addEventListener('pointerdown',e=>{if(active!==null||e.button!==0)return;active=e.pointerId;c.setPointerCapture(active);move(e);});c.addEventListener('pointermove',e=>{if(e.pointerId===active)move(e);});for(const name of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(name,e=>{if(e.pointerId===active)active=null;});
for(const el of [x,y])el.addEventListener('input',()=>set(+x.value,+y.value));
// Use only the current V6 lighting campaign. All curves derive from the provided registry.
let renders=bandRenders.rgb, phases=bandPhases.rgb;
const labels={pavin_big:siteText('PAVIN – gouttes plus grosses','PAVIN – larger droplets'),pavin_small:siteText('PAVIN – gouttes plus fines','PAVIN – smaller droplets'),sf79_radiation4:siteText('Brouillard radiatif – gouttes fines','Radiation fog – small droplets'),sf79_radiation3:siteText('Brouillard radiatif – gouttes moyennes','Radiation fog – medium droplets'),sf79_advection1:siteText('Brouillard d’advection – grosses gouttes','Advection fog – large droplets')};
const keys=Object.keys(labels), NS='http://www.w3.org/2000/svg';
const fmt=(n,d=2)=>Number.isFinite(n)?n.toLocaleString(siteLocale,{maximumFractionDigits:d}):'—';
function svg(el,tag,attrs={},label){const node=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(label!==undefined)node.textContent=label;el.append(node);return node;}
function text(el,x,y,label,extra={}){return svg(el,'text',{x,y,...extra},label);}
function unavailable(el,message){el.replaceChildren();text(el,210,110,message,{'text-anchor':'middle',class:'plot-empty'});}
const validList=a=>Array.isArray(a)&&a.length>1&&a.every(Number.isFinite);
const increasing=a=>a.every((x,i)=>i===0||x>a[i-1]);
function validDsd(a){return a&&validList(a.diameter_edges_um)&&a.diameter_edges_um.every(x=>x>0)&&increasing(a.diameter_edges_um)&&Array.isArray(a.density_log)&&a.diameter_edges_um.length===a.density_log.length+1&&a.density_log.every(x=>Number.isFinite(x)&&x>=0);}
function validPhase(a){return a&&validList(a.theta_deg)&&validList(a.p11)&&a.theta_deg.length===a.p11.length&&increasing(a.theta_deg)&&Math.abs(a.theta_deg[0])<1e-8&&Math.abs(a.theta_deg.at(-1)-180)<1e-8&&a.p11.every(x=>x>=0)&&a.p11.some(x=>x>0)&&Number.isFinite(a.wavelength_um)&&Math.abs(a.wavelength_um-nmOf(labBand)/1000)<1e-5;}
// Integrate linear interpolation in mu, not in angle. Divide by the integral of the web sample grid.
function cumulative(a){if(!validPhase(a))return null;const mu=a.theta_deg.map(t=>Math.cos(t*Math.PI/180)), c=[0];for(let i=1;i<mu.length;i++)c.push(c.at(-1)+Math.PI*(a.p11[i-1]+a.p11[i])*(mu[i-1]-mu[i]));const integral=c.at(-1);if(!(integral>0))return null;return {mu,c,integral};}
function fraction(a,derived,angle){if(!derived)return NaN;const {mu,c,integral}=derived;const target=Math.cos(Math.max(0,Math.min(180,angle))*Math.PI/180);if(angle<=0)return 0;if(angle>=180)return 1;let lo=0,hi=mu.length-1;while(hi-lo>1){let mid=(lo+hi)>>1;if(mu[mid]>=target)lo=mid;else hi=mid;}const delta=mu[lo]-target,span=mu[lo]-mu[hi],p0=a.p11[lo],p1=p0+(a.p11[hi]-p0)*delta/span;return (c[lo]+Math.PI*(p0+p1)*delta)/integral;}
let derived=Object.fromEntries(keys.map(k=>[k,cumulative(phases[k]?.phase)]));
// Common limits for A/B; include the visible reference and the active band.
let dMin=-1,dMax=2,yMax=1,pMin=-4,pMax=4;
function refreshPlotLimits(){
  const entries=[...Object.values(bandPhases.rgb||{}),...Object.values(phases||{})];
  const dsds=entries.map(a=>a?.dsd).filter(validDsd);
  const ps=entries.map(a=>a?.phase).filter(a=>a&&validList(a.p11)&&a.p11.some(x=>x>0));
  const de=dsds.flatMap(a=>a.diameter_edges_um), dn=dsds.flatMap(a=>a.density_log);
  const lp=ps.flatMap(a=>a.p11.filter(x=>x>0).map(Math.log10));
  dMin=de.length?Math.floor(Math.log10(Math.min(...de))):-1;
  dMax=de.length?Math.max(dMin+1,Math.ceil(Math.log10(Math.max(...de)))):2;
  yMax=dn.length?Math.max(.5,Math.ceil(Math.max(...dn)*2)/2):1;
  pMin=lp.length?Math.floor(Math.min(...lp)):-4;
  pMax=lp.length?Math.max(pMin+1,Math.ceil(Math.max(...lp))):4;
}
refreshPlotLimits();
function cartesian(el,xmin,xmax,ymin,ymax,xticks,yticks,xlabel,ylabel,xformat,yformat){el.replaceChildren();const l=63,r=404,t=15,b=202;const X=x=>l+(x-xmin)/(xmax-xmin)*(r-l),Y=y=>b-(y-ymin)/(ymax-ymin)*(b-t);for(const x of xticks){svg(el,'line',{x1:X(x),x2:X(x),y1:t,y2:b,class:'plot-grid'});text(el,X(x),b+17,xformat(x),{'text-anchor':'middle'});}for(const y of yticks){svg(el,'line',{x1:l,x2:r,y1:Y(y),y2:Y(y),class:'plot-grid'});text(el,l-7,Y(y)+4,yformat(y),{'text-anchor':'end'});}svg(el,'path',{d:`M${l},${t}V${b}H${r}`,class:'plot-axis'});text(el,(l+r)/2,244,xlabel,{'text-anchor':'middle'});text(el,14,(t+b)/2,ylabel,{'text-anchor':'middle',transform:`rotate(-90 14 ${(t+b)/2})`});return {X,Y};}
const ints=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
function line(el,points,series){if(points.length>1)svg(el,'polyline',{points:points.map(p=>p.join(',')).join(' '),class:`plot-line line-${series}`});}
function drawDsd(series){const el=$('dsdplot');if(!series.some(s=>validDsd(s.dsd)))return unavailable(el,siteText("Aucune distribution disponible","No distribution available"));const {X,Y}=cartesian(el,dMin,dMax,0,yMax,ints(dMin,dMax),Array.from({length:5},(_,i)=>i*yMax/4),siteText("Diamètre D (µm) · log","Diameter D (µm) · log"),'(1/N) dN/dln D',k=>fmt(10**k,4),k=>fmt(k,2));for(const s of series){if(!validDsd(s.dsd))continue;const a=s.dsd,pts=[];for(let i=0;i<a.density_log.length;i++){pts.push([X(Math.log10(a.diameter_edges_um[i])),Y(a.density_log[i])],[X(Math.log10(a.diameter_edges_um[i+1])),Y(a.density_log[i])]);}line(el,pts,s.id);}}
function drawPolar(series){const el=$('phaseplot');if(!series.some(s=>validPhase(s.phase)))return unavailable(el,siteText("Aucune phase disponible","No phase function available"));el.replaceChildren();const cx=210,cy=128,R=103;const radius=p=>R*Math.max(0,Math.min(1,(Math.log10(Math.max(p,10**pMin))-pMin)/(pMax-pMin)));for(const k of ints(pMin,pMax)){const rr=R*(k-pMin)/(pMax-pMin);svg(el,'circle',{cx,cy,r:rr,class:'plot-grid'});if(k>pMin)text(el,cx+3,cy-rr+10,`10^${k}`,{class:'polar-label'});}for(let k=0;k<360;k+=45){const th=k*Math.PI/180;svg(el,'line',{x1:cx,y1:cy,x2:cx+R*Math.cos(th),y2:cy-R*Math.sin(th),class:'plot-grid'});}text(el,cx+R+8,cy+4,siteText("0° avant","0° forward"));text(el,cx-R-8,cy+4,'180°',{'text-anchor':'end'});text(el,cx,cy-R-8,'90°',{'text-anchor':'middle'});text(el,cx,cy+R+17,'270°',{'text-anchor':'middle'});const xy=(th,p)=>[cx+radius(p)*Math.cos(th*Math.PI/180),cy-radius(p)*Math.sin(th*Math.PI/180)];for(const s of series){if(!validPhase(s.phase))continue;const a=s.phase,pts=a.theta_deg.map((th,i)=>xy(th,a.p11[i]));for(let i=a.theta_deg.length-2;i>=0;i--)pts.push(xy(360-a.theta_deg[i],a.p11[i]));line(el,pts,s.id);}text(el,cx,275,siteText("P₁₁ (sr⁻¹) · radial log₁₀","P₁₁ (sr⁻¹) · radial log₁₀"),{'text-anchor':'middle'});}
function pointsToAngle(a,max,fn){const points=[];for(let i=0;i<a.theta_deg.length;i++){const t=a.theta_deg[i];if(t>max)break;points.push([t,fn(t,i)]);}if(points.at(-1)?.[0]<max)points.push([max,fn(max,-1)]);return points;}
function phaseAt(a,t){const i=a.theta_deg.findIndex(x=>x>=t);if(i<=0)return a.p11[Math.max(i,0)];const mu=Math.cos(t*Math.PI/180),m0=Math.cos(a.theta_deg[i-1]*Math.PI/180),m1=Math.cos(a.theta_deg[i]*Math.PI/180);return a.p11[i-1]+(a.p11[i]-a.p11[i-1])*(m0-mu)/(m0-m1);}
function drawAngular(series){const el=$('angularplot'),max=Number($('angle-range').value);if(!series.some(s=>validPhase(s.phase)))return unavailable(el,siteText("Aucune phase disponible","No phase function available"));const xt=max===5?[0,1,2,3,4,5]:max===30?[0,5,10,15,20,25,30]:[0,30,60,90,120,150,180];const {X,Y}=cartesian(el,0,max,pMin,pMax,xt,ints(pMin,pMax),siteText("Angle θ (°)","Angle θ (°)"),'P₁₁ (sr⁻¹) · log',t=>t,k=>`10^${k}`);for(const s of series){if(!validPhase(s.phase))continue;line(el,pointsToAngle(s.phase,max,(t,i)=>Math.log10(Math.max(10**pMin,i<0?phaseAt(s.phase,t):s.phase.p11[i]))).map(([t,q])=>[X(t),Y(q)]),s.id);}}
function drawCumulative(series){const el=$('cumulativeplot'),max=Number($('cone-range').value);if(!series.some(s=>s.integral))return unavailable(el,siteText("Aucune phase disponible","No phase function available"));const xt=max===5?[0,1,2,3,4,5]:max===30?[0,5,10,15,20,25,30]:[0,30,60,90,120,150,180];const {X,Y}=cartesian(el,0,max,0,100,xt,[0,25,50,75,100],siteText("Demi-angle α (°)","Half-angle α (°)"),siteText("Fraction F (%)","Fraction F (%)"),t=>t,k=>k);for(const s of series){if(!s.integral)continue;line(el,pointsToAngle(s.phase,max,(t,i)=>100*(i<0?fraction(s.phase,s.integral,t):s.integral.c[i]/s.integral.integral)).map(([t,q])=>[X(t),Y(q)]),s.id);}}
for(const id of ['dsd','dsd-b'])for(const k of keys){const o=document.createElement('option');o.value=k;o.textContent=labels[k];$(id).append(o);}
$('dsd').value='sf79_radiation4';$('dsd-b').value='sf79_advection1';
// Crops are the same affine transform on both 1920x1080 images. Origins are relative to the source image.
const crops={scene:[1,50,50],front:[2.5,35,75],rear:[3.5,66,59],traffic:[3,88,17],lamp:[3,38,33]};
let current=[];const requests={a:0,b:0};
function imageUpdate(id,entry,label){const img=$('image-'+id),empty=$('empty-'+id),status=$('status-'+id),path=entry?.optix,request=++requests[id];img.alt=label;img.hidden=true;empty.hidden=!!path;status.textContent=path?siteText("Chargement…","Loading…"):siteText("Image non calculée","Image not computed");img.onload=()=>{if(request!==requests[id])return;if(img.naturalWidth!==1920||img.naturalHeight!==1080){img.hidden=true;empty.hidden=false;status.textContent=siteText('Rendu Full HD requis','Full HD render required');return;}img.hidden=false;empty.hidden=true;status.textContent=entry.spp?`Full HD · ${fmt(entry.spp,0)} SPP`:siteText('Temps clair','Clear weather');};img.onerror=()=>{if(request!==requests[id])return;img.hidden=true;empty.hidden=false;status.textContent=siteText("Fichier absent","File missing");};if(path){img.src=path;if(img.complete&&img.naturalWidth>0)img.onload();}else img.removeAttribute('src');}
function crop(){const [scale,x,y]=crops[$('crop').value]||crops.scene;for(const id of ['a','b']){const im=$('image-'+id);im.style.transform=`scale(${scale})`;im.style.transformOrigin=`${x}% ${y}%`;}}
function updatePlots(){const series=$('overlay').checked?current:current.slice(0,1);drawDsd(series);drawPolar(series);drawAngular(series);drawCumulative(series);const leg=$('chart-legend');leg.replaceChildren();for(const s of series){const span=document.createElement('span');span.className='series-'+s.id;span.textContent=`${s.id.toUpperCase()} · ${labels[s.key]}`;leg.append(span);}}
function optical(v,k){const actual=renders[v+'|'+k]; if(actual)return actual; const p=phases[k];return p?.phase&&Number.isFinite(p.beta)&&p.reference_visibility_m?{beta:p.beta*p.reference_visibility_m/Number(v),anisotropy:p.phase.anisotropy}:{};}
function table(v){const body=$('physics-table');body.replaceChildren();if(v==='clear'){const tr=body.insertRow(),td=tr.insertCell();td.colSpan=7;td.textContent=siteText("Temps clair : aucun milieu diffusant sélectionné.","Clear weather: no scattering medium selected.");return;}for(const k of keys){const a=phases[k],p=a?.phase,d=a?.dsd,r=optical(v,k),di=derived[k];const tr=body.insertRow();if(k===$('dsd').value)tr.classList.add('row-a');if(k===$('dsd-b').value)tr.classList.add('row-b');const vals=[labels[k],fmt(d?.effective_radius_um),fmt(r?.anisotropy,5),fmt(r?.beta,7),fmt(p?.p11?.[0],2),di?fmt(100*fraction(p,di,5),1)+' %':'—',di?fmt(100*fraction(p,di,30),1)+' %':'—'];for(const value of vals)tr.insertCell().textContent=value;}}
function update(){const v=$('vis').value,clear=v==='clear';const ks=[$('dsd').value,$('dsd-b').value];current=clear?[]:ks.map((k,i)=>({key:k,id:i?'b':'a',dsd:phases[k]?.dsd,phase:phases[k]?.phase,integral:derived[k]}));for(const id of ['dsd','dsd-b','swap','extremes','overlay'])$(id).disabled=clear;for(const [i,id] of ['a','b'].entries()){const k=ks[i],name=clear?siteText("Temps clair","Clear weather"):labels[k];$('name-'+id).textContent=name;imageUpdate(id,clear?{optix:file('clear',labBand)}:renders[v+'|'+k],`${name} · ${clear?siteText("temps clair","clear weather"):v+' m · MOR'}`);}
$('ext-label').textContent=siteText('Extinction à ','Extinction at ')+(labBand==='rgb'?'550 nm':nmOf(labBand)+' nm · A / B');$('ext').textContent=clear?'0 m⁻¹':labBand!=='rgb'?ks.map(k=>fmt(optical(v,k).beta,5)).join(' / ')+' m⁻¹':fmt(-Math.log(.05)/Number(v),5)+' m⁻¹';const pair=(fn,unit='')=>clear?'—':ks.map(k=>fn(k)).join(' / ')+unit;$('reff').textContent=pair(k=>fmt(phases[k]?.dsd?.effective_radius_um),' µm');$('anisotropy').textContent=pair(k=>fmt(optical(v,k).anisotropy,5));$('cone5').textContent=pair(k=>fmt(100*fraction(phases[k]?.phase,derived[k],5),1),' %');table(v);crop();updatePlots();$('dsd-reference').textContent=siteText("PAVIN : distributions mesurées (Big et Small). Modèles radiatifs et d’advection : formes gamma de Shettle & Fenn (1979), Radiation 4, Radiation 3 et Advection 1, recalibrées en concentration.","PAVIN: measured distributions (Big and Small). Radiation and advection models: gamma shapes from Shettle & Fenn (1979), Radiation 4, Radiation 3 and Advection 1, rescaled in concentration.");$('integration-note').textContent=siteText("Écarts relatifs d’intégration de la grille web : ","Relative integration discrepancies on the web grid: ")+keys.map(k=>`${labels[k]} : ${derived[k]?fmt(100*(derived[k].integral-1),3)+' %':'—'}`).join(' · ')+'.';}
for(const id of ['vis','dsd','dsd-b'])$(id).addEventListener('change',update);$('crop').addEventListener('change',crop);for(const id of ['overlay','angle-range','cone-range'])$(id).addEventListener('change',updatePlots);$('swap').addEventListener('click',()=>{const a=$('dsd').value;$('dsd').value=$('dsd-b').value;$('dsd-b').value=a;update();});$('extremes').addEventListener('click',()=>{$('dsd').value='sf79_radiation4';$('dsd-b').value='sf79_advection1';update();});update();

let demoGeneration=0;
function loadImage(src){return new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>image.naturalWidth===1920&&image.naturalHeight===1080?resolve(src):reject(new Error('Expected Full HD production image'));
  image.onerror=reject;image.src=src;
});}
async function setDemoBand(band){
  demoBand=band;const generation=++demoGeneration;
  setNirContext('demo',band);
  const unavailable=$('demo-unavailable');
  c.style.display='none';x.disabled=y.disabled=true;
  unavailable.hidden=false;unavailable.textContent=siteText('Chargement…','Loading…');
  try{
    const names=['clear','fog','koschmieder'];
    const paths=await Promise.all(names.map(type=>loadImage(file(type,band))));
    if(generation!==demoGeneration)return;
    for(const [i,id] of ['clear','fog','kosch'].entries())$(id).src=paths[i];
    c.style.display='';x.disabled=y.disabled=false;unavailable.hidden=true;
  }catch(error){
    if(generation!==demoGeneration)return;
    unavailable.textContent=siteText('Les trois rendus Full HD de cette bande ne sont pas encore disponibles.','The three Full HD renders for this band are not available yet.');
  }
}
let labGeneration=0;
async function setLabBand(band){
  const generation=++labGeneration;labBand=band;renders={};phases={};derived={};
  const count=$('spectral-case-count');if(count)count.textContent='0';
  setNirContext('lab',band);
  update();
  await loadNirRegistry(band);
  if(generation!==labGeneration)return;
  renders=bandRenders[band]||{};
  if(count)count.textContent=Object.values(renders).filter(r=>r?.optix).length;
  const expected=nmOf(band)/1000;
  phases=Object.fromEntries(Object.entries(bandPhases[band]||{}).filter(([k,a])=>a?.phase&&Math.abs(a.phase.wavelength_um-expected)<1e-5));
  derived=Object.fromEntries(keys.map(k=>[k,cumulative(phases[k]?.phase)]));
  refreshPlotLimits();
  setNirContext('lab',band);
  update();
}
for(const [kind,callback] of [['demo',setDemoBand],['lab',setLabBand]]){
  const select=$(kind+'-wavelength'),radios=[...document.querySelectorAll(`input[name="${kind}-band"]`)];
  const sync=()=>{const nir=radios.find(r=>r.checked)?.value!=='rgb';select.disabled=!nir;callback(nir?'nir'+select.value:'rgb');};
  for(const input of radios)input.addEventListener('change',()=>{if(input.checked)sync();});
  select.addEventListener('change',sync);
}
setNirContext('demo','rgb');
setLabBand('rgb');
