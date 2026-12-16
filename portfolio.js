
(function(){
  var root=document.documentElement;
  var langButtons=[].slice.call(document.querySelectorAll('[data-set-lang]'));
  function current(){return root.classList.contains('is-en')?'en':'zh';}
  function syncButtons(){
    var l=current();
    langButtons.forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-set-lang')===l));});
  }
  function setLang(l){
    var en=l==='en';
    root.classList.toggle('is-en',en);
    root.lang=en?'en':'zh-CN';
    document.title=en?'Yibo (Jason) Wang':'王艺博 Yibo (Jason) Wang';
    syncButtons();
    try{localStorage.setItem('yw-lang',l);}catch(e){}
    const address=new URL(location.href);
    if(address.searchParams.has('lang')){
      address.searchParams.set('lang',l);
      history.replaceState(null,'',address);
    }
  }
  langButtons.forEach(function(b){b.addEventListener('click',function(){setLang(b.getAttribute('data-set-lang'));});});
  syncButtons();

  var status=document.getElementById('copy-status');
  function fallbackCopy(text){
    try{
      var ta=document.createElement('textarea');
      ta.value=text;ta.setAttribute('readonly','');
      ta.style.position='fixed';ta.style.opacity='0';
      document.body.appendChild(ta);ta.select();
      var ok=document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    }catch(e){return false;}
  }
  [].forEach.call(document.querySelectorAll('[data-copy]'),function(btn){
    var zh=btn.querySelector('.zh'),en=btn.querySelector('.en');
    var zh0=zh.textContent,en0=en.textContent,timer;
    function done(ok){
      zh.textContent=ok?'已复制':'复制失败，请手动选中邮箱';
      en.textContent=ok?'Copied':'Copy failed, select the address instead';
      status.textContent=ok?(current()==='en'?'Email address copied':'邮箱已复制'):'';
      clearTimeout(timer);
      timer=setTimeout(function(){zh.textContent=zh0;en.textContent=en0;},2200);
    }
    btn.addEventListener('click',function(){
      var text=btn.getAttribute('data-copy');
      if(navigator.clipboard&&window.isSecureContext){
        navigator.clipboard.writeText(text).then(function(){done(true);},function(){done(fallbackCopy(text));});
      }else{done(fallbackCopy(text));}
    });
  });


  const nav = document.getElementById('site-menu');
  const menu = document.getElementById('menu-toggle');
  function setMenu(isOpen) {
    menu.setAttribute('aria-expanded',String(isOpen));
    nav.classList.toggle('open',isOpen);
  }
  menu.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  document.addEventListener('click',e=>{
    if (!menu.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){setMenu(false);menu.focus();}
  });
  document.addEventListener('focusin',e=>{
    if(!nav.contains(e.target)&&!menu.contains(e.target))setMenu(false);
  });
  menu.addEventListener('keydown',e=>{
    if(e.key==='Tab' && !e.shiftKey && nav.classList.contains('open')){
      e.preventDefault();nav.querySelector('a').focus();
    }
  });
  const filters=document.querySelectorAll('[data-show]');
  const works=document.querySelector('.works');
  const entries=Array.from(works.querySelectorAll('[data-topic]'));
  function filter(topic){
    filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.show===topic)));
    entries.forEach(card=>card.hidden=topic!=='all' && card.dataset.topic!==topic);
    works.classList.toggle('filtered',topic!=='all');
  }
  filters.forEach(btn=>btn.addEventListener('click',()=>filter(btn.dataset.show)));
  const sections=Array.from(nav.querySelectorAll('a'),a=>[a,document.querySelector(a.hash)]);
  function markCurrent(){
    const limit=Math.min(180,innerHeight*.25);
    let active=sections.filter(([,el])=>el.getBoundingClientRect().top<=limit).pop();
    if (Math.ceil(scrollY+innerHeight)>=document.documentElement.scrollHeight-1)active=sections[sections.length-1];
    for(const entry of sections){
      if(entry===active)entry[0].setAttribute('aria-current','true');
      else entry[0].removeAttribute('aria-current');
    }
  }
  let pending=false;
  function update(){if(!pending){pending=true;requestAnimationFrame(()=>{markCurrent();pending=false})}}
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  document.addEventListener('click',update);
  window.addEventListener('load',update);
  update();
})();
