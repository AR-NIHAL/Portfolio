import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode, PointerEvent, RefObject } from 'react'
import { Expand, ZoomIn, ZoomOut, MoveHorizontal, Pause, Play, Plus, RotateCcw, X } from 'lucide-react'
import gsap from 'gsap'

const Scene=lazy(()=>import('./room/Scene'))
const original={yaw:.53,pitch:.408,focus:0}
const detail={yaw:.264,pitch:.288,focus:1}
const links=[['projects','Projects'],['lab','ML lab'],['skills','Skills']]
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(n,b))
function noWebGL() {
  try {
    const gl=document.createElement('canvas').getContext('webgl2')
    if(!gl)return true
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return false
  } catch { return true }
}
type View=typeof original
export interface SceneProps {
  view:View
  visible:boolean
  playing:boolean
  pins:RefObject<(HTMLAnchorElement|null)[]>
  onReady:()=>void
  onLost:()=>void
}
class Boundary extends Component<{children:ReactNode,onLost:()=>void}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.onLost()}
  render(){return this.state.failed?null:this.props.children}
}

export default function Workspace() {
  const [visible,setVisible]=useState(false)
  const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [expanded,setExpanded]=useState(false)
  const [ready,setReady]=useState(false)
  const [fallback,setFallback]=useState(noWebGL)
  const [view,setView]=useState(original)
  const pins=useRef<(HTMLAnchorElement|null)[]>([])
  const holder=useRef<HTMLDivElement>(null)
  const toggle=useRef<HTMLButtonElement>(null)
  const drag=useRef<{x:number,y:number,from:View}|null>(null)
  const tween=useRef<gsap.core.Tween|null>(null)
  const [moving,setMoving]=useState(false)
  const onLost=useCallback(()=>{setFallback(true);setExpanded(false)},[])
  const onReady=useCallback(()=>setReady(true),[])
  useEffect(()=>{
    const el=holder.current!
    const watch=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting&&!document.hidden))
    function update(){
      const r=el.getBoundingClientRect()
      setVisible(!document.hidden&&r.bottom>0&&r.top<innerHeight)
    }
    watch.observe(el)
    const mq=matchMedia('(prefers-reduced-motion: reduce)')
    const sync=()=>setPaused(mq.matches)
    mq.addEventListener('change',sync)
    document.addEventListener('visibilitychange',update)
    return ()=>{
      watch.disconnect()
      tween.current?.kill()
      mq.removeEventListener('change',sync)
      document.removeEventListener('visibilitychange',update)
    }
  },[])
  useEffect(()=>{
    if(!expanded){
      if(view.focus>0){
        tween.current?.kill()
        setView(original)
      }
      return
    }
    const el=holder.current!
    document.body.style.overflow='hidden'
    toggle.current?.focus({preventScroll:true})
    const trap=(e:KeyboardEvent)=>{
      if(e.key==='Escape')setExpanded(false)
      if(e.key!=='Tab')return
      const focusable=el.querySelectorAll<HTMLElement>('a, button, [tabindex="0"]')
      const first=focusable[0], last=focusable[focusable.length-1]
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
    document.addEventListener('keydown',trap)
    return ()=>{document.body.style.overflow='';document.removeEventListener('keydown',trap)}
  },[expanded])

  function orient(yaw:number,pitch:number) {
    setView({yaw:clamp(yaw,.06,view.focus>.5?.7:1.16),pitch:clamp(pitch,.17,.735),focus:view.focus})
  }
  function start(e:PointerEvent<HTMLDivElement>){
    if(e.button!==0||!e.isPrimary||!ready||fallback)return
    tween.current?.kill()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={x:e.clientX,y:e.clientY,from:view}
    setMoving(true)
  }
  function move(e:PointerEvent<HTMLDivElement>){
    const d=drag.current
    if(!d || !e.isPrimary)return
    orient(d.from.yaw-(e.clientX-d.x)*.005,d.from.pitch+(e.clientY-d.y)*.004)
  }
  function travel(destination:View){
    tween.current?.kill()
    if(paused){setView(destination);return}
    const v={...view}
    tween.current=gsap.to(v,{...destination,duration:.78,ease:'power2.inOut',
      onUpdate:()=>setView({yaw:v.yaw,pitch:v.pitch,focus:v.focus})})
  }
  const reset=()=>travel(original)
  const focused=view.focus>.5

  const live=ready&&!fallback
  return <div className="room-space">
    <div ref={holder} className={'room'+(expanded?' expanded':'')+(live?' live':'')+(moving?' moving':'')+(focused?' desk-focus':'')}
      role={expanded?'dialog':'region'} aria-modal={expanded||undefined} aria-label="Nihal’s interactive 3D workspace">
      <div className="stage">
        {!live&&<img className="poster" src="/workspace.webp" alt="Night studio with a gaming PC, code editor and neural network on the monitor" />}
        <div className="model" tabIndex={live?0:-1} role="group" aria-label="3D desk. Drag or use the arrow keys to rotate. Press Home to reset."
          onPointerDown={start} onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;setMoving(false)}}
          onKeyDown={e=>{
            if(!live)return
            if(e.key==='Home'){e.preventDefault();reset();return}
            if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return
            e.preventDefault()
            tween.current?.kill()
            orient(view.yaw+(e.key==='ArrowLeft'?-.11:e.key==='ArrowRight'?.11:0),
              view.pitch+(e.key==='ArrowUp'?.065:e.key==='ArrowDown'?-.065:0))
          }}>
          {!fallback&&<Boundary onLost={onLost}><Suspense fallback={null}>
            <Scene {...{view,visible,playing:!paused,pins,onReady,onLost}} />
          </Suspense></Boundary>}
        </div>
        {links.map(([id,title],i)=><a className="hotspot" key={id} href={'#'+id} aria-label={title}
          hidden={!live} ref={el=>{pins.current[i]=el}} onClick={()=>setExpanded(false)}>
          <Plus size={15}/><span>{title}</span>
        </a>)}
      </div>
      {live&&<div className="room-controls">
        <span className="rotate-hint"><MoveHorizontal size={17} /> Drag to rotate</span>
        {expanded&&<button onClick={()=>travel(focused?original:detail)} title={focused?'Show entire room':'Focus on desk'}
          aria-label={focused?'Show entire room':'Focus on desk'}>
          {focused?<ZoomOut size={18}/>:<ZoomIn size={18}/>}
        </button>}
        <button onClick={reset} title="Reset view" aria-label="Reset view"><RotateCcw size={16}/></button>
        <button onClick={()=>setPaused(!paused)} title={paused?'Play motion':'Pause motion'} aria-label={paused?'Play motion':'Pause motion'}>
          {paused?<Play size={16}/>:<Pause size={16}/>}
        </button>
        <button ref={toggle} onClick={()=>setExpanded(!expanded)} title={expanded?'Close workspace':'Expand workspace'} aria-label={expanded?'Close workspace':'Expand workspace'}>
          {expanded?<X size={18}/>:<Expand size={16}/>}
        </button>
      </div>}
    </div>
  </div>
}
