{
const {IC,svg,cssUrl,CATS,SUB,BOUNDS,CENTER,PAL,shrinkImage}=TMN;
const PLACES=[
 {n:'Мост Влюблённых',ll:[57.1577,65.5436]},
 {n:'Набережная Туры',ll:[57.1608,65.5468]},
 {n:'Цветной бульвар',ll:[57.1530,65.5378]},
 {n:'Площадь 400-летия',ll:[57.1546,65.5411]},
 {n:'Драмтеатр',ll:[57.1515,65.5358]},
 {n:'Троицкий монастырь',ll:[57.1660,65.5395]},
 {n:'Затюменский парк',ll:[57.1690,65.5640]},
 {n:'Сквер Депутатов',ll:[57.1498,65.5445]},
];
const GRADS=[['#f06aa6','#ffb347'],['#2fd3bd','#3a5bff'],['#a855f7','#f06aa6'],['#ffb347','#ff5e3a'],['#3a5bff','#2fd3bd'],['#f6a6c9','#7c3aed']];
const MIS_ICONS=['heart','coffee','food','bar','home','shirt','gift','film','shop','sport'];
const POLL_MS=4000;

// ---------- локальные настройки и сессия ----------
const UIKEY='tmn-ui',TKEY='tmn-token';
const U={night:false,cats:CATS.map(c=>c.k)};
try{Object.assign(U,JSON.parse(localStorage.getItem(UIKEY))||{})}catch(e){}
const saveU=()=>{try{localStorage.setItem(UIKEY,JSON.stringify(U))}catch(e){}};
let token=null;try{token=localStorage.getItem(TKEY)}catch(e){}
const setToken=t=>{token=t;try{t?localStorage.setItem(TKEY,t):localStorage.removeItem(TKEY)}catch(e){}};

// ---------- данные с сервера ----------
let R={me:null,people:[],quests:[]},lastJson='',pendingClaim=null;
async function api(method,url,body){
  let r;
  try{r=await fetch(url,{method,cache:'no-store',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined})}
  catch(e){throw new Error('Нет связи с сервером')}
  const d=await r.json().catch(()=>({}));
  if(r.status===401){setToken(null);showOnb();const e=new Error(d.error||'Нужна регистрация');e.auth=true;throw e}
  if(!r.ok)throw new Error(d.error||'Ошибка сервера');
  return d;
}
const fail=e=>{if(!e.auth)toast(e.message||'Ошибка')};
function norm(d){
  d.people.forEach(p=>{p.ll=[p.lat,p.lng];p.tags=p.tags||[]});
  d.quests.forEach(m=>{m.ll=[m.lat,m.lng]});
  (d.venues||[]).forEach(v=>{v.ll=[v.lat,v.lng]});
  d.me.ll=d.me.lat!=null?[d.me.lat,d.me.lng]:null;
  return d;
}
async function load(silent){
  if(!token)return;
  const d=await api('GET','/api/state');
  const s=JSON.stringify(d);
  if(s===lastJson)return;
  const prev=R;lastJson=s;R=norm(d);
  if(!silent&&prev.me)notify(prev,R);
  render();
}
function notify(a,b){
  const oldM=new Set(a.people.filter(p=>p.match).map(p=>p.id));
  b.people.filter(p=>p.match&&!oldM.has(p.id)).forEach(p=>banner('Новый контакт',`${p.name} тоже отметил(а) вас`));
  const oldQ=new Map(a.quests.map(x=>[x.id,x]));
  b.quests.forEach(x=>{
    const o=oldQ.get(x.id);
    if(!o&&x.dir==='in')toast(`${x.other?x.other.name:'Кто-то'} прислал(а) вам квест`);
    if(o&&x.dir==='in'&&x.status==='done'&&o.status!=='done'&&x.code)banner('Визит подтверждён!',`${x.venue?x.venue.name:''} · +${x.reward*10+(R.bonus||20)} респекта`);
    if(o&&x.dir==='out'&&x.status==='done'&&o.status!=='done')toast(`${x.other?x.other.name:'Получатель'} выполнил(а) «${x.title}» — +5 респекта`);
  });
}
function render(){
  drawMe();drawVenues();drawPeople();drawMissions();hud();
  if(tab&&$('#panel').classList.contains('open')&&!(tab==='missions'&&draft))openTab(tab);
  const s=$('#sheet');
  if(s.classList.contains('open')&&s.dataset.kind==='quest'&&!R.quests.find(x=>x.id===s.dataset.id))closeSheet();
}

// ---------- утилиты ----------
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const person=id=>R.people.find(p=>p.id===id);
const matches=()=>R.people.filter(p=>p.match);
const LL=ll=>[ll[1],ll[0]];
const avatar=p=>{
  if(p.photo)return p.photo;
  const i=[...String(p.id||p.name)].reduce((a,c)=>a+c.charCodeAt(0),0)%GRADS.length,[a,b]=GRADS[i];
  const s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="50" cy="40" r="17" fill="rgba(255,255,255,.88)"/><path d="M18 100c4-22 18-32 32-32s28 10 32 32z" fill="rgba(255,255,255,.88)"/><text x="50" y="47" font-family="Oswald,Impact,sans-serif" font-weight="700" font-size="18" text-anchor="middle" fill="${a}">${esc((p.name||'?')[0])}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
};
const hearts=n=>'<span class="hearts-r">'+'♥'.repeat(n)+'<span style="opacity:.3">'+'♥'.repeat(3-n)+'</span></span>';
function km(a,b){const r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r,x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)**2;return 2*6371*Math.asin(Math.sqrt(x))}
const distTxt=ll=>R.me&&R.me.ll?km(R.me.ll,ll).toFixed(2).replace('.',',')+' км':'';

const style=p=>TMN.style(p,U.cats);
const poiFilter=()=>TMN.poiFilter(U.cats);
const loadIcons=()=>TMN.loadIcons(map);

const map=new maplibregl.Map({container:'map',style:style(PAL[U.night?'night':'day']),center:CENTER,zoom:13.3,minZoom:10.8,maxZoom:18.5,maxBounds:BOUNDS,attributionControl:false,dragRotate:false,pitchWithRotate:false});
map.touchZoomRotate.disableRotation();
window.tmnMap=map;
map.addControl(new maplibregl.NavigationControl({showCompass:false}),'bottom-right');
map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
map.on('styleimagemissing',loadIcons);
map.on('load',loadIcons);

function setMode(){
  const p=PAL[U.night?'night':'day'];
  if(map.isStyleLoaded())map.setStyle(style(p));
  document.body.style.background=p.land;
  document.body.classList.toggle('night',U.night);
  $('#modeBtn').textContent=U.night?'День':'Ночь';
}
function setCats(){
  $('#cats').innerHTML=CATS.map(c=>`<button data-cat="${c.k}" class="${U.cats.includes(c.k)?'on':''}" aria-pressed="${U.cats.includes(c.k)}"><i style="background:${c.c}">${svg(c.k)}</i>${c.n}</button>`).join('');
  if(map.getLayer('poi'))map.setFilter('poi',poiFilter());
}

// ---------- маркеры ----------
let peopleM=[],misM=[],meM,pickM;
const mk=(el,ll,o={})=>new maplibregl.Marker({element:el,anchor:o.anchor||'center',offset:o.offset,draggable:o.drag}).setLngLat(LL(ll)).addTo(map);
const el=html=>{const d=document.createElement('div');d.innerHTML=html;return d.firstElementChild};
const CROWN='<i class="crown" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></svg></i>';
function drawPeople(){
  peopleM.forEach(m=>m.remove());
  peopleM=R.people.map(p=>{
    const c=p.match?'match':p.liked?'liked':'';
    const e=el(`<div class="pin ${c}${p.vip?' vip':''}" title="${esc(p.name)}${p.vip?' · VIP':''}">${p.vip?CROWN:''}</div>`);
    e.style.backgroundImage=cssUrl(avatar(p));
    e.addEventListener('click',ev=>{ev.stopPropagation();showPerson(p.id)});
    return mk(e,p.ll);
  });
}
const RING='<svg class="ring" viewBox="0 0 64 64"><path d="M14 46A22 22 0 0 1 14 18" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M50 18A22 22 0 0 1 50 46" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>';
const questEl=(icon,cl,dist)=>el(`<div class="qm ${cl}">${RING}<div class="drop"></div>${svg(icon,'ico')}<div class="hb">${svg('heart')}</div>${dist?`<div class="dist">${dist}</div>`:''}</div>`);
function drawMissions(){
  misM.forEach(m=>m.remove());
  misM=R.quests.map(m=>{
    const e=questEl(MIS_ICONS.includes(m.icon)?m.icon:'heart',`${m.dir==='in'?'in':''} ${m.status==='done'?'done':''}`,m.status==='done'?'':distTxt(m.ll));
    e.title=m.title;
    e.addEventListener('click',ev=>{ev.stopPropagation();showMission(m.id)});
    return mk(e,m.ll,{anchor:'bottom',offset:[0,22]});
  });
}
function drawMe(){
  if(!R.me||!R.me.ll)return;
  if(meM){meM.setLngLat(LL(R.me.ll));return}
  meM=mk(el('<div class="me-pin" title="Это вы — перетащите"></div>'),R.me.ll,{drag:true});
  meM.on('dragend',()=>{const l=meM.getLngLat();R.me.ll=[l.lat,l.lng];drawMissions();api('PATCH','/api/me',{lat:l.lat,lng:l.lng}).then(()=>load(true)).catch(fail)});
}
const fly=(ll,z)=>map.flyTo({center:LL(ll),zoom:Math.max(map.getZoom(),z||15),duration:700});

// ---------- заведения-партнёры ----------
let venueM=[];
const venueById=id=>(R.venues||[]).find(v=>v.id===id);
const catOf=v=>CATS.find(c=>c.k===v.category)||CATS[0];
const venueIcon=v=>({food:'coffee',culture:'film',fun:'film'}[v.category]||(MIS_ICONS.includes(v.category)?v.category:'heart'));
const venueDraft=id=>{const v=venueById(id);return {venue:v.id,ll:v.ll,place:v.name,icon:venueIcon(v)}};
function drawVenues(){
  venueM.forEach(m=>m.remove());
  venueM=(R.venues||[]).map(v=>{
    const e=TMN.venueEl(v);e.title=v.name;
    e.addEventListener('click',ev=>{ev.stopPropagation();showVenue(v.id)});
    return mk(e,v.ll);
  });
  sendImpressions();
}
// ---------- аналитика партнёров ----------
const track=(id,kind)=>api('POST',`/api/venues/${encodeURIComponent(id)}/event`,{kind}).catch(()=>{});
const seenToday=new Set(),ideaSeen=new Set();
let impT;
function sendImpressions(){
  clearTimeout(impT);
  impT=setTimeout(()=>{
    if(!token||!R.venues)return;
    const b=map.getBounds(),far=map.getZoom()<13;
    const ids=R.venues.filter(v=>(!far||v.plan==='premium')&&b.contains(LL(v.ll))&&!seenToday.has(v.id)).map(v=>v.id);
    if(!ids.length)return;
    ids.forEach(id=>seenToday.add(id));
    api('POST','/api/venues/impressions',{ids:ids.map(Number)}).catch(()=>ids.forEach(id=>seenToday.delete(id)));
  },1200);
}
map.on('moveend',sendImpressions);
const farZoom=()=>document.body.classList.toggle('far',map.getZoom()<13);
map.on('zoom',farZoom);farZoom();
function showVenue(id){
  const v=venueById(id);if(!v)return;
  const c=catOf(v);
  fly(v.ll,15.5);
  track(v.id,'view');
  sheet(`<div class="qc partner"><span class="nq gold">${svg('star')} Партнёр</span><button class="x close" data-a="close" aria-label="Закрыть">✕</button>
  <div class="hd"><div class="let" style="width:56px;height:56px;background-color:${c.c};${v.logo?`background-image:${cssUrl(v.logo)}`:''}">${v.logo?'':svg(c.k).replace('<svg','<svg style="width:26px;height:26px;fill:#fff"')}</div><div><h3>${esc(v.name)}</h3><div class="ap"><b>${esc(c.n)}</b>${v.demo?'<span class="tag">демо</span>':''}</div></div></div>
  <div class="bd">${v.descr?`<p>${esc(v.descr)}</p>`:''}${v.offer||v.codes?`<div class="offer"><b>${svg('gift')} Для пар из приложения</b>${esc(v.offer)}${v.codes?`<small>За подтверждённый визит — +${R.bonus||20} респекта</small>`:''}</div>`:''}</div>
  <div class="loc">${svg('pin')} ${esc(v.address||'Тюмень')}${distTxt(v.ll)?` · ${distTxt(v.ll)}`:''}</div>
  <div class="ft row">${matches().length?`<button class="btn" data-a="venuemis" data-id="${esc(v.id)}">Позвать на свидание сюда</button>`:`<button class="btn" data-a="venuemis" data-id="${esc(v.id)}">Квест сюда</button>`}<a class="btn g" href="https://yandex.ru/maps/?rtext=~${v.lat},${v.lng}&rtt=pd" target="_blank" rel="noopener" data-a="route" data-id="${esc(v.id)}">Маршрут</a></div></div>`,'venue',id);
}

// ---------- заведения ----------
let poiSel=null;
map.on('mouseenter','poi',()=>map.getCanvas().style.cursor='pointer');
map.on('mouseleave','poi',()=>map.getCanvas().style.cursor='');
map.on('click','poi',e=>{
  if(document.body.classList.contains('picking'))return;
  const f=e.features[0],c=CATS.find(x=>x.cls.includes(f.properties.class)),ll=[f.geometry.coordinates[1],f.geometry.coordinates[0]];
  if(!c)return;
  const name=f.properties['name:ru']||f.properties.name||c.n;
  poiSel={ll,name,icon:c.k==='culture'||c.k==='fun'?'film':c.k};
  sheet(`<div class="qc"><span class="nq" style="background:${c.c};color:#fff">${esc(c.n)}</span><button class="x close" data-a="close" aria-label="Закрыть">✕</button>
  <div class="hd"><div class="let" style="background:${c.c}">${svg(c.k).replace('<svg','<svg style="width:24px;height:24px;fill:#fff"')}</div><h3>${esc(name)}</h3></div>
  <div class="bd"><div class="ap">${esc(SUB[f.properties.subclass]||SUB[f.properties.class]||c.n)}</div></div>
  <div class="loc">${svg('pin')} ${distTxt(ll)||'Тюмень'}</div>
  <div class="ft row"><button class="btn" data-a="poimis">Квест сюда</button><button class="btn g" data-a="close">Закрыть</button></div></div>`,'poi');
});

// ---------- UI ----------
let tt,bt;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2800)}
function banner(t,s){$('#bTitle').textContent=t;$('#bSub').textContent=s;$('#banner').classList.add('on');clearTimeout(bt);bt=setTimeout(()=>$('#banner').classList.remove('on'),2400)}
function closeSheet(){const s=$('#sheet');s.classList.remove('open');s.dataset.kind='';s.dataset.id=''}
function sheet(html,kind='',id=''){const e=$('#sheet');e.innerHTML=html;e.dataset.kind=kind;e.dataset.id=id;e.classList.add('open')}
function hud(){
  $('#resp').textContent=R.me?R.me.respect:0;
  const nm=matches().length;$('#bMatch').hidden=!nm;$('#bMatch').textContent=nm;
  const ni=R.quests.filter(m=>m.dir==='in'&&m.status==='new').length;$('#bMis').hidden=!ni;$('#bMis').textContent=ni;
}
const tick=()=>{const d=new Date();$('#clock').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};tick();setInterval(tick,5000);

// ---------- анкета ----------
function showPerson(id){
  const p=person(id);if(!p)return;
  fly(p.ll,15);
  sheet(`<div class="qc">${p.match?'<span class="nq">Пара</span>':''}<button class="x close" data-a="close" aria-label="Закрыть">✕</button>
  <div class="hd"><div class="let${p.vip?' vip':''}" style="width:56px;height:56px;background-image:${cssUrl(avatar(p))}">${p.vip?CROWN:''}</div><div><h3>${esc(p.name)}, ${+p.age}${p.vip?' <span class="ptag">VIP</span>':''}</h3>
  <div class="ap">${svg('heart')}<b>${p.match?'Взаимная симпатия':p.liked?'Вы поставили лайк':'Рядом с вами'}</b></div></div></div>
  <div class="bd">${p.about?`<p>${esc(p.about)}</p>`:''}${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${p.demo?'<span class="tag">демо</span>':''}</div>
  <div class="loc">${svg('pin')} ${distTxt(p.ll)||'Тюмень'}</div>
  <div class="ft row">${p.match?`<button class="btn" data-a="newmis" data-id="${esc(p.id)}">Дать квест</button><button class="btn g" data-a="close">Позже</button>`
   :p.liked?`<button class="btn g" data-a="close">Ждём ответа…</button>`
   :`<button class="btn" data-a="like" data-id="${esc(p.id)}">♥ Нравится</button><button class="btn g" data-a="skip" data-id="${esc(p.id)}">Дальше</button>`}</div></div>`,'person',id);
}
async function like(id){
  const p=person(id);
  const r=await api('POST','/api/likes',{to:+id});
  if(r.match)banner('Новый контакт',`${p.name} тоже отметил(а) вас`);
  else toast('Лайк отправлен. Посмотрим, ответят ли…');
  await load(true);showPerson(id);
}

// ---------- квесты ----------
const whoOf=m=>m.other||{name:m.dir==='in'?'Кто-то':'По ссылке'};
function showMission(id){
  const m=R.quests.find(x=>x.id===id);if(!m)return;
  const w=whoOf(m),isNew=m.dir==='in'&&m.status==='new';
  fly(m.ll,16);
  if(isNew)api('POST',`/api/quests/${encodeURIComponent(m.id)}/seen`).then(()=>load(true)).catch(fail);
  const dist=distTxt(m.ll);
  sheet(`<div class="qc">${isNew?'<span class="nq">Новый квест</span>':m.status==='done'?'<span class="nq" style="background:var(--teal)">Выполнено</span>':''}
  <button class="x close" data-a="close" aria-label="Закрыть">✕</button>
  <div class="hd"><div class="let" ${w.id?`style="background-image:${cssUrl(avatar(w))}"`:''}>${w.id?'':esc(w.name[0])}</div><h3>${esc(m.title)}</h3></div>
  <div class="bd"><div class="ap"><b>+</b>${svg('heart')}${esc(w.name)} ${m.dir==='in'?'оценит это':'получит квест'} <span style="margin-left:auto">${hearts(m.reward)}</span></div>${m.descr?`<p>${esc(m.descr)}</p>`:''}
  ${m.venue?`<div class="offer"><b>${svg('star')} Партнёр · ${esc(m.venue.name)}</b>${esc(m.venue.offer)}
    ${m.code&&m.status!=='done'?(m.dir==='in'?`<div class="code"><span>Код визита — покажите в заведении</span><strong>${esc(m.code)}</strong><small>+${R.bonus||20} респекта сверху за подтверждённый визит</small></div>`:`<div class="code"><span>Код визита у получателя</span><strong>${esc(m.code)}</strong></div>`):''}
  </div>`:''}</div>
  <div class="loc">${svg('pin')} ${esc(m.place||'Точка на карте')}${dist?` · ${dist}`:''}</div>
  <div class="ft row">${m.dir==='in'&&m.status!=='done'?`<button class="btn s" data-a="done" data-id="${esc(m.id)}">Квест выполнен</button>`:''}
  ${m.dir==='out'&&!m.other?`<button class="btn t" data-a="share" data-id="${esc(m.id)}">Ссылка</button>`:''}
  <button class="btn g" data-a="del" data-id="${esc(m.id)}">Удалить</button></div></div>`,'quest',id);
}
async function complete(id){
  const r=await api('POST',`/api/quests/${encodeURIComponent(id)}/done`);
  closeSheet();banner('Квест пройден!',`+${r.respect} респекта`);await load(true);
}
function shareLink(id){
  const url=location.origin+location.pathname+'#q='+encodeURIComponent(id);
  const fallback=()=>sheet(`<div class="qc"><div class="bd" style="padding-top:16px"><p>Скопируйте ссылку:</p><input value="${esc(url)}" onclick="this.select()"></div><div class="ft"><button class="btn g" data-a="close">Готово</button></div></div>`);
  if(!navigator.clipboard)return fallback();
  navigator.clipboard.writeText(url).then(()=>toast('Ссылка скопирована — отправьте её в мессенджер'),fallback);
}
async function claim(id){
  try{await api('POST',`/api/quests/${encodeURIComponent(id)}/claim`);await load(true);banner('Новый квест',R.quests.find(x=>x.id===id)?.title||'');showMission(id)}
  catch(e){fail(e)}
}
function readHash(){
  const h=location.hash.match(/^#q=([\w-]+)$/);if(!h)return;
  history.replaceState(null,'',location.pathname);
  if(token)claim(h[1]);else{pendingClaim=h[1];toast('Зарегистрируйтесь, чтобы принять квест')}
}

// ---------- форма квеста ----------
let draft=null;
function missionForm(o={}){
  draft=draft||{to:matches()[0]?.id||'',reward:2,ll:null,place:'',icon:'heart',venue:null};
  Object.assign(draft,o);
  if(draft.ll)setPick(draft.ll);
  openTab('missions',true);
}
function formHtml(){
  const opts=matches().map(p=>`<option value="${esc(p.id)}" ${draft.to===p.id?'selected':''}>${esc(p.name)}</option>`).join('');
  const ideas=(R.venues||[]).filter(v=>v.ideas);
  ideas.forEach(v=>{if(!ideaSeen.has(v.id)){ideaSeen.add(v.id);track(v.id,'idea_view')}});
  return `<div class="f"><label for="fTo">Кому</label><select id="fTo"><option value="">По ссылке (любому человеку)</option>${opts}</select></div>
  <div class="f"><label for="fTitle">Название</label><input id="fTitle" maxlength="60" value="${esc(draft.title||'')}" placeholder="Забери мою химчистку"></div>
  <div class="f"><label for="fDesc">Описание</label><textarea id="fDesc" maxlength="300" rows="1" placeholder="Пожааалуйста">${esc(draft.desc||'')}</textarea></div>
  <label>Значок</label><div class="pickrow">${MIS_ICONS.map(k=>`<button type="button" data-a="ico" data-k="${k}" class="${draft.icon===k?'on':''}" aria-label="${k}">${svg(k)}</button>`).join('')}</div>
  <label>Награда</label><div class="pickrow">${[1,2,3].map(n=>`<button type="button" data-a="rew" data-n="${n}" class="${draft.reward===n?'on':''}">${'♥'.repeat(n)}</button>`).join('')}</div>
  ${ideas.length?`<label>Идеи для свидания от партнёров</label><div class="ideas">${ideas.map(v=>`<button type="button" class="idea ${draft.venue===v.id?'on':''}" data-a="idea" data-id="${esc(v.id)}"><i style="background:${catOf(v).c}">${svg(catOf(v).k)}</i><span><b>${esc(v.name)}</b>${esc(v.offer)}</span></button>`).join('')}</div>`:''}
  <div class="f"><label for="fPlace">Место</label><select id="fPlace"><option value="">— выбрать из списка —</option>${PLACES.map((p,i)=>`<option value="${i}" ${draft.place===p.n?'selected':''}>${esc(p.n)}</option>`).join('')}</select></div>
  <p class="row" style="margin-top:12px"><button class="btn g" data-a="pick" type="button">${svg('pin').replace('<svg','<svg style="width:16px;height:16px;fill:#fff"')} Указать на карте</button></p>
  <p class="note">${draft.venue?`Партнёр: ${esc(draft.place)} — получатель увидит спецпредложение${venueById(draft.venue)?.codes?' и код визита':''}`:draft.ll?`Точка: ${esc(draft.place||'на карте')} ·${draft.ll[0].toFixed(4)}, ${draft.ll[1].toFixed(4)}`:'Можно также нажать на любое кафе или магазин на карте → «Квест сюда»'}</p>
  <div class="row"><button class="btn" data-a="savemis">Отправить квест</button><button class="btn g" data-a="cancelmis">Отмена</button></div>`;
}
function syncDraft(){if($('#fTitle')){draft.to=$('#fTo').value;draft.title=$('#fTitle').value;draft.desc=$('#fDesc').value}}
function setPick(ll){pickM&&pickM.remove();pickM=mk(questEl(draft.icon,'sel',''),ll,{anchor:'bottom',offset:[0,22]})}
async function saveMission(){
  syncDraft();
  if(!(draft.title||'').trim())return toast('Дайте квесту название');
  if(!draft.ll)return toast('Поставьте точку на карте Тюмени');
  const d=draft;
  const r=await api('POST','/api/quests',{to:d.to?+d.to:null,title:d.title,desc:d.desc||'',reward:d.reward,icon:d.icon,place:d.place,lat:d.ll[0],lng:d.ll[1],venue:d.venue?+d.venue:null});
  draft=null;pickM&&pickM.remove();
  await load(true);openTab('missions');
  banner('Квест отправлен',d.to?`${person(d.to)?.name||''} получит задание`:'Скопируйте ссылку и отправьте');
  showMission(r.id);
}
map.on('click',e=>{
  if(!document.body.classList.contains('picking'))return;
  draft.ll=[e.lngLat.lat,e.lngLat.lng];draft.place='';draft.venue=null;setPick(draft.ll);
  document.body.classList.remove('picking');openTab('missions',true);
});

// ---------- панель ----------
let tab=null;
function openTab(t,form){
  if(!R.me)return;
  tab=t;
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));
  $('#ptitle').textContent={people:'Анкеты рядом',matches:'Взаимные симпатии',missions:form&&draft?'Новый квест':'Квесты',profile:'Мой профиль'}[t];
  let h='';
  if(t==='people'){
    const list=R.people.filter(p=>!p.match);
    h=list.length?list.map(p=>card(p,p.liked?'<span class="tag t">лайк</span>':'')).join(''):'<div class="empty">Вы посмотрели всех в округе. Загляните позже.</div>';
    if(R.people.some(p=>p.demo))h+='<p class="note">Анкеты с пометкой «демо» — примеры, они отвечают автоматически.</p>';
  }else if(t==='matches'){
    const m=matches();
    h=m.length?m.map(p=>card(p,'<span class="tag p">пара</span>')).join(''):'<div class="empty">Пока пусто. Ставьте лайки — при взаимности человек появится здесь.</div>';
  }else if(t==='missions'){
    if(form&&draft)h=formHtml();
    else{
      h=`<p><button class="btn" data-a="newmis" style="width:100%">+ Создать квест</button></p>`;
      h+=R.quests.length?R.quests.map(m=>`<div class="card" data-a="mis" data-id="${esc(m.id)}"><div class="sq" style="${m.status==='done'?'background:var(--teal)':m.dir==='in'?'':'background:#fff'}">${svg(MIS_ICONS.includes(m.icon)?m.icon:'heart')}</div><div><h3>${esc(m.title)}</h3><p>${m.dir==='in'?'от':'для'} ${esc(whoOf(m).name)} · ${hearts(m.reward)}</p>${m.status==='new'?`<span class="tag p">${m.dir==='in'?'новый':'не открыт'}</span>`:''}${m.status==='done'?'<span class="tag t">выполнено</span>':''}</div></div>`).join('')
        :'<div class="empty">Квестов пока нет. Получите пару — и вам пришлют первое задание.</div>';
    }
  }else if(t==='profile'){
    const me=R.me;
    h=`<div class="card" style="cursor:default"><div class="ava" style="width:72px;height:72px;background-image:${cssUrl(avatar(me))}"></div><div><h3>${esc(me.name)}, ${+me.age}</h3><p>${esc(me.about||'Пока ничего о себе')}</p></div></div>
    <div class="row" style="margin:8px 0 14px"><span class="tag p">♥ ${+me.respect} респекта</span><span class="tag">${matches().length} пар</span><span class="tag">${R.quests.filter(m=>m.dir==='in'&&m.status==='done').length} квестов пройдено</span></div>
    <p class="note">Синяя точка на карте — это вы. Перетащите её в свой район, от неё считается расстояние до квестов.</p>
    <div class="row"><button class="btn g" data-a="edit">Изменить профиль</button><button class="btn g" data-a="logout">Выйти</button></div>
    <p class="note" style="margin-top:18px">Есть кафе, бар или студия в Тюмени? <a href="business.html" style="color:var(--pinkL)">Станьте партнёром</a> — пары будут приходить к вам на свидания.</p>`;
  }
  const body=$('#pbody'),y=body.scrollTop;
  body.innerHTML=h;body.scrollTop=y;$('#panel').classList.add('open');
}
const card=(p,extra)=>`<div class="card${p.vip?' vip':''}" data-a="person" data-id="${esc(p.id)}"><div class="ava" style="background-image:${cssUrl(avatar(p))}">${p.vip?CROWN:''}</div><div><h3>${esc(p.name)}, ${+p.age}${p.vip?' <span class="ptag">VIP</span>':''}</h3><p>${esc((p.about||'').slice(0,62))}${(p.about||'').length>62?'…':''}</p>${extra}</div></div>`;

// ---------- события ----------
document.addEventListener('click',e=>{
  const c=e.target.closest('[data-cat]');
  if(c){const k=c.dataset.cat;U.cats=U.cats.includes(k)?U.cats.filter(x=>x!==k):[...U.cats,k];saveU();setCats();return}
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,id=b.dataset.id;
  const run=fn=>{if(b.disabled)return;b.disabled=true;Promise.resolve().then(fn).catch(fail).finally(()=>{b.disabled=false})};
  if(a==='close')closeSheet();
  else if(a==='like')run(()=>like(id));
  else if(a==='skip')run(async()=>{await api('POST','/api/skips',{to:+id});closeSheet();await load(true)});
  else if(a==='person')showPerson(id);
  else if(a==='mis')showMission(id);
  else if(a==='newmis'){closeSheet();missionForm(id?{to:id}:{})}
  else if(a==='poimis'){closeSheet();draft=null;missionForm({ll:poiSel.ll,place:poiSel.name,icon:MIS_ICONS.includes(poiSel.icon)?poiSel.icon:'heart'})}
  else if(a==='venue')showVenue(id);
  else if(a==='venuemis'){track(id,'cta');closeSheet();draft=null;missionForm(venueDraft(id))}
  else if(a==='route')track(id,'route');
  else if(a==='idea'){track(id,'idea_click');syncDraft();Object.assign(draft,venueDraft(id));setPick(draft.ll);fly(draft.ll,16);openTab('missions',true)}
  else if(a==='rew'){syncDraft();draft.reward=+b.dataset.n;openTab('missions',true)}
  else if(a==='ico'){syncDraft();draft.icon=b.dataset.k;draft.ll&&setPick(draft.ll);openTab('missions',true)}
  else if(a==='pick'){syncDraft();document.body.classList.add('picking')}
  else if(a==='savemis')run(saveMission);
  else if(a==='cancelmis'){draft=null;pickM&&pickM.remove();openTab('missions')}
  else if(a==='done')run(()=>complete(id));
  else if(a==='share')shareLink(id);
  else if(a==='del')run(async()=>{await api('DELETE',`/api/quests/${encodeURIComponent(id)}`);closeSheet();await load(true)});
  else if(a==='edit')showOnb();
  else if(a==='logout'){if(b.dataset.sure){setToken(null);location.reload()}else{b.dataset.sure=1;b.textContent='Точно? Нажмите ещё раз'}}
});
document.addEventListener('change',e=>{
  if(e.target.id==='fPlace'&&e.target.value!==''){syncDraft();const p=PLACES[+e.target.value];draft.ll=p.ll;draft.place=p.n;draft.venue=null;setPick(p.ll);fly(p.ll,16);openTab('missions',true)}
});
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{
  if(tab===b.dataset.tab&&$('#panel').classList.contains('open')){$('#panel').classList.remove('open');b.classList.remove('on');tab=null;return}
  openTab(b.dataset.tab,b.dataset.tab==='missions'&&!!draft);
});
$('#pclose').onclick=()=>{$('#panel').classList.remove('open');document.querySelectorAll('#nav button').forEach(b=>b.classList.remove('on'));tab=null};
$('#modeBtn').onclick=()=>{U.night=!U.night;saveU();setMode()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('picking');closeSheet()}});

// ---------- регистрация / профиль: слайды ----------
let photo=null;
// Свои фоны для слайдов: положите файлы в public/img/ и перечислите здесь, например ['img/onb-1.jpg','img/onb-2.jpg'].
// Пока список пуст, фон — нарисованный закат.
const ONB_PHOTOS=[];
function shrink(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas'),s=256,k=Math.max(s/img.width,s/img.height);c.width=c.height=s;c.getContext('2d').drawImage(img,(s-img.width*k)/2,(s-img.height*k)/2,img.width*k,img.height*k);res(c.toDataURL('image/jpeg',.82))};img.onerror=rej;img.src=URL.createObjectURL(file)})}
const showPhoto=()=>{const a=$('#onbAva');if(photo){a.style.backgroundImage=cssUrl(photo);a.textContent=''}};
$('#onbFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await shrink(f);showPhoto()}catch(_){toast('Не удалось открыть фото')}};

const slides=[...document.querySelectorAll('#onb .slide')];
let si=0,firstSlide=0;
const GENDER={f:'Девушка',m:'Парень'},LOOK={f:'ищет девушку',m:'ищет парня',all:'ищет всех'};
function checkSlide(k){
  if(k==='gender'&&!$('#oGender').value)return 'Выбери вариант';
  if(k==='name'&&!$('#oName').value.trim())return 'Напиши имя';
  if(k==='age'){const a=+$('#oAge').value;if(!a||a<18)return 'Только 18+';if(a>99)return 'Проверь возраст'}
  if(k==='look'&&!$('#oLook').value)return 'Выбери вариант';
}
function goSlide(i){
  i=Math.max(firstSlide,Math.min(slides.length-1,i));
  slides.forEach((s,j)=>{s.classList.toggle('on',j===i);s.classList.toggle('out',j<i);s.inert=j!==i});
  si=i;
  const k=slides[i].dataset.s,total=slides.length-1-firstSlide,n=i-firstSlide;
  $('#onbProg').innerHTML=slides.slice(firstSlide+1).map((_,j)=>`<i class="${j<n?'on':''}"></i>`).join('');
  $('#onbStep').textContent=n?`${n}/${total}`:'';
  const canClose=i===firstSlide&&!!R.me;
  $('#onbBack').classList.toggle('on',i>firstSlide||canClose);
  $('#onbBack').setAttribute('aria-label',canClose?'Закрыть':'Назад');
  $('#onbBack').innerHTML=canClose?'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>':'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  $('.onb-nav').classList.toggle('hide',['intro','gender','look','done'].includes(k));
  $('#onbNext').textContent=k==='photo'&&!photo?'Пропустить':'Дальше';
  $('.onb-art').style.transform=`translateX(${-n*1.2}%) scale(${1+n*.012})`;
  if(ONB_PHOTOS.length){
    const bg=$('.onb-bg');bg.classList.add('has-photos');
    if(!bg.querySelector('.onb-photo[data-i]')){bg.querySelector('.onb-photo').remove();bg.insertAdjacentHTML('afterbegin',ONB_PHOTOS.map((u,j)=>`<div class="onb-photo" data-i="${j}" style="background-image:${cssUrl(u)}"></div>`).join(''))}
    const cur=(i-firstSlide)%ONB_PHOTOS.length;
    bg.querySelectorAll('.onb-photo').forEach(p=>p.classList.toggle('on',+p.dataset.i===cur));
  }
  if(k==='done'){
    const g=$('#oGender').value;
    $('#onbSumName').textContent=`${$('#oName').value.trim()}, ${+$('#oAge').value}`;
    $('#onbSumMeta').textContent=`${GENDER[g]} · ${LOOK[$('#oLook').value]} · Тюмень`;
    $('#onbSumAbout').textContent=$('#oAbout').value.trim()||'Биография пока пустая — можно дописать позже в профиле.';
    const av=$('#onbSumAva');av.style.backgroundImage=photo?cssUrl(photo):cssUrl(avatar({name:$('#oName').value||'?',gender:g}));
    $('#onbForm button[type=submit]').textContent=R.me?'Сохранить':'Начать игру';
  }
  setTimeout(()=>{const f=slides[i].querySelector('input:not([type=hidden]):not([type=file]),textarea,[aria-checked=true],.opt,[data-next],button[type=submit]');f?.focus({preventScroll:true})},380);
}
function nextSlide(){
  const err=checkSlide(slides[si].dataset.s);
  if(err){toast(err);return}
  goSlide(si+1);
}
function markOpts(){
  document.querySelectorAll('#onb .opt').forEach(o=>o.setAttribute('aria-checked',$('#'+o.dataset.set).value===o.dataset.v));
}
$('#onb').addEventListener('click',e=>{
  const o=e.target.closest('.opt');
  if(o){$('#'+o.dataset.set).value=o.dataset.v;markOpts();setTimeout(nextSlide,260);return}
  if(e.target.closest('[data-next]'))return nextSlide();
  const st=e.target.closest('[data-age]');
  if(st){const a=$('#oAge');a.value=Math.max(18,Math.min(99,(+a.value||23)+ +st.dataset.age));return}
  const sg=e.target.closest('[data-add]');
  if(sg){const t=$('#oAbout');const add=sg.dataset.add;if(!t.value.includes(add)){const v=(t.value.trim()?t.value.trim().replace(/[.!]?$/,'. '):'')+add;t.value=v.slice(0,160)}t.focus();return}
});
$('#onbNext').onclick=nextSlide;
$('#onbBack').onclick=()=>{if(si===firstSlide&&R.me)$('#onb').classList.remove('on');else goSlide(si-1)};
$('#onb').addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.shiftKey&&e.target.tagName!=='BUTTON'&&slides[si].dataset.s!=='done'){e.preventDefault();nextSlide()}
  if(e.key==='Escape'&&R.me){$('#onb').classList.remove('on')}
  const o=e.target.closest?.('.opt');
  if(o&&['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)){
    e.preventDefault();const all=[...o.parentNode.querySelectorAll('.opt')],d=['ArrowDown','ArrowRight'].includes(e.key)?1:-1;
    all[(all.indexOf(o)+d+all.length)%all.length].focus();
  }
});
function showOnb(){
  const me=R.me;$('#onb').classList.add('on');
  if(me){$('#oName').value=me.name;$('#oAge').value=me.age;$('#oGender').value=me.gender;$('#oLook').value=me.look;$('#oAbout').value=me.about;photo=me.photo||null;showPhoto()}
  firstSlide=me?1:0;markOpts();goSlide(firstSlide);
}
$('#onbForm').onsubmit=async e=>{
  e.preventDefault();
  if(slides[si].dataset.s!=='done')return nextSlide();
  for(const s of slides){const err=checkSlide(s.dataset.s);if(err){goSlide(slides.indexOf(s));return toast(err)}}
  const btn=$('#onbForm button[type=submit]');
  const body={name:$('#oName').value.trim(),age:+$('#oAge').value,gender:$('#oGender').value,look:$('#oLook').value,about:$('#oAbout').value.trim(),photo};
  btn.disabled=true;
  try{
    const isNew=!token;
    if(isNew){const r=await api('POST','/api/register',body);setToken(r.token)}
    else await api('PATCH','/api/me',body);
    $('#onb').classList.remove('on');
    lastJson='';await load(true);openTab('people');
    if(isNew)banner('Добро пожаловать',`Тюмень, ${body.name}`);
    if(pendingClaim){const id=pendingClaim;pendingClaim=null;claim(id)}
  }catch(err){fail(err)}finally{btn.disabled=false}
};

// ---------- старт ----------
setCats();setMode();
readHash();
window.addEventListener('hashchange',readHash);
if(token)load(true).then(()=>openTab('people')).catch(fail);else showOnb();
setInterval(()=>{if(token&&!document.hidden)load().catch(()=>{})},POLL_MS);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token)load().catch(()=>{})});
}
