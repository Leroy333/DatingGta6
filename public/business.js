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
let period=30,stats=null,dayMetric='redeem',hourMetric='view',audKind='view';
const DAY_METRICS={impression:'Показы метки',view:'Открытия карточки',cta:'Клики «Позвать сюда»',route:'Маршруты',quest:'Назначено свиданий',redeem:'Пришли по коду'};
const pct=(a,b)=>b?Math.round(a/b*100):0;
const fmt=n=>(+n||0).toLocaleString('ru-RU');
function delta(cur,prev){
  if(!prev&&!cur)return '<small class="dl">нет данных за прошлый период</small>';
  if(!prev)return '<small class="dl up">▲ новое — в прошлом периоде было 0</small>';
  const d=Math.round((cur-prev)/prev*100);
  return `<small class="dl ${d>0?'up':d<0?'down':''}">${d>0?'▲ +':d<0?'▼ ':''}${d}% к прошлым ${period} дн.</small>`;
}
function kpi(label,cur,prev,extra='',main=false){
  return `<div class="kpi${main?' main':''}"><span>${label}</span><strong>${fmt(cur)}</strong>${delta(cur,prev)}${extra}</div>`;
}
function bars(rows,key,label,{lbl,every=1,tip}={}){
  const max=Math.max(1,...rows.map(r=>r[key]));
  return `<div class="cols" style="grid-template-columns:repeat(${rows.length},minmax(0,1fr))">${rows.map((r,i)=>`<div class="col" data-tip="${esc(tip(r))}" tabindex="0"><div class="bar" style="height:${r[key]/max*100}%"></div><em>${i%every===0?lbl(r):''}</em></div>`).join('')}</div>
  <div class="axis"><span>0</span><span>макс. ${fmt(max===1&&!rows.some(r=>r[key])?0:max)} — ${esc(label.toLowerCase())}</span></div>`;
}
function funnel(t){
  const steps=[
    ['Увидели метку на карте',t.impression.cur_u,'уникальных людей'],
    ['Открыли карточку',t.view.cur_u,'уникальных людей'],
    ['Захотели позвать на свидание',t.cta.cur_u+t.idea_click.cur_u,'нажали «Позвать сюда» или выбрали в идеях'],
    ['Назначили свидание',t.quest.cur,'квестов у вас'],
    ['Приглашение открыто',t.quest_seen.cur,'получатель увидел квест'],
    ['Пришли по коду',t.redeem.cur,'подтверждённых визитов'],
  ];
  const top=Math.max(1,...steps.map(s=>s[1]));
  return `<div class="funnel">${steps.map((s,i)=>`<div class="fs"><div class="fl"><b>${s[0]}</b><small>${s[2]}</small></div>
    <div class="fb"><div class="fbar" style="width:${Math.max(s[1]?2:0,s[1]/top*100)}%"></div></div>
    <div class="fv"><strong>${fmt(s[1])}</strong>${i&&steps[i-1][1]&&s[1]<=steps[i-1][1]?`<small>${pct(s[1],steps[i-1][1])}% от пред. шага</small>`:''}</div></div>`).join('')}</div>`;
}
function audienceHtml(a){
  const g=a[audKind],tot=(g.f||0)+(g.m||0);
  const ages=['18–24','25–34','35–44','45+'],amax=Math.max(1,...ages.map(k=>g.ages[k]||0));
  if(!tot)return '<p class="note">Пока нет данных за период.</p>';
  return `<div class="gbar" role="img" aria-label="Девушки ${pct(g.f,tot)}%, парни ${pct(g.m,tot)}%">
      ${g.f?`<div style="flex:${g.f};background:#e85d9c" data-tip="Девушки: ${g.f} (${pct(g.f,tot)}%)"></div>`:''}${g.m?`<div style="flex:${g.m};background:#5b8cff" data-tip="Парни: ${g.m} (${pct(g.m,tot)}%)"></div>`:''}</div>
    <div class="legend"><span><i style="background:#e85d9c"></i>Девушки — ${pct(g.f,tot)}% (${g.f||0})</span><span><i style="background:#5b8cff"></i>Парни — ${pct(g.m,tot)}% (${g.m||0})</span></div>
    <div class="hbars">${ages.map(k=>`<div class="hb" data-tip="${k} лет: ${g.ages[k]||0}"><span>${k}</span><div><i style="width:${(g.ages[k]||0)/amax*100}%"></i></div><b>${g.ages[k]||0}</b></div>`).join('')}</div>`;
}
const chips=(name,opts,cur)=>`<div class="chips" role="group">${Object.entries(opts).map(([k,n])=>`<button type="button" data-${name}="${k}" aria-pressed="${k===cur}" class="${k===cur?'on':''}">${n}</button>`).join('')}</div>`;
const WD=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
function dashHtml(s){
  const v=s.venue,p=s.plan,t=s.totals,qs=s.quests;
  const vis=t.redeem.cur,viewers=t.view.cur_u;
  const dayLbl=r=>String(+r.d.slice(8)),every=Math.ceil(s.series.length/10);
  return `<div class="dhead"><h2>${esc(v.name)}</h2><span class="status ${v.status}">${ST[v.status]}</span><span class="status" style="background:var(--card2)">Тариф «${esc(p.name)}»</span>
    <div class="sp">${chips('period',{7:'7 дней',30:'30 дней',90:'90 дней'},String(period))}<button class="btn g sm" type="button" id="csv">Скачать CSV</button></div></div>
  ${v.status==='pending'?`<p class="lead">Модератор проверит карточку и свяжется с вами по контакту «${esc(v.contact)}» для оплаты. После подтверждения метка появится на карте.</p>`:`<p class="lead">За последние ${period} дней. Сравнение — с предыдущими ${period} днями. Всего с ${s.allTime.since?new Date(s.allTime.since).toLocaleDateString('ru-RU'):'начала'}: ${fmt(s.allTime.visits)} визитов, ${fmt(s.allTime.quests)} свиданий.</p>`}
  <div class="kpis">
    ${kpi('Пришло пар по коду',vis,t.redeem.prev,'',true)}
    ${kpi('Назначено свиданий у вас',t.quest.cur,t.quest.prev)}
    ${kpi('Открыли карточку',t.view.cur,t.view.prev,`<small>${fmt(viewers)} уникальных людей</small>`)}
    ${kpi('Увидели метку на карте',t.impression.cur_u,t.impression.prev_u,'<small>уникальных людей</small>')}
    <div class="kpi"><span>Дошли до вас</span><strong>${qs.n?Math.min(100,pct(qs.done,qs.n))+'%':'—'}</strong><small>из назначенных у вас свиданий</small></div>
  </div>

  <div class="box gold"><h3>Воронка: от метки до визита</h3>${funnel(t)}</div>

  <div class="box"><div class="bh"><h3>По дням</h3>${chips('dm',DAY_METRICS,dayMetric)}</div>
    ${bars(s.series,dayMetric,DAY_METRICS[dayMetric],{lbl:dayLbl,every,tip:r=>`${new Date(r.d+'T12:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}: ${r[dayMetric]}`})}</div>

  <div class="grid2">
    <div class="box"><div class="bh"><h3>Время суток</h3>${chips('hm',{view:'Открытия',redeem:'Визиты'},hourMetric)}</div>
      ${bars(s.hours,hourMetric,hourMetric==='view'?'Открытия карточки':'Визиты',{lbl:r=>r.h,every:3,tip:r=>`${String(r.h).padStart(2,'0')}:00–${String(r.h).padStart(2,'0')}:59 — ${r[hourMetric]}`})}</div>
    <div class="box"><div class="bh"><h3>Дни недели</h3></div>
      <div class="hbars">${(()=>{const mx=Math.max(1,...s.weekdays.map(r=>r[hourMetric]));return s.weekdays.map(r=>`<div class="hb" data-tip="${WD[r.d-1]}: ${r[hourMetric]}"><span>${WD[r.d-1]}</span><div><i style="width:${r[hourMetric]/mx*100}%"></i></div><b>${r[hourMetric]}</b></div>`).join('')})()}</div>
      <p class="note">Показатель — как в графике «Время суток»: ${hourMetric==='view'?'открытия карточки':'визиты'}.</p></div>
  </div>

  <div class="grid2">
    <div class="box"><div class="bh"><h3>Аудитория</h3>${chips('ak',{view:'Открыли карточку',redeem:'Пришли'},audKind)}</div>${audienceHtml(s.audience)}<p class="note">Уникальные люди за период.</p></div>
    <div class="box"><h3>Откуда и как часто</h3>
      <div class="mini">
        <div><strong>${s.distance.n?s.distance.avg_km.toFixed(1).replace('.',','):'—'} км</strong><span>среднее расстояние до вас у тех, кто открыл карточку</span></div>
        <div><strong>${s.distance.n?pct(s.distance.near,s.distance.n)+'%':'—'}</strong><span>живут или гуляют в пределах 2 км</span></div>
        <div><strong>${fmt(s.visitors.people)}</strong><span>человек пришли хотя бы раз (за всё время)</span></div>
        <div><strong>${fmt(s.visitors.repeat)}</strong><span>пришли повторно</span></div>
        <div><strong>${s.avgHoursToVisit!=null?(s.avgHoursToVisit<1?'<1 ч':s.avgHoursToVisit<48?Math.round(s.avgHoursToVisit)+' ч':Math.round(s.avgHoursToVisit/24)+' дн'):'—'}</strong><span>в среднем от приглашения до визита</span></div>
        <div><strong>${qs.n?qs.avg_reward.toFixed(1).replace('.',','):'—'} ♥</strong><span>средняя награда в квестах у вас</span></div>
      </div>
      <p class="note">Расстояние считается по текущей точке пользователя на карте.</p></div>
  </div>

  <div class="box"><h3>Все действия за период</h3>
    <table class="acts"><thead><tr><th>Действие</th><th>Всего</th><th>Людей</th><th>Прошлый период</th></tr></thead><tbody>
    ${[['impression','Метка попала на экран (раз в день на человека)'],['view','Открыли карточку'],['cta','Нажали «Позвать на свидание сюда»'],['route','Нажали «Маршрут»'],['idea_view','Увидели вас в «Идеях для свидания»'],['idea_click','Выбрали вас в «Идеях для свидания»'],['quest','Назначили свидание'],['quest_seen','Получатель открыл приглашение'],['redeem','Пришли и показали код'],['done_self','Отметили визит сами, без кода']]
      .map(([k,n])=>`<tr><td>${n}</td><td>${fmt(t[k].cur)}</td><td>${fmt(t[k].cur_u)}</td><td>${fmt(t[k].prev)}</td></tr>`).join('')}
    </tbody></table>
    <p class="note">Квесты у вас за период: ${fmt(qs.n)} — пришли ${fmt(qs.done)}, приглашение открыто ${fmt(qs.opened)}, ещё не открыто ${fmt(qs.unopened)}.</p></div>

  <div class="grid2">
    <div class="box"><h3>Подтвердить визит</h3>
      ${p.codes?`<p class="note">Пара показывает 6-значный код из квеста. Введите его — визит засчитается, а пара получит +${s.bonus} респекта.</p>
      <form id="rForm" class="redeem"><div style="flex:1"><label for="rCode">Код визита</label><input id="rCode" maxlength="7" autocomplete="off" placeholder="A7K2QX" ${v.status!=='active'?'disabled':''}></div><button class="btn gold" ${v.status!=='active'?'disabled':''}>Подтвердить</button></form>
      <div class="result" id="rRes"></div>`:`<p class="note">Коды визита доступны на тарифе «Бизнес» и выше — с ними вы видите, сколько пар реально пришло.</p><a class="btn gold" href="#edit" data-plan="business">Перейти на «Бизнес»</a>`}
    </div>
    <div class="box"><h3>Последние свидания у вас</h3>
      ${s.recent.length?`<table><thead><tr><th>Когда</th><th>Квест</th><th>Награда</th><th>Итог</th></tr></thead><tbody>${s.recent.map(r=>`<tr><td>${esc(r.at)}</td><td>${esc(r.title)}</td><td>${'♥'.repeat(r.reward)}</td><td>${r.status==='done'?(r.by_code?'пришли по коду':'отметили сами'):r.status==='active'?'приглашение открыто':'назначено'}</td></tr>`).join('')}</tbody></table>`:'<p class="note">Пока никто не назначал свидание у вас.</p>'}
    </div>
  </div>
  <details id="edit"><summary>Изменить карточку и тариф</summary><div id="editHost"></div></details>
  <div class="box" style="border-top-color:var(--line)"><h3>Ключ доступа к кабинету</h3><p class="note">Сохраните его — по нему можно войти с другого устройства.</p>
    <div class="key"><code id="keyVal">${esc(token)}</code><button class="btn g" type="button" id="copyKey">Копировать</button><button class="btn g" type="button" id="logout">Выйти</button></div></div>`;
}
function csv(){
  const head=['Дата',...Object.values(DAY_METRICS)];
  const rows=stats.series.map(r=>[r.d,...Object.keys(DAY_METRICS).map(k=>r[k])]);
  const text='\ufeff'+[head,...rows].map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
  a.download=`статистика-${stats.venue.name.replace(/[^\wа-яё]+/gi,'-')}-${period}д.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function renderDash(){
  const openEdit=$('#edit')?.open,y=scrollY;
  $('#dash').innerHTML=dashHtml(stats);
  if(openEdit){$('#edit').open=true;mountForm($('#editHost'),{...stats.venue,plan:wantPlan||stats.venue.plan})}
  scrollTo(0,y);
  const ed=$('#edit');ed.ontoggle=()=>{if(ed.open&&!$('#vForm'))mountForm($('#editHost'),{...stats.venue,plan:wantPlan||stats.venue.plan})};
  $('#copyKey').onclick=()=>navigator.clipboard?.writeText(token).then(()=>toast('Ключ скопирован'),()=>toast('Выделите и скопируйте ключ вручную'));
  $('#logout').onclick=()=>{setToken(null);location.reload()};
  $('#csv').onclick=csv;
  const rf=$('#rForm');
  if(rf)rf.onsubmit=async e=>{
    e.preventDefault();const res=$('#rRes');res.className='result';
    try{const r=await api('POST','/api/biz/redeem',{code:$('#rCode').value});res.className='result ok';res.textContent=`Визит подтверждён: ${r.couple} — «${r.title}»`;$('#rCode').value='';setTimeout(show,1500)}
    catch(err){res.className='result err';res.textContent=err.message}
  };
}
async function show(){
  if(token){
    try{stats=await api('GET',`/api/biz/stats?days=${period}`);data=stats}catch(e){if(!token)return show();toast(e.message);return}
    $('#join').hidden=true;$('#dash').hidden=false;$('#heroCta').textContent='Мой кабинет';$('#heroCta').href='#dash';
    renderDash();
  }else{
    $('#dash').hidden=true;$('#join').hidden=false;
    if(!$('#vForm'))mountForm($('#formHost'),{plan:form.plan});
  }
  renderPlans();
}
// переключатели графиков
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-period],[data-dm],[data-hm],[data-ak]');if(!b)return;
  if(b.dataset.period){period=+b.dataset.period;show();return}
  if(b.dataset.dm)dayMetric=b.dataset.dm;
  if(b.dataset.hm)hourMetric=b.dataset.hm;
  if(b.dataset.ak)audKind=b.dataset.ak;
  renderDash();
});
// подсказки при наведении на столбцы
const tip=document.createElement('div');tip.id='tip';document.body.append(tip);
const showTip=el=>{const r=el.getBoundingClientRect();tip.textContent=el.dataset.tip;tip.style.display='block';
  const w=tip.offsetWidth;tip.style.left=Math.min(innerWidth-w-8,Math.max(8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top+scrollY-tip.offsetHeight-8)+'px'};
document.addEventListener('mouseover',e=>{const el=e.target.closest('[data-tip]');el?showTip(el):tip.style.display='none'});
document.addEventListener('focusin',e=>{const el=e.target.closest('[data-tip]');el?showTip(el):tip.style.display='none'});
setInterval(()=>{if(token&&!document.hidden&&!$('#edit')?.open&&document.activeElement?.id!=='rCode')show()},60000);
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
