import {sprite} from './sprites.js'
import {adjust,normalBounds,orientation,proportions,windowStack} from './window-layout.js'
import './windows.css'

const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const label=(element,name)=>{
  element.title=name
  element.setAttribute('aria-label',name)
}
const glyphs={
  minimize:'<path d="M3 13H13"/>',
  maximize:'<path d="M2 2H14V14H2Z M2 5H14"/>',
  restore:'<path d="M2 5H11V14H2Z M5 4V2H14V11H12"/>',
  close:'<path d="M3 3L13 13 M13 3L3 13"/>'
}
const glyph=name=>'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">'+glyphs[name]+'</svg>'
const place=(node,bounds)=>{
  for(const [key,n] of Object.entries(bounds)) node.style[key]=n+'px'
}

export function createWindows(names,mount){
  const desk=$('os-workspace'),dialog=$('monitor'),menu=$('start-menu')
  const home=$('desktop-home'),start=$('os-start')
  const apps=new Map(),stack=windowStack()
  let drag,box={width:0,height:0}
  const bounds=app=>normalBounds(app.key,box,app.saved[orientation(box)])
  function layout(app){
    if(!app.frame||!box.width||!box.height) return
    const max=app.maximized
    app.frame.classList.toggle('maximized',max)
    const control=app.frame.querySelector('[data-action=maximize]')
    label(control,(max?'Restore ':'Maximize ')+app.name)
    control.innerHTML=glyph(max?'restore':'maximize')
    place(app.frame,max?{left:0,top:0,...box}:bounds(app))
  }
  function measure(){
    const width=desk.clientWidth,height=desk.clientHeight
    if(!width||!height||width===box.width&&height===box.height) return
    endDrag()
    box={width,height}
    for(const app of apps.values()) layout(app)
  }
  new ResizeObserver(measure).observe(desk)

  function save(app,rect){
    app.saved[orientation(box)]=proportions(rect,box)
    place(app.frame,rect)
  }
  function maximize(app){
    endDrag()
    app.maximized=!app.maximized
    layout(app)
  }
  function begin(e,app){
    if(drag||e.button!==0||!e.isPrimary) return
    if(stack.current!==app.key) focus(app.key,false)
    const target=e.target.closest('[data-resize],.os-titlebar')
    if(!target||e.target.closest('button')) return
    const edge=target.dataset.resize||'move'
    if(app.maximized&&edge!=='move') return
    measure()
    const rect=desk.getBoundingClientRect()
    drag={target,app,edge,id:e.pointerId,x:e.clientX,y:e.clientY,rect:bounds(app),
      startX:e.clientX-rect.left}
    target.setPointerCapture(e.pointerId)
    app.frame.classList.add('adjusting')
    if(edge==='move') target.focus({preventScroll:true})
    e.preventDefault()
  }
  function move(e){
    if(!drag||e.pointerId!==drag.id) return
    const {app,edge,rect,x,y,startX}=drag
    const dx=e.clientX-x,dy=e.clientY-y
    if(app.maximized){
      if(Math.hypot(dx,dy)<5) return
      app.maximized=false
      layout(app)
      // Keep the grabbed point on the title bar under the pointer.
      rect.left=Math.round(startX*(1-rect.width/box.width))
      rect.top=0
    }
    save(app,adjust(rect,box,edge,dx,dy))
  }
  function endDrag(e){
    if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id)) return
    const {app,target,id}=drag
    drag=null
    app.frame.classList.remove('adjusting')
    if(target.hasPointerCapture(id)) target.releasePointerCapture(id)
  }
  desk.addEventListener('pointermove',move)
  for(const type of ['pointerup','pointercancel','lostpointercapture']) desk.addEventListener(type,endDrag)
  window.addEventListener('blur',endDrag)
  function keyMove(e,app){
    if(e.target!==app.bar) return
    if(e.key==='Enter'){
      e.preventDefault()
      maximize(app)
      return
    }
    if(app.maximized||e.altKey||e.metaKey||e.ctrlKey) return
    const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}
    const dir=dirs[e.key]
    if(!dir) return
    e.preventDefault()
    e.stopPropagation()
    const [x,y]=dir
    save(app,adjust(bounds(app),box,e.shiftKey?'se':'move',12*x,12*y))
  }
  function createFrame(app){
    const {key,name}=app
    const frame=$('window-template').content.firstElementChild.cloneNode(true)
    const bar=frame.querySelector('.os-titlebar')
    const content=frame.querySelector('.os-content')
    const heading=bar.querySelector('h2')
    heading.textContent=name
    heading.id='os-title-'+key
    frame.setAttribute('aria-labelledby',heading.id)
    frame.dataset.window=key
    frame.id='window-'+key
    bar.querySelector('.win-icon').innerHTML=sprite(key)
    bar.title='Drag to move · Double-click to maximize or restore'
    bar.ondblclick=e=>{if(!e.target.closest('button')) maximize(app)}
    bar.onkeydown=e=>keyMove(e,app)
    for(const btn of bar.querySelectorAll('button')){
      const action=btn.dataset.action
      btn.innerHTML=glyph(action)
      label(btn,action[0].toUpperCase()+action.slice(1)+' '+name)
      btn.onclick=()=>action==='maximize'?maximize(app):dismiss(app,action==='close')
    }
    for(const edge of ['n','ne','e','se','s','sw','w','nw']){
      const grip=document.createElement('div')
      grip.dataset.resize=edge
      grip.setAttribute('aria-hidden','true')
      frame.append(grip)
    }
    frame.addEventListener('pointerdown',e=>begin(e,app),true)
    frame.addEventListener('focusin',()=>{
      if(stack.current!==key&&!frame.inert) focus(key,false)
    })
    Object.assign(app,{frame,bar,content,maximized:false})
    desk.append(frame)
    layout(app)
    mount(key,content)
  }
  function visibility(app,state){
    const {frame,task}=app
    const minimizing=state==='minimized'
    const restore=app.state==='minimized'
    if(!frame||state===app.state) return
    frame.inert=minimizing
    frame.hidden=false
    app.motion?.cancel()
    app.motion=null
    if((minimizing||restore)&&dialog.open&&!reduced.matches){
      const a=frame.getBoundingClientRect(),b=task.getBoundingClientRect()
      const x=b.left+b.width/2-a.left-a.width/2
      const y=b.top+b.height/2-a.top-a.height/2
      const motion=frame.animate([{transform:'none',opacity:1},
        {transform:'translate('+x+'px,'+y+'px) scale(.12)',opacity:0}],
        {duration:185,easing:'cubic-bezier(.33,0,.25,1)',direction:minimizing?'normal':'reverse'})
      app.motion=motion
      motion.onfinish=()=>{
        if(app.motion===motion){
          frame.hidden=minimizing
          app.motion=null
        }
      }
    }else frame.hidden=minimizing
  }
  function refresh(){
    $('desktop-intro').hidden=Boolean(stack.current)
    home.disabled=$('start-desktop').disabled=!stack.current&&!stack.shelved
    const desktopLabel=stack.shelved?'Restore windows':'Show desktop'
    label(home,desktopLabel)
    $('start-desktop').textContent=desktopLabel
    for(const app of apps.values()){
      const {key,task,shortcut,frame,name}=app
      const state=stack.state(key)
      const active=state==='active'
      task.dataset.state=state
      task.setAttribute('aria-pressed',String(active))
      shortcut.setAttribute('aria-pressed',String(active))
      const verb={active:'Minimize',minimized:'Restore',open:'Switch to',closed:'Open'}[state]
      task.title=verb+' '+name
      if(frame){
        frame.style.zIndex=stack.layer(key)
        frame.classList.toggle('active',active)
        visibility(app,state)
      }
      app.state=state
    }
  }
  function focusActive(){
    if(!dialog.open) return
    const target=apps.get(stack.current)?.content||start
    target.focus({preventScroll:true})
  }
  function focus(key,sendFocus=true){
    const app=apps.get(key)
    setMenu(false)
    if(!app.frame) createFrame(app)
    stack.focus(key)
    refresh()
    if(sendFocus) focusActive()
    return app.content
  }
  function dismiss(app,close){
    endDrag()
    if(close){
      stack.close(app.key)
      app.motion?.cancel()
      app.frame.remove()
      app.frame=app.motion=app.bar=app.content=null
    }else stack.minimize(app.key)
    refresh()
    if(stack.current) focusActive()
    else app.task.focus({preventScroll:true})
  }
  function showDesktop(){
    setMenu(false)
    stack.toggleDesktop()
    refresh()
    if(stack.current) focusActive()
    else home.focus({preventScroll:true})
  }
  function setMenu(show){
    menu.hidden=!show
    start.setAttribute('aria-expanded',String(show))
  }
  function launcher(where,key,name,action){
    const button=document.createElement('button')
    button.innerHTML=sprite(key)
    const span=document.createElement('span')
    span.textContent=key==='about'?'About':name
    button.setAttribute('aria-label',name)
    button.append(span)
    button.onclick=action
    $(where).append(button)
    return button
  }
  for(const [key,name] of Object.entries(names)){
    const shortcut=launcher('os-apps',key,name,()=>focus(key))
    shortcut.className='shortcut'
    shortcut.dataset.app=key
    const task=launcher('os-tasks',key,name,()=>{
      if(stack.current===key) dismiss(apps.get(key),false)
      else focus(key)
    })
    task.dataset.task=key
    launcher('start-apps',key,name,()=>focus(key))
    apps.set(key,{key,name,task,shortcut,saved:{},state:'closed'})
  }
  start.onclick=()=>{
    setMenu(menu.hidden)
    if(!menu.hidden) menu.querySelector('button').focus({preventScroll:true})
  }
  home.onclick=$('start-desktop').onclick=showDesktop
  $('start-exit').onclick=()=>dialog.close()
  dialog.addEventListener('pointerdown',e=>{
    if(!menu.contains(e.target)&&!start.contains(e.target)) setMenu(false)
  },true)
  dialog.addEventListener('focusin',e=>{
    if(!menu.contains(e.target)&&!start.contains(e.target)) setMenu(false)
  })
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!menu.hidden){
      e.preventDefault()
      setMenu(false)
      start.focus({preventScroll:true})
    }
  })
  dialog.addEventListener('close',()=>{endDrag();setMenu(false)})
  refresh()
  return {focus,measure,focusActive,get current(){return stack.current}}
}
