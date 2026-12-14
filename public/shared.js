// Общее для приложения и кабинета бизнеса: иконки, категории, стиль карты Тюмени.
window.TMN=(()=>{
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
 star:'M12 1.8l3.1 6.4 7 .9-5.1 4.9 1.3 7L12 17.6 5.7 21l1.3-7L1.9 9.1l7-.9z',
};
const svg=(k,cls='')=>`<svg viewBox="0 0 24 24" class="${cls}"><path fill-rule="evenodd" d="${IC[k]||IC.heart}"/></svg>`;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cssUrl=u=>`url('${String(u).replace(/'/g,'%27')}')`;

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
function poiFilter(cats){const v=CATS.filter(c=>cats.includes(c.k)).flatMap(c=>c.cls);return ['in',['get','class'],['literal',v.length?v:['-']]]}
function style(p,cats){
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
   {id:'poi',type:'symbol',source:'om','source-layer':'poi',minzoom:13.5,filter:poiFilter(cats),
    layout:{'icon-image':catExpr(),'icon-size':['interpolate',['linear'],['zoom'],13.5,.7,16,1],'icon-allow-overlap':false,'icon-padding':1,
      'text-field':['step',['zoom'],'',16,['get','name']],'text-font':['Noto Sans Bold'],'text-size':11,'text-offset':[0,1.3],'text-anchor':'top','text-optional':true,'text-max-width':9},
    paint:{'text-color':p.place,'text-halo-color':p.halo,'text-halo-width':1.5}},
   {id:'mask',type:'fill',source:'mask',paint:{'fill-color':p.mask,'fill-opacity':.88}},
   {id:'edge',type:'line',source:'mask',paint:{'line-color':p.edge,'line-width':2.5,'line-dasharray':[3,2]}},
  ]};
}
function loadIcons(map){
  CATS.forEach(c=>{
    if(map.hasImage('c-'+c.k))return;
    const s=`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="${c.c}" stroke="#fff" stroke-width="5"/><g transform="translate(16 16) scale(1.33)"><path fill="#fff" fill-rule="evenodd" d="${IC[c.k]}"/></g></svg>`;
    const img=new Image(64,64);img.onload=()=>{if(!map.hasImage('c-'+c.k))map.addImage('c-'+c.k,img,{pixelRatio:2})};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  });
}
// Метка заведения-партнёра (DOM-элемент для maplibregl.Marker)
function venueEl(v){
  const c=CATS.find(x=>x.k===v.category)||CATS[0];
  const d=document.createElement('div');
  d.className='vm'+(v.plan==='premium'?' top':'');
  d.innerHTML=`<div class="vm-c" style="background:${c.c}${v.logo?`;background-image:${cssUrl(v.logo)}`:''}">${v.logo?'':svg(c.k)}</div><div class="vm-s">${svg('star')}</div><div class="vm-n">${esc(v.name)}</div>`;
  return d;
}
function shrinkImage(file,size=256){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const c=document.createElement('canvas'),k=Math.max(size/img.width,size/img.height);c.width=c.height=size;c.getContext('2d').drawImage(img,(size-img.width*k)/2,(size-img.height*k)/2,img.width*k,img.height*k);res(c.toDataURL('image/jpeg',.82))};img.onerror=rej;img.src=URL.createObjectURL(file)})}
const VENUE_CSS=`.vm{position:relative;width:52px;height:52px;cursor:pointer}
.vm-c{width:52px;height:52px;border-radius:50%;border:4px solid #ffcf4a;box-shadow:0 0 0 2.5px #262b45,0 0 18px rgba(255,207,74,.8);display:grid;place-items:center;background-size:cover;background-position:center}
.vm-c svg{width:24px;height:24px;fill:#fff}
.vm-s{position:absolute;right:-4px;top:-4px;width:22px;height:22px;border-radius:50%;background:#ffcf4a;border:2px solid #262b45;display:grid;place-items:center}
.vm-s svg{width:12px;height:12px;fill:#262b45}
.vm-n{position:absolute;top:56px;left:50%;transform:translateX(-50%);background:#262b45;color:#ffcf4a;font:700 11px "GTA Russian",Oswald,sans-serif;text-transform:uppercase;padding:2px 7px;white-space:nowrap;border:1.5px solid #ffcf4a}
.vm.top{width:62px;height:62px}.vm.top .vm-c{width:62px;height:62px}.vm.top .vm-n{top:66px}
.far .vm:not(.top){display:none}`;
document.head.insertAdjacentHTML('beforeend',`<style>${VENUE_CSS}</style>`);
return {IC,svg,esc,cssUrl,CATS,SUB,BOUNDS,CENTER,PAL,style,poiFilter,loadIcons,venueEl,shrinkImage,VENUE_CSS};
})();
