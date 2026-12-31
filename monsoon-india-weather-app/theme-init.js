/* Runs before first paint on every page so the saved theme never flashes. */
(function(){try{
 var s=JSON.parse(localStorage.getItem('monsoon-weather-v2')||localStorage.getItem('monsoon-weather-v1')||'{}'),
 t=s.theme||'auto',r=document.documentElement;
 if(t==='auto')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';
 r.dataset.theme=t;
 if(s.accent){r.style.setProperty('--accent',s.accent);r.style.setProperty('--on-accent','#06121f')}
 var m=sessionStorage.getItem('mw:mood');if(m)r.dataset.mood=m;
}catch(e){}})();
