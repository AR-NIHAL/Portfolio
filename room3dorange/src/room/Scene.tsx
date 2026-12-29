import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree, useLoader } from '@react-three/fiber'
import { TextureLoader, Vector3, type Texture } from 'three'
import { buildStudio, disposeStudio, mapPaths } from './studio'
import type { SceneProps } from '../Workspace'

function World({view, playing, visible, onReady, pins, onLost, maps}:SceneProps & {maps:Texture[]}) {
  const {room,fans,animate}=useMemo(()=>buildStudio(maps),[maps])
  const time=useRef(0)
  const {gl,invalidate,size,camera}=useThree()
  const rendered=useRef(false)
  const pos=useMemo(()=>[new Vector3(-1.9,2.97,-1.77),new Vector3(.4,2.98,-1.82),new Vector3(2.98,3.12,-.54)],[])
  const p=useMemo(()=>new Vector3(),[])
  useLayoutEffect(()=>{
    const {yaw,pitch,focus}=view
    const center=new Vector3(.34*focus,2.47+.21*focus,-1.39*focus)
    const dist=22-10*focus
    camera.position.set(dist*Math.sin(yaw)*Math.cos(pitch),dist*Math.sin(pitch),dist*Math.cos(yaw)*Math.cos(pitch)).add(center)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    // Fit the cutaway in perspective using its actual outer corners. The
    // missing near wall is deliberately excluded from the upper silhouette.
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
    for(const x of [-4.34,4.34]) for(const y of [-.427,5.43]) for(const z of [-3.07,3.07]) {
      if(x>0&&z>0&&y>0)continue
      p.set(x,y,z).applyMatrix4(camera.matrixWorldInverse)
      const scale=-1/p.z
      l=Math.min(l,p.x*scale);r=Math.max(r,p.x*scale)
      b=Math.min(b,p.y*scale);t=Math.max(t,p.y*scale)
    }
    const aspect=size.width/size.height
    const roomHeight=Math.max((r-l)/aspect,t-b)*1.052
    const deskHeight=Math.max(7.68/aspect,4.62)/dist
    const frame=(1-focus)*roomHeight+focus*deskHeight
    camera.zoom=2*Math.tan(Math.PI/12)/frame
    camera.updateProjectionMatrix()
    const projection=camera.projectionMatrix
    projection.elements[8]=(r+l)*(1-focus)/(aspect*frame)
    projection.elements[9]=(t+b)*(1-focus)/frame
    camera.projectionMatrixInverse.copy(projection).invert()
    pins.current.forEach((el,i)=>{
      if(!el) return
      p.copy(pos[i]).project(camera)
      el.style.left=(p.x+1)*50+'%'
      el.style.top=(1-p.y)*50+'%'
    })
    invalidate()
  },[camera,invalidate,p,pins,pos,size,view])
  useEffect(()=>{
    const el=gl.domElement
    el.addEventListener('webglcontextlost',onLost)
    return ()=>{
      el.removeEventListener('webglcontextlost',onLost)
      disposeStudio(room)
    }
  },[gl,room,onLost])
  useEffect(()=>{
    if(!visible || !playing) return
    const timer=window.setInterval(invalidate,1000/30)
    return ()=>window.clearInterval(timer)
  },[visible,playing,invalidate])
  useFrame((_,dt)=>{
    if(playing && visible) {
      time.current+=Math.min(dt,.075)
      fans.forEach((fan,i)=>{fan.rotation.z=(i+1)*.42+time.current*(i===3?3.88:3.08)})
      animate(time.current)
    }
    if(!rendered.current) {
      rendered.current=true
      requestAnimationFrame(onReady)
    }
  })
  return <primitive object={room} dispose={null}/>
}
export default function Scene(props:SceneProps) {
  const maps=useLoader(TextureLoader,mapPaths)
  return <Canvas flat shadows="soft" frameloop="demand" dpr={[1,1.65]}
    gl={{antialias:true,alpha:true,powerPreference:'default'}} camera={{fov:30,near:.1,far:65}}>
    <World {...props} maps={maps}/>
  </Canvas>
}
