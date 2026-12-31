let last=null;
document.addEventListener('DOMContentLoaded',async()=>{
 const M=Monsoon;M.initCommon();
 document.getElementById('today-label').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 document.querySelector('.topbar h1').textContent=M.greeting();
 M.searchUI(async p=>{M.setPlace(p);await load(p)});
 M.onChange(()=>last&&render(last.d,last.p));
 document.getElementById('locate-btn').addEventListener('click',()=>{
  if(!navigator.geolocation){M.status('This browser can’t share your location. Search for a place instead.',true);return}
  M.status('Finding your location…');
  navigator.geolocation.getCurrentPosition(async pos=>{
   const p={name:'Your location',admin1:'India',country:'India',latitude:pos.coords.latitude,longitude:pos.coords.longitude};
   try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${p.latitude}&longitude=${p.longitude}&language=en&format=json`);if(r.ok){const x=(await r.json()).results?.[0];if(x){p.name=x.name;p.admin1=x.admin1||''}}}catch{}
   M.setPlace(p);await load(p)},
  ()=>M.status('Location access was blocked. Allow it in your browser, or search for a place.',true),{timeout:10000})});
 await load(M.currentPlace())});

const SKEL=['temperature','condition','feels-like','humidity','wind','rain','cloud','uv','rain-chance','sunrise','sunset'];
let loadId=0;
async function load(p){const M=Monsoon,$=id=>document.getElementById(id),my=++loadId;
 document.querySelector('.main').classList.add('is-loading');SKEL.forEach(i=>$(i)?.classList.add('skel'));
 M.status('Loading live weather…');
 try{const d=await M.weather(p);if(my!==loadId)return;last={d,p};render(d,p);M.status('Updated just now')}
 catch(e){if(my===loadId)M.status(e.message,true)}
 finally{if(my===loadId){document.querySelector('.main').classList.remove('is-loading');SKEL.forEach(i=>$(i)?.classList.remove('skel'))}}}

function render(d,p){const M=Monsoon,$=id=>document.getElementById(id),c=d.current,day=d.daily,h=d.hourly;
 const info=M.weatherInfo(c.weather_code);
 $('place-name').textContent=[p.name,p.admin1].filter(Boolean).join(', ');
 $('place-meta').textContent=p.country||'India';
 M.countTo($('temperature'),M.tnum(c.temperature_2m),v=>v+'°');
 $('feels-like').textContent=M.temp(c.apparent_temperature);
 $('condition').textContent=info[0];$('condition-icon').textContent=info[1];
 M.fx.set(M.moodOf(c.weather_code,c.is_day));
 $('humidity').textContent=c.relative_humidity_2m+'%';
 $('wind').textContent=M.wind(c.wind_speed_10m);$('wind-direction').textContent='From the '+M.compass(c.wind_direction_10m);
 $('rain').textContent=(c.precipitation??0)+' mm';$('cloud').textContent=c.cloud_cover+'%';
 const uv=day.uv_index_max?.[0]??0;$('uv').textContent=Math.round(uv);
 $('uv-label').textContent=uv<3?'Low':uv<6?'Moderate':uv<8?'High':uv<11?'Very high':'Extreme';
 const set=(id,w)=>$(id)?.style.setProperty('--w',w+'%');set('bar-humidity',c.relative_humidity_2m);set('bar-cloud',c.cloud_cover);set('bar-uv',Math.min(100,uv/11*100));
 $('today-high').textContent=M.temp(day.temperature_2m_max[0]);$('today-low').textContent=M.temp(day.temperature_2m_min[0]);
 $('updated-at').textContent='Updated '+M.formatTime(c.time);
 const now=new Date(c.time).getTime(),start=Math.max(0,h.time.findIndex(t=>new Date(t).getTime()>=now));
 const next=Array.from({length:12},(_,i)=>start+i).filter(k=>k<h.time.length);
 const chance=Math.max(0,...next.map(k=>h.precipitation_probability[k]??0));
 $('rain-chance').textContent=chance+'%';set('bar-rain',chance);
 /* insight */
 const hot=c.apparent_temperature>=38,cold=c.apparent_temperature<=12;
 const tip=[95,96,99].includes(c.weather_code)?['⚡','Thunderstorm nearby. Stay indoors if you can.']:chance>=60?['☂️','Carry an umbrella. Rain is likely in the next 12 hours.']:hot?['🥵','Very hot. Drink water and avoid midday sun.']:uv>=8?['🧴','Strong UV today. Wear sunscreen outdoors.']:cold?['🧥','Chilly. Layer up.']:[info[1],'Comfortable conditions for most plans.'];
 $('insight').innerHTML=`<span>${tip[0]}</span>${M.esc(tip[1])}`;
 /* sun arc */
 const rise=new Date(day.sunrise[0]),sset=new Date(day.sunset[0]),k=Math.min(1,Math.max(0,(now-rise)/(sset-rise))),up=now>=rise&&now<=sset;
 $('sunrise').textContent=M.formatTime(day.sunrise[0]);$('sunset').textContent=M.formatTime(day.sunset[0]);
 $('daylight-length').textContent=`${Math.floor((sset-rise)/36e5)}h ${Math.round(((sset-rise)%36e5)/6e4)}m of daylight`;
 const x=120-100*Math.cos(Math.PI*k),y=110-100*Math.sin(Math.PI*k);
 $('sun-arc').innerHTML=`<svg viewBox="0 0 240 122" role="img" aria-label="${up?'Sun is up':'Sun is down'}"><path class="arc-bg" d="M20 110A100 100 0 0 1 220 110"/><path class="arc-fg" id="arc-fg" d="M20 110A100 100 0 0 1 220 110" stroke-dasharray="315" stroke-dashoffset="315"/><circle class="arc-sun" cx="${x}" cy="${y}" r="9" fill="${up?'#ffd27a':'#8fa0b8'}"/></svg>`;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{const a=document.getElementById('arc-fg');if(a)a.style.strokeDashoffset=315*(1-k)}));
 /* hourly */
 $('hourly-strip').innerHTML=next.map((k,i)=>{const w=M.weatherInfo(h.weather_code[k]),pr=h.precipitation_probability[k]??0;return `<div class="hour-item rise" style="--i:${i}"><small>${i===0?'Now':M.formatHour(h.time[k])}</small><span class="hour-icon">${w[1]}</span><strong>${M.temp(h.temperature_2m[k])}</strong><span class="rain-bar" style="--p:${pr}%" title="${pr}% chance of rain"></span><em>${pr}%</em></div>`}).join('');
 /* save */
 let save=$('save-place');if(!save){save=document.createElement('button');save.id='save-place';save.className='button button-secondary';$('place-meta').after(save)}
 const paint=()=>{const ex=M.getSaved().some(x=>M.same(x,p));save.textContent=ex?'✓ Saved':'＋ Save place';save.classList.toggle('saved',ex)};paint();
 save.onclick=()=>{if(M.addSaved(p))M.toast('Saved to My places');else M.toast('Already in My places');paint()};
 document.title=`${M.temp(c.temperature_2m)} ${p.name} — Monsoon`}
