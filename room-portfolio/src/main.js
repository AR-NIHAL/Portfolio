import './style.css'
import './cinematic.css'
import {headings,mountSection,downloadCV} from './profile.js'
import {studyStops} from './study.js'
import {createDesktop} from './desktop.js'
import { cinematic } from './cinematic.js'
import {createMusic} from './music.js'
import { portfolio as data } from './data/portfolio.js'
import {setupHighlights} from './highlights.js'
import { icon } from './icons.js'
import stillUrl from './art/room.png'

const $ = selector => document.querySelector(selector)
const node = (tag, text, cls) => {
  const el = document.createElement(tag)
  if (text != null) el.textContent = text
  if (cls) el.className = cls
  return el
}
const dialog = $('#detail')
const panel = $('#panel')
const stage = $('#stage')
let room
let night = false
let mode = 'aurora'
let origin

$('#name').textContent = data.name
$('.hero-actions').append(downloadCV())
const award = data.honors[0]
$('#honor-title').textContent = award.place + ' · ' + award.when
$('#honor-grade').textContent = award.note
$('#intro').textContent = data.intro
$('#credit').textContent = '© ' + new Date().getFullYear() + ' ' + data.name
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon))

const brand=$('#replay')
const intro=cinematic({title:$('#brand').textContent,brand,site:$('.site'),screen:$('#intro-screen')})
setupHighlights($('#role'), $('#role-toggle'), [data.role, ...data.highlights], intro.media)
const back=$('#back-room')
const monitor=$('#monitor')
const desktop=createDesktop(data,{toggleMusic,onExit:()=>room?.leave()})
let nextSection=null

let framed
function positionShot(){
  if(!framed || innerWidth>980 || !stage.offsetParent) return
  // Use layout coordinates so a resize never counts an active translation twice.
  const parent=stage.offsetParent.getBoundingClientRect()
  const midX=parent.left+stage.offsetLeft+stage.offsetWidth/2
  const midY=parent.top+stage.offsetTop+stage.offsetHeight/2
  const sideBySide=studyStops[framed] && innerWidth>innerHeight
  const left=sideBySide ? .735 : .5
  const top=sideBySide ? .5 : framed==='contact' ? .31 : .225
  stage.style.setProperty('--shot-x', (innerWidth*left-midX)+'px')
  stage.style.setProperty('--shot-y', (innerHeight*top-midY)+'px')
}
window.addEventListener('resize',positionShot)
function changeShot(phase,key){
  const atDesk=key==='monitor'
  if(atDesk || document.body.classList.contains('monitor-view')){
    document.body.classList.toggle('monitor-view',atDesk)
    $('.site').inert=atDesk
    const flying=atDesk && phase!=='focused'
    monitor.classList.toggle('flying',flying)
    monitor.inert=flying
    if(!atDesk && monitor.open) monitor.close()
  }
  const closeUp=phase==='focused'||phase==='approaching'
  const inspect=closeUp && Boolean(headings[key] || studyStops[key])
  framed=inspect ? key : null
  positionShot()
  document.body.classList.toggle('close-up',closeUp || phase==='returning')
  document.body.classList.toggle('inspecting',inspect)
  document.body.classList.toggle('studying',inspect && Boolean(studyStops[key]))
  back.hidden=!closeUp || inspect || atDesk
  if(phase==='idle' && origin && !dialog.open){
    if(!origin.isConnected || origin.hidden) origin=$('nav button')
    origin.focus({preventScroll:true})
    origin=null
  }
}
back.onclick=()=>room?.leave()
brand.onclick=()=>{
  focusRoom(false)
  intro.again()
}

function visit(key,trigger,tab) {
  // The physical glass wakes the desktop. Project shortcuts open its folder.
  if(room && (key==='monitor'||key==='projects'||key==='experience')){
    const from=trigger || $('#mark-projects')
    desktop.prepare(key==='monitor'?null:key)
    room.useMonitor(desktop.open)
    origin=from
    return
  }
  const show=()=>open(key,trigger,tab)
  if(!room || dialog.open) show()
  else room.travel(key,show)
}
function open(key, trigger, tab) {
  if (!dialog.open) origin = trigger || document.activeElement
  const title = node('h2', studyStops[key] ? 'Academic profile' : headings[key])
  title.id = 'panel-title'
  panel.replaceChildren(node('p',data.name,'kind'),title)
  dialog.onkeydown=mountSection(panel,key,destination=>{
    if(!room) return open(destination)
    nextSection=destination
    dialog.close()
  },tab)
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#close').focus({preventScroll:true})
}
dialog.addEventListener('close',() => {
  if(nextSection){
    const from=origin,key=nextSection
    nextSection=null
    room?.leave(true)
    return visit(key,from)
  }
  if(room?.leave()) return
  if (!origin?.isConnected) origin = $('nav button')
  origin?.focus({preventScroll:true})
  origin=null
})
$('#close').onclick = () => dialog.close()
dialog.addEventListener('click', e => {
  const r = dialog.getBoundingClientRect()
  if (e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) dialog.close()
})
document.querySelectorAll('[data-open]').forEach(btn => {
  btn.setAttribute('aria-haspopup','dialog')
  btn.addEventListener('click',() => visit(btn.dataset.open, btn, btn.dataset.tab))
})
function setTheme(value) {
  night = value
  document.body.classList.toggle('night',night)
  $('#theme').innerHTML = icon(night ? 'sun' : 'moon')
  $('#theme').title = 'Switch to ' + (night ? 'day' : 'night')
  $('#theme').setAttribute('aria-label',$('#theme').title)
  room?.light(night,mode)
}
setTheme(false)
$('#theme').onclick = () => setTheme(!night)

const music=createMusic()
const playButton=$('#music')
const volume=$('#volume')
let wanted=false
let playId=0
function playback(state,loading=false) {
  desktop.playback(state,loading)
  playButton.setAttribute('aria-pressed',String(state))
  playButton.setAttribute('aria-label',(state?'Pause':'Play')+' Windowlight')
  playButton.title=(state?'Pause':'Play')+' Windowlight'
  $('.transport').innerHTML=icon(state?'pause':'play')
  playButton.classList.toggle('loading',loading)
  $('#musicStatus').textContent=loading?'Preparing music':state?'Playing Windowlight':'Music paused'
}
playback(false)
async function toggleMusic(){
  const id=++playId
  wanted=!wanted
  if(!wanted) {
    music.pause()
    playback(false)
    return
  }
  if(volume.valueAsNumber===0) {
    volume.value=35
    volume.oninput()
  }
  $('.track').textContent='Windowlight'
  playback(true,true)
  try {
    await music.play()
    if(id===playId) playback(true)
  }catch(error) {
    if(id!==playId) return
    wanted=false
    playback(false)
    $('#musicStatus').textContent='Music unavailable'
    $('.track').textContent='Try again'
    console.warn(error)
  }
}
playButton.onclick=toggleMusic
volume.oninput=()=>{
  music.setVolume(volume.valueAsNumber/100)
  volume.style.setProperty('--amount',volume.value+'%')
  volume.setAttribute('aria-valuetext',volume.value+' percent')
}
volume.oninput()
window.addEventListener('pagehide',()=>{
  if(wanted) toggleMusic()
})

// The visible piano plays its own notes, independently of the backing track.
let keyboard
let lastNote=0
function playNote(index) {
  const Audio=window.AudioContext || window.webkitAudioContext
  if(!Audio) return
  keyboard ??= new Audio()
  if(keyboard.state==='suspended') keyboard.resume().catch(()=>{})
  const note=[0,2,4,5,7,9,11][index%7]+12*Math.floor(index/7)
  const hz=130.813*2**(note/12)
  const at=keyboard.currentTime
  if(at-lastNote<.04 && lastNote) return
  lastNote=at
  const gain=keyboard.createGain()
  gain.gain.setValueAtTime(0,at)
  gain.gain.linearRampToValueAtTime(.116,at+.009)
  gain.gain.exponentialRampToValueAtTime(.036,at+.25)
  gain.gain.exponentialRampToValueAtTime(.0001,at+1.8)
  gain.connect(keyboard.destination)
  for(const [rate,level] of [[1,1],[2,.29],[3.01,.09],[4.04,.033]]){
    const osc=keyboard.createOscillator(),overtone=keyboard.createGain()
    osc.frequency.value=hz*rate
    overtone.gain.value=level
    osc.connect(overtone).connect(gain)
    osc.start(at);osc.stop(at+1.82)
  }
}
const colors=['aurora','peach','ice','off']
function rotateColor(){
  mode=colors[(colors.indexOf(mode)+1)%colors.length]
  $('#rgb').dataset.mode=mode
  $('#modeName').textContent=' · '+mode[0].toUpperCase()+mode.slice(1)
  describeRGB()
  room?.light(night,mode)
}
function describeRGB(){
  const label='RGB '+mode+'. Switch to '+colors[(colors.indexOf(mode)+1)%colors.length]
  $('#rgb').setAttribute('aria-label',label)
  $('#rgb').title=label
}
describeRGB()
$('#rgb').onclick=rotateColor
function focusRoom(focus){
  const btn=$('#focusRoom')
  document.body.classList.toggle('focused',focus)
  btn.setAttribute('aria-pressed',String(focus))
  btn.title=focus?'Show introduction':'Focus on room'
  btn.setAttribute('aria-label',btn.title)
  btn.innerHTML=icon(focus?'collapse':'expand')
  if (focus && window.scrollY) window.scrollTo(0,0)
}
$('#focusRoom').onclick=()=>{
  room?.leave(true)
  focusRoom(!document.body.classList.contains('focused'))
}
window.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||dialog.open||monitor.open) return
  if(room?.leave()) return
  if(document.body.classList.contains('focused')) focusRoom(false)
})
function interact(key) {
  if(studyStops[key]) return visit(key,$('#mark-'+key))
  if(key==='monitor') return visit(key,$('#mark-projects'))
  if(headings[key]) return visit(key,$('nav [data-open="'+key+'"]'))
  if(key==='lamp') setTheme(!night)
  if(key==='rgb') rotateColor()
  if(key==='music') toggleMusic()
  if(key.startsWith('key-')){
    playNote(Number(key.slice(4)))
    room.travel('piano')
  } else room.travel(key)
}

// The menu and the project gallery work even if 3D never starts.
function fallback() {
  intro.finish()
  room=null
  changeShot('idle')
  brand.disabled=true
  focusRoom(false)
  document.body.classList.remove('live')
  $('#hotspots').replaceChildren()
  const preview = new Image()
  preview.src = stillUrl
  preview.alt = 'A sunny studio with a desk, plants and a sleeping orange cat'
  $('#scene').replaceChildren(preview)
  $('#status').textContent = 'Static view · Explore using the menu'
  stage.classList.add('still')
}
async function boot() {
  const { createRoom } = await import('./room.js')
  intro.progress(.52,'Building the room')
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  room = createRoom($('#scene'), data, {
    state: changeShot,
    screen: desktop.place,
    select: interact,
    onLoss: fallback,
    marker(key,x,y) {
      const marker = $('#mark-' + key)
      if (marker) marker.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,-50%)'
    }
  })
  for (const key of ['projects','about','contact',...Object.keys(studyStops)]) {
    const stop=studyStops[key]
    const btn = node('button', null,stop?'marker study-spot':'marker')
    btn.id = 'mark-' + key
    const label=stop ? stop.object+' · '+stop.section : headings[key]
    btn.setAttribute('aria-label', key==='projects'?'Open Projects on the monitor':'Open ' + label)
    btn.setAttribute('aria-haspopup','dialog')
    btn.append(node('span',stop?.section || headings[key]))
    let start
    btn.onpointerdown = e => { start = [e.clientX,e.clientY] }
    btn.onclick = e => {
      if (e.detail && start && Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>6) return
      visit(key, btn)
    }
    $('#hotspots').append(btn)
  }
  for (const id of ['in','out','reset']) $('#'+id).onclick = () => room.control(id)
  intro.progress(.82,'Turning on the lights')
  room.light(night,mode)
  document.body.classList.add('live')
  brand.disabled=intro.media.matches
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  if(room) intro.ready(room)
}
boot().catch(error => {
  console.warn('Room unavailable:',error)
  fallback()
})
