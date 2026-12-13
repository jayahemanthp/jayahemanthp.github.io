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
  d.addEventListener('click',function(e){
    var c=e.target.classList;
    if(e.target===d||c.contains('x'))d.close();
    if(c.contains('pv'))show(i-1);if(c.contains('nx'))show(i+1);
  });
  d.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)});
})();
