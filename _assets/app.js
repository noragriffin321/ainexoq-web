const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`
const resorts = [
  ['Val Thorens','France','Savoie',53,3230,32,79,[12,6,2],'night'],
  ['Les Deux Alpes','France','Isère',50,3600,42,66,[9,8,1],'dawn'],
  ["Alpe d’Huez",'France','Isère',48,3350,82,69,[7,4,0],'lodge'],
  ['Serre Chevalier','France','Hautes-Alpes',41,2800,54,64,[3,6,2],'valley'],
  ['Sölden','Austria','Tyrol',32,3250,33,78,[2,7,9],'slopes'],
  ['Pila','Italy','Aosta Valley',24,2750,12,54,[6,2,1],'valley'],
  ['Passo Tonale','Italy','Trentino',21,3100,27,62,[5,4,7],'dawn'],
  ['Saas-Fee','Switzerland','Valais',19,3600,21,89,[0,4,8],'night'],
  ['St. Anton','Austria','Tyrol',18,2811,86,81,[5,6,4],'lodge'],
  ['Obergurgl','Austria','Tyrol',17,3080,23,77,[3,2,7],'slopes'],
  ['Laax','Switzerland','Graubünden',15,3017,27,85,[1,3,7],'valley'],
  ['Isola 2000','France','Alpes-Maritimes',6,2610,21,44,[8,5,4],'lodge']
].map(([name,country,area,fresh,top,lifts,price,days,photo],id)=>({name,country,area,fresh,top,lifts,price,days,photo,id}))
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('ainexoq-'+key)) ?? fallback}catch{return fallback}
}
function store(key,value){
  try{localStorage.setItem('ainexoq-'+key, JSON.stringify(value))}catch{}
}
let imperial = read('imperial',false)
const saved = new Set(read('saved',[]))
const snow = n => imperial ? (n/2.54).toFixed(1)+' in' : n+' cm'
const altitude = n => imperial ? Math.round(n*3.28084)+' ft' : n+' m'
const flag = r => `<i class="flag ${r.country}" aria-hidden="true"></i>`
const photo = r => `<div class="photo ${r.photo}"></div>`
const attrs = r => `type="button" data-id="${r.id}"`
const options = resorts.map(r=>`<option value="${r.id}">${r.name}, ${r.country}</option>`).join('')
const dialog = $('dialog')
function modal(title,body){
  $('#content').innerHTML = `<h2 id="modalTitle">${title}</h2>`+body
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
}
$('.close').onclick = ()=>dialog.close()
dialog.onclick = e=>{if(e.target===dialog){
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
}}
function chart(r){
  return '<div class="chart">'+r.days.map((n,j)=>`<div><b>${snow(n)}</b><svg viewBox="0 0 90 8" aria-hidden="true"><rect width="90" height="8" rx="4" fill="#e1edf6"/><rect width="${n*7.5}" height="8" rx="4" fill="#2165a3"/></svg>Day ${j+1}</div>`).join('')+'</div>'
}
function details(r){
  modal(r.name,`<p>${flag(r)} ${r.area}, ${r.country}</p>${photo(r)}<div class="stats"><b>${snow(r.fresh)} fresh</b><span>${altitude(r.top)} top</span><span>${r.lifts} lifts</span><span>€${r.price}/day</span></div><h3>Three-day snowfall outlook</h3>${chart(r)}<p>Sample conditions · 1 January · Illustrative prices</p><button class="primary" id="save"></button>`)
  const btn=$('#save')
  const label=()=>btn.textContent=saved.has(r.name)?'Remove from saved':'Save resort'
  label()
  btn.onclick=()=>{
    if(saved.has(r.name)) saved.delete(r.name)
    else saved.add(r.name)
    store('saved',[...saved])
    label()
    savedState()
  }
}
function savedState(){
  $('header .saved').innerHTML=icon('heart')+' Saved'+(saved.size?' ('+saved.size+')':'')
}
function rows(list){
  return list.map(r=>`<button ${attrs(r)}>${flag(r)} ${r.name}<span>${snow(r.fresh)} · €${r.price}</span></button>`).join('')||'<p>No matching resorts. Try France or Tyrol.</p>'
}
all('.saved').forEach(btn=>btn.onclick=()=>modal('Saved resorts',saved.size?
  '<p>Fresh snow · Adult day pass</p>'+rows(resorts.filter(r=>saved.has(r.name))):
  '<p>Open a resort and select Save resort to compare your favourites here.</p><a class="primary" href="explore.html">Browse resorts</a>'))
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-id]')
  if(button)details(resorts[button.dataset.id])
  if($('.results') && (!e.target.closest('.finder')||button))$('.results').hidden=true
  if(!e.target.closest('.menu'))menu(false)
})
function menu(open){
  $('.menu').setAttribute('aria-expanded',open)
  $('nav').classList.toggle('open',open)
}
$('.menu').onclick=()=>menu(!$('nav').classList.contains('open'))
window.addEventListener('scroll',()=>$('header').classList.toggle('solid',scrollY>35),{passive:true})
const input=$('.finder input'), select=$('.finder select'), grid=$('.grid')
const normalize=s=>s.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'')
function filter(show=true){
  const term=normalize(input.value)
  const list=resorts.filter(r=>input.hidden ? select.value===''||r.id===Number(select.value) :
    normalize([r.name,r.country,r.area].join(' ')).includes(term))
  if(grid){
    if($('#sort').selectedIndex===1)list.sort((a,b)=>a.price-b.price)
    if($('#sort').selectedIndex===2)list.sort((a,b)=>b.top-a.top)
    $('.directory h2').textContent=list.length+' resort'+(list.length===1?'':'s')
    grid.innerHTML=list.map(r=>`<button ${attrs(r)} class="card">${photo(r)}<span class="info"><small>${r.area} · ${r.country}</small><strong>${flag(r)}${r.name}</strong><span class="stats"><b>${snow(r.fresh)}</b> ${altitude(r.top)} · €${r.price}/day</span></span></button>`).join('')||'<p>Try a different resort or country.</p>'
  }else{
    $('.results').innerHTML=rows(list)
    $('.results').hidden=!show||input.hidden
  }
  return list
}
if(input){
  select.innerHTML='<option value="">Choose a resort</option>'+options
  all('.switch button').forEach((btn,j)=>btn.onclick=()=>{
    all('.switch button').forEach(b=>b.setAttribute('aria-pressed',b===btn))
    input.hidden=!!j
    select.hidden=!j
    filter(false)
    ;(j?select:input).focus()
  })
  input.oninput=()=>filter()
  input.onkeydown=e=>{if(e.key==='ArrowDown'&&!$('.results').hidden){e.preventDefault();$('.results button')?.focus()}}
  input.onfocus=()=>{if(input.value)filter()}
  select.onchange=()=>{filter(false);if(!grid&&select.value)details(resorts[select.value])}
  $('form').onsubmit=e=>{
    e.preventDefault()
    const list=filter()
    if(list.length===1)details(list[0])
    else if(grid)$('.directory').scrollIntoView()
    else if(input.hidden)select.focus()
  }
  if(grid)$('#sort').onchange=()=>filter()
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if($('.results'))$('.results').hidden=true
    menu(false)
  }
})
const region=$('#region')
function ranking(){
  const list=resorts.filter(r=>region.value==='Europe'||r.country===region.value)
  const r=list[0]
  $('#feature').innerHTML=`${photo(r)}<div class="info"><small># 1 · BEST CONDITIONS</small><button ${attrs(r)}>${flag(r)}${r.name} ›</button><div class="stats"><b>${snow(r.fresh)}</b> Fresh snow · 24 hours</div><h3>Three-day snowfall outlook</h3>${chart(r)}</div>`
  $('tbody').innerHTML=list.map((r,j)=>`<tr><td>${j+1}</td><td><button ${attrs(r)}>${flag(r)}${r.name}</button></td><td>${snow(r.fresh)}</td><td>${altitude(r.top)}</td><td>${r.lifts}</td><td>€${r.price}</td></tr>`).join('')
  $('.quick').innerHTML=[resorts[0],resorts[4],resorts[7]].map(r=>`<button ${attrs(r)}>${icon('cloud')}<span>${r.name}<strong>${snow(r.fresh)}</strong></span></button>`).join('')
}
function refresh(){
  $('.units span').textContent=imperial?'Imperial':'Metric'
  if(region)ranking()
  if(input)filter(false)
}
$('.units').onclick=()=>{imperial=!imperial;store('imperial',imperial);refresh()}
if(region){
  region.innerHTML=['Europe',...new Set(resorts.map(r=>r.country))].map(x=>'<option>'+x+'</option>').join('')
  region.onchange=ranking
  $('#resort').innerHTML=options
  for(const field of all('.pair select'))field.innerHTML=Array.from({length:14},(_,j)=>'<option>'+(j+1)+'</option>').join('')
  $('#adults').value=2
  $('#days').value=3
  function estimate(){
    const rate=resorts[$('#resort').value].price, days=$('#days').value, people=$('#adults').value
    $('output').innerHTML=`€${rate} × ${days} day${days==1?"":"s"} × ${people} adult${people==1?"":"s"} <strong>€${(rate*days*people).toLocaleString('en-US')}</strong>`
  }
  $('.budget').onchange=estimate
  estimate()
  const guides=[
    ['slopes','How to read a mountain snow report','Start with the station elevation. A summit reading tells you little about the last kilometre back to the village. Compare the upper and lower stations before choosing your base.','Next, check when the observation was taken. An overnight total can already be part of a rolling 24-hour figure. Adding the two counts the same snow twice.'],
    ['dawn','Fresh snow and base depth explained','Fresh snow measures accumulation over a stated period. Base depth describes the full layer on the ground at a measuring point.','A week with 30 cm of new snow can increase the base by much less. Older layers settle under the added weight, and daytime warmth can melt part of the surface.'],
    ['lodge','Picking a village for a mixed group','Mark the meeting point before looking at piste mileage. A village with a pedestrian gondola lets walkers and skiers meet for lunch above the valley.','Check the return route too. A beginner may want a gondola down while the rest of the group skis to the base. Compare the last download time with your lunch plans.'],
    ['valley','Comparing summit elevations','A high summit can hide a surprisingly low base. Subtract the base altitude from the top station to get a rough sense of vertical range.','Check which runs actually link the two. A large area may span several valleys and require another lift to reach the village.'],
    ['night','Budgeting for a long weekend','Multiply the day rate by the days you will actually ski. A Friday arrival and Monday departure may only leave two full days.','Compare that baseline with a weekend ticket. Add equipment rental, locker hire and transfers separately, and check whether your lodging includes a shuttle.']
  ]
  function articles(expanded){
    $('.articles').innerHTML=guides.slice(0,expanded?5:3).map(([photo,title,lead],j)=>`<button class="card">${'<div class="photo '+photo+'"></div>'}<span class="info"><small>FIELD GUIDE · 0${j+1}</small><strong>${title}</strong>${j===0?lead:''}</span></button>`).join('')
    all('.articles button').forEach((btn,j)=>btn.onclick=()=>{
      const [photo,title,...text]=guides[j]
      modal(title,`<div class="photo ${photo}"></div>`+text.map(t=>'<p>'+t+'</p>').join(''))
    })
    $('#more').innerHTML=(expanded?'Show less':'View more')+icon('arrow')
    $('#more').onclick=()=>articles(!expanded)
  }
  articles(false)
  all('details').forEach(item=>item.ontoggle=()=>{if(item.open)all('details').forEach(other=>{if(other!==item)other.open=false})})
}
savedState()
refresh()
