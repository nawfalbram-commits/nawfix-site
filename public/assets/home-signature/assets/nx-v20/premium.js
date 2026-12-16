(()=>{'use strict';
 const root=document.documentElement,body=document.body;if(!body.hasAttribute('data-nx20'))return;
 const header=document.querySelector('.header'),hero=document.querySelector('.hero-art');
 const nav=[...document.querySelectorAll('.nav a[href^="#"]')].map(a=>({a,section:document.getElementById(a.hash.slice(1))})).filter(x=>x.section);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 761px)');
 let scheduled=false,headerHeight=0;
 function draw(){scheduled=false;
  const h=Math.ceil(header?.getBoundingClientRect().height||0);if(h!==headerHeight){headerHeight=h;root.style.setProperty('--nx20-header',`${h+16}px`);}
  let active=null;for(const n of nav){if(n.section.getBoundingClientRect().top<=h+Math.min(130,innerHeight*.2))active=n;}
  if(scrollY>0&&scrollY+innerHeight>=root.scrollHeight-4)active=nav.at(-1);
  for(const n of nav){if(n===active)n.a.setAttribute('aria-current','location');else n.a.removeAttribute('aria-current');}
  if(hero){const r=hero.getBoundingClientRect();const enabled=wide.matches&&!reduced.matches&&!body.classList.contains('nx19-paused')&&!document.hidden&&r.bottom>0&&r.top<innerHeight;const shift=enabled?Math.max(-8,Math.min(8,(innerHeight*.5-r.top-r.height*.5)*.035)):0;hero.style.setProperty('--nx20-shift',`${shift.toFixed(2)}px`);}
 }
 function request(){if(!scheduled){scheduled=true;requestAnimationFrame(draw);}}
 document.querySelector('.nav')?.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a');const item=nav.find(n=>n.a===link);if(!item)return;
  event.preventDefault();requestAnimationFrame(()=>{draw();item.section.scrollIntoView({block:'start',behavior:reduced.matches||body.classList.contains('nx19-paused')?'instant':'smooth'});try{history.pushState(null,'',link.hash);}catch{}request();});
 });
 addEventListener('scroll',request,{passive:true});addEventListener('resize',request);document.addEventListener('visibilitychange',request);
 reduced.addEventListener('change',request);wide.addEventListener('change',request);
 if(header&&'ResizeObserver'in window)new ResizeObserver(request).observe(header);
 new MutationObserver(request).observe(body,{attributes:true,attributeFilter:['class']});
 new MutationObserver(request).observe(root,{attributes:true,attributeFilter:['lang','dir']});
 request();
})();
