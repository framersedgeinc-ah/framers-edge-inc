
// Homepage-only compact brand refresh intro. It repeats until permanently dismissed.
(()=>{
 const intro=document.getElementById('site-intro');
 if(!intro || !(location.pathname==='/' || /\/index\.html$/i.test(location.pathname))) return;
 let dismissed=false; try{dismissed=localStorage.getItem('framersEdgeIntroDismissed')==='yes'}catch(e){}
 if(dismissed) return;
 const body=document.body; intro.hidden=false; intro.setAttribute('aria-hidden','false'); body.classList.add('site-intro-open');
 let closed=false; const close=()=>{if(closed)return;closed=true;intro.classList.add('is-leaving');body.classList.remove('site-intro-open');window.setTimeout(()=>{intro.hidden=true;intro.setAttribute('aria-hidden','true')},320)};
 const skip=document.getElementById('site-intro-skip'); const skipText=document.getElementById('site-intro-skip-text'); const never=document.getElementById('site-intro-never');
 skip?.addEventListener('click',close); skipText?.addEventListener('click',close); never?.addEventListener('click',()=>{try{localStorage.setItem('framersEdgeIntroDismissed','yes')}catch(e){} close()});
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches; window.setTimeout(close,reduced?2600:7600);
})();
(()=>{
  const body=document.body;
  // Page-to-page changes use the same gentle section reveals as the homepage.
  // Do not fade or darken the entire document during navigation.
  const menu=document.querySelector('.menu');
  const nav=document.querySelector('.links');
  if(menu&&nav){
    const closeMenu=()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation')};
    menu.addEventListener('click',()=>{const open=!nav.classList.contains('open');nav.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
    document.addEventListener('click',event=>{if(nav.classList.contains('open')&&!nav.contains(event.target)&&!menu.contains(event.target))closeMenu()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape')closeMenu()});
  }
  const header=document.querySelector('header');
  const progress=document.querySelector('.scroll-progress span');
  let ticking=false;
  const updateScroll=()=>{const y=window.scrollY||0;const max=document.documentElement.scrollHeight-window.innerHeight;if(header)header.classList.toggle('scrolled',y>24);if(progress)progress.style.width=(max>0?Math.min(100,y/max*100):0)+'%';ticking=false};
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(updateScroll);ticking=true}},{passive:true});updateScroll();
  document.querySelectorAll('[data-year]').forEach(el=>el.textContent=String(new Date().getFullYear()));

  // Scroll reveals replay naturally each time an element enters the viewport.
  const reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Avoid nested reveal wrappers, which can make whole sections and their children
  // animate against one another and appear to flicker or disappear.
  document.querySelectorAll('.reveal').forEach(el=>el.classList.remove('reveal','visible'));
  const revealCandidates=[
    ...document.querySelectorAll('main > section, .review-card, .gallery-photo, .video-card, .footer-cta, .footer-grid > *')
  ];
  const revealTargets=revealCandidates.filter(el=>{
    if(el.matches('main > section') && el.querySelector('.review-card,.gallery-photo,.video-card')) return false;
    return true;
  });
  revealTargets.forEach((el,i)=>{
    el.classList.add('reveal');
    el.classList.remove('visible');
    el.style.setProperty('--reveal-delay',`${(i%4)*65}ms`);
  });
  if(!reduceMotion&&'IntersectionObserver' in window){
    try{
      const io=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }),{threshold:0.08,rootMargin:'0px 0px -10% 0px'});
      revealTargets.forEach(el=>io.observe(el));
      body.classList.add('motion-ready');
    }catch(error){revealTargets.forEach(el=>el.classList.add('visible'))}
  }else revealTargets.forEach(el=>el.classList.add('visible'));

  const box=document.querySelector('.lightbox');
  if(box){
    // Keep the viewer outside animated/transformed page sections.
    if(box.parentElement!==body) body.appendChild(box);
    const picture=box.querySelector('img');
    const caption=box.querySelector('#lightbox-caption');
    const closeButton=box.querySelector('.lightbox-close');
    const prevButton=box.querySelector('.lightbox-prev');
    const nextButton=box.querySelector('.lightbox-next');
    const photos=[...document.querySelectorAll('[data-lightbox-src]')];
    let current=-1,previousFocus=null,savedScrollY=0,touchStartX=0,touchStartY=0;
    let oldHtmlOverflow='',oldBodyOverflow='';
    const show=index=>{
      if(!photos.length)return;
      current=(index+photos.length)%photos.length;
      const item=photos[current];
      const src=item.getAttribute('data-lightbox-src');
      const alt=item.getAttribute('data-lightbox-alt')||'Custom framing project';
      picture.classList.remove('loaded');
      picture.onload=()=>picture.classList.add('loaded');
      picture.onerror=()=>{picture.classList.remove('loaded');caption.textContent='This photo is temporarily unavailable.'};
      picture.alt=alt; caption.textContent=alt; picture.src=src;
      if(picture.complete&&picture.naturalWidth>0)picture.classList.add('loaded');
      prevButton.disabled=photos.length<2; nextButton.disabled=photos.length<2;
      box.setAttribute('aria-label',`Photo ${current+1} of ${photos.length}`);
    };
    const close=()=>{
      if(box.hidden)return;
      box.hidden=true;
      picture.onload=null;picture.onerror=null;picture.removeAttribute('src');picture.alt='';caption.textContent='';
      document.documentElement.style.overflow=oldHtmlOverflow;
      body.style.overflow=oldBodyOverflow;
      body.classList.remove('lightbox-open');
      // Restore the original page position after overflow is released.
      requestAnimationFrame(()=>{window.scrollTo(0,savedScrollY);if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})});
    };
    const open=button=>{
      const index=photos.indexOf(button); if(index<0)return;
      previousFocus=button; savedScrollY=window.scrollY||window.pageYOffset||0;
      oldHtmlOverflow=document.documentElement.style.overflow; oldBodyOverflow=body.style.overflow;
      document.documentElement.style.overflow='hidden'; body.style.overflow='hidden'; body.classList.add('lightbox-open');
      box.hidden=false; show(index); closeButton.focus({preventScroll:true});
    };
    photos.forEach(button=>button.addEventListener('click',()=>open(button)));
    closeButton.addEventListener('click',close);
    prevButton.addEventListener('click',()=>show(current-1)); nextButton.addEventListener('click',()=>show(current+1));
    box.addEventListener('click',event=>{if(event.target===box)close()});
    box.addEventListener('touchstart',event=>{touchStartX=event.changedTouches[0].clientX;touchStartY=event.changedTouches[0].clientY},{passive:true});
    box.addEventListener('touchend',event=>{const dx=event.changedTouches[0].clientX-touchStartX,dy=event.changedTouches[0].clientY-touchStartY;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.35)show(current+(dx<0?1:-1))},{passive:true});
    document.addEventListener('keydown',event=>{
      if(box.hidden)return;
      if(event.key==='Escape'){event.preventDefault();close()}
      else if(event.key==='ArrowRight'){event.preventDefault();show(current+1)}
      else if(event.key==='ArrowLeft'){event.preventDefault();show(current-1)}
      else if(event.key==='Tab'){
        const controls=[closeButton,prevButton,nextButton];
        if(event.shiftKey&&document.activeElement===closeButton){event.preventDefault();nextButton.focus()}
        else if(!event.shiftKey&&document.activeElement===nextButton){event.preventDefault();closeButton.focus()}
      }
    });
  }
  const videos=[...document.querySelectorAll('.video-card video')];
  videos.forEach(video=>video.addEventListener('play',()=>videos.forEach(other=>{if(other!==video)other.pause()})));
  document.querySelectorAll('.gallery-photo img,.gallery-grid img').forEach(img=>img.addEventListener('error',()=>{
    const card=img.closest('.gallery-photo,.gallery-grid a');if(card)card.classList.add('image-unavailable');img.hidden=true;
  },{once:true}));
})();
