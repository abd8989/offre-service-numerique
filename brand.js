'use strict';
(() => {
  const conf=window.CEREMA_BRAND||{}, box=document.getElementById('institution-logo'), fallback=document.getElementById('brand-fallback');
  if(!box||!fallback)return;
  const allowed=value=>{try{const u=new URL(value);return u.protocol==='https:'&&(u.hostname==='cerema.fr'||u.hostname.endsWith('.cerema.fr'));}catch{return false;}};
  const projectBase='https://abd8989.github.io/rte-dense/assets/';
  const projectPair=[[projectBase+'republique_francaise.png','République française'],[projectBase+'cerema_horizontal.png','Cerema — Climat et territoires de demain']];
  const items=allowed(conf.combined)?[[conf.combined,'République française — Cerema']]:allowed(conf.republic)&&allowed(conf.cerema)?[[conf.republic,'République française'],[conf.cerema,'Cerema — Climat et territoires de demain']]:projectPair;
  if(!items.length)return;
  const load=pair=>Promise.all(pair.map(([url,alt])=>new Promise((resolve,reject)=>{const img=new Image();img.alt=alt;img.onload=()=>resolve(img);img.onerror=reject;img.src=url;})));
  load(items).catch(()=>items===projectPair?Promise.reject():load(projectPair)).then(images=>{fallback.hidden=true;for(const img of images)box.append(img);}).catch(()=>{fallback.hidden=false;});
})();
