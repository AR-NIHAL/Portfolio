import {headings,mountSection} from './profile.js'
import {icon} from './icons.js'
import {sprite} from './sprites.js'
import './monitor.css'
import {createWindows} from './windows.js'

const $=id=>document.getElementById(id)
export function createDesktop(data,{onExit,toggleMusic}){
  const dialog=$('monitor'),display=$('display-ui')
  let clock
  $('os-user').textContent=data.name
  $('os-pet').innerHTML=sprite('cat')
  $('os-name').textContent=data.name
  $('os-role').textContent=data.role
  const keys={}
  const windows=createWindows(headings,(key,content)=>{
    keys[key]=mountSection(content,key,destination=>windows.focus(destination))
  })
  function updateClock(){
    const now=new Date()
    $('os-time').dateTime=now.toISOString()
    $('os-time').textContent=now.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
  }
  function prepare(key) {
    if(key) windows.focus(key,false)
    updateClock()
  }
  function open() {
    clock=setInterval(updateClock,10000)
    dialog.showModal()
    windows.measure()
    windows.focusActive()
  }
  // The DOM follows the glass, not the page layout. It stays at native text
  // resolution, and keeps browser selection, scrolling, touch and keyboard use.
  function place(rect,matrix,opacity=1){
    display.style.transform=matrix?'matrix('+matrix.join(',')+')':'none'
    display.style.opacity=opacity
    for(const [property,value] of Object.entries(rect)) display.style[property]=value+'px'
    windows.measure()
  }
  function playback(playing,loading){
    const audio=$('os-audio')
    audio.setAttribute('aria-pressed',String(playing))
    audio.title=(playing?'Pause':'Play')+' Windowlight'
    audio.setAttribute('aria-label',audio.title)
    audio.innerHTML=icon(playing?'pause':'play')+'<span>'+(loading?'Preparing…':'Windowlight')+'</span>'
  }
  $('os-audio').onclick=toggleMusic
  $('exit-monitor').onclick=()=>dialog.close()
  dialog.addEventListener('click',event=>{if(event.target===dialog) dialog.close()})
  dialog.addEventListener('keydown',event=>keys[windows.current]?.(event))
  dialog.addEventListener('close',()=>{
    clearInterval(clock)
    onExit()
  })
  return {prepare,open,place,playback}
}
