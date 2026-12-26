import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { shadeMap } from './paint.js'

export const vector = (x,y,z) => new T.Vector3(x,y,z)
export const PI = Math.PI
export function put(parent,child,x,y,z) {
  parent.add(child)
  child.position.set(x,y,z)
  return child
}
export function group(parent,x,y,z,turn=0){
  const g=put(parent,new T.Group(),x,y,z)
  g.rotation.y=turn
  return g
}
const materials = new Map()
function surface(color) {
  if(color.isMaterial) return color
  if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({ color,roughness:.87 }))
  return materials.get(color)
}
function solid(p,geo,col,x,y,z) {
  const part=put(p,new T.Mesh(geo,surface(col)),x,y,z)
  part.castShadow=true
  part.receiveShadow=true
  return part
}
export function box(p,col,x,y,z,w,h,d,r=0){
  const shape=r>0?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/2,h/2,d/2)):new T.BoxGeometry(w,h,d)
  return solid(p,shape,col,x,y,z)
}
export function ball(p,col,x,y,z,rx,ry=rx,rz=rx){
  const m=solid(p,new T.SphereGeometry(1,20,12),col,x,y,z)
  m.scale.set(rx,ry,rz)
  return m
}
export function cyl(p,col,x,y,z,r,h,bottom=r,sides=28) {
  return solid(p,new T.CylinderGeometry(r,bottom,h,sides),col,x,y,z)
}
export function bar(p,col,a,b,r,bottom=r){
  const va=vector(...a),vb=vector(...b),mid=va.clone().lerp(vb,.5)
  const m=cyl(p,col,mid.x,mid.y,mid.z,r,va.distanceTo(vb),bottom,14)
  m.quaternion.setFromUnitVectors(vector(0,1,0),vb.sub(va).normalize())
  return m
}
export function bend(p,col,coords,r) {
  const curve=new T.CatmullRomCurve3(coords.map(pt=>vector(...pt)))
  return solid(p,new T.TubeGeometry(curve,coords.length*5,r,8),col,0,0,0)
}
export function hoop(p,col,x,y,z,r,tube) {
  return solid(p,new T.TorusGeometry(r,tube,8,40),col,x,y,z)
}
export function picture(p,map,x,y,z,w,h,basic=false) {
  const mat=basic?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map,roughness:1})
  const m=put(p,new T.Mesh(new T.PlaneGeometry(w,h),mat),x,y,z)
  m.receiveShadow=!basic
  return m
}
let shadow
export function shade(p,x,y,z,w,d,opacity=.35) {
  shadow ??= shadeMap()
  const m=put(p,new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({
    map:shadow,color:0x471f14,transparent:true,depthWrite:false,opacity
  })),x,y,z)
  m.rotation.x=-PI/2
  return m
}
// Flatten painted, static parts only. Keep interactive and textured surfaces separate.
export function batch(root) {
  root.updateWorldMatrix(true,true)
  const inverse=root.matrixWorld.clone().invert()
  const nodes=[]
  root.traverse(obj=>{
    if(obj.isMesh && obj.castShadow && !obj.material.map && !obj.material.vertexColors &&
       !obj.material.emissive?.getHex() && !obj.material.transparent) nodes.push(obj)
  })
  const chunks=nodes.map(obj=>{
    const source=obj.geometry
    const g=source.index?source.toNonIndexed():source
    g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,obj.matrixWorld))
    g.deleteAttribute('uv')
    const tint = new Float32Array(g.attributes.position.count*3)
    for(let j=0;j<tint.length;j+=3) obj.material.color.toArray(tint,j)
    g.setAttribute('color',new T.BufferAttribute(tint,3))
    obj.removeFromParent()
    return g
  })
  if(chunks.length) solid(root,mergeGeometries(chunks),new T.MeshStandardMaterial({vertexColors:true,roughness:.87}),0,0,0)
  chunks.forEach(g=>g.dispose())
}
