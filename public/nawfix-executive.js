document.addEventListener("DOMContentLoaded",()=>{

 const h1=document.querySelector(
   "main h1, .hero h1, header h1, h1"
 );

 if(h1){
  const hero=h1.closest(
   "#home, #hero, .hero, .hero-section, section"
  );

  if(hero){
   hero.classList.add("nf-exec-hero");

   const copy=h1.closest(
    ".hero-content,.hero-copy,.hero-text,.hero-inner"
   );

   if(copy && copy!==hero){
    copy.classList.add("nf-exec-copy");
   }

   h1.classList.add("nf-exec-reveal");
  }
 }

 if("IntersectionObserver" in window &&
 !window.matchMedia("(prefers-reduced-motion: reduce)").matches){

  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting){
     entry.target.classList.add("nf-exec-reveal");
     observer.unobserve(entry.target);
    }
   });
  },{threshold:.12});

  document.querySelectorAll(
   ".service-card,.portfolio-card,.pricing-card,.nwp-card,.nwf-card"
  ).forEach(card=>observer.observe(card));
 }
});