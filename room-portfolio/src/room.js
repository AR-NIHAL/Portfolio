import * as T from 'three'
import {monitorFrame,displayBounds,displayMatrix,fitDisplay} from './monitor-frame.js'
import {createStudio} from './studio.js'
import {studyStops} from './study.js'
import {overview, destination, openingPose, interpolate, smooth, clamp01} from './motion.js'

const clamp=T.MathUtils.clamp
const marked=['projects','about','contact',...Object.keys(studyStops)]


export function createRoom(host,data,ui) {
  const scene=new T.Scene()
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})
  const canvas=renderer.domElement
  canvas.setAttribute('role','img')
  canvas.setAttribute('aria-label','A cozy studio with a sleeping orange cat. Explore education through the pharmacy books and research through the bottles or lab equipment.')
  host.append(canvas)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const camera=new T.OrthographicCamera(-6,6,6,-6,.1,80)
  const hemi=new T.HemisphereLight(0xfff8e6,0xffdec3,1.825)
  const sun=new T.DirectionalLight(0xfff0cf,2.1)
  sun.position.set(-4.5,8,4.4)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(innerWidth<700?1024:2048)
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:25})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00038
  sun.shadow.normalBias=.018
  const rim=new T.DirectionalLight(0xffebce,.62)
  rim.position.set(5,4,2)
  scene.add(sun,hemi,rim)
  const studio=createStudio(scene,data)
  let view={...overview}
  let phase='idle', saved=null, subject=null, holdTimer, animation=0, ticket=0
  let finishIntro=null
  canvas.dataset.camera=phase
  const ray=new T.Raycaster()
  const pointer=new T.Vector2()
  const projected=new T.Vector3()
  const centerPoint=new T.Vector3()
  const glass=studio.glass
  const {width:gw,height:gh}=glass.geometry.parameters
  const corners=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
  let screenTravel=null
  let w=0,h=0,active=true,raf=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const hint = key=>({
    monitor:'Explore the desktop',cat:'Visit the cat',lamp:'Day / night',music:'Play or pause music',rgb:'Change RGB',about:'About me',contact:'Contact',projects:'Projects'
  })[key] || (key?.startsWith('key-')?'Play a note':'')
  const el = name => document.getElementById(name)
  const points=new Map()
  function refresh() {
    if(!active || w<=0 || h<=0) return
    const shot=screenTravel
    const t=shot?.progress??0
    const roomW=host.clientWidth, roomH=host.clientHeight
    const az=view.az*(1-t),e=view.el*(1-t),zoom=view.zoom
    const x=Math.sin(az),z=Math.cos(az)
    const height=5.55*Math.cos(e)+(3.71*x+3.19*z+5.43)*Math.sin(e)
    const width=10.93
    const margin=roomW<480?1.024:1.031
    const units=Math.max(width/roomW,height/roomH)*margin/zoom
    const center=2.051+(.5*(3.71*x+3.19*z-5.43))*Math.tan(e)
    const y=(1-view.aim)*center+view.y
    centerPoint.set(view.x,y,view.z)
    let glassSize
    const portrait=h>w*1.08
    if(shot){
      glassSize=studio.adjustMonitor(t,portrait)
      centerPoint.lerp(glass.getWorldPosition(projected),t)
      const rect=host.getBoundingClientRect()
      Object.assign(camera,monitorFrame(w,h,rect,units,glassSize,t))
      const edge=n=>Math.max(0,n*(1-t))+'px'
      canvas.style.clipPath=t===1?'none':'inset('+[rect.top,w-rect.right,h-rect.bottom,rect.left].map(edge).join(' ')+' round '+edge(32)+')'
    } else {
      // With the hero hidden the scene fills the screen. Leave space for its panel.
      const wide=document.body.classList.contains('focused') && w>980 && marked.includes(subject)
      const off=wide ? -view.aim*w*.167 : 0
      Object.assign(camera,{left:(off-w/2)*units,right:(off+w/2)*units,top:h*units/2,bottom:-h*units/2})
    }
    camera.position.set(23*x*Math.cos(e),23*Math.sin(e),23*z*Math.cos(e)).add(centerPoint)
    camera.lookAt(centerPoint)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    if(t===1){
      const [a,b]=corners
      glass.localToWorld(a.set(-gw/2,gh/2,0)).project(camera)
      glass.localToWorld(b.set(gw/2,-gh/2,0)).project(camera)
      ui.screen(displayBounds(a,b,w,h))
    } else if(shot) {
      const [a,b,c]=corners
      const pixelSize=fitDisplay(w,h,glassSize)
      const project=(point,x,y)=>glass.localToWorld(point.set(x*gw/2,y*gh/2,0)).project(camera)
      project(a,-1,portrait?-1:1)
      project(b,portrait?-1:1,1)
      project(c,portrait?1:-1,-1)
      const matrix=displayMatrix(a,b,c,w,h,pixelSize)
      const opacity=smooth((t-(portrait ? .63 : .36))/(portrait ? .28 : .46))
      ui.screen({width:pixelSize.width,height:pixelSize.height,left:0,top:0},matrix,opacity)
    }
    if(phase==='idle') for(const hit of studio.targets){
      const {point}=hit.userData
      const key=hit.userData.key==='monitor'?'projects':hit.userData.key
      if(!point || !marked.includes(key)) continue
      projected.copy(point).project(camera)
      const px=(projected.x+1)*w*.5,py=(1-projected.y)*h*.5
      ui.marker(key,px,py)
      const button=el('mark-'+key)
      if(button) button.hidden=px<16||px>w-16||py<16||py>h-16
    }
    el('out').disabled=(saved?.zoom??zoom)<=.76
    el('in').disabled=(saved?.zoom??zoom)>=1.47
    renderer.render(scene,camera)
  }
  function invalidate() {
    if(!raf && active) raf=requestAnimationFrame(()=>{raf=0;refresh()})
  }
  function resize() {
    w=screenTravel?innerWidth:host.clientWidth
    h=screenTravel?innerHeight:host.clientHeight
    if(!w || !h) return
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(1650000/(w*h))))
    renderer.setSize(w,h)
    invalidate()
  }
  function state(next) {
    phase=next
    canvas.dataset.camera=next
    ui.state(next,subject)
  }
  function stop(){
    ticket++
    clearTimeout(holdTimer)
    cancelAnimationFrame(animation)
    animation=0
  }
  // Retiring a shot cancels its callback, so quick taps can't open stale panels.
  function animate(duration,step,done){
    stop()
    const id=ticket
    let start
    function frame(now) {
      if(id!==ticket || !active) return
      start ??= now
      const t=(reduced.matches||duration===0)?1:clamp01((now-start)/duration)
      step(t)
      if(t<1) {
        refresh()
        animation=requestAnimationFrame(frame)
      } else {
        animation=0
        done()
      }
    }
    if(reduced.matches||!duration) frame(performance.now())
    else animation=requestAnimationFrame(frame)
  }
  function settle(pose) {
    view={...pose}
    subject=null
    saved=null
    state('idle')
    refresh()
  }
  function skip(){
    if(!finishIntro) return
    stop()
    finishIntro()
  }
  function enter(draw,complete){
    stop()
    const end={...overview}
    subject=null; saved=null
    state('entering')
    finishIntro=()=>{
      finishIntro=null
      studio.assemble(1)
      sun.shadow.intensity=1
      renderer.shadowMap.needsUpdate=true
      settle(end)
      complete()
    }
    function place(t){
      view=openingPose(t,end)
      studio.assemble(t)
      // Use the final shadow map only when props have landed.
      sun.shadow.intensity=smooth((t-.865)/.135)
      draw(t)
    }
    place(0)
    refresh()
    animate(2600,place,finishIntro)
  }
  function handleViewport(){
    if(screenTravel) {resize();refresh()}
  }
  function useMonitor(arrive) {
    if(!active||screenTravel||phase==='entering') return
    if(saved) leave(true)
    stop()
    saved={...view}
    subject='monitor'
    screenTravel={progress:0}
    hover()
    state('approaching')
    window.addEventListener('resize',handleViewport)
    resize()
    refresh()
    animate(1160,t=>{screenTravel.progress=smooth(t)},()=>{
      state('focused')
      renderer.shadowMap.needsUpdate=true
      refresh()
      arrive()
    })
  }
  function finishMonitor() {
    window.removeEventListener('resize',handleViewport)
    screenTravel=null
    studio.adjustMonitor(0,false)
    renderer.shadowMap.needsUpdate=true
    canvas.style.removeProperty('clip-path')
    resize()
  }
  function leave(immediate=false) {
    if(!saved) return false
    if(screenTravel) {
      if(phase==='returning'&&!immediate) return true
      const start=screenTravel.progress
      state('returning')
      animate(immediate?0:850,t=>{screenTravel.progress=start*(1-smooth(t))},()=>{
        finishMonitor()
        settle(saved)
      })
      return true
    }
    const from={...view},end=saved
    state('returning')
    animate(immediate?0:640,t=>{view=interpolate(from,end,smooth(t),!!studyStops[subject])},()=>settle(end))
    return true
  }
  function travel(key,arrive) {
    if(!active||phase==='entering'||(reduced.matches&&!studyStops[key])){
      arrive?.()
      return
    }
    if(key==='piano' && subject==='piano' && phase!=='returning') return
    if(!saved) saved={...view}
    subject=key
    const from={...view}, end=destination(key)
    state('approaching')
    hover()
    animate(arrive?845:720,t=>{view=interpolate(from,end,smooth(t),!!studyStops[key])},()=>{
      view=end
      state('focused')
      refresh()
      if(arrive) arrive()
      else if(key!=='piano') holdTimer=setTimeout(()=>leave(),key==='cat'?1500:930)
    })
  }
  function control(id) {
    if(phase==='entering') skip()
    if(saved) leave(true)
    const start={...view}
    const goal=id==='reset'?overview:{...start,zoom:clamp(start.zoom*(id==='in'?1.15:1/1.15),.76,1.47)}
    animate(255,t=>{view=interpolate(start,goal,1-(1-t)**3)},()=>settle(goal))
  }
  function light(night,mode) {
    hemi.color.set(night?0xc5bdff:0xfff9f9)
    hemi.groundColor.set(night?0xb478bf:0xffdfdf)
    hemi.intensity=night ? .91 : 1.91
    sun.color.set(night?0x9aa7ff:0xfff3df)
    sun.intensity=night ? .84 : 1.64
    rim.intensity=night ? .24 : .62
    studio.daytime(night,mode)
    renderer.shadowMap.needsUpdate=true
    refresh()
  }
  function hitAt(e) {
    const rect=canvas.getBoundingClientRect()
    pointer.set((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2)
    ray.setFromCamera(pointer,camera)
    return ray.intersectObjects(studio.targets,false)[0]?.object.userData.key
  }
  function hover(key) {
    canvas.style.cursor=points.size?'grabbing':key?'pointer':'grab'
    canvas.title=hint(key)
    for (const id of marked) {
      el('mark-'+id)?.classList.toggle('active',id===key || id==='projects'&&key==='monitor')
    }
  }
  let down, dragged, distance, pendingStudy
  const between=()=>{
    const [a,b]=points.values()
    return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||phase==='entering') return
    pendingStudy=null
    if(phase==='idle') stop()
    canvas.setPointerCapture(e.pointerId)
    points.set(e.pointerId,e)
    if(points.size===1){down=e;dragged=false}
    else {dragged=true;distance=between()}
    hover()
  }
  canvas.onpointermove=e=>{
    if(!points.has(e.pointerId)){
      if(e.pointerType==='mouse') hover(hitAt(e))
      return
    }
    if(saved && (points.size>1 || Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>=6)){
      dragged=true
      leave(true)
    }
    const prev=points.get(e.pointerId)
    points.set(e.pointerId,e)
    if(points.size>=2){
      const d=between()
      view.zoom=clamp(view.zoom*d/distance,.76,1.47)
      distance=d
    }else {
      if(!dragged && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<6) return
      dragged=true
      view.az=clamp(view.az-(e.clientX-prev.clientX)*2/w,.17,1.276)
      view.el=clamp(view.el+(e.clientY-prev.clientY)*1.4/h,.24,.876)
    }
    invalidate()
  }
  function finish(e) {
    if(!points.delete(e.pointerId)) return
    if(e.type==='pointerup' && !dragged && Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<6) {
      const key=hitAt(e)
      if(key && key===hitAt(down)) {
        const hit=studio.targets.find(obj=>obj.userData.key===key)
        const keycap=hit?.userData.highlight
        if(keycap){
          clearTimeout(keycap.userData.timer)
          keycap.visible=true
          invalidate()
          keycap.userData.timer=setTimeout(()=>{keycap.visible=false;invalidate()},218)
        }
        // On touch, opening an instant dialog on pointerup would let the
        // following click activate whichever tab appeared under the finger.
        if(studyStops[key]) pendingStudy=key
        else ui.select(key)
      } else if(saved) leave()
    }
    hover()
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish
  canvas.onclick=()=>{
    const key=pendingStudy
    pendingStudy=null
    if(key) ui.select(key)
  }
  canvas.onpointerleave=()=>hover()
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey || e.metaKey) return
    e.preventDefault()
    if(phase==='entering') return
    if(saved) leave(true)
    stop()
    view.zoom=clamp(view.zoom*Math.exp(-clamp(e.deltaY,-130,130)*.00155),.76,1.47)
    invalidate()
  },{passive:false})
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  resize()
  // Stop background motion when the document is hidden or reduced motion is on.
  const timer=setInterval(()=>{
    if(!active||screenTravel||animation||document.hidden||reduced.matches||points.size||el('detail').open||document.body.classList.contains('playing-intro')) return
    studio.tick(performance.now()*.001)
    invalidate()
  },83)
  canvas.addEventListener('webglcontextlost',()=>{
    stop()
    active=false
    if(screenTravel) window.removeEventListener('resize',handleViewport)
    observer.disconnect()
    clearInterval(timer)
    ui.onLoss()
  })
  return {control,light,enter,skip,travel,leave,useMonitor}
}
