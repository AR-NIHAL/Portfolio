import {smooth} from './motion.js'

// A single non-blocking introduction. The two independent clocks are scene
// readiness (assets / first render) and the short title-card reading time.
export function cinematic({title,site,screen,brand}) {
  const media=matchMedia('(prefers-reduced-motion: reduce)')
  const label=screen.querySelector('#loading-label')
  const meter=screen.querySelector('progress')
  const skip=screen.querySelector('#skip-intro')
  const body=document.body
  let room, timer,timeout, started, showing=false, replay=false
  screen.querySelector('#film-title').textContent=title
  const readyToSkip=()=>document.activeElement===skip
  function progress(value,message){
    // The timeout is only for an unreachable module. Once the renderer has
    // started, let slow GPU initialization finish without skipping the film.
    if(value>=.52) clearTimeout(timeout)
    meter.value=value
    label.textContent=message
  }
  function finish(){
    const focus=readyToSkip()
    clearTimeout(timer)
    clearTimeout(timeout)
    showing=false
    site.inert=false
    screen.hidden=true
    screen.classList.remove('reveal')
    body.classList.remove('playing-intro','arriving')
    body.classList.add('intro-done')
    for(const name of ['--track','--shade','--copy']) body.style.removeProperty(name)
    if(focus) (replay?brand:site.querySelector('nav button')).focus({preventScroll:true})
  }
  function bypass(){
    room?.skip()
    if(showing) finish()
  }
  function draw(t) {
    body.style.setProperty('--track', 1-smooth((t-.48)/.49))
    body.style.setProperty('--shade', smooth(t/.5))
    body.style.setProperty('--copy', smooth((t-.72)/.26))
  }
  function launch(){
    if(!showing||!room) return
    clearTimeout(timeout)
    body.classList.add('arriving')
    screen.classList.add('reveal')
    room.enter(draw,finish)
  }
  function start(isReplay=false) {
    if(media.matches||document.querySelector('dialog[open]')) return finish()
    replay=isReplay
    showing=true
    started=performance.now()
    screen.hidden=false
    site.inert=true
    body.classList.remove('intro-done')
    body.classList.add('playing-intro')
    progress(replay?1:.12,replay?'Welcome back':'Opening the studio')
    if(replay) {
      window.scrollTo(0,0)
      skip.focus({preventScroll:true})
      timer=setTimeout(launch,1290)
    } else {
      // On a stalled chunk the HTML portfolio remains independently accessible.
      timeout=setTimeout(bypass,16000)
    }
  }
  function ready(controller) {
    room=controller
    if(!showing) return
    progress(1,'Your room is ready')
    clearTimeout(timeout)
    timer=setTimeout(launch,Math.max(335,1950-(performance.now()-started)))
  }
  function again(){
    if(!room||media.matches||showing) return
    room.leave(true)
    body.classList.remove('focused')
    start(true)
  }
  skip.onclick=bypass
  document.addEventListener('keydown',e=>{
    if(showing&&e.key==='Escape') {
      e.preventDefault()
      e.stopImmediatePropagation()
      bypass()
    }
  },true)
  media.addEventListener('change',()=>{
    brand.disabled=media.matches||!room
    if(media.matches){bypass();room?.leave(true)}
  })
  start()
  // Hand off only after either the intro or the reduced-motion view is ready.
  body.classList.remove('booting')
  return {ready,again,progress,finish,media}
}
