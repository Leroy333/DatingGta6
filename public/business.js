{
const {svg,esc,cssUrl,CATS,BOUNDS,CENTER,PAL}=TMN;
const $=s=>document.querySelector(s);
const KEY='tmn-biz-token';
let token=null;try{token=localStorage.getItem(KEY)}catch(e){}
const setToken=t=>{token=t;try{t?localStorage.setItem(KEY,t):localStorage.removeItem(KEY)}catch(e){}};
let PLANS={},BONUS=20,data=null,tt,wantPlan=null;
const rub=n=>n.toLocaleString('ru-RU')+' ₽';
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3000)}
async function api(method,url,body){
  let r;
  try{r=await fetch(url,{method,cache:'no-store',headers:{'Content-Type':'application/json',...(token?{'X-Biz-Token':token}:{})},body:body?JSON.stringify(body):undefined})}
  catch(e){throw new Error('Нет связи с сервером')}
  const d=await r.json().catch(()=>({}));
  if(r.status===401&&token){setToken(null);show();}
  if(!r.ok)throw new Error(d.error||'Ошибка сервера');
  return d;
}

// ---------- тарифы ----------
function renderPlans(){
  $('#plans').innerHTML=Object.entries(PLANS).map(([k,p])=>`<div class="plan ${k==='business'?'hit':''}">${k==='business'?'<span class="tag">Рекомендуем</span>':''}
    <h3>${esc(p.name)}</h3><div class="price">${rub(p.price)} <small>/ мес</small></div>
    <ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>
    <a class="btn ${k==='business'?'gold':'g'}" href="#join" data-plan="${k}">${token?'Перейти на тариф':'Выбрать'}</a></div>`).join('');
}

// ---------- форма заведения ----------
let form={plan:'business',logo:null,ll:null},fmap,fmarker;
function formHtml(v){
  return `<form id="vForm" class="box"><div class="grid2"><div>
   <label for="vName">Название</label><input id="vName" maxlength="60" required value="${esc(v.name||'')}" placeholder="Кофейня «Тура»">
   <label for="vCat">Категория</label><select id="vCat">${CATS.map(c=>`<option value="${c.k}" ${v.category===c.k?'selected':''}>${c.n}</option>`).join('')}</select>
   <label for="vOffer">Спецпредложение для пар</label><input id="vOffer" maxlength="140" required value="${esc(v.offer||'')}" placeholder="Два десерта по цене одного">
   <label for="vDescr">Пара слов о месте</label><textarea id="vDescr" maxlength="300" placeholder="Уютный зал, живая музыка по пятницам">${esc(v.descr||'')}</textarea>
   <label for="vAddr">Адрес</label><input id="vAddr" maxlength="120" value="${esc(v.address||'')}" placeholder="ул. Республики, 1">
   <label for="vContact">Контакт для связи (не публикуется)</label><input id="vContact" maxlength="80" required value="${esc(v.contact||'')}" placeholder="Телефон или Telegram">
   <input type="file" id="vLogo" accept="image/*" class="sr"><label class="logo-pick" for="vLogo"><span class="ava" id="vLogoPrev">+</span><span>Логотип или фото<br><small class="note">Квадратное, видно на метке</small></span></label>
  </div><div>
   <label>Тариф</label><div class="planpick">${Object.entries(PLANS).map(([k,p])=>`<button type="button" data-pick="${k}" class="${form.plan===k?'on':''}">${esc(p.name)}<small>${rub(p.price)}/мес</small></button>`).join('')}</div>
   <label>Точка на карте — нажмите, где находится заведение</label><div class="pmap" id="pmap"></div>
   <p class="note" id="llNote">${form.ll?'Точка выбрана':'Точка не выбрана'}</p>
  </div></div>
  <p><button class="btn gold" type="submit">${v.name?'Сохранить':'Отправить на модерацию'}</button></p></form>`;
}
function mountForm(host,v){
  form={plan:v.plan||form.plan||'business',logo:v.logo||null,ll:v.lat!=null?[v.lat,v.lng]:null};
  host.innerHTML=formHtml(v);
  if(form.logo)setLogo();
  fmap&&fmap.remove();
  fmap=new maplibregl.Map({container:'pmap',style:TMN.style(PAL.day,CATS.map(c=>c.k)),center:form.ll?[form.ll[1],form.ll[0]]:CENTER,zoom:form.ll?15:12.5,minZoom:10.8,maxBounds:BOUNDS,attributionControl:{compact:true},dragRotate:false});
  fmap.on('styleimagemissing',()=>TMN.loadIcons(fmap));
  fmap.on('click',e=>{form.ll=[e.lngLat.lat,e.lngLat.lng];placeMarker();$('#llNote').textContent='Точка выбрана'});
  placeMarker();
  $('#vLogo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{form.logo=await TMN.shrinkImage(f);setLogo();placeMarker()}catch(_){toast('Не удалось открыть картинку')}};
  $('#vCat').onchange=$('#vName').oninput=()=>placeMarker();
  $('#vForm').onsubmit=submitForm;
}
function setLogo(){const a=$('#vLogoPrev');a.style.backgroundImage=cssUrl(form.logo);a.textContent=''}
function placeMarker(){
  if(!fmap||!form.ll)return;
  fmarker&&fmarker.remove();
  const el=TMN.venueEl({name:$('#vName').value||'Ваше место',category:$('#vCat').value,logo:form.logo,plan:form.plan});
  fmarker=new maplibregl.Marker({element:el}).setLngLat([form.ll[1],form.ll[0]]).addTo(fmap);
}
async function submitForm(e){
  e.preventDefault();
  if(!form.ll)return toast('Отметьте заведение на карте');
  const b=e.submitter;b.disabled=true;
  const body={name:$('#vName').value,category:$('#vCat').value,offer:$('#vOffer').value,descr:$('#vDescr').value,address:$('#vAddr').value,contact:$('#vContact').value,logo:form.logo,plan:form.plan,lat:form.ll[0],lng:form.ll[1]};
  try{
    if(token){const r=await api('PATCH','/api/biz/me',body);toast(r.status==='pending'?'Сохранено. Смена тарифа — после подтверждения модератором':'Сохранено')}
    else{const r=await api('POST','/api/biz/register',body);setToken(r.token);toast('Заявка отправлена на модерацию')}
    await show();scrollTo({top:$('#dash').offsetTop-10,behavior:'smooth'});
  }catch(err){toast(err.message)}finally{b.disabled=false}
}

// ---------- кабинет ----------
const ST={pending:'На модерации',active:'Активно',paused:'Приостановлено'};
function dashHtml(d){
  const v=d.venue,s=d.stats,p=d.plan;
  const conv=s.quest.total?Math.round(s.redeem.total/s.quest.total*100):0;
  const max=Math.max(1,...d.days.map(x=>Math.max(x.quest,x.redeem)));
  return `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><h2 style="font-size:clamp(28px,4vw,40px)">${esc(v.name)}</h2><span class="status ${v.status}">${ST[v.status]}</span><span class="status" style="background:var(--card2)">Тариф «${esc(p.name)}»</span></div>
  ${v.status==='pending'?`<p class="lead" style="margin-top:8px">Модератор проверит карточку и свяжется с вами по контакту «${esc(v.contact)}» для оплаты. После подтверждения метка появится на карте.</p>`:'<p class="lead" style="margin-top:8px">Ваша метка на карте. Ниже — что она приносит.</p>'}
  <div class="kpis">
    <div class="kpi main"><span>Пар пришло по коду</span><strong>${s.redeem.total}</strong><small>за 7 дней: ${s.redeem.week}</small></div>
    <div class="kpi"><span>Свиданий назначено у вас</span><strong>${s.quest.total}</strong><small>за 7 дней: ${s.quest.week}</small></div>
    <div class="kpi"><span>Открыли карточку</span><strong>${s.view.total}</strong><small>за 7 дней: ${s.view.week}</small></div>
    <div class="kpi"><span>Дошли из назначенных</span><strong>${conv}%</strong><small>визиты / квесты</small></div>
  </div>
  <div class="box" style="border-top-color:var(--gold)"><h3 style="font-size:20px">Последние 14 дней</h3>
    <div class="chart">${d.days.map(x=>`<div class="day" title="${x.d}: квестов ${x.quest}, визитов ${x.redeem}, показов ${x.view}"><div class="bars"><div class="b q" style="height:${x.quest/max*100}%"></div><div class="b r" style="height:${x.redeem/max*100}%"></div></div><em>${+x.d.slice(8)}</em></div>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--pink)"></i>Назначено свиданий</span><span><i style="background:var(--gold)"></i>Пришло по коду</span></div>
  </div>
  <div class="grid2" style="margin-top:16px">
    <div class="box"><h3 style="font-size:20px">Подтвердить визит</h3>
      ${p.codes?`<p class="note">Пара показывает 6-значный код из квеста. Введите его — визит засчитается, а пара получит +${BONUS} респекта.</p>
      <form id="rForm" class="redeem"><div style="flex:1"><label for="rCode">Код визита</label><input id="rCode" maxlength="7" autocomplete="off" placeholder="A7K2QX" ${v.status!=='active'?'disabled':''}></div><button class="btn gold" ${v.status!=='active'?'disabled':''}>Подтвердить</button></form>
      <div class="result" id="rRes"></div>`:`<p class="note">Коды визита доступны на тарифе «Бизнес» и выше — с ними вы видите, сколько пар реально пришло.</p><a class="btn gold" href="#edit" data-plan="business">Перейти на «Бизнес»</a>`}
    </div>
    <div class="box"><h3 style="font-size:20px">Свидания у вас</h3>
      ${d.recent.length?`<table><thead><tr><th>Когда</th><th>Квест</th><th>Статус</th></tr></thead><tbody>${d.recent.map(r=>`<tr><td>${esc(r.at)}</td><td>${esc(r.title)}</td><td>${r.status==='done'?'пришли':'назначено'}</td></tr>`).join('')}</tbody></table>`:'<p class="note">Пока никто не назначал свидание у вас. Как только пара выберет ваше место — оно появится здесь.</p>'}
    </div>
  </div>
  <details id="edit"><summary>Изменить карточку и тариф</summary><div id="editHost"></div></details>
  <div class="box" style="margin-top:16px;border-top-color:var(--line)"><h3 style="font-size:18px">Ключ доступа к кабинету</h3><p class="note">Сохраните его — по нему можно войти с другого устройства.</p>
    <div class="key"><code id="keyVal">${esc(token)}</code><button class="btn g" type="button" id="copyKey">Копировать</button><button class="btn g" type="button" id="logout">Выйти</button></div></div>`;
}
async function show(){
  if(token){
    try{data=await api('GET','/api/biz/me')}catch(e){if(!token)return show();toast(e.message);return}
    $('#join').hidden=true;$('#dash').hidden=false;$('#heroCta').textContent='Мой кабинет';$('#heroCta').href='#dash';
    $('#dash').innerHTML=dashHtml(data);
    const ed=$('#edit');ed.ontoggle=()=>{if(ed.open&&!$('#vForm'))mountForm($('#editHost'),{...data.venue,plan:wantPlan||data.venue.plan})};
    $('#copyKey').onclick=()=>navigator.clipboard?.writeText(token).then(()=>toast('Ключ скопирован'),()=>toast('Выделите и скопируйте ключ вручную'));
    $('#logout').onclick=()=>{setToken(null);location.reload()};
    const rf=$('#rForm');
    if(rf)rf.onsubmit=async e=>{
      e.preventDefault();const res=$('#rRes');res.className='result';
      try{const r=await api('POST','/api/biz/redeem',{code:$('#rCode').value});res.className='result ok';res.textContent=`Визит подтверждён: ${r.couple} — «${r.title}»`;$('#rCode').value='';setTimeout(show,1500)}
      catch(err){res.className='result err';res.textContent=err.message}
    };
  }else{
    $('#dash').hidden=true;$('#join').hidden=false;
    if(!$('#vForm'))mountForm($('#formHost'),{plan:form.plan});
  }
  renderPlans();
}
document.addEventListener('click',e=>{
  const pp=e.target.closest('[data-pick]');
  if(pp){form.plan=pp.dataset.pick;document.querySelectorAll('[data-pick]').forEach(b=>b.classList.toggle('on',b===pp));placeMarker();return}
  const pl=e.target.closest('[data-plan]');
  if(pl){form.plan=pl.dataset.plan;
    if(token){e.preventDefault();wantPlan=form.plan;const ed=$('#edit');ed.open=true;setTimeout(()=>{document.querySelectorAll('[data-pick]').forEach(b=>b.classList.toggle('on',b.dataset.pick===form.plan));ed.scrollIntoView({behavior:'smooth'})},50)}
    else document.querySelectorAll('[data-pick]').forEach(b=>b.classList.toggle('on',b.dataset.pick===form.plan));
  }
});
$('#showLogin').onclick=e=>{e.preventDefault();$('#loginForm').hidden=false;$('#lKey').focus()};
$('#loginForm').onsubmit=async e=>{e.preventDefault();setToken($('#lKey').value.trim());await show();if(!token)toast('Ключ не подошёл')};

fetch('/api/plans').then(r=>r.json()).then(d=>{PLANS=d.plans;BONUS=d.bonus;show()}).catch(()=>toast('Нет связи с сервером'));
}
