import * as T from 'three'
import { put,group,bar,box,ball,cyl,PI,picture,bend,hoop } from './model.js'
import { paint,shadeMap } from './paint.js'

export function pond(p) {
  // Shallow ceramic tray, a star-shaped reflection and a garden of water lilies.
  cyl(p,'#d7999b',0,-.634,0,5.36,.178,5.27,96)
  cyl(p,'#f9e2cc',0,-.534,0,5.43,.169,5.34,96)
  cyl(p,'#7dd5d4',0,-.454,0,5.32,.041,5.32,96)
  hoop(p,'#fff1dc',0,-.453,0,5.36,.084).rotation.x=PI/2
  const ripple=(x,z,s)=>{
    const ring=hoop(p,'#a5ece1',x,-.43,z,s,.012)
    ring.rotation.x=PI/2
  }
  for(const [x,z,size] of [[1.46,4.34,.32],[-4.06,.116,.235],[4.18,1.995,.256],[-1.06,4.806,.17]]){
    ripple(x,z,size);ripple(x,z,size+.102)
  }
  for (let k=0;k<52;k++) {
    const a=k*2.3, r=4.31+.72*Math.sin(k*14.71)
    const x=r*Math.cos(a),z=r*Math.sin(a)
    if(Math.abs(x)<3.79 && Math.abs(z)<3.31) continue
    const size=.043+(.5+.5*Math.sin(k*11))*.065
    ball(p,'#edfff6',x,-.417,z,size,.014,.026)
    if(k%4===0) ball(p,'#f9fff9',x,-.414,z,.024,.016,size)
  }
  for(const [x,z,r,t,flower] of [[-3,3.88,.36,1,1],[-2.46,3.84,.252,.6,0],[-1.93,4.52,.32,1.9,0],
    [.05,4.13,.394,2.3,1],[.42,4.71,.23,.2,0],[2.34,3.77,.318,-.8,0],[3.972,2.55,.4,.31,1],
    [4.57,1.53,.256,1.2,0],[4.425,-1.945,.373,.3,1],[-4.33,1.7,.35,-1,0],[-4.24,.64,.25,0,1]]){
    const lily=group(p,x,-.406,z,t)
    const pad=put(lily,new T.Mesh(new T.CylinderGeometry(r,r*.95,.05,24,1,false,.38,PI*1.817),
      new T.MeshStandardMaterial({color:flower?'#54ae8d':'#87c77d'})),0,0,0)
    pad.castShadow=pad.receiveShadow=true
    if(flower) {
      for(let j=0;j<8;j++){
        const petal=group(lily,0,.074,0,j*PI/4)
        ball(petal,j%2?'#fff3ea':'#ffbad1',0,0,.108,.072,.049,.129).rotation.x=-.253
      }
      ball(lily,'#ffc54c',0,.127,0,.078,.065,.078)
    }
  }
  for(const [x,z,s] of [[-.94,3.78,.39],[-.59,4.48,.32],[.33,3.52,.27],[3.71,2.03,.29],[4.08,.778,.31],[-4.37,2.44,.36],[-4.221,-1.76,.25]]){
    ball(p,'#eac7b0',x,-.37,z,s,.116,s*.79)
    ball(p,'#fff0d2',x,-.337,z,s*.94,.13,s*.696)
  }
  for(const [x,z,a] of [[-1.711,3.7,1.1],[1.17,4.65,1.64],[4.637,.53,2.61]]){
    const fish=group(p,x,-.407,z,a)
    ball(fish,'#ff9061',0,0,0,.098,.034,.231)
    ball(fish,'#ffedc0',0,.01,.043,.095,.033,.066)
    for(const side of [-1,1]) ball(fish,'#f87d57',.059*side,0,-.234,.052,.02,.114).rotation.y=-side*.54
  }
}
export function signs(p,targets) {
  const base=group(p,4.115,-.409,-.265,.52)
  ball(base,'#c98462',0,.088,0,.624,.165,.464)
  ball(base,'#9fc775',0,.167,0,.595,.14,.441)
  cyl(base,'#a35b42',0,1.095,0,.068,1.96,.081)
  for(let j=0;j<7;j++) {
    const phi=j*PI*.87
    ball(base,j%2?'#458f72':'#87bc59',Math.sin(phi)*.42,.33,Math.cos(phi)*.256,.066,.162,.068).rotation.z=.44*Math.cos(phi*2)
  }
  const boards=[['projects','Projects','#f7d0ba'],['about','About','#ffe4b4'],['contact','Contact','#fec7cd']]
  boards.forEach(([key,text,color],i)=>{
    const b=group(base,0,1.897-.466*i,.089)
    b.rotation.z=[.061,-.043,.044][i]
    box(b,'#975233',0,0,-.042,1.498,.422,.115,.048)
    const plank=new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.31})
    box(b,plank,0,.023,.011,1.449,.381,.065,.032)
    const label=paint(512,128,c=>{
      c.font='900 84px Body, Arial, sans-serif'
      c.textAlign='center';c.textBaseline='middle'
      c.fillStyle='#3f1d34';c.fillText(text,256,68,450)
    })
    const title=picture(b,label,0,.033,.05,1.35,.336,true)
    title.material.transparent=true
    for(const s of [-1,1]) ball(b,'#a35a44',s*.641,.029,.052,.023)
    const hit=box(b,'white',0,0,.062,1.49,.439,.1)
    hit.visible=false
    hit.castShadow=false
    hit.userData={key,sign:true}
    targets.push(hit)
  })
}
export function garland(p) {
  const bulbMat=new T.MeshBasicMaterial({color:0xfff6cb})
  const glows=new T.SpriteMaterial({map:shadeMap(),color:0xffb241,blending:T.AdditiveBlending,transparent:true,
    opacity:.39,depthWrite:false})
  function wire(x1,x2,start,height,sag,wall) {
    const arc=t=>[x1+(x2-x1)*t,start+(height-start)*t-4*sag*t*(1-t),wall]
    bend(p,'#865950',Array.from({length:15},(_,i)=>arc(i/14)),.012)
    for(let i=0;i<7;i++){
      const [x,y,z]=arc((i+.5)/7)
      cyl(p,'#a76d42',x,y-.033,z,.029,.069)
      const bulb=ball(p,bulbMat,x,y-.105,z,.062,.084,.062)
      bulb.castShadow=false
      const glow=put(p,new T.Sprite(glows),x,y-.105,z+.084)
      glow.scale.setScalar(.397)
    }
  }
  wire(-3.32,.22,4.744,4.723,.193,-2.335)
  wire(.22,3.46,4.723,4.707,.231,-2.358)
  return night=>{glows.opacity=night?.734:.34}
}
