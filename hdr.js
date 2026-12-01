'use strict';
// Depends on the plot primitives and A/B selectors initialized by sweet.js.
(() => {
  const data = window.SWEET_HDR_V1;
  const V = [20, 50, 100, 200, 500];
  const positive = n => Number.isFinite(n) && n > 0;
  const nonnegative = n => Number.isFinite(n) && n >= 0;
  const rois = data?.rois || {};
  const edges = data?.edges_px || [];
  const valid = data?.schema === 1 && data.quantity === 'weighted_linear_rgb' &&
    data.resolution?.join(',') === '1920,1080' && data.spp === 2048 &&
    data.weights?.join(',') === '0.2126,0.7152,0.0722' &&
    data.ring_px?.join(',') === '24,48' && edges.join(',') === Array.from({length:17},(_,i)=>4*i).join(',') &&
    Object.keys(rois).length === 5 && Object.values(rois).every(r=>typeof r.label==='string'&&Number.isInteger(r.x)&&Number.isInteger(r.y)&&r.x>=64&&r.x<1856&&r.y>=64&&r.y<1016) &&
    Object.keys(data.cases||{}).length === 25 && V.every(v=>keys.every(k=>{
      const a=data.cases[`${v}|${k}`], b=renders[`${v}|${k}`];
      return a && b && b.spp===2048 && nonnegative(a.mean) &&
        ['sigma','kappa','beta','anisotropy','albedo'].every(q=>Number.isFinite(a.optics?.[q])&&Math.abs(a.optics[q]-b[q])<=Math.max(1e-12,Math.abs(b[q])*1e-8)) &&
        Object.keys(rois).every(r=>a.rois?.[r]?.profile?.length===16 && a.rois[r].profile.every(nonnegative)&&nonnegative(a.rois[r].ring_mean));
    }));
  const status=$('hdr-status'), body=$('hdr-body');
  const roiNames={red:siteText('Feu rouge','Red traffic light'),green:siteText('Feu vert','Green traffic light'),rear:siteText('Feu arrière gauche du break','Estate car left tail light'),front:siteText('Phare avant (voiture proche, à gauche)','Headlight (near car, left)'),lamp:siteText('Lampadaire proche à gauche','Near left streetlight')};
  if(!valid){status.textContent=data?siteText("Données HDR incompatibles avec la campagne affichée. Régénérez-les depuis les checkpoints correspondants.","HDR data do not match the displayed campaign. Regenerate them from the corresponding checkpoints."):siteText("Les profils HDR seront disponibles après traitement des EXR de cette campagne.","HDR profiles will be available after processing the EXR files from this campaign.");body.hidden=true;return;}
  status.textContent=`${siteText('25 EXR bruts vérifiés lors de la génération · campagne','25 raw EXR files verified during processing · campaign')} ${data.campaign} · 2048 SPP · ${data.exposure_metadata?.applyExposureToEXR?siteText("RGB linéaire exposé caméra","Camera-exposed linear RGB"):siteText("RGB linéaire brut SWEET","Raw SWEET linear RGB")}.`;
  body.hidden=false;
  for(const [k,r] of Object.entries(rois)){const option=document.createElement('option');option.value=k;option.textContent=roiNames[k]||r.label;$('hdr-roi').append(option);}
  $('hdr-roi').value='red';
  const f=n=>Number.isFinite(n)?n.toLocaleString(siteLocale,{maximumSignificantDigits:4}):'—';
  const ratio=(a,b)=>a>0?f(b/a)+' ×':'—';
  const scientific=n=>n===0?'0':SITE_EN?n.toExponential(1):n.toExponential(1).replace('.',',');
  function axis(el,kind,values,log){
    const pos=values.filter(positive), max=Math.max(0,...values);
    if(log&&!pos.length){unavailable(el,siteText("Signal nul : utiliser l’échelle linéaire","Zero signal: use a linear scale"));return null;}
    let min=0, hi=max>0?max*1.05:1, ticks;
    if(log){min=Math.floor(Math.log10(Math.min(...pos)));hi=Math.max(min+1,Math.ceil(Math.log10(Math.max(...pos))));ticks=Array.from({length:6},(_,i)=>min+(hi-min)*i/5);}
    else ticks=Array.from({length:5},(_,i)=>hi*i/4);
    const trend=kind==='trend';
    return cartesian(el,trend?Math.log10(20):0,trend?Math.log10(500):64,min,hi,trend?V.map(Math.log10):[0,16,32,48,64],ticks,trend?siteText("Visibilité météorologique (m) · log","Meteorological optical range (m) · log"):siteText("Rayon image (pixels)","Image radius (pixels)"),'Signal Y* · '+(log?'log':siteText("linéaire","linear")),trend?x=>Math.round(10**x):x=>x,log?x=>scientific(10**x):scientific);
  }
  function drawSeries(el,arr,X,Y,log,id){let points=[];for(const [x,y] of arr){if(log&&!positive(y)){line(el,points,id);points=[];continue;}points.push([X(x),Y(log?Math.log10(y):y)]);}line(el,points,id);}
  function updateHDR(){
    const v=$('vis').value, ks=[$('dsd').value,$('dsd-b').value], roi=$('hdr-roi').value, r=rois[roi], log=$('hdr-scale').value==='log';
    const marker=$('hdr-marker');marker.replaceChildren();svg(marker,'circle',{cx:r.x,cy:r.y,r:64,class:'hdr-circle'});for(const radius of [24,48])svg(marker,'circle',{cx:r.x,cy:r.y,r:radius,class:'hdr-inner'});svg(marker,'circle',{cx:r.x,cy:r.y,r:3,class:'hdr-center'});
    $('hdr-roi-caption').textContent=`${roiNames[roi]||r.label} · ${siteText('centre','center')} (${r.x}, ${r.y}) px · ${siteText('couronnes','rings')} 0–64 px · ${siteText('anneau','ring')} 24–48 px.`;
    const a=ks.map(k=>data.cases[`${v}|${k}`]);
    const available=v!=='clear'&&a.every(Boolean);
    $('hdr-current').textContent=available?`${v} m · ${labels[ks[0]]} / ${labels[ks[1]]}`:siteText("Temps clair : aucun EXR de ce cas dans cette campagne.","Clear weather: no EXR for this case in the campaign.");
    const all=Object.values(data.cases).map(c=>c.rois[roi]);
    const profile=$('hdr-profile'), trend=$('hdr-trend');
    if(available){const ax=axis(profile,'profile',all.flatMap(x=>x.profile),log);if(ax){for(let i=0;i<2;i++)drawSeries(profile,a[i].rois[roi].profile.map((y,j)=>[(edges[j]+edges[j+1])/2,y]),ax.X,ax.Y,log,i?'b':'a');}}
    else unavailable(profile,siteText("Choisir une visibilité de brouillard","Select a fog visibility"));
    const ax=axis(trend,'trend',all.map(x=>x.ring_mean),log);
    if(ax){for(let i=0;i<2;i++){const pts=V.map(v=>[Math.log10(v),data.cases[`${v}|${ks[i]}`].rois[roi].ring_mean]);drawSeries(trend,pts,ax.X,ax.Y,log,i?'b':'a');for(const [x,y] of pts)if(!log||positive(y))svg(trend,'circle',{cx:ax.X(x),cy:ax.Y(log?Math.log10(y):y),r:3,class:`hdr-dot-${i?'b':'a'}`});}}
    const table=$('hdr-table');table.replaceChildren();
    if(available){for(const [name,va,vb] of [[siteText("Signal moyen de l’image","Mean image signal"),a[0].mean,a[1].mean],[siteText("Signal moyen de l’anneau 24–48 px","Mean signal in 24–48 px ring"),a[0].rois[roi].ring_mean,a[1].rois[roi].ring_mean]]){const tr=table.insertRow();for(const t of [name,f(va),f(vb),ratio(va,vb)])tr.insertCell().textContent=t;}}
    else {const tr=table.insertRow();const td=tr.insertCell();td.colSpan=4;td.textContent=siteText("Mesures non disponibles pour le temps clair.","Measurements unavailable for clear weather.");}
    $('hdr-series-a').textContent='A · '+labels[ks[0]];$('hdr-series-b').textContent='B · '+labels[ks[1]];
  }
  for(const id of ['vis','dsd','dsd-b','hdr-roi','hdr-scale'])$(id).addEventListener('change',updateHDR);
  for(const id of ['swap','extremes'])$(id).addEventListener('click',updateHDR);
  updateHDR();
})();
