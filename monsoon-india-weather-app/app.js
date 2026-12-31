/* Shared utilities: state, theming, weather data, atmosphere effects. Data: Open-Meteo. */
(() => {
const KEY='monsoon-weather-v2', OLD='monsoon-weather-v1';
const defaults={unit:'celsius',theme:'auto',accent:'',fx:true,place:{name:'Ahmedabad',admin1:'Gujarat',country:'India',latitude:23.0225,longitude:72.5714},saved:[]};
const THEMES=[
 {id:'auto',name:'Auto',bg:'linear-gradient(135deg,#0a1020 50%,#eef3f9 50%)'},
 {id:'dark',name:'Midnight',bg:'linear-gradient(135deg,#111b2f,#0a1020)'},
 {id:'light',name:'Daylight',bg:'linear-gradient(135deg,#fff,#dbe8f6)'},
 {id:'monsoon',name:'Monsoon',bg:'linear-gradient(135deg,#0f5a55,#061416)'},
 {id:'marigold',name:'Marigold',bg:'linear-gradient(135deg,#7a3b17,#16100d)'}];
const ACCENTS=[['','Theme default'],['#7cc4ff','Sky'],['#4fd1a5','Rain'],['#ffb347','Marigold'],['#ff7a90','Hibiscus'],['#b69cff','Dusk']];
const read=()=>{try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||localStorage.getItem(OLD)||'{}')}}catch{return {...defaults}}};
let state=read(); const listeners=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}};
const set=(patch)=>{state={...state,...patch};save()};
const onChange=(fn)=>listeners.push(fn); const fire=()=>listeners.forEach(f=>f());
const tnum=(v)=>Math.round(state.unit==='fahrenheit'?v*9/5+32:v);
const temp=(v)=>`${tnum(v)}°`;
const wind=(v)=>`${Math.round(v)} km/h`;
const esc=(s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=(id)=>document.getElementById(id);
const weatherInfo=(code)=>{if(code===0)return ['Clear sky','☀️'];if([1,2].includes(code))return ['Partly cloudy','🌤️'];if(code===3)return ['Overcast','☁️'];if([45,48].includes(code))return ['Fog','🌫️'];if([51,53,55,56,57].includes(code))return ['Drizzle','🌦️'];if([61,63,65,66,67].includes(code))return ['Rain','🌧️'];if([71,73,75,77].includes(code))return ['Snow','❄️'];if([80,81,82].includes(code))return ['Rain showers','🌦️'];if([85,86].includes(code))return ['Snow showers','🌨️'];if([95,96,99].includes(code))return ['Thunderstorm','⛈️'];return ['Mixed conditions','🌤️']};
const moodOf=(code,day)=>[95,96,99].includes(code)?'storm':[51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)?'rain':[45,48].includes(code)?'fog':[2,3].includes(code)?'cloud':day?'clear':'night';
const compass=(d)=>['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'][Math.round(d/22.5)%16];
const formatTime=(s)=>s?new Date(s).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'--:--';
const formatHour=(s)=>new Date(s).toLocaleTimeString('en-IN',{hour:'numeric'});
const dateLabel=(s)=>new Date(s+'T12:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const greeting=()=>{const h=new Date().getHours();return h<5?'Late night':h<12?'Good morning':h<17?'Good afternoon':h<21?'Good evening':'Good night'};

async function geocode(query){const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=12&language=en&format=json`);if(!r.ok)throw Error('Location search is unavailable right now. Try again in a moment.');const j=await r.json();return (j.results||[]).filter(x=>x.country_code==='IN').map(x=>({name:x.name,admin1:x.admin1||'',country:x.country||'India',latitude:x.latitude,longitude:x.longitude,timezone:x.timezone||'Asia/Kolkata'}))}
async function weather(place){
 const ck='mw:'+place.latitude.toFixed(2)+','+place.longitude.toFixed(2);
 try{const c=JSON.parse(sessionStorage.getItem(ck)||'null');if(c&&Date.now()-c.t<6e5)return c.d}catch{}
 const params=new URLSearchParams({latitude:place.latitude,longitude:place.longitude,current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m',hourly:'temperature_2m,precipitation_probability,precipitation,weather_code',daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,uv_index_max',forecast_days:'7',timezone:'auto'});
 const r=await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);if(!r.ok)throw Error('Could not load weather. Check your connection and try again.');
 const d=await r.json();try{sessionStorage.setItem(ck,JSON.stringify({t:Date.now(),d}))}catch{}return d}
const currentPlace=()=>state.place, setPlace=(place)=>set({place}), getSaved=()=>state.saved||[];
const same=(a,b)=>Math.abs(a.latitude-b.latitude)<1e-4&&Math.abs(a.longitude-b.longitude)<1e-4;
const addSaved=(p)=>{if(getSaved().some(x=>same(x,p)))return false;set({saved:[...getSaved(),p]});return true};
const removeSaved=(i)=>set({saved:getSaved().filter((_,n)=>n!==i)});

/* ---- theme ---- */
const mq=matchMedia('(prefers-color-scheme: dark)');
function applyTheme(){const t=state.theme==='auto'?(mq.matches?'dark':'light'):state.theme;const r=document.documentElement;r.dataset.theme=t;
 if(state.accent){r.style.setProperty('--accent',state.accent);r.style.setProperty('--on-accent','#06121f')}else{r.style.removeProperty('--accent');r.style.removeProperty('--on-accent')}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(r).getPropertyValue('--bg').trim()||'#0a1020';fx.refresh()}
mq.addEventListener?.('change',()=>state.theme==='auto'&&applyTheme());
function toast(msg){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';t.setAttribute('role','status');document.body.append(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2400)}

/* ---- atmosphere: rain, lightning, stars on a canvas behind the app ---- */
const fx=(()=>{let cv,ctx,raf,mood=document.documentElement.dataset.mood||'',parts=[],W,H,nextBolt=0;
 const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};
 const make=()=>{const n=mood==='storm'?150:mood==='rain'?95:mood==='night'?70:0;const rain=mood==='storm'||mood==='rain';
  parts=Array.from({length:n},()=>rain?{x:Math.random()*W,y:Math.random()*H,l:10+Math.random()*16,v:11+Math.random()*10}:{x:Math.random()*W,y:Math.random()*H*.7,r:Math.random()*1.4+.3,p:Math.random()*6})};
 const loop=(t)=>{ctx.clearRect(0,0,W,H);const light=document.documentElement.dataset.theme==='light';const rain=mood==='storm'||mood==='rain';
  ctx.strokeStyle=light?'#2a6fb066':'#9fd0ff55';ctx.fillStyle=light?'#0000':'#fff';ctx.lineWidth=1.2;
  parts.forEach(p=>{if(rain){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.l*.25,p.y+p.l);ctx.stroke();p.y+=p.v;p.x-=p.v*.25;if(p.y>H){p.y=-20;p.x=Math.random()*W+60}}
   else if(!light){ctx.globalAlpha=.35+.65*Math.abs(Math.sin(t/900+p.p));ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.globalAlpha=1}});
  if(mood==='storm'&&t>nextBolt){document.body.classList.remove('flash');void document.body.offsetWidth;document.body.classList.add('flash');nextBolt=t+4000+Math.random()*9000}
  raf=requestAnimationFrame(loop)};
 return{set(m){const ch=m!==mood;mood=m;document.documentElement.dataset.mood=m;try{sessionStorage.setItem('mw:mood',m)}catch{}if(ch||!cv)this.refresh()},
  refresh(){cancelAnimationFrame(raf);if(!cv){cv=document.createElement('canvas');cv.id='fx';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);ctx=cv.getContext('2d');addEventListener('resize',()=>{size();make()})}
   size();make();const off=!state.fx||matchMedia('(prefers-reduced-motion: reduce)').matches;ctx.clearRect(0,0,W,H);if(!off&&parts.length)raf=requestAnimationFrame(loop)}}})();

/* ---- shared UI ---- */
const ICONS={'index.html':'<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/>','forecast.html':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>','places.html':'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>','settings.html':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900 7 7M17 17l2.100 2.100M19.100 4.900 17 7M7 17l-2.100 2.100"/>'};
function initCommon(){
 applyTheme();
 requestAnimationFrame(()=>requestAnimationFrame(()=>document.documentElement.classList.add('ready')));
 document.querySelectorAll('.nav-link').forEach(a=>{const s=a.querySelector('span');const k=a.getAttribute('href');if(s&&ICONS[k])s.outerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`});
 const acts=document.querySelector('.top-actions');
 if(acts&&!$('unit-toggle')){const u=document.createElement('button');u.id='unit-toggle';u.className='unit-btn';u.setAttribute('aria-label','Switch temperature unit');acts.prepend(u);
  const paint=()=>u.textContent=state.unit==='fahrenheit'?'°F':'°C';paint();u.onclick=()=>{set({unit:state.unit==='fahrenheit'?'celsius':'fahrenheit'});paint();fire()}}
 const t=$('theme-toggle');if(t)t.onclick=()=>{const i=THEMES.findIndex(x=>x.id===state.theme),n=THEMES[(i+1)%THEMES.length];set({theme:n.id});applyTheme();toast('Theme: '+n.name);const e=$('theme-grid');if(e&&window.renderThemes)window.renderThemes()};
 document.addEventListener('keydown',e=>{const s=$('location-search');if(e.key==='/'&&s&&!/input|select|textarea/i.test(document.activeElement.tagName)){e.preventDefault();s.focus()}});
}
function searchUI(onChoose){const input=$('location-search'),results=$('search-results');if(!input||!results)return;let timer,list=[],act=-1;const close=()=>{results.classList.add('hidden');act=-1};
 const mark=()=>[...results.querySelectorAll('[data-i]')].forEach((el,i)=>{el.classList.toggle('active',i===act);if(i===act)el.scrollIntoView({block:'nearest'})});
 input.setAttribute('role','combobox');input.setAttribute('aria-controls','search-results');
 input.addEventListener('input',()=>{clearTimeout(timer);const q=input.value.trim();if(q.length<2){close();return}results.innerHTML='<div class="search-result"><span class="muted">Searching India…</span></div>';results.classList.remove('hidden');
  timer=setTimeout(async()=>{try{list=await geocode(q);act=-1;results.innerHTML=list.length?list.map((p,i)=>`<div class="search-result" role="option" data-i="${i}"><span><strong>${esc(p.name)}</strong><br><small>${esc([p.admin1,p.country].filter(Boolean).join(', '))}</small></span><small>Open</small></div>`).join(''):'<div class="search-result"><span class="muted">No places found. Try a nearby town or the district name.</span></div>';
   results.querySelectorAll('[data-i]').forEach(el=>el.onclick=()=>{onChoose(list[+el.dataset.i]);input.value='';close()})}catch(e){results.innerHTML=`<div class="search-result">${esc(e.message)}</div>`}},260)});
 input.addEventListener('keydown',e=>{const n=list.length;if(e.key==='Escape'){close();input.blur()}else if(e.key==='ArrowDown'&&n){e.preventDefault();act=(act+1)%n;mark()}else if(e.key==='ArrowUp'&&n){e.preventDefault();act=(act-1+n)%n;mark()}else if(e.key==='Enter'){const el=results.querySelector(act>=0?`[data-i="${act}"]`:'[data-i]');if(el)el.click()}});
 document.addEventListener('click',e=>{if(!results.contains(e.target)&&e.target!==input)close()})}
function status(msg,error=false){const el=$('status');if(el){el.textContent=msg;el.classList.toggle('error',error)}}
function countTo(el,to,fmt=(v)=>v){if(!el)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches||!state.fx){el.textContent=fmt(to);return}const from=0,t0=performance.now();(function step(t){const k=Math.min(1,(t-t0)/700),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(step)})(t0)}
window.Monsoon={get state(){return state},THEMES,ACCENTS,set,onChange,fire,temp,tnum,wind,esc,weatherInfo,moodOf,compass,formatTime,formatHour,dateLabel,greeting,geocode,weather,currentPlace,setPlace,getSaved,addSaved,removeSaved,same,initCommon,applyTheme,searchUI,status,toast,fx,countTo,reset(){try{localStorage.removeItem(KEY);localStorage.removeItem(OLD)}catch{}state={...defaults}}};
})();
