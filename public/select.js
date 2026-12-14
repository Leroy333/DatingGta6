// Свой выпадающий список вместо системного: подменяет каждый <select> на странице,
// включая появившиеся позже. Исходный select остаётся скрытым и хранит значение,
// поэтому код страниц читает .value и слушает 'change' как раньше.
(()=>{
const CSS=`.cs{position:relative;width:100%}
.cs>select{display:none}
.cs-btn{display:flex;align-items:center;gap:8px;width:100%;min-height:44px;background:transparent;border:0;border-bottom:1.5px solid rgba(255,255,255,.16);padding:6px 0 8px;font:inherit;font-size:16px;color:#fff;text-align:start;cursor:pointer;transition:border-color .2s,box-shadow .2s}
.cs-btn span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-btn svg{flex:none;width:18px;height:18px;fill:none;stroke:#f6a6c9;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}
.cs-btn:hover{border-bottom-color:rgba(255,255,255,.32)}
.cs-btn:focus{outline:none}
.cs-btn:focus-visible,.cs.open .cs-btn{border-bottom-color:#f06aa6;box-shadow:0 1px 0 #f06aa6}
.cs.open .cs-btn svg{transform:rotate(180deg)}
.cs-btn.pending{color:#ffcf4a}.cs-btn.active{color:#2fd3bd}.cs-btn.paused{color:#a7aecb}
.cs-list{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:1000;margin:0;padding:6px 0;list-style:none;background:#272c47;border-top:3px solid #f06aa6;box-shadow:0 14px 34px rgba(10,12,30,.55);max-height:280px;overflow:auto;display:none;min-width:170px}
.cs.up .cs-list{top:auto;bottom:calc(100% + 6px);border-top:0;border-bottom:3px solid #f06aa6}
.cs.open .cs-list{display:block;animation:csIn .14s ease-out}
@keyframes csIn{from{opacity:0;transform:translateY(-4px)}}
.cs-list li{display:flex;align-items:center;gap:10px;min-height:42px;padding:8px 14px;font-size:15px;color:#e6e9ff;cursor:pointer;white-space:nowrap}
.cs-list li.hi{background:#323857;color:#fff}
.cs-list li[aria-selected=true]{color:#f6a6c9;font-weight:600}
.cs-list li[aria-selected=true]::after{content:"";margin-left:auto;width:8px;height:8px;border-radius:50%;background:#f06aa6}
.cs-list li[aria-disabled=true]{opacity:.4;cursor:default}
@media(prefers-reduced-motion:reduce){.cs-list,.cs-btn svg{animation:none!important;transition:none!important}}`;
document.head.insertAdjacentHTML('beforeend',`<style>${CSS}</style>`);

const proto=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
const protoIdx=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'selectedIndex');
let uid=0,openCs=null;

function enhance(sel){
  if(sel.dataset.cs||sel.multiple||sel.closest('.cs'))return;
  sel.dataset.cs='1';
  const wrap=document.createElement('div');wrap.className='cs';
  const btn=document.createElement('button');btn.type='button';
  const list=document.createElement('ul');list.className='cs-list';list.setAttribute('role','listbox');list.id='cs'+(++uid);list.tabIndex=-1;
  btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls',list.id);
  btn.innerHTML=`<span id="csv${uid}"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
  sel.parentNode.insertBefore(wrap,sel);wrap.append(sel,btn,list);
  const lab=sel.id&&document.querySelector(`label[for="${CSS_esc(sel.id)}"]`);
  if(lab){lab.id=lab.id||'csl'+uid;btn.setAttribute('aria-labelledby',`${lab.id} csv${uid}`);list.setAttribute('aria-labelledby',lab.id);lab.addEventListener('click',e=>{e.preventDefault();btn.focus()})}
  else btn.setAttribute('aria-labelledby',`csv${uid}`);
  let hi=-1;
  const opts=()=>[...sel.options];
  const refresh=()=>{
    const o=sel.options[sel.selectedIndex];
    btn.firstChild.textContent=o?o.text:'';
    btn.className='cs-btn '+sel.className;
  };
  const build=()=>{
    list.innerHTML='';
    opts().forEach((o,i)=>{
      const li=document.createElement('li');li.setAttribute('role','option');li.id=list.id+'-'+i;li.textContent=o.text;
      li.setAttribute('aria-selected',String(i===sel.selectedIndex));if(o.disabled)li.setAttribute('aria-disabled','true');
      li.addEventListener('mousedown',e=>e.preventDefault());
      li.addEventListener('click',()=>{if(!o.disabled){choose(i);close(true)}});
      li.addEventListener('mousemove',()=>mark(i));
      list.append(li);
    });
  };
  const mark=i=>{
    hi=i;[...list.children].forEach((li,j)=>li.classList.toggle('hi',j===i));
    const li=list.children[i];
    if(li){btn.setAttribute('aria-activedescendant',li.id);const t=li.offsetTop,b=t+li.offsetHeight;if(t<list.scrollTop)list.scrollTop=t;else if(b>list.scrollTop+list.clientHeight)list.scrollTop=b-list.clientHeight}
  };
  const choose=i=>{
    if(i===sel.selectedIndex)return;
    protoIdx.set.call(sel,i);refresh();
    sel.dispatchEvent(new Event('input',{bubbles:true}));
    sel.dispatchEvent(new Event('change',{bubbles:true}));
  };
  const open=()=>{
    if(sel.disabled)return;
    openCs&&openCs!==api&&openCs.close();
    build();wrap.classList.add('open');btn.setAttribute('aria-expanded','true');openCs=api;
    const r=btn.getBoundingClientRect(),h=Math.min(280,list.scrollHeight+12);
    wrap.classList.toggle('up',innerHeight-r.bottom<h+12&&r.top>innerHeight-r.bottom);
    mark(Math.max(0,sel.selectedIndex));
  };
  const close=focus=>{
    wrap.classList.remove('open');btn.setAttribute('aria-expanded','false');btn.removeAttribute('aria-activedescendant');
    if(openCs===api)openCs=null;if(focus)btn.focus();
  };
  const api={close,refresh};
  const step=(d)=>{const o=opts();let i=hi;do{i+=d}while(o[i]&&o[i].disabled);if(o[i])mark(i)};
  btn.addEventListener('click',()=>wrap.classList.contains('open')?close():open());
  btn.addEventListener('keydown',e=>{
    const isOpen=wrap.classList.contains('open');
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(!isOpen){open();return}
      step(e.key==='ArrowDown'?1:-1);
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(isOpen){if(hi>=0)choose(hi);close(true)}else open();
    }else if(e.key==='Escape'&&isOpen){e.preventDefault();e.stopPropagation();close(true)}
    else if(e.key==='Tab'&&isOpen)close();
    else if(e.key==='Home'&&isOpen){e.preventDefault();mark(0)}
    else if(e.key==='End'&&isOpen){e.preventDefault();mark(sel.options.length-1)}
    else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey){
      const k=e.key.toLowerCase(),o=opts(),start=isOpen?hi+1:sel.selectedIndex+1;
      for(let n=0;n<o.length;n++){const i=(start+n)%o.length;if(o[i].text.toLowerCase().startsWith(k)&&!o[i].disabled){isOpen?mark(i):choose(i);break}}
    }
  });
  btn.addEventListener('blur',()=>setTimeout(()=>{if(!wrap.contains(document.activeElement))close()},0));
  // значение, выставленное кодом страницы (sel.value=…), тоже отображается
  Object.defineProperty(sel,'value',{configurable:true,get(){return proto.get.call(this)},set(v){proto.set.call(this,v);refresh()}});
  Object.defineProperty(sel,'selectedIndex',{configurable:true,get(){return protoIdx.get.call(this)},set(v){protoIdx.set.call(this,v);refresh()}});
  new MutationObserver(refresh).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['class','disabled']});
  sel.addEventListener('change',refresh);
  refresh();
}
const CSS_esc=s=>window.CSS&&CSS.escape?CSS.escape(s):s;
document.addEventListener('mousedown',e=>{if(openCs&&!e.target.closest('.cs.open'))openCs.close()});
const scan=root=>{if(root.tagName==='SELECT')enhance(root);else root.querySelectorAll&&root.querySelectorAll('select').forEach(enhance)};
scan(document);
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType===1&&scan(n)))).observe(document.documentElement,{childList:true,subtree:true});
})();
