(() => {
  'use strict';
  let cleanup=()=>{};
  let attached;
  function mount(){
    const hero=document.querySelector('.hero-rotator');
    if(hero===attached)return;
    cleanup();attached=hero;if(!hero)return;
    let slides;try{slides=JSON.parse(hero.dataset.rings)}catch{return}
    if(!Array.isArray(slides)||slides.length<2)return;
    const region=hero.closest('.hero');
    const toggle=region.querySelector('.hero-rotation-toggle');
    const next=region.querySelector('.hero-rotation-next');
    const count=region.querySelector('.hero-rotation-count');
    const label=hero.querySelector('.photo-label');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let current=0,timer,busy=false,destroyed=false,paused=reduced.matches,hovered=false,visible=true;
    let preload;
    function setToggle(){toggle.textContent=paused?'Play showcase':'Pause showcase';toggle.setAttribute('aria-pressed',String(paused))}
    function prepare(){if(navigator.connection?.saveData)return;const src=slides[(current+1)%slides.length].image;if(preload?.src===src)return;preload=new Image();preload.decoding='async';preload.src=src}
    function schedule(){clearTimeout(timer);if(!paused&&!hovered&&!document.hidden&&visible&&!destroyed)timer=setTimeout(()=>advance(),4200)}
    async function advance(manual=false){
      if(busy||destroyed)return;busy=true;clearTimeout(timer);
      const index=(current+1)%slides.length,slide=slides[index];const image=new Image();image.decoding='async';image.alt=slide.alt;image.className='hero-ring-next';image.style.objectFit=slide.fit;image.style.transform=index>=5?'scale(1.65)':'none';image.src=slide.image;
      try{await image.decode();if(destroyed||!hero.isConnected)return;const old=hero.querySelector('img');hero.appendChild(image);image.getBoundingClientRect();image.classList.add('is-visible');if(!reduced.matches)await new Promise(resolve=>setTimeout(resolve,850));if(destroyed)return;old?.remove();image.className='hero-ring-current';hero.href=slide.href;hero.setAttribute('aria-label','Explore '+slide.name);label.replaceChildren(document.createTextNode(slide.name));const detail=document.createElement('b');detail.textContent=slide.cta||'Explore the design';label.appendChild(detail);current=index;count.textContent=String(index+1).padStart(2,'0')+' / '+String(slides.length).padStart(2,'0');prepare();}
      catch{image.remove();/* Keep the current image and destination if a supplier photo is unavailable. */}
      finally{busy=false;schedule()}
    }
    const onToggle=()=>{paused=!paused;setToggle();schedule()};
    const onNext=()=>advance(true);
    const onEnter=()=>{hovered=true;schedule()};const onLeave=()=>{hovered=false;schedule()};
    const onVisibility=()=>schedule();const onMotion=()=>{paused=reduced.matches;setToggle();schedule()};
    toggle.addEventListener('click',onToggle);next.addEventListener('click',onNext);hero.addEventListener('mouseenter',onEnter);hero.addEventListener('mouseleave',onLeave);hero.addEventListener('focusin',onEnter);hero.addEventListener('focusout',onLeave);document.addEventListener('visibilitychange',onVisibility);reduced.addEventListener('change',onMotion);
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule()});observer.observe(hero);
    setToggle();prepare();schedule();
    cleanup=()=>{destroyed=true;clearTimeout(timer);observer.disconnect();toggle.removeEventListener('click',onToggle);next.removeEventListener('click',onNext);hero.removeEventListener('mouseenter',onEnter);hero.removeEventListener('mouseleave',onLeave);hero.removeEventListener('focusin',onEnter);hero.removeEventListener('focusout',onLeave);document.removeEventListener('visibilitychange',onVisibility);reduced.removeEventListener('change',onMotion)};
  }
  mount();new MutationObserver(mount).observe(document.querySelector('#app')||document.body,{childList:true});
})();
