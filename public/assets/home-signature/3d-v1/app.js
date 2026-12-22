import {words,services,projects,fields,advice} from './content.js'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
gsap.registerPlugin(ScrollTrigger)
let lang=0,work=0,service=0,variant=0,show3d,audio,gain,playing=false
const tr=s=>s.split('|')[lang],t=k=>tr(words[k]),img=s=>'/assets/home-signature/3d-v1/img/'+s
function animate(el,vars={}){if(!reduced)gsap.fromTo(el,{opacity:.25,y:15,...vars},{opacity:1,y:0,scale:1,duration:.52,overwrite:'auto',ease:'power3.out'})}
function menu(open){
 $('header').classList.toggle('open',open)
 $('#burger').setAttribute('aria-expanded',open);$('#burger').textContent=open?'×':'☰'
}
$('#burger').onclick=()=>menu(!$('.open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu(false)})
function scroll(){
 $('header').classList.toggle('scrolled',scrollY>40)
 let current=all('main section').filter(s=>s.getBoundingClientRect().top<innerHeight*.46).pop()
 all('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+current?.id))
}
addEventListener('scroll',scroll,{passive:true})
function soundLabel(){
 $('#soundLabel').textContent=t('audio')+' '+t(playing?'on':'off')
 $('#sound').setAttribute('aria-pressed',playing)
}
$('#sound').onclick=()=>{
 if(!audio){
  audio=new AudioContext();gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
  for(const hz of [110,164.81,220,277.18,329.63]){
   const o=audio.createOscillator(),lfo=audio.createOscillator(),mod=audio.createGain()
   mod.gain.value=.35;lfo.frequency.value=hz/1600;lfo.connect(mod);mod.connect(o.frequency);o.frequency.value=hz;o.connect(gain);lfo.start();o.start()
  }
 }
 audio.resume();playing=!playing;gain.gain.setTargetAtTime(playing?.019:0,audio.currentTime,.24);soundLabel()
}
function displayService(k){
 service=k
 all('#tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
 const demo=$('#demo'),pic=img(projects[[1,7,8][variant%3]][1])
 show3d?.(k,pic,variant);demo.replaceChildren()
 if(!show3d&&k===0||k===1){
  let product=new Image();product.alt=k?tr(['Burger|Burger|برغر','Pizza|Pizza|بيتزا','Jus|Juice|عصير'][variant%3]):tr(services[0][0])
  product.src=k?img(['burger.jpg','pizza.jpg','juice.jpg'][variant%3]):pic
  if(k)product.className='product';demo.append(product);if(k){const label=document.createElement("span");label.className="productName";label.textContent=product.alt;demo.append(label)}
 }
 if(k===2&&!show3d)demo.innerHTML='<img alt="" src="/assets/home-signature/3d-v1/img/ai-preview.svg" style="transform:rotateY('+((variant%3)*15)+'deg)">'
 if(k===3)demo.innerHTML=['<span class="logo brand"><img style="position:static;width:1.2em;box-shadow:none;transform:none" alt="" src="/assets/home-signature/3d-v1/mark.svg">NAWFIX</span>','<span class="brand" style="color:#f2d7cc">Maison Lyna</span>','<span class="brand" style="font:600 3.5vw M;color:#b5e6e6">Dental PRO</span>'][variant%3]
 if(k===4){
  let d=['M20 224L100 190L180 204L270 98L360 128L480 31','M20 224L100 211L180 140L270 159L360 71L480 45'][variant%2]
  demo.innerHTML='<svg viewBox="0 0 500 265" aria-hidden="true"><path d="M20 50H480M20 120H480M20 190H480M20 240H480" stroke="#fff2"/><path id="curve" d="'+d+'" stroke="#edca83" stroke-width="4" fill="none" pathLength="1" stroke-dasharray="1"/></svg>'
  if(!reduced)gsap.from('#curve',{strokeDashoffset:1,duration:1.15})
 }
 $('#desc').textContent=tr(services[k][1])+(k===4?' '+t('graph'):'')
 $('#change').textContent=tr(services[k][2])+' ↻'
 $('#experience').setAttribute('aria-label',tr(services[k][2]))
 animate('#experience',{scale:.95})
}
$('#change').onclick=$('#experience').onclick=()=>{variant++;displayService(service)}
function project(index){
 work=(index+projects.length)%projects.length
 const [name,file,path,description]=projects[work]
 $('#photo').src=img(file);$('#photo').alt=name;$('#name').textContent=name
 $('#count').textContent='0'+(1+work)+' / 09';$('#detail').textContent=tr(description)
 $('#visit').href=$('#visual').href=new URL(path,'https://nawfix.com/').href
 all('#rail button').forEach((b,i)=>b.setAttribute('aria-pressed',work===i))
 animate('#photo',{scale:1.08});animate('#detail')
}
projects.forEach(([name,file],i)=>{
 const b=document.createElement('button');b.innerHTML='<img loading="lazy" src="'+img(file)+'" alt="'+name+'">'
 b.onclick=()=>project(i);$('#rail').append(b)
})
$('#next').onclick=()=>project(work+1);$('#prev').onclick=()=>project(work-1)
if(!reduced){
 $('.persp').onpointermove=e=>{
  const r=e.currentTarget.getBoundingClientRect()
  gsap.to('#visual',{rotateY:((e.clientX-r.x)/r.width-.5)*18,rotateX:((e.clientY-r.y)/r.height-.5)*-16,duration:.36,overwrite:true})
 }
 $('.persp').onpointerleave=()=>gsap.to('#visual',{rotateX:0,rotateY:0,overwrite:true})
}
function inputs(){
 const old=new FormData($('#planner'))
 $('#inputs').innerHTML=Object.entries(fields).map(([key,values])=>key==='features'?
 '<fieldset><legend>'+t(key)+'</legend>'+values.map((v,i)=>'<label><input type="checkbox" name="features" value="'+i+'" '+(old.getAll(key).includes(String(i))?'checked':'')+'> '+tr(v)+'</label>').join('')+'</fieldset>':
 '<label>'+t(key)+'<select name="'+key+'">'+values.map((v,i)=>'<option value="'+i+'" '+(old.get(key)===String(i)?'selected':'')+'>'+tr(v)+'</option>').join('')+'</select></label>').join('')
}
function summary(){
 const f=new FormData($('#planner')),k=+f.get('need'),features=f.getAll('features')
 const other=features.includes('1')&&k!==1?1:features.includes('2')&&k!==2?2:null
 const text=Object.keys(fields).map(key=>t(key)+' — '+(f.getAll(key).map(i=>tr(fields[key][i])).join(lang===2?'، ':', ')||t('none')))
 $('#result').innerHTML='<small>'+t('rec')+'</small><h3>'+tr(services[k][0])+'</h3><p>'+tr(services[k][1])+' '+tr(advice[f.get('sector')])+' '+t(f.get('budget')==='0'?'phase':'scope')+(other===null?'':' '+t('focus')+' — '+tr(services[other][0]))+'</p><p>'+text.join('<br>')+'</p>'
}
$('#planner').oninput=()=>$('#result').replaceChildren()
$('#planner').onsubmit=e=>{e.preventDefault();summary();$('#result').focus();$('#result').scrollIntoView({block:'center'})}
function translate(){
 lang=+$('#lang').value;document.documentElement.lang=['fr','en','ar'][lang];document.dir=lang===2?'rtl':'ltr'
 document.title='NAWFIX — '+t('tag')
 all('[data-t]').forEach(e=>e.textContent=t(e.dataset.t))
 for(const key of ['prev','next','burger','stage'])$('#'+key)?.setAttribute('aria-label',t(({burger:'menu',stage:'drag'})[key]||key))
 $('#tabs').replaceChildren()
 services.forEach(([name],i)=>{
  let b=document.createElement('button');b.innerHTML='<small>0'+(i+1)+'</small>'+tr(name);b.onclick=()=>{variant=0;displayService(i)};$('#tabs').append(b)
 })
 inputs();if($('#result').textContent)summary()
 project(work);displayService(service);soundLabel();scroll();ScrollTrigger.refresh()
}
$('#lang').onchange=translate
translate()
if(!reduced){
 gsap.from('.copy>*',{y:28,opacity:0,stagger:.1,duration:.88,ease:'power3.out'})
 all('.page h2,.page .tag').forEach(el=>gsap.from(el,{scrollTrigger:{trigger:el,start:'top 94%',once:true},opacity:0,y:38,duration:.85,ease:'power3.out'}))
 gsap.fromTo('.frame img',{scale:1.2,yPercent:-6},{scale:1.2,yPercent:6,scrollTrigger:{trigger:'.frame',scrub:.6}})
}
try{
 const {init}=await import('./scene.js')
 show3d=init(reduced)
 displayService(service)
}catch(err){
 if(err.message!=='WebGL')console.error(err)
 $('#stage').remove();$('.drag').remove();$('#art img').hidden=false
}