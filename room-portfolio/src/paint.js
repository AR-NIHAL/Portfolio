import * as T from 'three'

/** Small, original surface illustrations. Draw once, then reuse as textures. */
export function paint(w,h,draw) {
  const paper = document.createElement('canvas')
  paper.width=w
  paper.height=h
  const ctx=paper.getContext('2d')
  draw(ctx,w,h)
  const tex=new T.CanvasTexture(paper)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
function ellipse(c,color,x,y,rx,ry=rx) {
  c.beginPath()
  c.ellipse(x,y,rx,ry,0,0,Math.PI*2)
  c.fillStyle=color
  c.fill()
}
function polygon(c,color,pts) {
  c.fillStyle=color
  c.beginPath()
  for(const [x,y] of pts) c.lineTo(x,y)
  c.closePath()
  c.fill()
}
function gradient(c,h,colors) {
  const g=c.createLinearGradient(0,0,0,h)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
export function landscape(night=false) {
  return paint(800,710,(c,w,h)=>{
    c.fillStyle=gradient(c,h,night?['#172340','#6474ae','#efb5a7']:['#86c9ed','#e1f6f5','#fff7b9'])
    c.fillRect(0,0,w,h)
    if(night) {
      for(let i=0;i<57;i++) ellipse(c,'#faf1db',i*137%w,i*i*33%440,1.5+i%3)
      ellipse(c,'#fff7db',557,135,65)
    } else {
      ellipse(c,'#fff8c9',575,130,70)
      for(const [x,y,s] of [[100,110,1.2],[640,255,1],[335,210,.6],[5,305,.8]]){
        for(const [dx,dy,r] of [[0,0,50],[60,-23,67],[120,0,45],[75,10,55],[-36,8,27],[157,9,31]]){
          ellipse(c,'#fffdf0',x+dx*s,y+dy*s,r*s,r*s*.7)
        }
      }
    }
    const colors=night?['#555589','#414475','#222f4b','#192744']:['#97caca','#71b6a7','#4f927d','#377966']
    for(let i=0;i<3;i++){
      const pts=[[0,h]]
      for(let x=0;x<=w;x+=8) pts.push([x,365+104*i+Math.sin(x*.009+i*2.7)*66+Math.sin(x*.022+i)*16])
      polygon(c,colors[i],[...pts,[w,h]])
    }
    for(let i=0;i<36;i++){
      const x=i*29-25,y=418+Math.sin(i*3.76)*65+Math.sin(i*.22)*41+i%4*41
      for (let j=0;j<4;j++){
        const b=24+j*11
        polygon(c,colors[2+i%2],[[x,y+39*j],[x-b,y+39*j+114],[x+b,y+39*j+114]])
      }
    }
  })
}
export function artwork() {
  return paint(400,500,(c,w,h)=>{
    c.fillStyle='#fff2d8';c.fillRect(0,0,w,h)
    ellipse(c,'#ee8151',244,161,83)
    polygon(c,'#e8aa6c',[[0,256],[92,142],[272,362],[400,218],[400,500],[0,500]])
    polygon(c,'#63a195',[[0,311],[105,236],[157,284],[275,194],[400,297],[400,500],[0,500]])
    polygon(c,'#315f5d',[[0,292],[80,322],[135,379],[310,251],[400,264],[400,500],[0,500]])
    for(const [x,y] of [[336,211],[53,311],[118,345],[268,328],[375,278],[304,276]]){
      for(let i=0;i<4;i++) polygon(c,'#174346',[[x,y+i*33],[x-32-i*10,y+90+i*38],[x+32+i*10,y+90+i*38]])
    }
  })
}
export function screenArt(name) {
  return paint(960,540,(c,w,h)=>{
    c.fillStyle=gradient(c,h,['#50399e','#bf76e9','#ffbac3'])
    c.fillRect(0,0,w,h)
    for(let i=0;i<51;i++){
      const x=17+i*157%934,y=21+(i*i*17)%437
      c.fillStyle=i%3?'#ffecbf':'#ddbcff'
      c.fillRect(x,y,8,8)
      if(i%4===0){c.fillRect(x-7,y,22,8);c.fillRect(x,y-7,8,22)}
    }
    ellipse(c,'#ffdfb3',711,157,93)
    for(const [x,y] of [[827,302],[72,312],[172,441],[645,469]]){
      for(let j=0;j<6;j++) ellipse(c,'#fff3ed',x+j*41,y-Math.sin(j*.66)*55,51,38)
    }
    // Tiny pixel-art tabby peeking out of a pink cloud.
    const face=[
      '  ##            ##  ',
      ' #oo#          #oo# ',
      ' #opo##########opo# ',
      ' #oppooaoaaoaooppo# ',
      ' #oooooaoaaoaooooo# ',
      '#ooooooccccccoooooo#',
      '#oao#occcccccco#oao#',
      '#ooo#cccccccccc#ooo#',
      '#oppcccccppcccccppo#',
      '#ccccccc#cc#ccccccc#',
      ' #ccccc#c##c#ccccc# ',
      '  ##cccccccccccc##  ',
      '    ############    ']
    const pal={'#':'#422d59',o:'#ffc16d',p:'#fb8dac',a:'#d98257',c:'#fff2d4'}
    face.forEach((line,y)=>[...line].forEach((pixel,x)=>{
      if(!pal[pixel])return
      c.fillStyle=pal[pixel];c.fillRect(249+x*22,67+y*22,22,22)
    }))
    for(let i=0;i<16;i++) ellipse(c,i%2?'#ffdfea':'#fff0fd',i*65,429+Math.sin(i*1.4)*17,94,89)
    c.font='bold 66px monospace';c.textAlign='center';c.fillStyle='#663c81'
    c.fillText(name,480,462,728)
  })
}
export function boards() {
  return paint(1024,896,(c,w,h)=>{
    let seed=132
    const random=()=> ((seed=seed*16807%2147483647)/2147483647)
    const colors=['#d8a17c','#e4af8d','#e0ab84','#f1c79e','#e8b08a','#efbd97']
    c.fillStyle='#ae774f';c.fillRect(0,0,w,h)
    for(let row=0;row<14;row++){
      const y=row*64
      for(let x=-(row%3)*118;x<w;x+=354){
        c.fillStyle=colors[Math.floor(random()*colors.length)]
        c.fillRect(x,y,352,62)
        for(let i=0;i<30;i++){
          const u=x+random()*245,v=y+random()*59
          c.strokeStyle=i%2?'#6d381316':'#fff2c82e'
          c.lineWidth=random()*2.7
          c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+30,v+4,u+random()*98,v);c.stroke()
        }
      }
    }
    const g=gradient(c,h,['#67361689','#75370b1c','transparent','transparent'])
    c.fillStyle=g;c.fillRect(0,0,w,h)
    const g2=c.createLinearGradient(0,0,w*.4,0)
    g2.addColorStop(0,'#55341b70');g2.addColorStop(1,'#9b4d1100')
    c.fillStyle=g2;c.fillRect(0,0,w,h)
  })
}
export function wall(color,flip) {
  return paint(512,512,(c,w,h)=>{
    c.fillStyle=color;c.fillRect(0,0,w,h)
    c.fillStyle=gradient(c,h,['#ffefd523','#ffefd50e','transparent','#7d583719','#68472846'])
    c.fillRect(0,0,w,h)
    const gr=c.createLinearGradient(flip?w:0,0,flip?0:w,0)
    gr.addColorStop(0,'#28412b48');gr.addColorStop(.25,'transparent');gr.addColorStop(1,'#fff6cb29')
    c.fillStyle=gr;c.fillRect(0,0,w,h)
  })
}
export function shadeMap() {
  return paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#fff');g.addColorStop(.53,'#ffffffa8');g.addColorStop(1,'#ffffff00')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  })
}
export function carpet() {
  return paint(640,640,c=>{
    ellipse(c,'#f5cfbd',320,320,320)
    ellipse(c,'#fff4dd',320,320,310)
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12
      ellipse(c,'#f5cabb',320+280*Math.cos(a),320+280*Math.sin(a),10)
    }
    ellipse(c,'#ffd09a',320,320,209)
    ellipse(c,'#ffb352',320,320,190)
    ellipse(c,'#ffdd8b',258,224,51,23)
    ellipse(c,'#ffdd8b',337,213,15,12)
  })
}
