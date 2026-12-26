import {group,box,picture} from './model.js'
import {paint} from './paint.js'

function lettering(title, width, height) {
  return paint(768, Math.round(768*height/width), (c,w,h)=>{
    c.font='900 120px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif'
    const m=c.measureText(title)
    // Fit the actual ink bounds, including descenders, on the narrow spine.
    const sx=w*.96/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)
    const sy=h*.88/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)
    c.translate(w/2,h/2)
    c.scale(sx,sy)
    const x=(m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2
    const y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2
    c.fillStyle='#48233880'
    c.fillText(title,x+1,y+3)
    c.fillStyle='#fffbe4'
    c.fillText(title,x,y)
  })
}

function volume(stack,title,base,turn,w,h,d,board,spine) {
  const book=group(stack,0,base+h/2,0,turn)
  const front=d/2
  // Separate boards overhang the three slightly uneven sections of paper.
  for(const side of [-1,1]){
    box(book,board,0,side*(h/2-.012),-.013,w,.024,d-.026,.012)
  }
  const leaf=(h-.048)/3
  box(book,'#ffe9c4',0,-leaf,-.018,w-.045,leaf,d-.086,.005)
  box(book,'#fff5d9',0,0,-.018,w-.052,leaf,d-.09,.005)
  box(book,'#fff0cf',0,leaf,-.018,w-.043,leaf,d-.086,.005)
  box(book,spine,0,0,front-.041,w,h-.004,.076,.023)
  for(const side of [-1,1]){
    box(book,'#ffcd72',side*(w/2-.055),0,front-.04,.019,h-.005,.08,.009)
    box(book,'#ffe4a0',side*(w/2-.088),0,front-.04,.009,h-.005,.08,.004)
  }
  const tw=w-.218, th=h-.052
  const print=picture(book,lettering(title,tw,th),0,0,front-.001,tw,th)
  print.material.transparent=true
  print.material.depthWrite=false
  return book
}

export function textbooks(parent) {
  const stack=group(parent,0,0,0)
  volume(stack,'Pharmacology',0,.042,1.13,.239,.704,'#a496d7','#70558f')
  const middle=volume(stack,'Clinical Rx',.239,-.067,1.026,.168,.664,'#f28c80','#b94c5b')
  // A folded satin marker peeks out on the right, above the lower cover.
  box(middle,'#ffcd66',.513,0,.082,.07,.01,.083,.004)
  box(middle,'#f2a540',.558,-.033,.082,.072,.01,.083,.004).rotation.z=-1.27
  box(middle,'#ffe699',.565,-.052,.082,.01,.012,.083,.002).rotation.z=-1.27
  volume(stack,'Pharmacy',.407,0,1.074,.218,.682,'#5bbbad','#17696b')
  return stack
}
