import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { logo, print, softLight } from './graphics'
import { addTower } from './tower'
import { addChair } from './chair'
import { addDecor } from './decor'
import { addEffects } from './effects'

type Surface = string | T.Material
type V = [number,number,number]
const black='#101519', steel='#29333b', ivory='#c3c6bb'
const amber='!#ff9d38', gold='!#ffdc98', cyan='!#58e8ff'
const half=Math.PI/2
const ground:V=[-half,0,0]

// Build the diorama once. A leading ! denotes a light-emitting material.
function createKit() {
  const room=new T.Group()
  const fans:T.Group[]=[]
  const materials=new Map<string,T.Material>()
  const batches=new Map<T.Material,T.BufferGeometry[]>()
  const pointTexture=softLight()
  function surface(p:Surface) {
    if(typeof p!=='string') return p
    if(!materials.has(p)) materials.set(p,p[0]==='!'?new T.MeshBasicMaterial({color:p.slice(1)}):
      new T.MeshStandardMaterial({color:p,roughness:p===black?.4:.52,metalness:p===steel?.52:.16}))
    return materials.get(p)!
  }
  function put(geo:T.BufferGeometry,p:Surface,x:number,y:number,z:number,rot:V=[0,0,0],parent?:T.Group){
    const mat=surface(p)
    const mesh=new T.Mesh(geo,mat)
    mesh.position.set(x,y,z)
    mesh.rotation.set(...rot)
    if(parent || mat.transparent) (parent||room).add(mesh)
    else {
      mesh.updateMatrix()
      geo.applyMatrix4(mesh.matrix)
      if(!batches.has(mat)) batches.set(mat,[])
      batches.get(mat)!.push(geo)
    }
    return mesh
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,p:Surface,r=0,rot?:V,parent?:T.Group){
    return put(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),p,x,y,z,rot,parent)
  }
  function cyl(x:number,y:number,z:number,r:number,h:number,p:Surface,rot:V=[0,0,0],top=r,n=32){
    return put(new T.CylinderGeometry(top,r,h,n),p,x,y,z,rot)
  }
  function tube(a:V,b:V,r:number,p:Surface){
    const v=new T.Vector3(...a), end=new T.Vector3(...b)
    const mid=v.clone().lerp(end,.5)
    const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize())
    const length=v.distanceTo(new T.Vector3(...b))
    const geo=new T.CylinderGeometry(r,r,length,10)
    geo.applyQuaternion(q)
    put(geo,p,mid.x,mid.y,mid.z)
  }
  function card(x:number,y:number,z:number,w:number,h:number,map:T.Texture,rot:V=[0,0,0],transparent=false) {
    put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent}),x,y,z,rot)
  }
  function haze(x:number,y:number,z:number,w:number,h:number,color:string,o:number,rot:V=[0,0,0]) {
    const dark=color==='#000000'
    const m=new T.MeshBasicMaterial({map:pointTexture,transparent:true,opacity:o,color,depthWrite:false,
      blending:dark?T.NormalBlending:T.AdditiveBlending})
    put(new T.PlaneGeometry(w,h),m,x,y,z,rot)
  }
  const shadow=(x:number,y:number,z:number,w:number,d:number,o=.88)=>haze(x,y,z,w,d,'#000000',o,ground)
  function bulb(x:number,y:number,z:number,color:string,intensity:number,distance:number){
    const lamp=new T.PointLight(color,intensity,distance,1.7)
    lamp.position.set(x,y,z)
    room.add(lamp)
  }
  return {room,fans,box,cyl,put,card,tube,haze,shadow,bulb,batches}
}
export type StudioKit=ReturnType<typeof createKit>

export const mapPaths=[
  ...['floor','wall','desk','mat','rug'].map(name=>'/lights/'+name+'.webp'),
  ...['skyline.webp','wood.webp','oak.webp','wall.webp','mat.webp','code.webp','network.webp'].map(name=>'/surfaces/'+name),
]
export function buildStudio(maps:T.Texture[]) {
  const kit=createKit()
  const {room,fans,box,cyl,put,card,haze,shadow,bulb,batches}=kit
  const [floorLight,wallLight,deskLight,matLight,rugLight,skyline,woodMap,oak,wall,pad,codeScreen,network]=maps
  maps.forEach(map=>{map.colorSpace=T.SRGBColorSpace;map.anisotropy=4})
  function lit(map:T.Texture,lightMap:T.Texture,gain=1) {
    return new T.MeshBasicMaterial({map,lightMap,lightMapIntensity:4*Math.PI*gain})
  }
  const key=new T.DirectionalLight('#ffe3bb',1.56)
  key.position.set(4,8,5)
  key.castShadow=true
  key.shadow.mapSize.set(1024,1024)
  Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:20})
  key.shadow.normalBias=.015
  key.shadow.bias=-.00025
  key.shadow.autoUpdate=false
  key.shadow.needsUpdate=true
  const rim=new T.DirectionalLight('#87ddff',1.6)
  rim.position.set(-5,3,-2)
  room.add(key,rim,new T.HemisphereLight('#c2e6ff','#bf744f',.83))
  bulb(-3.47,3.08,.46,'#32c7ff',16,5.8)
  bulb(.31,2.7,-1.45,'#32d9ff',6,3.6)
  bulb(3.5,2.41,-.16,'#ff8232',5.3,3.6)
  bulb(-1.66,4.01,-2.12,'#ffad55',4,3.8)
  bulb(.34,1.04,-.48,'#10bfff',3.1,4)
  bulb(2.56,4.23,-2.2,'#ff8e45',3.65,2.9)
  const wood=new T.MeshStandardMaterial({map:woodMap,color:'#d7c1a9',roughness:.57})
  // The cutaway shell and tall city window.
  box(0,-.19,0,8.65,.38,6.1,black,.09)
  box(0,-.045,0,8.51,.12,5.99,'#392e2b',.025)
  put(new T.PlaneGeometry(8.47,5.95),lit(oak,floorLight,.87),0,.018,0,ground)
  box(0,2.66,-2.91,8.63,5.43,.25,steel,.035)
  put(new T.PlaneGeometry(8.42,5.36),lit(wall,wallLight,.96),0,2.67,-2.775)
  box(-4.22,2.66,.02,.22,5.43,6,steel,.045)
  box(-4.09,2.83,0,.12,4.82,5.05,black)
  card(-4.015,2.83,0,4.8,4.46,skyline,[0,half,0])
  for(const z of [-2.45,-.83,.83,2.45]) box(-3.98,2.83,z,.15,4.7,.088,black)
  for(const y of [.62,1.31,4.99]) box(-3.98,y,0,.16,.09,4.99,black)
  box(-3.94,.53,0,.34,.11,5.22,steel,.026)
  for(let i=0;i<6;i++) box(-3.94,4.97-i*.102,0,.17,.026,5.02,steel,.009,[0,0,.47])
  box(-4.09,2.65,2.89,.29,5.4,.23,black,.02)
  box(-3.935,2.78,2.85,.022,4.94,.048,cyan)
  haze(-3.89,2.78,2.85,.49,5.56,'#32cfff',.33)
  box(0,5.37,-2.89,8.65,.09,.34,black,.03)
  box(-4.19,5.37,.03,.34,.09,6.06,black,.03)
  box(.02,.18,-2.67,8.2,.31,.16,black)
  box(-4,.18,0,.16,.31,5.86,black)
  // Wood slats, accent lighting and the monogram.
  for(let i=0;i<13;i++) box(1.92+i*.18,2.71,-2.696,.109,5.25,.16,i%3===0?'#372c29':'#46352d',.01)
  for(const x of [1.78,4.14]){
    box(x,2.71,-2.605,.04,5.2,.06,amber)
    haze(x,2.7,-2.555,.56,5.48,'#ff6813',.55)
  }
  card(.74,4.46,-2.61,.98,.93,logo(),[0,0,0],true)
  haze(.74,4.46,-2.64,1.9,1.8,'#ff690f',.33)
  box(-1.94,4.15,-2.49,3.24,.12,.55,wood,.023)
  box(-1.94,4.07,-2.31,3,.038,.04,gold)
  haze(-1.94,4.04,-2.62,3.8,1,'#ff7926',.53)
  function books(x:number,y:number,z:number,n:number){
    for(let i=0;i<n;i++) {
      const h=.37+(i*7%5)*.054
      const col=['#142c39','#815034','#c2baa2','#101519','#4e6766'][i%5]
      box(x+i*.13,y+h/2,z,.114,h,.3,col,.008)
      box(x+i*.13,y+h*.79,z+.155,.092,.024,.01,ivory)
    }
  }
  books(-2.78,4.22,-2.46,6)
  // Camera body and framed landscape print.
  box(-.9,4.56,-2.51,.68,.71,.09,black,.015)
  box(-.9,4.56,-2.455,.58,.61,.025,'#b9ae90')
  card(-.9,4.56,-2.436,.525,.57,print())
  box(-1.49,4.4,-2.38,.36,.36,.3,steel,.03)
  cyl(-1.49,4.4,-2.21,.12,.04,black,[half,0,0])
  // Desk and drawer stack.
  for(const x of [-2.76,3.44]) {
    for(const z of [-2.14,-.5]) box(x,.8,z,.14,1.6,.14,black,.025)
    box(x,.095,-1.32,.17,.14,1.94,black,.03)
  }
  box(-2.18,.83,-1.38,1.12,1.45,1.55,black,.05)
  for(let i=0;i<3;i++) {
    box(-2.18,.37+.46*i,-.58,1.058,.423,.1,steel,.025)
    box(-2.18,.45+.46*i,-.51,.41,.046,.07,black,.01)
  }
  box(.34,1.62,-1.365,7.05,.18,2.29,wood,.032)
  put(new T.PlaneGeometry(6.997,2.237),lit(woodMap,deskLight,1.42),.34,1.711,-1.365,ground)
  box(.34,1.5,-1.36,6.91,.07,2.14,black,.009)
  box(.34,1.461,-.302,6.86,.023,.038,cyan)
  haze(.34,1.44,-.28,6.94,.46,'#15ceff',.32)
  haze(.3,1.44,-.275,5.3,.21,'#2fefff',.18)
  box(.4,1.731,-.88,3.43,.032,1.12,'#0d1d24',.014)
  put(new T.PlaneGeometry(3.409,1.099),lit(pad,matLight,1.53),.4,1.748,-.88,ground)
  box(.4,1.733,-.315,3.4,.01,.012,'!#3096a6')
  // Monitor housings with high-resolution procedural displays.
  function display(x:number,y:number,z:number,w:number,h:number,code=false){
    shadow(x,1.72,z,.86,.63)
    box(x,1.755,z,.71,.07,.44,black,.028)
    box(x,2.14,z-.05,.125,.87,.12,steel)
    box(x,y,z,w+.105,h+.115,.123,black,.035)
    card(x,y,z+.065,w,h,code?codeScreen:network)
    box(x,y-h*.5-.029,z+.065,.106,.012,.008,cyan)
  }
  display(.25,2.885,-1.96,3.12,1.49)
  display(-1.99,2.925,-1.87,1.055,1.795,true)
  box(.33,1.9,-1.65,2.13,.18,.22,black,.05)
  box(.33,1.9,-1.537,1.69,.015,.009,'!#418999')
  // Keyboard, mouse and coffee cup.
  box(.09,1.794,-.858,1.98,.086,.66,black,.036)
  for(let i=0;i<5;i++)for(let j=0;j<15;j++){
    const x=-.782+j*.125,z=-1.103+i*.122
    const space=i===4&&j===5
    if(i===4&&j>5&&j<10)continue
    box(x+(space?.25:0),1.861,z,space?.603:.102,.066,.097,(i===0&&j===0)?amber:steel,.008)
    box(x+(space?.25:0),1.895,z,.032,.004,.018,j<6?cyan:gold)
  }
  // Sculpted asymmetric shell, rubber base, light pipe and scroll wheel.
  const hull=new T.SphereGeometry(1,24,16)
  const vertices=hull.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
    vertices.setXYZ(i,.144*x*(1+.08*z-.09*Math.cos(z*5)),.015+Math.max(0,y)*(.143+.04*z),.241*z)
  }
  hull.computeVertexNormals()
  put(hull,steel,1.55,1.754,-.88)
  for(const [y,p] of [[1.762,black],[1.771,cyan]] as const) {
    const ring=new T.SphereGeometry(1,24,8)
    ring.scale(.134,.011,.231)
    put(ring,p,1.55,y,-.88)
  }
  box(1.55,1.895,-.957,.044,.047,.134,black,.015,[-.357,0,0])
  cyl(1.55,1.904,-.953,.039,.031,cyan,[0,0,half])
  box(1.55,1.899,-.803,.03,.012,.047,cyan,.005,[.27,0,0])
  shadow(1.55,1.752,-.88,.48,.665)
  shadow(.09,1.751,-.773,2.55,1.01,.86)
  shadow(.33,1.715,-1.59,2.85,.53,.94)
  shadow(-2.75,1.725,-.81,.62,.57)
  cyl(-2.75,1.915,-.81,.135,.39,'#c0b7a1',[0,0,0],.169)
  cyl(-2.75,2.116,-.81,.155,.006,'!#2d1811')
  put(new T.TorusGeometry(.129,.006,4,36),'#bd8054',-2.75,2.12,-.81,[half,0,0])
  put(new T.TorusGeometry(.099,.024,8,24),ivory,-2.925,1.948,-.81)
  addTower(kit)
  addChair(kit,rugLight)
  addDecor(kit)
  // Indirect spill on dark, semi-gloss surfaces. Keep the contact shadows visible.
  haze(1.27,.063,-.49,3.06,2.41,'#009acc',.17,ground)
  haze(.74,.029,-1.95,5.16,1.53,'#00c6ff',.23,ground)
  haze(3.52,.031,-1.86,1.34,1.54,'#ff7520',.22,ground)
  haze(-2.32,1.722,-1.53,1.51,.67,'#0075c6',.22,ground)
  haze(2.119,1.721,-.78,.88,1.27,'#ff8317',.125,ground)
  haze(-3.23,.027,.3,1.67,5.1,'#078dc1',.24,ground)
  haze(3.33,.025,.68,1.65,3.49,'#ff781d',.19,ground)
  haze(3.95,.025,1.04,.21,3.82,'#ff882d',.19,ground)
  haze(.39,3.28,-2.755,4.62,2.15,'#00abdb',.42)
  haze(-2.03,3.13,-2.761,2.32,2.43,'#078ab8',.23)
  haze(.5,.47,-2.752,5.78,1.86,'#0078bf',.42)
  haze(-3.92,2.66,2.87,.16,5.37,'#49eaff',.53)
  haze(.74,4.46,-2.593,1.54,1.46,'#ff7f0c',.2)
  const animate=addEffects(kit)
  // Batch static pieces by material to keep the draw count independent of key or slat count.
  batches.forEach((parts,mat)=>{
    const all=parts.map(g=>g.index?g.toNonIndexed():g)
    const combined=mergeGeometries(all)
    const part=new T.Mesh(combined,mat)
    if(!(mat instanceof T.MeshBasicMaterial)) {
      part.castShadow=true
      part.receiveShadow=true
    }
    room.add(part)
    for(const g of new Set([...parts,...all]))g.dispose()
  })
  return {room,fans,animate}
}

export function disposeStudio(room:T.Group) {
  const used=new Set<T.Material>()
  room.traverse(object=>{
    if(object instanceof T.DirectionalLight) object.shadow.dispose()
    if(object instanceof T.Mesh || object instanceof T.LineSegments || object instanceof T.Points){
      object.geometry.dispose()
      if(!used.has(object.material)){
        used.add(object.material)
        object.material.map?.dispose()
        object.material.dispose()
      }
    }
  })
}
