const $=s=>document.querySelector(s)
const paths={
 logo:'M2 44V10L29 39V5L40 1V36L13 7V42L2 46 M2 10L13 5 M29 41L40 36',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0a3 3 0 0 1 6 0',
 cube:'M12 2 22 7.5V17L12 22 2 17V7.5L12 2 M2 7.5l10 5.4 10-5.4M12 13v9',
 heart:'M12 21 3 12C-3 4 7 0 12 6 17 0 27 4 21 12Z',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 area:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M8 8h8v8H8Z',
 bed:'M2 20v-8h20v8M2 17h20M4 12V5h16v7M6 12V9h5v3m2 0V9h5v3',
 bath:'M2 12h20M3 12q0 8 5 8h8q5 0 5-8M6 20v2m12-2v2M5 12V5q2-5 6-1M8 6l5-4',
 next:'M2 12h20m-7-7 7 7-7 7',prev:'M22 12H2m7-7-7 7 7 7',down:'m5 9 7 7 7-7',
 close:'m5 5 14 14M5 19 19 5',menu:'M2 6h20M2 12h20M2 18h20',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',play:'M6 3v18l15-9z',pause:'M8 4v16M16 4v16',
 night:'M20 16A10 10 0 0 1 8 3a10 10 0 1 0 12 13Z',day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
}
function icon(k){return `<svg aria-hidden="true" class="${['prev','next'].includes(k)?'arrow':''}" viewBox="0 0 ${k==='logo'?'42 48':'24 24'}" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`}
const languages=['fr','en','ar']
let lang=0,slide=0,onlyFav=false,dispose,selected,picture
const t=s=>s.split('|')[lang]??s
const home='Accueil|Home|الرئيسية',catalog='Nos biens|Properties|العقارات',visit='Visite 3D|3D tour|جولة ثلاثية',book='Planifier une visite|Schedule a visit|حجز زيارة',fav='Favoris|Favorites|المفضلة',discover='Découvrir le bien|View property|عرض العقار',villa='Villa|Villa|فيلا',apt='Appartement|Apartment|شقة',gallery='Galerie|Gallery|الصور',prev='Précédent|Previous|السابق',next='Suivant|Next|التالي',demo='Démonstration · Biens fictifs|Demo · Fictional properties|عرض تجريبي · عقارات خيالية'
const listings=[
 ['Villa Aurea','Marbella, Espagne|Marbella, Spain|ماربيا، إسبانيا',villa,520,5,4,4850000,['hero',14,15,2,13],'Les baies vitrées du séjour ouvrent sur un jardin de pins. Piscine privée, cuisine ouverte et suite avec terrasse.|Floor-to-ceiling glazing opens onto a pine garden. Private pool, open kitchen and a suite with a terrace.|تطل الصالة عبر واجهات زجاجية على حديقة صنوبر. مسبح خاص ومطبخ مفتوح وجناح بشرفة.'],
 ['Villa Celeste','Dubaï, Émirats arabes unis|Dubai, UAE|دبي، الإمارات',villa,680,6,5,7200000,['villa',6,4,13],'Deux niveaux autour d’une piscine miroir, avec patio ombragé et garage pour trois voitures.|Two floors overlook a reflecting pool, with a shaded patio and a three-car garage.|طابقان حول مسبح عاكس مع فناء مظلل ومرآب لثلاث سيارات.'],
 ['Penthouse Lumière','Paris, France|Paris, France|باريس، فرنسا',apt,245,3,3,3650000,[4,13,2],'Dernier étage traversant avec vaste salon, cheminée et terrasse plein sud.|A dual-aspect top floor with a generous lounge, fireplace and south-facing terrace.|شقة في الطابق الأخير بواجهتين وصالة واسعة ومدفأة وشرفة جنوبية.'],
 ['Villa Solana','Ibiza, Espagne|Ibiza, Spain|إيبيزا، إسبانيا',villa,410,4,4,3900000,[1,7,6],'Piscine à débordement, chambres avec vue sur le jardin et salon d’été couvert.|Infinity pool, garden-facing bedrooms and a covered summer lounge.|مسبح لا متناهٍ وغرف تطل على الحديقة وصالة صيفية مغطاة.'],
 ['Résidence Atlas','Marrakech, Maroc|Marrakesh, Morocco|مراكش، المغرب',apt,165,3,2,890000,[3,6,13],'Appartement lumineux avec parquet, bibliothèque et accès à un jardin partagé.|Bright apartment with timber floors, a library and access to a shared garden.|شقة مشرقة بأرضيات خشبية ومكتبة وحديقة مشتركة.'],
 ['Villa Bianca','Cannes, France|Cannes, France|كان، فرنسا',villa,460,4,3,5600000,[0,2,6],'Piscine incurvée, solarium et suite indépendante à quelques minutes de la plage.|Curved pool, sun deck and guest suite minutes from the beach.|مسبح منحني وتراس مشمس وجناح مستقل قرب الشاطئ.']
].map(([name,place,type,size,beds,baths,price,photos,desc],id)=>({id,name,place,type,size,beds,baths,price,photos,desc}))
const key='nawfix.immobilier.v1.favorites'
let favorites=new Set()
try{favorites=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
const price=p=>new Intl.NumberFormat(languages[lang],{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(p.price)
const btn=(act,label,content,cls='circle')=>`<button type="button" data-act="${act}" aria-label="${t(label)}" title="${t(label)}" class="${cls}">${content}</button>`
const logo=`<a href="#home" class="logo">${icon('logo')}<span>NAWFIX<small>IMMOBILIER</small></span></a>`
const stats=p=>`<div class="stats">${[['area',p.size,'m²|m²|م²'],['bed',p.beds,'chambres|beds|غرف'],['bath',p.baths,'salles de bain|baths|حمامات']].map(([i,n,s])=>`<span>${icon(i)}${n} ${t(s)}</span>`).join('')}</div>`
const heart=p=>btn('like:'+p.id,fav,icon('heart'),'circle '+(favorites.has(p.id)?'on':''))
const trip=()=>btn('tour',visit,icon('cube')+t(visit),'btn')
const motion=!matchMedia('(prefers-reduced-motion:reduce)').matches
function showSlide(n,animate=true){
 slide=(n+3)%3
 const p=listings[slide]
 const src=p.photos[0]+'.jpg'
 if($('#cover').getAttribute('src')!==src)$('#cover').src=src
 $('#cover').alt=p.name
 $('#feature').innerHTML=`<div class="eyebrow">${icon('pin')}${t(p.place)}</div><h1 dir="ltr" class="${slide===2?'long':''}">${p.name}</h1>${stats(p)}<div class="actions">${btn('detail:'+slide,discover,t(discover)+icon('next'),'btn gold')}${slide===0?trip():btn('book:'+slide,book,t(book),'btn')}</div>`
 $('#controls').innerHTML=`<div class="pagination">${btn('prev',prev,icon('prev'))}${btn('next',next,icon('next'))}<div class="count"><strong>0${slide+1}</strong><div class="track"><i style="width:${(slide+1)*100/3}%"></i></div>03</div></div><a class="scroll" href="#catalog" data-act="all">${t('Explorer|Explore|استكشف')}${icon('down')}</a><div class="thumbs">${listings.slice(0,3).map(q=>btn('slide:'+q.id,q.name,`<img src="thumb${q.id===0?10:q.id===1?11:4}.jpg" alt="">`,slide===q.id?'current':'')).join('')}</div>`
 if(motion&&window.gsap){
 gsap.fromTo('#feature > *',{opacity:0,y:15},{opacity:1,y:0,duration:.55,stagger:.06,overwrite:true})
 if(animate)gsap.fromTo('#cover',{scale:1.05,opacity:.55},{scale:1,opacity:1,duration:1.15,overwrite:true})
 }
}
function init(){
 document.documentElement.lang=languages[lang]
 document.documentElement.dir=lang===2?'rtl':'ltr'
 const appointment=btn('book',book,t(book),'btn')
 $('header').innerHTML=logo+`<nav><a class="active" href="#home">${t(home)}</a><a href="#catalog" data-act="all">${t(catalog)}</a>${btn('tour',visit,t(visit),'')}${appointment}</nav><div class="tools">${btn('favorites',fav,icon('heart'),'fav'+(onlyFav?' on':''))}<label>${icon('globe')}${languages[lang].toUpperCase()}${icon('down')}<select aria-label="Language">${['Français','English','العربية'].map((l,i)=>`<option ${i===lang?'selected':''}>${l}</option>`).join('')}</select></label>${appointment}${btn('menu','Menu|Menu|القائمة',icon('menu'),'menu')}</div>`
 $('.tools select').onchange=e=>{lang=e.target.selectedIndex;init()}
 $('footer').innerHTML=logo+'<span>'+t(demo)+'</span><a href="#home">↑ '+t(home)+'</a>'
 showSlide(slide,false)
 filters()
}
function filters(){
 const search=t('Ville, pays ou nom du bien|City, country or property|المدينة أو البلد أو العقار')
 $('#filters').innerHTML=`<div class="eyebrow">NAWFIX COLLECTION</div><h2>${t(onlyFav?fav:catalog)}</h2><div class="fields"><label>${icon('search')}<input type="search" id="query" placeholder="${search}" aria-label="${search}"></label><select id="type" aria-label="${t('Type|Type|النوع')}"><option value="">${t('Tous les types|All types|كل الأنواع')}</option><option value="v">${t(villa)}</option><option value="a">${t(apt)}</option></select><input id="budget" type="number" min="0" aria-label="${t('Budget max. €|Max budget €|الميزانية القصوى €')}" placeholder="${t('Budget max. €|Max budget €|الميزانية القصوى €')}">${btn('favorites',fav,icon('heart')+t(fav),'btn '+(onlyFav?'gold':''))}</div>`
 $('#filters').oninput=render
 render()
}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'')
function render(){
 const type=$('#type').value,budget=$('#budget').value
 $('#grid').innerHTML=listings.filter(p=>(!onlyFav||favorites.has(p.id))&&(!type||p.type===(type==='v'?villa:apt))&&(!budget||p.price<=+budget)&&clean(p.name+' '+p.place).includes(clean($('#query').value.trim()))).map(p=>`<article>${btn('detail:'+p.id,p.name,`<img loading="lazy" src="${p.photos[0]}.jpg" alt="">`,'photo')}${heart(p)}<div class="eyebrow">${t(p.place)}</div><h3>${p.name}</h3>${stats(p)}<div class="split">${price(p)}${btn('detail:'+p.id,discover,t(discover)+icon('next'),'')}</div></article>`).join('')||btn('all',catalog,t('Aucun bien · Tout afficher|No matches · Show all|لا توجد نتائج · عرض الكل'),'btn')
}
const modal=$('dialog')
function openPanel(content,full=false){
 dispose?.();dispose=null
 modal.className=full?'full':''
 modal.innerHTML=btn('close','Fermer|Close|إغلاق',icon('close'),'circle close')+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
modal.onclose=()=>{dispose?.();dispose=null;modal.innerHTML=''}
function details(p){
 selected=p
 openPanel(`<button class="photo" data-act="gallery"><img style="aspect-ratio:2.4" src="${p.photos[0]}.jpg" alt="${p.name}"><span class="over">${t(gallery)} · 1 / ${p.photos.length}</span></button><div class="panel"><div class="eyebrow">${t(p.type)} · ${t(p.place)}</div><div class="split"><h2>${p.name}</h2><span id="like">${heart(p)}</span></div>${stats(p)}<p>${t(p.desc)}</p><div class="split"><span class="price">${price(p)}</span><div class="row">${btn('book:'+p.id,book,t(book),'btn gold')}${p.id===0?trip():''}</div></div></div>`)
}
function photo(i){
 const a=selected.photos
 picture=(i+a.length)%a.length
 openPanel(`<img src="${a[picture]}.jpg" alt="${selected.name}"><div class="bar">${btn('back',prev,icon('prev'))}${picture+1} / ${a.length}${btn('forward',next,icon('next'))}${btn('detail:'+selected.id,discover,t(discover),'')}</div>`,true)
}
function booking(id){
 const date=new Date()
 date.setMinutes(date.getMinutes()-date.getTimezoneOffset())
 date.setUTCDate(date.getUTCDate()+1)
 openPanel(`<div class="panel"><h2>${t(book)}</h2><p>${t('Simulation uniquement. Aucune demande ne sera envoyée.|Simulation only. No request will be sent.|محاكاة فقط. لن يتم إرسال أي طلب.')}</p><form><label>${t(catalog)}<select name="property">${listings.map(p=>`<option ${p.id===id?'selected':''}>${p.name}</option>`).join('')}</select></label><label>${t('Date|Date|التاريخ')}<input type="date" name="day" min="${date.toISOString().slice(0,10)}" required></label><label>${t('Heure locale|Local time|التوقيت المحلي')}<select name="hour"><option>10:00</option><option>14:00</option><option>16:30</option></select></label><button class="btn gold">${t('Simuler la réservation|Simulate booking|محاكاة الحجز')}</button></form></div>`)
 $('form').onsubmit=e=>{
 e.preventDefault()
 const f=Object.fromEntries(new FormData(e.target))
 openPanel(`<div class="panel"><h2>${t('Visite simulée|Visit simulated|تمت محاكاة الزيارة')}</h2><p>${f.property} · ${new Date(f.day+'T12:00').toLocaleDateString(languages[lang])} · ${f.hour}</p>${t(demo)}</div>`)
 }
}
async function tour(){
 openPanel(`<canvas></canvas><div class="caption">Villa Aurea · ${t('Modèle 3D illustratif · Glisser pour tourner|Illustrative 3D model · Drag to rotate|نموذج توضيحي · اسحب للتدوير')}</div><div class="bar"></div>`,true)
 const canvas=$('canvas')
 try{
 const {start}=await import('./tour.js')
 if(!canvas.isConnected)return
 dispose=start(canvas,$('.bar'),{motion,btn,icon})
 }catch(error){
 console.error(error)
 selected=listings[0]
 if(canvas.isConnected)openPanel('<div class="panel">'+t('3D indisponible. Activez WebGL ou consultez la galerie.|3D unavailable. Enable WebGL or view the gallery.|العرض غير متوفر. فعّل WebGL أو افتح الصور.')+' '+btn('gallery',gallery,t(gallery),'btn')+'</div>')
 }
}
document.addEventListener('click',e=>{
 const [act,id]=e.target.closest('[data-act]')?.dataset.act.split(':')||[]
 $('nav').classList.toggle('open',act==='menu'&&!$('nav').classList.contains('open'))
 switch(act){
 case 'slide':showSlide(+id);break
 case 'prev':showSlide(slide-1);break
 case 'next':showSlide(slide+1);break
 case 'all':case 'favorites':
 onlyFav=act==='favorites'&&!onlyFav
 $('.fav').classList.toggle('on',onlyFav)
 filters();$('#catalog').scrollIntoView();break
 case 'like':
 if(favorites.has(+id)) favorites.delete(+id);else favorites.add(+id)
 try{localStorage.setItem(key,JSON.stringify([...favorites]))}catch{}
 render();if($('#like'))$('#like').innerHTML=heart(listings[id]);break
 case 'detail':details(listings[id]);break
 case 'gallery':photo(0);break
 case 'back':photo(picture-1);break
 case 'forward':photo(picture+1);break
 case 'book':booking(id===undefined?slide:+id);break
 case 'tour':tour();break
 case 'close':modal.close()
 }
})
document.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key)||e.target.matches('input,select'))return
 const d=(e.key==='ArrowLeft'?-1:1)*(lang===2?-1:1)
 if($('dialog.full > img'))photo(picture+d)
 else if(!modal.open&&scrollY<innerHeight*.6)showSlide(slide+d)
})
init()
