{
// ---------- иконки (24×24) ----------
const IC={
 food:'M7 2v7.5A2.5 2.5 0 0 0 9 12v10h2V12a2.5 2.5 0 0 0 2-2.5V2h-1.5v6h-1V2h-1v6h-1V2zM17.5 2C15.6 2 14 4.5 14 8v5h2v9h2V2z',
 coffee:'M3 8h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM17 9h1.5a3.5 3.5 0 0 1 0 7h-2l.6-2h1.4a1.5 1.5 0 0 0 0-3H17zM2 20h16v2H2zM8 2c1 1.2 1 2.3 0 3.5M11.5 2c1 1.2 1 2.3 0 3.5',
 bar:'M3 3h18l-7.8 8.6V19H17v2H7v-2h3.8v-7.4z',
 shop:'M5 8h14l-1.2 13H6.2zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8h-1.8V6.5a1.7 1.7 0 0 0-3.4 0V8z',
 fun:'M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.6 5.7 21l1.3-7L1.9 9.1l7-.9z',
 culture:'M12 1.5 2 6.5V9h20V6.5zM4 10.5h3v7H4zm6.5 0h3v7h-3zm6.5 0h3v7h-3zM2 19h20v3H2z',
 sport:'M2.5 9.5H4V7.5h3v9H4v-2H2.5zm19 0H20V7.5h-3v9h3v-2h1.5zM8 11h8v2H8z',
 heart:'M12 21.2S2.8 15.5 2.8 9A5.1 5.1 0 0 1 12 6a5.1 5.1 0 0 1 9.2 3c0 6.5-9.2 12.2-9.2 12.2z',
 home:'M12 2.5 1.5 12H5v9.5h5.2v-6h3.6v6H19V12h3.5zM12 9.3a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8z',
 shirt:'M8.3 2.5 1.8 6.6l3 4.4 2.3-1.2V21.5h9.8V9.8l2.3 1.2 3-4.4-6.5-4.1c-.6 1.7-2 2.7-3.7 2.7s-3.1-1-3.7-2.7z',
 gift:'M2.5 8h19v4.5h-19zM4 13.5h16V22H4zM10.8 8h2.4v14h-2.4zM12 8C10 4 6 3.8 6.6 6.8 7 8 9.5 8 12 8zm0 0c2-4 6-4.2 5.4-1.2C17 8 14.5 8 12 8z',
 film:'M2.5 4.5h19v15h-19zM4.3 6.3v2h2v-2zm0 4.7v2h2v-2zm0 4.7v2h2v-2zm13.4-9.4v2h2v-2zm0 4.7v2h2v-2zm0 4.7v2h2v-2zM8 6.3v11.4h8V6.3z',
 pin:'M12 1.5a7.5 7.5 0 0 0-7.5 7.5c0 5.4 7.5 13.5 7.5 13.5S19.5 14.4 19.5 9A7.5 7.5 0 0 0 12 1.5zm0 4.8a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z',
};
const svg=(k,cls='')=>`<svg viewBox="0 0 24 24" class="${cls}"><path fill-rule="evenodd" d="${IC[k]||IC.heart}"/></svg>`;

const CATS=[
 {k:'food',n:'Еда',c:'#ff8a3d',cls:['restaurant','fast_food','cafe','ice_cream','bakery','food_court']},
 {k:'bar',n:'Бары',c:'#b05cff',cls:['bar','beer','pub','nightclub','alcohol_shop']},
 {k:'shop',n:'Шопинг',c:'#ff5c8a',cls:['shop','clothing_store','shoe','jewelry','gift','florist','cosmetics','department_store','mall','perfumery','mobile_phone','books','toys']},
 {k:'fun',n:'Развлечения',c:'#f2b705',cls:['cinema','theatre','attraction','zoo','amusement_park','entertainment','music','bowling_alley','water_park','playground','aquarium']},
 {k:'culture',n:'Культура',c:'#3d7bff',cls:['museum','art_gallery','library','monument','castle','arts_centre']},
 {k:'sport',n:'Спорт',c:'#19b37c',cls:['sports','stadium','swimming','fitness','fitness_centre','pitch','sports_centre','ice_rink','golf']},
];
const SUB={restaurant:'Ресторан',cafe:'Кафе',fast_food:'Фастфуд',ice_cream:'Мороженое',bakery:'Пекарня',food_court:'Фудкорт',bar:'Бар',pub:'Паб',beer:'Пивной бар',nightclub:'Ночной клуб',alcohol_shop:'Алкомаркет',
 shop:'Магазин',clothing_store:'Одежда',clothes:'Одежда',shoes:'Обувь',shoe:'Обувь',jewelry:'Ювелирный',gift:'Подарки',florist:'Цветы',cosmetics:'Косметика',perfumery:'Парфюмерия',mall:'Торговый центр',department_store:'Универмаг',books:'Книги',toys:'Игрушки',mobile_phone:'Телефоны',
 cinema:'Кинотеатр',theatre:'Театр',attraction:'Достопримечательность',zoo:'Зоопарк',amusement_park:'Парк аттракционов',bowling_alley:'Боулинг',water_park:'Аквапарк',playground:'Площадка',aquarium:'Океанариум',
 museum:'Музей',art_gallery:'Галерея',library:'Библиотека',monument:'Памятник',arts_centre:'Арт-центр',
 sports:'Спорт',sports_centre:'Спорткомплекс',stadium:'Стадион',swimming:'Бассейн',swimming_pool:'Бассейн',fitness:'Фитнес',fitness_centre:'Фитнес',pitch:'Спортплощадка',ice_rink:'Каток'};

const BOUNDS=[[65.30,57.03],[65.80,57.27]];   // [lng,lat] — только Тюмень
const CENTER=[65.541,57.153];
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
  if(r.status===401){setToken(null);showOnb();throw new Error(d.error||'Нужна регистрация')}
  if(!r.ok)throw new Error(d.error||'Ошибка сервера');
  return d;
}
const fail=e=>toast(e.message||'Ошибка');
function norm(d){
  d.people.forEach(p=>{p.ll=[p.lat,p.lng];p.tags=p.tags||[]});
  d.quests.forEach(m=>{m.ll=[m.lat,m.lng]});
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
    if(o&&x.dir==='out'&&x.status==='done'&&o.status!=='done')toast(`${x.other?x.other.name:'Получатель'} выполнил(а) «${x.title}» — +5 респекта`);
  });
}
function render(){
  drawMe();drawPeople();drawMissions();hud();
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
const cssUrl=u=>`url('${String(u).replace(/'/g,'%27')}')`;
const hearts=n=>'<span class="hearts-r">'+'♥'.repeat(n)+'<span style="opacity:.3">'+'♥'.repeat(3-n)+'</span></span>';
function km(a,b){const r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r,x=Math.sin(dl/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)**2;return 2*6371*Math.asin(Math.sqrt(x))}
const distTxt=ll=>R.me&&R.me.ll?km(R.me.ll,ll).toFixed(2).replace('.',',')+' км':'';

// ---------- стиль карты ----------
const PAL={
 day:  {land:'#c5cde2',bld:'#a9b3d1',park:'#86c97f',water:'#3a9be0',road:'#ffffff',road2:'#f3f5fb',rail:'#8e98bd',lbl:'#56608a',halo:'#eef1f8',place:'#3b4470',mask:'#c5cde2',edge:'#f06aa6'},
 night:{land:'#1d2140',bld:'#2a2f58',park:'#1f4b42',water:'#0f4f86',road:'#4b5594',road2:'#3a4379',rail:'#3a4170',lbl:'#a8b0d8',halo:'#1d2140',place:'#d6dbf5',mask:'#11142b',edge:'#f06aa6'},
};
const W=(a,b,c,d)=>['interpolate',['exponential',1.5],['zoom'],10,a,13,b,16,c,18,d];
const isLine=['==',['geometry-type'],'LineString'];
const cls=(...v)=>['in',['get','class'],['literal',v]];
const outer=[[0,0],[180,0],[180,85],[0,85],[0,0]];
const hole=[[BOUNDS[0][0],BOUNDS[0][1]],[BOUNDS[0][0],BOUNDS[1][1]],[BOUNDS[1][0],BOUNDS[1][1]],[BOUNDS[1][0],BOUNDS[0][1]],[BOUNDS[0][0],BOUNDS[0][1]]];
function catExpr(){const e=['match',['get','class']];CATS.forEach(c=>{e.push(c.cls,'c-'+c.k)});e.push('');return e}
function poiFilter(){const v=CATS.filter(c=>U.cats.includes(c.k)).flatMap(c=>c.cls);return ['in',['get','class'],['literal',v.length?v:['-']]]}
function style(p){
  return {version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
  sources:{om:{type:'vector',url:'https://tiles.openfreemap.org/planet'},
    mask:{type:'geojson',data:{type:'Feature',geometry:{type:'Polygon',coordinates:[outer,hole]}}}},
  layers:[
   {id:'bg',type:'background',paint:{'background-color':p.land}},
   {id:'green',type:'fill',source:'om','source-layer':'landcover',filter:cls('grass','wood'),paint:{'fill-color':p.park,'fill-opacity':.85}},
   {id:'park',type:'fill',source:'om','source-layer':'park',paint:{'fill-color':p.park}},
   {id:'landuse',type:'fill',source:'om','source-layer':'landuse',filter:cls('cemetery','stadium','pitch'),paint:{'fill-color':p.park,'fill-opacity':.8}},
   {id:'water',type:'fill',source:'om','source-layer':'water',paint:{'fill-color':p.water}},
   {id:'waterway',type:'line',source:'om','source-layer':'waterway',paint:{'line-color':p.water,'line-width':W(1,1.5,4,8)}},
   {id:'building',type:'fill',source:'om','source-layer':'building',minzoom:13,paint:{'fill-color':p.bld,'fill-opacity':['interpolate',['linear'],['zoom'],13,0,14.5,1]}},
   {id:'path',type:'line',source:'om','source-layer':'transportation',minzoom:15,filter:['all',isLine,cls('path')],paint:{'line-color':p.road2,'line-width':W(.5,.5,1.2,2.5),'line-dasharray':[2,1.5]}},
   {id:'rail',type:'line',source:'om','source-layer':'transportation',filter:['all',isLine,cls('rail','transit')],paint:{'line-color':p.rail,'line-width':W(.8,1,1.6,2.5),'line-dasharray':[3,2]}},
   {id:'road-minor',type:'line',source:'om','source-layer':'transportation',filter:['all',isLine,cls('minor','service','track')],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':p.road2,'line-width':W(.4,1.2,6,16)}},
   {id:'road-mid',type:'line',source:'om','source-layer':'transportation',filter:['all',isLine,cls('tertiary','secondary')],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':p.road,'line-width':W(.8,2.2,9,22)}},
   {id:'road-main',type:'line',source:'om','source-layer':'transportation',filter:['all',isLine,cls('primary','trunk','motorway')],layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':p.road,'line-width':W(1.6,3.5,12,28)}},
   {id:'road-label',type:'symbol',source:'om','source-layer':'transportation_name',minzoom:14,layout:{'symbol-placement':'line','text-field':['get','name'],'text-font':['Noto Sans Regular'],'text-size':11},paint:{'text-color':p.lbl,'text-halo-color':p.halo,'text-halo-width':1.3}},
   {id:'place',type:'symbol',source:'om','source-layer':'place',filter:cls('suburb','neighbourhood','quarter','village','hamlet'),layout:{'text-field':['get','name'],'text-font':['Noto Sans Bold'],'text-size':['interpolate',['linear'],['zoom'],11,10,15,14],'text-transform':'uppercase','text-letter-spacing':.06,'text-max-width':8},paint:{'text-color':p.place,'text-halo-color':p.halo,'text-halo-width':1.6}},
   {id:'poi',type:'symbol',source:'om','source-layer':'poi',minzoom:13.5,filter:poiFilter(),
    layout:{'icon-image':catExpr(),'icon-size':['interpolate',['linear'],['zoom'],13.5,.7,16,1],'icon-allow-overlap':false,'icon-padding':1,
      'text-field':['step',['zoom'],'',16,['get','name']],'text-font':['Noto Sans Bold'],'text-size':11,'text-offset':[0,1.3],'text-anchor':'top','text-optional':true,'text-max-width':9},
    paint:{'text-color':p.place,'text-halo-color':p.halo,'text-halo-width':1.5}},
   {id:'mask',type:'fill',source:'mask',paint:{'fill-color':p.mask,'fill-opacity':.88}},
   {id:'edge',type:'line',source:'mask',paint:{'line-color':p.edge,'line-width':2.5,'line-dasharray':[3,2]}},
  ]};
}
function loadIcons(){
  CATS.forEach(c=>{
    if(map.hasImage('c-'+c.k))return;
    const s=`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="${c.c}" stroke="#fff" stroke-width="5"/><g transform="translate(16 16) scale(1.33)"><path fill="#fff" fill-rule="evenodd" d="${IC[c.k]}"/></g></svg>`;
    const img=new Image(64,64);img.onload=()=>{if(!map.hasImage('c-'+c.k))map.addImage('c-'+c.k,img,{pixelRatio:2})};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  });
}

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
function drawPeople(){
  peopleM.forEach(m=>m.remove());
  peopleM=R.people.map(p=>{
    const c=p.match?'match':p.liked?'liked':'';
    const e=el(`<div class="pin ${c}" title="${esc(p.name)}"></div>`);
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
  <div class="hd"><div class="let" style="width:56px;height:56px;background-image:${cssUrl(avatar(p))}"></div><div><h3>${esc(p.name)}, ${+p.age}</h3>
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
  <div class="bd"><div class="ap"><b>+</b>${svg('heart')}${esc(w.name)} ${m.dir==='in'?'оценит это':'получит квест'} <span style="margin-left:auto">${hearts(m.reward)}</span></div>${m.descr?`<p>${esc(m.descr)}</p>`:''}</div>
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
  draft=draft||{to:matches()[0]?.id||'',reward:2,ll:null,place:'',icon:'heart'};
  Object.assign(draft,o);
  if(draft.ll)setPick(draft.ll);
  openTab('missions',true);
}
function formHtml(){
  const opts=matches().map(p=>`<option value="${esc(p.id)}" ${draft.to===p.id?'selected':''}>${esc(p.name)}</option>`).join('');
  return `<div class="f"><label for="fTo">Кому</label><select id="fTo"><option value="">По ссылке (любому человеку)</option>${opts}</select></div>
  <div class="f"><label for="fTitle">Название</label><input id="fTitle" maxlength="60" value="${esc(draft.title||'')}" placeholder="Забери мою химчистку"></div>
  <div class="f"><label for="fDesc">Описание</label><textarea id="fDesc" maxlength="300" rows="1" placeholder="Пожааалуйста">${esc(draft.desc||'')}</textarea></div>
  <label>Значок</label><div class="pickrow">${MIS_ICONS.map(k=>`<button type="button" data-a="ico" data-k="${k}" class="${draft.icon===k?'on':''}" aria-label="${k}">${svg(k)}</button>`).join('')}</div>
  <label>Награда</label><div class="pickrow">${[1,2,3].map(n=>`<button type="button" data-a="rew" data-n="${n}" class="${draft.reward===n?'on':''}">${'♥'.repeat(n)}</button>`).join('')}</div>
  <div class="f"><label for="fPlace">Место</label><select id="fPlace"><option value="">— выбрать из списка —</option>${PLACES.map((p,i)=>`<option value="${i}" ${draft.place===p.n?'selected':''}>${esc(p.n)}</option>`).join('')}</select></div>
  <p class="row" style="margin-top:12px"><button class="btn g" data-a="pick" type="button">${svg('pin').replace('<svg','<svg style="width:16px;height:16px;fill:#fff"')} Указать на карте</button></p>
  <p class="note">${draft.ll?`Точка: ${esc(draft.place||'на карте')} · ${draft.ll[0].toFixed(4)}, ${draft.ll[1].toFixed(4)}`:'Можно также нажать на любое кафе или магазин на карте → «Квест сюда»'}</p>
  <div class="row"><button class="btn" data-a="savemis">Отправить квест</button><button class="btn g" data-a="cancelmis">Отмена</button></div>`;
}
function syncDraft(){if($('#fTitle')){draft.to=$('#fTo').value;draft.title=$('#fTitle').value;draft.desc=$('#fDesc').value}}
function setPick(ll){pickM&&pickM.remove();pickM=mk(questEl(draft.icon,'sel',''),ll,{anchor:'bottom',offset:[0,22]})}
async function saveMission(){
  syncDraft();
  if(!(draft.title||'').trim())return toast('Дайте квесту название');
  if(!draft.ll)return toast('Поставьте точку на карте Тюмени');
  const d=draft;
  const r=await api('POST','/api/quests',{to:d.to?+d.to:null,title:d.title,desc:d.desc||'',reward:d.reward,icon:d.icon,place:d.place,lat:d.ll[0],lng:d.ll[1]});
  draft=null;pickM&&pickM.remove();
  await load(true);openTab('missions');
  banner('Квест отправлен',d.to?`${person(d.to)?.name||''} получит задание`:'Скопируйте ссылку и отправьте');
  showMission(r.id);
}
map.on('click',e=>{
  if(!document.body.classList.contains('picking'))return;
  draft.ll=[e.lngLat.lat,e.lngLat.lng];draft.place='';setPick(draft.ll);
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
    <div class="row"><button class="btn g" data-a="edit">Изменить профиль</button><button class="btn g" data-a="logout">Выйти</button></div>`;
  }
  const body=$('#pbody'),y=body.scrollTop;
  body.innerHTML=h;body.scrollTop=y;$('#panel').classList.add('open');
}
const card=(p,extra)=>`<div class="card" data-a="person" data-id="${esc(p.id)}"><div class="ava" style="background-image:${cssUrl(avatar(p))}"></div><div><h3>${esc(p.name)}, ${+p.age}</h3><p>${esc((p.about||'').slice(0,62))}${(p.about||'').length>62?'…':''}</p>${extra}</div></div>`;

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
  if(e.target.id==='fPlace'&&e.target.value!==''){syncDraft();const p=PLACES[+e.target.value];draft.ll=p.ll;draft.place=p.n;setPick(p.ll);fly(p.ll,16);openTab('missions',true)}
});
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{
  if(tab===b.dataset.tab&&$('#panel').classList.contains('open')){$('#panel').classList.remove('open');b.classList.remove('on');tab=null;return}
  openTab(b.dataset.tab,b.dataset.tab==='missions'&&!!draft);
});
$('#pclose').onclick=()=>{$('#panel').classList.remove('open');document.querySelectorAll('#nav button').forEach(b=>b.classList.remove('on'));tab=null};
$('#modeBtn').onclick=()=>{U.night=!U.night;saveU();setMode()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.body.classList.remove('picking');closeSheet()}});

// ---------- регистрация / профиль ----------
let photo=null;
function shrink(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas'),s=256,k=Math.max(s/img.width,s/img.height);c.width=c.height=s;c.getContext('2d').drawImage(img,(s-img.width*k)/2,(s-img.height*k)/2,img.width*k,img.height*k);res(c.toDataURL('image/jpeg',.82))};img.onerror=rej;img.src=URL.createObjectURL(file)})}
const showPhoto=()=>{const a=$('#onbAva');if(photo){a.style.backgroundImage=cssUrl(photo);a.textContent=''}};
$('#onbFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{photo=await shrink(f);showPhoto()}catch(_){toast('Не удалось открыть фото')}};
function showOnb(){
  const me=R.me;$('#onb').classList.add('on');
  $('#onbForm button[type=submit]').textContent=me?'Сохранить':'Начать игру';
  if(me){$('#oName').value=me.name;$('#oAge').value=me.age;$('#oGender').value=me.gender;$('#oLook').value=me.look;$('#oAbout').value=me.about;photo=me.photo||null;showPhoto()}
}
$('#onbForm').onsubmit=async e=>{
  e.preventDefault();
  const btn=e.submitter||$('#onbForm button[type=submit]');
  const body={name:$('#oName').value.trim(),age:+$('#oAge').value,gender:$('#oGender').value,look:$('#oLook').value,about:$('#oAbout').value.trim(),photo};
  if(body.age<18)return toast('Только 18+');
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
