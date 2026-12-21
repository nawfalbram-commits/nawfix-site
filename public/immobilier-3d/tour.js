import * as T from './three.js'

export function start(canvas,bar,{motion,btn,icon}){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(39,1,.15,180)
 const sun=new T.DirectionalLight(0xffebcd,2.25)
 sun.position.set(12,23,14)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-24,right:24,bottom:-24,top:24,near:.5,far:80})
 sun.shadow.mapSize.set(2048,2048)
 sun.shadow.normalBias=.025
 renderer.shadowMap.needsUpdate=true
 const sky=new T.HemisphereLight(0xfffaff,0xabb192,1.65)
 scene.add(sky,sun)
 let seed=19
 const rand=()=>((seed=16807*seed%2147483647)/2147483647)
 const box=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,1),cone=new T.ConeGeometry(.5,1,9)
 const glass=new T.MeshStandardMaterial({color:0x396171,metalness:.25,roughness:.22})
 const lights=new T.MeshBasicMaterial({color:0xffecbe})
 const batches=new Map(),dummy=new T.Object3D()
 function part(color,x,y,z,w,h,d,geo=box,angle=0){
 const mat=color.isMaterial?color:null
 const key=geo.uuid+(mat?.uuid||'solid')
 if(!batches.has(key))batches.set(key,{geo,mat:mat||new T.MeshStandardMaterial({roughness:.8}),items:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.y=angle;dummy.updateMatrix()
 batches.get(key).items.push([dummy.matrix.clone(),mat?null:new T.Color(color)])
 }
 const white=0xeee8da,wood=0x9b5e38,frame=0x282926,stone=0xc3b5a0
 part(0x718559,0,-.32,0,80,.5,80)
 for(let i=0;i<85;i++){
 const a=rand()*6.28
 part(0x839497,46*Math.cos(a),-3,46*Math.sin(a),15+rand()*20,7+rand()*16,20,ball)
 }
 // Perimeter planting and layered tree canopies
 for(let s of [-1,1]){
 part(0x34512d,s*13,.65,0,1.2,1.5,29)
 part(0x34512d,0,.65,s*14,26,1.5,1)
 for(let i=0;i<54;i++){
 const z=i*.51-13.5
 part(i%2?0x49612a:0x4a693a,s*13,1.38,z,1.38,.75+rand()*.4,1.15,ball)
 part(0x4e6938,z,1.36,s*14,1.4,1,1.4,ball)
 }
 for(let i=0;i<16;i++){
 const x=s*(32+rand()*6),z=rand()*40-20,h=4+rand()*6
 part(0x614733,x,h*.4,z,.35,h*.8,.35)
 for(let n=0;n<5;n++)part([0x344d2a,0x405a31,0x546941][n%3],x+rand()*3-1.5,h*.7+rand()*2,z+rand()*3-1.5,4,3,4,ball)
 }
 for(let i=0;i<7;i++){
 const z=i*3.2-10
 part(0x453427,s*11,1,z,.19,2,.19)
 part(0x304c2c,s*11,2.55,z,1.45,4+rand()*3,1.45,cone)
 }
 }
 // Travertine terrace and recessed pool
 for(let x=-9;x<9;x++)for(let z=-7;z<12;z++){
 if(z>=5&&z<10&&x>=-6&&x<5)continue
 part([0xc0b5a2,0xcfc3af,0xc9bdab][Math.floor(rand()*3)],x+.5,.07,z+.5,.994,.24,.994)
 }
 for(let i=0;i<13;i++)part(stone,9.9,.04,i*.86-11,1.25,.1,.65)
 const water=new T.ShaderMaterial({
 uniforms:{time:{value:0},night:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;uniform float time,night;
 void main(){vec2 p=v*vec2(85.,40.);
 float a=sin(p.y*4.+sin(p.x+time)+sin(p.x*.53-p.y+time));
 float b=sin(p.x*1.4+p.y*2.+a+time);
 vec3 c=mix(vec3(.025,.37,.43),vec3(.19,.76,.77),v.y+.09*a+.06*b);
 c+=pow(abs(a*b),6.)*.18;
 gl_FragColor=vec4(c*mix(vec3(1.),vec3(.35,.85,1.),night),1.);}`
 })
 const pool=new T.Mesh(new T.PlaneGeometry(11,5),water)
 pool.rotation.x=-Math.PI/2;pool.position.set(-.5,.14,7.5);scene.add(pool)
 for(let s of [-1,1]){
 part(white,-.5,.202,7.5+s*2.64,11.56,.055,.28)
 part(white,-.5+s*5.64,.202,7.5,.28,.055,5)
 }
 // Offset cantilevered floors with timber screens and curtain walls
 function floor(x,y,z,w,d){
 part(white,x,y,z,w,.37,d)
 part(wood,x,y+2.91,z,w-.18,.16,d-.2)
 part(white,x,y+3.18,z,w,.45,d)
 part(glass,x,y+1.5,z,w-2,2.75,d-2.6)
 for(let s of [-1,1]){
 const front=z+s*(d/2-1.3)
 for(let i=1;i<w;i+=1.24)part(frame,x-w/2+i,y+1.5,front,.068,2.78,.11)
 for(let i=1.3;i<d-1;i+=1.2)part(frame,x+s*(w/2-1),y+1.5,z-d/2+i,.1,2.8,.065)
 for(let i=1;i<w;i+=2)part(lights,x-w/2+i,y+2.81,front+s*.7,.16,.05,.16)
 part(white,x+s*(w/2-.26),y+1.55,z,.52,3,1.35)
 part(white,x+s*(w/2-.26),y+1.55,z+d/2-.34,.52,3,.68)
 part(white,x+s*(w/2-.26),y+1.55,z-d/2+.34,.52,3,.68)
 for(let j=0;j<9;j++)part(wood,x+s*(w/2-.15),y+1.5,z-1+j*.23,.28,2.85,.12)
 for(let i=0;i<18;i++)part(wood,x+s*(w/2-.6-i*.16),y+1.52,front+s*.54,.092,2.8,.49)
 }
 }
 floor(0,.33,-2,16,9)
 floor(-1.35,3.59,-1.3,13.3,8.1)
 part(stone,3.45,3.8,-1.3,1.45,7.35,7.4)
 for(let i=0;i<24;i++)part(0x948779,3.45,.68+i*.28,2.41,1.47,.018,.04)
 for(let i=0;i<3;i++)part(white,-1,.23+i*.1,3.14-i*.34,12,.10,.35)
 for(let i=0;i<17;i++)part(frame,-7.4+i*.65,4.23,2.61,.035,.96,.035)
 part(frame,-2.2,4.72,2.61,10.45,.055,.055)
 for(let i=0;i<4;i++){
 const z=5+i*1.65
 part(wood,7,.38,z,2.35,.27,.95)
 part(white,7,.58,z,2.35,.17,.95)
 part(white,7.84,.78,z,.58,.32,.95)
 }
 for(let i=0;i<10;i++){
 const x=i*2.38-10.7
 part(frame,x,.43,12.65,.16,.9,.16)
 part(lights,x,.94,12.65,.17,.17,.17)
 }
 for(const {geo,mat,items} of batches.values()){
 const mesh=new T.InstancedMesh(geo,mat,items.length)
 items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);if(c)mesh.setColorAt(i,c)})
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 let night=false,spin=motion,angle=.17,height=.38,zoom=1,intro=motion?1:0,frameId,last=0
 function lighting(){
 scene.background=new T.Color(night?0x091326:0xb9d8eb)
 scene.fog=new T.FogExp2(scene.background,night?.022:.015)
 sky.intensity=night?.49:1.65;sun.intensity=night?.38:2.25
 sun.color.set(night?0x819fff:0xffebcd)
 glass.emissive.set(night?0xffb560:0x14242a)
 glass.emissiveIntensity=night?1:.33
 water.uniforms.night.value=+night
 }
 function draw(now){
 const dt=Math.min((now-last)/1000,.05);last=now
 if(spin)angle+=dt*.065
 intro=Math.max(0,intro-dt*.38)
 const h=height+.19*intro**2,r=(29+Math.max(0,1-camera.aspect)*6)*zoom+intro**2*7
 camera.position.set(Math.sin(angle)*r*Math.cos(h),2+r*Math.sin(h),2+Math.cos(angle)*r*Math.cos(h))
 camera.lookAt(0,2,2)
 water.uniforms.time.value=now*.00075
 renderer.render(scene,camera)
 frameId=spin||intro?requestAnimationFrame(draw):0
 }
 function refresh(){if(!frameId)frameId=requestAnimationFrame(draw)}
 const resize=new ResizeObserver(()=>{
 camera.aspect=canvas.clientWidth/canvas.clientHeight
 camera.fov=T.MathUtils.radToDeg(2*Math.atan(Math.max(.354,.415/camera.aspect)))
 camera.updateProjectionMatrix()
 renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);refresh()
 })
 resize.observe(canvas)
 function changeZoom(f){zoom=T.MathUtils.clamp(zoom*f,.64,1.65);refresh()}
 function controls(){
 bar.innerHTML=btn('minus','Zoom −',icon('minus'))+btn('plus','Zoom +',icon('plus'))+btn('spin',spin?'Pause|Pause|إيقاف':'Rotation|Rotate|دوران',icon(spin?'pause':'play')+'360°','btn')+btn('light',night?'Jour|Day|نهار':'Nuit|Night|ليل',icon(night?'day':'night'))
 }
 bar.onclick=e=>{
 const a=e.target.closest('button')?.dataset.act
 if(a==='minus'||a==='plus')changeZoom(a==='minus'?1.13:.88)
 if(a==='spin')spin=!spin
 if(a==='light'){night=!night;lighting()}
 controls();refresh()
 }
 const pointers=new Map()
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);spin=false;intro=0;controls();refresh()}
 canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId)
 if(!old)return
 pointers.delete(e.pointerId)
 const other=pointers.values().next().value
 if(other){
 const dist=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)
 changeZoom(dist(old)/Math.max(dist(e),1))
 }else{
 angle-=(e.clientX-old.clientX)*.008
 height=T.MathUtils.clamp(height+(e.clientY-old.clientY)*.005,.2,1.32)
 }
 pointers.set(e.pointerId,e);refresh()
 }
 canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();changeZoom(Math.exp(e.deltaY*.001))}
 controls();lighting()
 return ()=>{
 cancelAnimationFrame(frameId);resize.disconnect()
 scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
 sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss()
 }
}
