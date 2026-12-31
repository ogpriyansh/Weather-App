let FD=null;
document.addEventListener('DOMContentLoaded',async()=>{const M=Monsoon;M.initCommon();M.onChange(()=>FD&&paint(FD));await loadForecast()});
async function loadForecast(){const M=Monsoon,p=M.currentPlace();
 document.getElementById('forecast-place').textContent=[p.name,p.admin1].filter(Boolean).join(', ');
 document.getElementById('forecast-sub').textContent=p.country||'India';
 document.getElementById('daily-list').innerHTML='<div class="loading-line">Loading the week ahead…</div>';
 try{FD=await M.weather(p);M.fx.set(M.moodOf(FD.current.weather_code,FD.current.is_day));paint(FD)}
 catch(e){document.getElementById('daily-list').innerHTML=`<p class="loading-line">${M.esc(e.message)}</p>`}}
function spark(vals,labels){const M=Monsoon,W=700,H=120,pad=14,mn=Math.min(...vals),mx=Math.max(...vals),r=mx-mn||1;
 const pts=vals.map((v,i)=>[pad+i*(W-2*pad)/(vals.length-1),H-28-((v-mn)/r)*(H-58)]);
 let d=`M${pts[0][0]},${pts[0][1]}`;for(let i=1;i<pts.length;i++){const[a,b]=[pts[i-1],pts[i]],cx=(a[0]+b[0])/2;d+=` C${cx},${a[1]} ${cx},${b[1]} ${b[0]},${b[1]}`}
 const len=Math.round(W*1.6),every=Math.ceil(vals.length/6);
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Temperature trend for the next 24 hours"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".35"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs><path class="area" d="${d} L${pts.at(-1)[0]},${H-18} L${pts[0][0]},${H-18}Z"/><path class="line" style="--len:${len}" d="${d}"/>${pts.map((q,i)=>i%every===0?`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="var(--accent)"/><text x="${q[0]}" y="${q[1]-10}" text-anchor="middle" style="fill:var(--text);font-weight:700">${M.temp(vals[i])}</text><text x="${q[0]}" y="${H-2}" text-anchor="middle">${labels[i]}</text>`:'').join('')}</svg>`}
function paint(d){const M=Monsoon,h=d.hourly,now=new Date(d.current.time).getTime(),start=Math.max(0,h.time.findIndex(t=>new Date(t).getTime()>=now));
 const ks=Array.from({length:24},(_,i)=>start+i).filter(k=>k<h.time.length);
 let chart=document.getElementById('spark');if(!chart){chart=document.createElement('div');chart.id='spark';chart.className='spark panel';document.getElementById('forecast-hourly').before(chart)}
 chart.innerHTML=spark(ks.map(k=>M.tnum(h.temperature_2m[k])),ks.map((k,i)=>i===0?'Now':M.formatHour(h.time[k])));
 document.getElementById('forecast-hourly').innerHTML=ks.map((k,i)=>{const w=M.weatherInfo(h.weather_code[k]),pr=h.precipitation_probability[k]??0;return `<div class="hour-item"><small>${i===0?'Now':M.formatHour(h.time[k])}</small><span class="hour-icon">${w[1]}</span><strong>${M.temp(h.temperature_2m[k])}</strong><span class="rain-bar" style="--p:${pr}%"></span><em>${pr}%</em></div>`}).join('');
 const D=d.daily,max=Math.max(...D.temperature_2m_max),min=Math.min(...D.temperature_2m_min),rng=max-min||1;
 document.getElementById('daily-list').innerHTML=D.time.map((day,i)=>{const w=M.weatherInfo(D.weather_code[i]),left=(D.temperature_2m_min[i]-min)/rng*100,width=Math.max(10,(D.temperature_2m_max[i]-D.temperature_2m_min[i])/rng*100);
  return `<div class="daily-row rise${i===0?' today':''}" style="--i:${i}"><div><div class="daily-day">${i===0?'Today':M.dateLabel(day)}</div><div class="daily-desc">${w[0]}</div></div><span class="daily-icon">${w[1]}</span><div class="temp-bar"><span style="margin-left:${left}%;width:${Math.min(width,100-left)}%;animation-delay:${i*70}ms"></span></div><div class="daily-temps"><strong>${M.temp(D.temperature_2m_max[i])}</strong><span class="muted">${M.temp(D.temperature_2m_min[i])}</span></div><div class="daily-rain">☂ ${D.precipitation_sum[i]??0} mm</div></div>`}).join('')}
