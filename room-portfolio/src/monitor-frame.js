import {blend} from './motion.js'

// The room camera is orthographic. Match its initial pixels per world-unit
// while expanding the renderer from its original slot to the viewport.
// Reserve the lower edge for the exit control, including on small screens.
export function fitDisplay(width,height,glass) {
  const portrait=height>width*1.08
  const maxW=width*(portrait ? .88 : .864)
  const usable=height-Math.min(88,height*.16)
  const fit=Math.max(glass.width/maxW,glass.height/(usable*.828))
  return {width:glass.width/fit,height:glass.height/fit,fit,usable}
}

export function monitorFrame(width,height,slot,baseUnits,glass,t) {
  const {fit,usable}=fitDisplay(width,height,glass)
  const units=baseUnits*Math.pow(fit/baseUnits,t)
  const x=blend(slot.left+slot.width/2,width/2,t)
  const y=blend(slot.top+slot.height/2,usable*.50,t)
  return {
    left:-x*units, right:(width-x)*units,
    top:y*units, bottom:(y-height)*units
  }
}

// Three projected corners define a full affine transform for an orthographic
// camera. The desktop therefore travels with the physical glass, including
// when the monitor's arm turns it by 90 degrees on a portrait phone.
export function displayMatrix(a,b,c,viewportW,viewportH,display) {
  const w=viewportW/2,h=viewportH/2
  return [(b.x-a.x)*w/display.width,(a.y-b.y)*h/display.width,
    (c.x-a.x)*w/display.height,(a.y-c.y)*h/display.height,
    (a.x+1)*w,(1-a.y)*h]
}

export function displayBounds(a,b,width,height){
  // After the camera is square to the glass, two diagonally opposite
  // corners define the exact DOM rectangle, even on a rotated display.
  const left=(Math.min(a.x,b.x)+1)*width/2
  const top=(1-Math.max(a.y,b.y))*height/2
  return {left,top,width:Math.abs(a.x-b.x)*width/2,height:Math.abs(a.y-b.y)*height/2}
}
