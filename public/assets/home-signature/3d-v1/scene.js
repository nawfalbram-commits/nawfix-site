import * as T from './three.module.min.js'
const pi=Math.PI
function studio(renderer){
 const c=document.createElement('canvas');c.width=1024;c.height=512
 const ctx=c.getContext('2d')
 ctx.fillStyle='#08090b';ctx.fillRect(0,0,1024,512)
 for(const [x,y,w,h,color] of [[0,35,1024,90,'#fff4de'],[55,105,74,280,'#ffe4bb'],[169,145,18,300,'white'],[303,50,185,225,'white'],[315,300,111,110,'#99785c'],[530,185,90,200,'#fff4de'],[751,90,20,200,'white'],[820,55,160,155,'#fff9ed'],[720,325,235,39,'#f2cea0'],[0,452,1024,60,'#a48666']]){
  let g=ctx.createLinearGradient(x,y,x+w*.38,y+h);g.addColorStop(0,color);g.addColorStop(1,'#17140f');ctx.fillStyle=g;ctx.fillRect(x,y,w,h)
 }
 const env=new T.CanvasTexture(c);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
 const gen=new T.PMREMGenerator(renderer),map=gen.fromEquirectangular(env).texture
 gen.dispose();env.dispose();return map
}
function metal(color,roughness=.22,metalness=1){
 return new T.MeshPhysicalMaterial({color,roughness,metalness,clearcoat:.35,clearcoatRoughness:.13})
}
function mesh(group,geometry,material,x=0,y=0,z=0){
 const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);group.add(obj);return obj
}
function monogram(){
 const group=new T.Group(),gold=metal(0xf1be74,.23),light=metal(0xffdea2,.14),dark=metal(0x272523,.18,.86)
 gold.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;')
  shader.fragmentShader='varying vec3 localP;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float band=localP.y*.85-localP.x*.49+.28*sin(localP.x*2.)+normal.x*.75;
   float lightStripe=exp(-pow(abs(band-.64)*2.25,2.))*.83+exp(-pow(abs(band+1.22)*5.,2.))*.32;
   float grain=fract(sin(dot(floor(localP.xy*vec2(160.,900.)),vec2(12.9898,78.233)))*43758.5453);
   outgoingLight=outgoingLight*.75+vec3(1.,.59,.22)*(lightStripe+.04*grain);
   #include <opaque_fragment>`)
 }
 const vertices=[[-1.55,-1.68],[-1.55,1.68],[-.86,1.68],[.87,-.57],[.87,1.68],[1.55,1.68],[1.55,-1.68],[.86,-1.68],[-.87,.57],[-.87,-1.68]].map(p=>new T.Vector2(...p))
 const path=new T.Shape()
 vertices.forEach((p,i)=>{
  const a=p.clone().lerp(vertices[(i+9)%10],.052),b=p.clone().lerp(vertices[(i+1)%10],.052)
  if(i===0)path.moveTo(a.x,a.y);else path.lineTo(a.x,a.y)
  path.quadraticCurveTo(p.x,p.y,b.x,b.y)
 });path.closePath()
 function plate(z,d,b,mat){
  const geo=new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:5,curveSegments:5})
  geo.center();let m=mesh(group,geo,mat,0,0,z);m.userData.z=z
 }
 plate(-.49,.11,.045,gold);plate(-.30,.13,.043,dark);plate(-.15,.035,.025,light);plate(.055,.23,.056,dark);plate(.235,.025,.022,light);plate(.34,.045,.035,new T.MeshPhysicalMaterial({color:0xeadabd,metalness:.18,roughness:.09,transparent:true,opacity:.46,ior:1.48,clearcoat:1}));plate(.47,.06,.058,gold)
 return group
}
function dust(scene){
 let p=[],c=[]
 for(let i=0;i<900;i++){
  let x=Math.random()*12-6,y=Math.random()*7-3.5
  p.push(x,y,Math.random()*5-3);let v=Math.random()**4;c.push(v,v*.63,v*.24)
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 let dots=new T.Points(geo,new T.PointsMaterial({size:.014,vertexColors:true,blending:T.AdditiveBlending,transparent:true,opacity:.85,depthWrite:false}));scene.add(dots);return dots
}
function lighting(scene){
 const key=new T.DirectionalLight(0xffefd5,3.3),edge=new T.DirectionalLight(0xffdca1,4)
 key.position.set(-3,5,4);edge.position.set(5,2,-3);scene.add(key,edge);scene.environmentIntensity=2.2;return key
}
function rendererFor(canvas){
 const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.22
 return r
}
export function init(reduced){
 const canvas=document.querySelector('#stage'),art=canvas.parentNode
 if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))throw Error('WebGL')
 const renderer=rendererFor(canvas),scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.1,60)
 scene.environment=studio(renderer);const key=lighting(scene),n=monogram(),dots=dust(scene);scene.add(n)
 const rings=new T.Group();scene.add(rings)
 for(let i=0;i<2;i++){
  const pts=new T.EllipseCurve(0,0,3.35+i*.23,1.32+i*.35,0,pi*2).getPoints(160)
  const geo=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(p.x,p.y,0)))
  const line=new T.Line(geo,new T.LineBasicMaterial({color:0xeec689,transparent:true,opacity:i?.11:.29}))
  line.rotation.set(.76+i*.21,.08,.39+i*.1);rings.add(line)
 }
 let low=navigator.hardwareConcurrency<=4||navigator.deviceMemory<4,visible=true,dirty=true,down=false,x=0,y=0,yaw=0,anchor=0,px=0,py=0,t=0,last=0,frames=0,total=0
 const motion={scroll:0,enter:reduced?0:1}
 if(!reduced){
  gsap.to(motion,{enter:0,duration:1.65,ease:'power3.out'})
  gsap.to(motion,{scroll:1,ease:'none',scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.55}})
 }
 function resize(){
  const w=art.clientWidth,h=art.clientHeight,mobile=innerWidth<=720
  renderer.setPixelRatio(Math.min(devicePixelRatio,low?1:1.65));renderer.setSize(w,h,false)
  camera.aspect=w/h;camera.updateProjectionMatrix()
  const k=mobile?Math.min(1.02,w/h*.99):Math.min(1.02,w/h*.56)
  n.scale.setScalar(k);rings.scale.setScalar(k);dots.scale.setScalar(k)
  n.position.x=rings.position.x=dots.position.x=mobile?0:w/h*1.34
  dirty=true
 }
 new ResizeObserver(resize).observe(art);resize()
 new IntersectionObserver(([e])=>visible=e.isIntersecting).observe(art)
 canvas.onpointerdown=e=>{down=true;anchor=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointerup=canvas.onpointercancel=()=>down=false
 canvas.onpointermove=e=>{
  if(down){yaw+=(e.clientX-anchor)*.013;anchor=e.clientX}
  if(!reduced){x=(e.clientX/innerWidth-.6)*.66;y=(e.clientY/innerHeight-.5)*.42}
  dirty=true
 }
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowLeft'?-.4:.4;dirty=true}}
 canvas.addEventListener('webglcontextlost',()=>{art.querySelector('img').hidden=false;canvas.hidden=true})
 function draw(now){
  requestAnimationFrame(draw)
  if(!visible||document.hidden||reduced&&!dirty||now-last<(low?32:15.8))return
  const elapsed=now-last;last=now
  if(!reduced&&elapsed<1000){t+=elapsed*.001;if(++frames>12)total+=elapsed}
  if(frames===60&&total>1800){low=true;resize()}
  const s=motion.scroll,a=motion.enter,rtl=document.dir==='rtl'?-1:1
  px+=(x+yaw-px)*(reduced?1:.11);py+=(y-py)*(reduced?1:.09)
  n.rotation.set(-.28+py+.055*Math.sin(t*.61),-.83+px+Math.sin(t*.42)*.085+s*1.95-a*1.35,-.112+s*.51)
  n.scale.x=Math.abs(n.scale.x)*rtl
  n.position.y=.04+Math.sin(t*.84)*.065-s*.58-a*.32
  n.children.forEach(m=>m.position.z=m.userData.z*(1+s*3+a*1.9))
  key.position.x=-2+Math.sin(t*.6)*2;scene.environmentRotation.y=.32+Math.sin(t*.46)*.42+px*.19
  dots.rotation.z=t*.016;rings.rotation.z=.05*Math.sin(t*.6)+s
  camera.position.z=9.7-s*1.55+a*2
  renderer.render(scene,camera);dirty=false;canvas.dataset.frames=frames;canvas.dataset.rotation=n.rotation.y.toFixed(3)
 }
 document.querySelector("#lang").addEventListener("change",()=>dirty=true);requestAnimationFrame(draw);art.querySelector('img').hidden=true
 return serviceScene(reduced)
}
function serviceScene(reduced){
 const c=document.querySelector('#model'),scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,50)
 let r,visible=false,group,mode=-1,last=0,target=0,dirty=true
 cam.position.z=7
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible)start()}).observe(c)
 const textures=new Map()
 function resize(){if(!r||!c.clientHeight)return;r.setSize(c.clientWidth,c.clientHeight,false);cam.aspect=c.clientWidth/c.clientHeight;cam.updateProjectionMatrix();dirty=true}
 new ResizeObserver(resize).observe(c)
 function start(){
  if(r)return
  r=rendererFor(c);r.setPixelRatio(Math.min(devicePixelRatio,1.4));scene.environment=studio(r);lighting(scene);resize()
  requestAnimationFrame(function tick(now){
   requestAnimationFrame(tick);if(!visible||!group||reduced&&!dirty||now-last<32)return
   last=now;group.rotation.y=reduced?0:mode===2?now*.00029+target:Math.sin(now*.00065)*.14+target
   r.render(scene,cam);dirty=false
  })
 }
 c.parentNode.addEventListener('pointermove',e=>{target=(e.offsetX/c.clientWidth-.5)*.55})
 return function show(k,pic,variant){
  mode=k;c.style.visibility=[0,2].includes(k)?'visible':'hidden'
  if(group){scene.remove(group);group.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});group=null}
  if(![0,2].includes(k))return
  dirty=true;group=new T.Group();scene.add(group)
  if(k===0){
   if(!textures.has(pic)){let tex=new T.TextureLoader().load(pic,()=>dirty=true);tex.colorSpace=T.SRGBColorSpace;textures.set(pic,tex)}
   mesh(group,new T.BoxGeometry(4.48,2.86,.13),metal(0x504840),0,.18)
   mesh(group,new T.PlaneGeometry(4.28,2.66),new T.MeshBasicMaterial({map:textures.get(pic),toneMapped:false}),0,.18,.08)
   mesh(group,new T.BoxGeometry(4.65,.11,1.68),metal(0xc6ad87),0,-1.28,.77)
   mesh(group,new T.BoxGeometry(3.91,.025,.92),metal(0x141414),0,-1.21,.6)
   group.rotation.x=.16;group.scale.setScalar(.87)
  }else{
   const ico=new T.IcosahedronGeometry(1.68,variant%3)

   const lines=new T.LineSegments(new T.WireframeGeometry(ico),new T.LineBasicMaterial({color:0xe3bc77,transparent:true,opacity:.6}));group.add(lines)
   const points=[];for(let i=0;i<ico.attributes.position.count;i++){let v=new T.Vector3().fromBufferAttribute(ico.attributes.position,i);if(!points.some(p=>p.equals(v))){points.push(v);mesh(group,new T.SphereGeometry(.073,12,8),metal(0xffd692)).position.copy(v)}}
   mesh(group,new T.TorusKnotGeometry(.65,.13,100,10,2+variant%2,3+variant%2),metal(0xf1c685))
   ico.dispose()
  }
 }
}