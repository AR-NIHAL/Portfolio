import * as T from 'three'
import { paint, pool, softLight } from './graphics'
import type { StudioKit } from './studio'

export function addEffects({put,room,haze}:StudioKit) {
  const half=Math.PI/2
  // A few translucent, slightly defocused reflections on the inner glass.
  const glass=paint(512,512,c=>{
    c.translate(512,0);c.scale(-1,1)
    c.filter='blur(4px)'
    c.fillStyle='#2286c529';c.fillRect(101,171,225,134)
    c.fillStyle='#64eaff43'
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      c.beginPath();c.arc(122+i*36,213+j*16,3,0,Math.PI*2);c.fill()
    }
    pool(c,302,215,187,198,'#84eaff1c')
    c.fillStyle='#ff9f452f';c.fillRect(18,102,177,7)
    c.fillStyle='#80ccff1a';c.fillRect(18,366,279,9)
    for(let i=0;i<3;i++){
      c.strokeStyle='#ffba5b2f';c.lineWidth=4
      c.beginPath();c.arc(371,205+i*41,16,0,Math.PI*2);c.stroke()
    }
  })
  const pane=put(new T.PlaneGeometry(4.8,4.44),new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:glass,blending:T.AdditiveBlending
  }),-4.008,2.83,0,[0,half,0])
  pane.renderOrder=2
  // One draw call for all falling highlights. The window frame occludes them.
  const streaks=new T.BufferGeometry()
  const drops=new Float32Array(6*89)
  streaks.setAttribute('position',new T.BufferAttribute(drops,3))
  const rain=new T.LineSegments(streaks,new T.LineBasicMaterial({
    color:'#8ccfea',transparent:true,blending:T.AdditiveBlending,opacity:.2,depthWrite:false
  }))
  rain.frustumCulled=false
  room.add(rain)
  // Draw packets of light along the same node connections as the screen texture.
  const pos=new Float32Array(13*3)
  const pulses=new T.BufferGeometry()
  pulses.setAttribute('position',new T.BufferAttribute(pos,3))
  const nodes=new T.Points(pulses,new T.PointsMaterial({
    size:8,sizeAttenuation:false,color:'#d2ffff',map:softLight(),transparent:true,
    depthWrite:false,blending:T.AdditiveBlending
  }))
  nodes.frustumCulled=false
  room.add(nodes)
  const progress=new T.Mesh(new T.PlaneGeometry(1,.017),new T.MeshBasicMaterial({color:'#baffea'}))
  const cursor=new T.Mesh(new T.PlaneGeometry(.024,.051),new T.MeshBasicMaterial({color:'#a4ffdc'}))
  room.add(progress,cursor)
  cursor.position.set(-2.044,2.24,-1.797)
  const entry=new T.Mesh(new T.PlaneGeometry(.935,.057),
    new T.MeshBasicMaterial({color:'#66c7fb',transparent:true,opacity:.19,blending:T.AdditiveBlending,depthWrite:false}))
  room.add(entry)
  haze(.25,2.86,-1.88,3.83,2.04,'#07c2f7',.068)
  haze(-1.99,2.92,-1.80,1.32,2.28,'#79e0ff',.048)
  const glow=new T.MeshBasicMaterial({color:'#ff8b22',transparent:true,
    opacity:.3,map:softLight(),blending:T.AdditiveBlending,depthWrite:false})
  put(new T.PlaneGeometry(1.4,2.72),glow,2.97,2.734,-.537).renderOrder=3
  const flow=[3,5,7,7,5,3]
  const y=(layer:number,idx:number)=>272+(idx%flow[layer]-(flow[layer]-1)*.5)*59
  function update(t:number){
    for(let i=0;i<89;i++){
      const f=(i*.618033+t*(.255+.027*(i%17)))%1
      const x=-4.002,h=5.029-4.348*f,z=-2.36+((i*1.8072+.19)%4.49)+f*.16
      drops.set([x,h,z,x,h-.036-i%6*.013,z+.005],6*i)
    }
    streaks.attributes.position.needsUpdate=true
    for(let i=0;i<13;i++) {
      const u=(i*.69+t*1.689)%5, s=Math.floor(u),a=u-s
      const yy=y(s,i+3*s)*(1-a)+y(s+1,i+3*(s+1))*a
      pos.set([.25+((120+154*u)/1024-.5)*3.12,2.885+(.5-yy/560)*1.49,-1.884],3*i)
    }
    pulses.attributes.position.needsUpdate=true
    const w=.096+(t*.162)%1.68
    progress.position.set(-.144+w*.5,2.249,-1.883)
    progress.scale.x=w
    cursor.visible=t%1.1<.74
    entry.position.set(-1.95,3.594-Math.floor((t*.92)%17)*.0641,-1.795)
    glow.opacity=.22+.03*Math.sin(t*1.58)
  }
  update(0)
  return update
}
