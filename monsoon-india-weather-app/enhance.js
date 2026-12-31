/* Monsoon v4 — interaction layer. Loads after app.js, before page scripts. */
(()=>{const d=document,r=d.documentElement,M=window.Monsoon,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
r.classList.add('js');
/* Count from the previous value, so °C/°F switches and refreshes never restart from 0 */
if(M)M.countTo=(el,to,fmt=v=>v)=>{if(!el)return;const from=Number.isFinite(el._v)?el._v:0;el._v=to;cancelAnimationFrame(el._r);
 if(RM||!M.state.fx||from===to){el.textContent=fmt(to);return}
 const t0=performance.now();(function s(t){const k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,4);el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)el._r=requestAnimationFrame(s)})(t0)};
d.addEventListener('DOMContentLoaded',()=>{
 const bar=d.createElement('div');bar.className='scroll-progress';bar.setAttribute('aria-hidden','true');d.body.append(bar);
 let tick=false;addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{const h=r.scrollHeight-innerHeight;r.style.setProperty('--p',h>0?Math.min(1,scrollY/h):0);bar.style.setProperty('--p',r.style.getPropertyValue('--p'));tick=false})},{passive:true});
 const io='IntersectionObserver'in window&&!RM?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08,rootMargin:'0px 0px -6% 0px'}):null;
 d.querySelectorAll('.section-block,.settings-card,.location-banner,.empty-state,.intro').forEach(el=>{el.classList.add('reveal');io?io.observe(el):el.classList.add('in')});
 const sr=d.getElementById('search-results');if(sr)sr.setAttribute('role','listbox');
});
/* cursor spotlight + gentle 3D tilt on the hero card */
d.addEventListener('pointermove',e=>{const p=e.target.closest?.('.panel');if(!p||e.pointerType==='touch')return;const b=p.getBoundingClientRect();
 p.style.setProperty('--mx',e.clientX-b.left+'px');p.style.setProperty('--my',e.clientY-b.top+'px');
 if(!RM&&p.classList.contains('weather-hero')){p.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*6+'deg');p.style.setProperty('--rx',((e.clientY-b.top)/b.height-.5)*-6+'deg')}},{passive:true});
d.addEventListener('pointerout',e=>{const h=e.target.closest?.('.weather-hero');if(h&&!h.contains(e.relatedTarget)){h.style.setProperty('--rx','0deg');h.style.setProperty('--ry','0deg')}});
/* ripple feedback */
d.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.button,.small-btn');if(!b||RM)return;const q=b.getBoundingClientRect(),s=Math.max(q.width,q.height)*2,i=d.createElement('i');i.className='ripple';
 i.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-q.left-s/2}px;top:${e.clientY-q.top-s/2}px`;b.append(i);setTimeout(()=>i.remove(),700)});
})();
