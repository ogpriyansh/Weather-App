document.addEventListener('DOMContentLoaded',()=>{Monsoon.initCommon();Monsoon.onChange(renderPlaces);renderPlaces()});
function renderPlaces(){const M=Monsoon,items=M.getSaved(),wrap=document.getElementById('saved-places'),empty=document.getElementById('empty-places');
 wrap.innerHTML='';empty.classList.toggle('hidden',items.length>0);
 items.forEach((p,i)=>{const card=document.createElement('article');card.className='saved-card panel rise';card.style.setProperty('--i',i);
  card.innerHTML=`<div><h3>${M.esc(p.name)}</h3><p>${M.esc([p.admin1,p.country].filter(Boolean).join(', '))}</p><div class="saved-temp" id="t${i}">–<small></small></div></div><div class="saved-actions"><button class="small-btn" data-open="${i}">Open</button><button class="small-btn" data-remove="${i}" aria-label="Remove ${M.esc(p.name)}">✕</button></div>`;
  wrap.append(card);
  M.weather(p).then(d=>{const w=M.weatherInfo(d.current.weather_code),el=document.getElementById('t'+i);if(el)el.innerHTML=`${w[1]} ${M.temp(d.current.temperature_2m)}<small>${w[0]}</small>`}).catch(()=>{})});
 wrap.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{M.setPlace(items[+b.dataset.open]);location.href='index.html'});
 wrap.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{const p=items[+b.dataset.remove];M.removeSaved(+b.dataset.remove);M.toast(p.name+' removed');renderPlaces()})}
