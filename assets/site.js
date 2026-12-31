(function(){
  var d=document.createElement('dialog');d.className='lb';
  d.innerHTML='<button class="x" aria-label="Close">×</button><button class="pv" aria-label="Previous screenshot">‹</button><img alt=""><button class="nx" aria-label="Next screenshot">›</button>';
  document.body.appendChild(d);
  var im=d.querySelector('img'),list=[],i=0;
  function show(n){i=(n+list.length)%list.length;im.src=list[i].getAttribute('data-full');im.alt=list[i].querySelector('img').alt}
  document.querySelectorAll('.shots').forEach(function(s){
    s.addEventListener('click',function(e){
      var b=e.target.closest('button.shot');if(!b)return;
      list=Array.prototype.slice.call(s.querySelectorAll('button.shot'));show(list.indexOf(b));d.showModal();
    });
    s.querySelectorAll('img').forEach(function(m){
      function drop(){var b=m.closest('button');if(b)b.remove();if(!s.querySelector('button.shot'))s.remove()}
      m.addEventListener('error',drop);if(m.complete&&m.naturalWidth===0)drop();
    });
  });
  // Refresh images from store.json, which the daily GitHub Action keeps up to date
  var ok=function(u){return typeof u==='string'&&u.indexOf('https://play-lh.googleusercontent.com/')===0};
  var size=function(u,s){return u.split('=')[0]+'='+s};
  // Swap an image in only after the new one has actually loaded; otherwise keep what the page already has
  function load(u){return new Promise(function(res,rej){var m=new Image();m.onload=function(){res(u)};m.onerror=rej;m.src=u})}
  function swap(el,u){load(u).then(function(){el.src=u}).catch(function(){})}
  fetch('assets/store.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(data){
    document.querySelectorAll('[data-icon]').forEach(function(el){var g=data[el.dataset.icon];if(g&&ok(g.icon))swap(el,size(g.icon,'s256'))});
    document.querySelectorAll('[data-hero]').forEach(function(el){var g=data[el.dataset.hero];if(g&&g.screenshots&&ok(g.screenshots[0]))swap(el,size(g.screenshots[0],'w1052-h592'))});
    document.querySelectorAll('[data-shots]').forEach(function(s){
      var g=data[s.dataset.shots];if(!g||!Array.isArray(g.screenshots))return;
      var urls=g.screenshots.filter(ok).filter(function(u,i,a){return a.findIndex(function(x){return x.split('=')[0]===u.split('=')[0]})===i});
      if(s.closest('#will,#block')){var k=+s.dataset.skip||0;urls=urls.slice(k,k+ +s.dataset.max)}
      if(!urls.length)return;
      Promise.all(urls.map(function(u){return load(size(u,'w1052-h592'))})).then(function(){
        s.textContent='';
        urls.forEach(function(u,n){
          var b=document.createElement('button'),m=document.createElement('img'),label=s.dataset.name+' screenshot '+(n+1);
          b.type='button';b.className='shot';b.setAttribute('data-full',size(u,'w1600-h900'));b.setAttribute('aria-label','Enlarge '+label);
          m.alt=label;m.width=526;m.height=296;m.src=size(u,'w1052-h592');
          b.appendChild(m);s.appendChild(b);
        });
      }).catch(function(){});
    });
  }).catch(function(){ /* keep the images built into the page */ });
  d.addEventListener('click',function(e){
    var c=e.target.classList;
    if(e.target===d||c.contains('x'))d.close();
    if(c.contains('pv'))show(i-1);if(c.contains('nx'))show(i+1);
  });
  d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
})();

(function(){
  var btn=document.querySelector('.theme'),root=document.documentElement,dark=matchMedia('(prefers-color-scheme: dark)');
  if(!btn)return;
  function saved(){try{var t=localStorage.getItem('theme');return t==='light'||t==='dark'?t:null}catch(e){return null}}
  function show(t){
    root.dataset.theme=t;btn.setAttribute('aria-pressed',t==='dark');
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=t==='dark'?'#0d1426':'#ffffff';
  }
  // Use the saved choice, else follow the device
  function sync(){show(saved()||(dark.matches?'dark':'light'))}
  show(root.dataset.theme||'light');btn.hidden=false;
  btn.addEventListener('click',function(){
    var t=root.dataset.theme==='dark'?'light':'dark';show(t);
    try{localStorage.setItem('theme',t)}catch(e){}
  });
  if(dark.addEventListener)dark.addEventListener('change',function(e){show(saved()||(e.matches?'dark':'light'))});
  window.addEventListener('storage',function(e){if(e.key==='theme')sync()});
  // Pages restored with the Back button keep their old theme unless refreshed here
  window.addEventListener('pageshow',function(e){if(e.persisted&&saved())sync()});
})();
