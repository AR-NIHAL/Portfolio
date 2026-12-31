import * as T from 'three'
import { batch, bend, box, cyl, group, PI, put } from './model.js'

const palettes = {
  aurora: [0x27eeff, 0x9d68ff, 0xff60ba],
  peach:  [0xff80c6, 0xff7652, 0xffd357],
  ice:    [0x48ffd8, 0x32cdff, 0x80a6ff],
  off:    [0x646076, 0x69687b, 0x5e6072]
}

// The light pipe, fan wells and tips of the translucent blades use the same
// gradient. Store two weights per vertex so changing a preset needs no rebuild.
function lightGeometry() {
  const xyz = [], hues = [], powers = [], indices = []
  function vertex(x,y,z,hue,power) {
    xyz.push(x,y,z)
    hues.push(T.MathUtils.clamp(hue,0,1))
    powers.push(power)
    return hues.length-1
  }
  function face(a,b,c,d) { indices.push(a,b,c,a,c,d) }
  function strip(x,y,z,w,h,d,bias,power) {
    const shape = new T.BoxGeometry(w,h,d)
    const pos = shape.attributes.position, base = hues.length
    for(let i=0;i<pos.count;i++) {
      vertex(x+pos.getX(i),y+pos.getY(i),z+pos.getZ(i),
        bias + (pos.getZ(i)+pos.getX(i)+pos.getY(i))*.86,power)
    }
    for(const i of shape.index.array) indices.push(base+i)
    shape.dispose()
  }
  function build(parent,material,updates) {
    const geo = new T.BufferGeometry()
    const color = new T.Float32BufferAttribute(new Float32Array(xyz.length),3)
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setAttribute('color',color)
    geo.setIndex(indices)
    const tint = new T.Color()
    updates.push((ramp,night,off)=>{
      for(let i=0;i<hues.length;i++) {
        const u=hues[i]*2, power=powers[i]
        const k=u<1 ? 0 : 1
        tint.copy(ramp[k]).lerp(ramp[k+1],u-k)
        const intensity=off ? Math.pow(Math.min(power,1),.72)*(night ? .29 : .85) : power
        tint.multiplyScalar(intensity)
        const ambient=night ? .006 : .017
        tint.r+=ambient
        tint.g+=ambient*.9
        tint.b+=ambient*1.65
        const white=off?0:Math.max(0,power-1)*.51
        color.setXYZ(i,tint.r+white,tint.g+white,tint.b+white)
      }
      color.needsUpdate=true
    })
    const mesh = new T.Mesh(geo,material)
    parent.add(mesh)
    return mesh
  }
  return { vertex, face, strip, build }
}

// Cross-section of a flared luminous intake with a recessed well and hub.
const profile = [
  [.000,.034,1.42],[.027,.034,1.14],[.035,.031,.26],
  [.037,.029,.62],[.042,.026,.08],[.043,.006,.015],
  [.095,.006,.038],[.132,.006,.15],[.145,.007,.29],
  [.148,.014,.45],[.154,.022,.98],[.162,.024,1.32],
  [.170,.023,1.15],[.177,.018,.5],[.185,.010,.08],
  [.193,.004,.012]
]

function fan(light,shell,rotors,material,updates,x,y,z,side,bias,size=1) {
  const mount=group(shell,x,y,z,side ? PI/2 : 0)
  mount.scale.setScalar(size)
  cyl(mount,0x191a28,0,0,-.004,.201,.012,.201,36).rotation.x=PI/2
  const count=40
  let last
  for(let j=0;j<=count;j++) {
    const t=2*PI*j/count, ca=Math.cos(t), sa=Math.sin(t)
    const ring=profile.map(([r,h,power])=>{
      const dx=ca*r*size, dy=sa*r*size, dz=h*size
      return light.vertex(x+(side?dz:dx),y+dy,z+(side?-dx:dz),bias+.23*Math.sin(t-.65)*r/.17,power)
    })
    if(last) for(let i=1;i<ring.length;i++) light.face(last[i-1],last[i],ring[i],ring[i-1])
    last=ring
  }
  const spinner=lightGeometry()
  for(let blade=0;blade<7;blade++) {
    let prev
    for(let i=0;i<=8;i++) {
      const f=i/8, angle=2*PI*blade/7+.76*f*f
      const radius=.034+.111*f
      const span=.42+.26*f
      const row=[0,.34,.93,1].map((u,k)=>{
        const r=radius-.012*u*f*f
        const a=angle+span*u
        const power=[.28,.19,.074,.45][k]*(.43+.63*f)
        return spinner.vertex(r*Math.cos(a),r*Math.sin(a),.012+.006*u,bias+.19*Math.sin(angle),power)
      })
      if(prev) for(let k=1;k<row.length;k++) spinner.face(prev[k-1],prev[k],row[k],row[k-1])
      prev=row
    }
  }
  const mesh=spinner.build(rotors,material,updates)
  mesh.scale.setScalar(size)
  mesh.position.set(x,y,z)
  if(side) mesh.rotation.y=PI/2
}

export function makeTower() {
  const tower=new T.Group()
  tower.name='Glass gaming tower'
  const shell=group(tower,0,0,0)
  const rotors=group(tower,0,0,0)
  const trim=lightGeometry()
  const luminous=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
  const updates=[]
  const ivory=0xfff8f1, lilac=0xcac5df, lilacShadow=0x807b9d
  const dark=0x242439, recess=0x16182a, steel=0x474663, rubber=0x333046
  // Recessed feet, lower shell, rear spine, motherboard tray and top cover.
  for(const x of [-.276,.276]) for(const z of [-.371,.371]) {
    box(shell,rubber,x,.039,z,.151,.078,.186,.021)
    box(shell,lilac,x,.076,z,.155,.038,.187,.012)
  }
  box(shell,lilac,0,.112,0,.782,.083,1.022,.026)
  box(shell,dark,-.055,.748,0,.668,1.248,.91,.028)
  box(shell,ivory,-.359,.751,0,.072,1.327,1.016,.027)
  box(shell,ivory,0,.751,-.476,.787,1.328,.07,.022)
  box(shell,ivory,0,1.382,0,.79,.111,1.028,.031)
  box(shell,ivory,0,.756,.443,.79,1.345,.066,.022)
  box(shell,steel,0,.762,.461,.607,1.273,.035,.014)
  box(shell,recess,0,.762,.458,.551,1.237,.046,.018)
  // The front face lies at z=.481. Set the individual fan recesses just
  // forward of it, with the trim wrapping over the dark grille.
  for(let i=0;i<3;i++) fan(trim,shell,rotors,luminous,updates,0,1.163-i*.4,.481,false,.12+i*.38)
  for(const x of [-.341,.341]){
    for(let i=0;i<9;i++) box(shell,lilacShadow,x,.256+i*.126,.477,.022,.079,.006,.003)
    trim.strip(x,1.371,.477,.042,.012,.006,x>0 ? .1 : .9,1.2)
  }
  // Tinted glass wall, with an inset perforated power supply shroud.
  box(shell,recess,.28,.772,-.008,.031,1.213,.907,.011)
  box(shell,lilac,.334,.217,-.003,.098,.168,.901,.015)
  box(shell,ivory,.345,.142,-.003,.097,.071,.927,.015)
  for(let i=0;i<11;i++) box(shell,rubber,.383,.229,-.35+i*.044,.005,.064,.017,.002)
  trim.strip(.384,.228,.249,.006,.024,.173,.68,1.09)
  for(const z of [-.465,.442]) box(shell,ivory,.354,.779,z,.081,1.239,.067,.017)
  for(const y of [.318,1.321]) box(shell,steel,.322,y,-.008,.072,.028,.869,.009)
  for(const z of [-.397,.373]) {
    for(const y of [.364,1.267]) cyl(shell,lilac,.362,y,z,.016,.018,.016,12).rotation.z=PI/2
  }
  // Side radiator. The banks and cables below sit at several different depths.
  box(shell,steel,.303,1.096,-.034,.043,.408,.79,.018)
  for(let i=0;i<2;i++) fan(trim,shell,rotors,luminous,updates,.334,1.1,-.221+i*.377,true,.83-i*.64,.92)
  for(let i=0;i<8;i++){
    box(shell,i%2?steel:lilacShadow,.316,.784,-.353+i*.046,.04,.142,.03,.005)
  }
  for(const z of [.108,.178,.248]){
    box(shell,lilac,.324,.783,z,.052,.176,.043,.008)
    trim.strip(.353,.787,z,.009,.144,.025,(z-.108)*5.35,.95)
  }
  box(shell,steel,.326,.602,-.082,.091,.16,.655,.025)
  box(shell,lilac,.362,.653,-.084,.038,.031,.647,.009)
  trim.strip(.382,.649,-.083,.008,.018,.596,.59,1.1)
  for(let i=0;i<5;i++) box(shell,dark,.374,.579,-.303+i*.046,.008,.049,.021,.003)
  for(let i=0;i<3;i++) {
    const z=.186+.046*i
    bend(shell,[rubber,lilacShadow,lilac][i],[
      [.334,.577,z],[.357,.508,z+.045],[.358,.427,z+.038],
      [.34,.382,z-.014],[.321,.313,z-.064]
    ],.016)
  }
  for(const z of [-.291,-.139,.013]) {
    box(shell,steel,.313,.42,z,.032,.085,.116,.008)
    box(shell,lilacShadow,.333,.422,z,.008,.034,.059)
  }
  // Top grille and I/O cluster.
  box(shell,lilac,0,1.431,-.118,.593,.028,.601,.013)
  for(let i=0;i<9;i++) box(shell,steel,0,1.444,-.35+i*.058,.502,.006,.024,.003)
  for(const x of [-.182,-.061]){
    box(shell,rubber,x,1.438,.333,.079,.009,.037,.004)
    box(shell,lilacShadow,x,1.444,.335,.056,.004,.01,.002)
  }
  cyl(shell,rubber,.066,1.44,.333,.018,.011)
  cyl(shell,lilacShadow,.21,1.445,.332,.064,.019)
  cyl(shell,ivory,.21,1.453,.332,.048,.014)
  trim.strip(.21,1.459,.332,.012,.002,.037,.13,1.1)
  batch(shell)
  trim.build(tower,luminous,updates)

  const glass=new T.MeshBasicMaterial({
    color:0xb3b4ff,opacity:.062,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false
  })
  const pane=put(tower,new T.Mesh(new T.PlaneGeometry(.865,1.019),glass),.388,.815,-.011)
  pane.rotation.y=PI/2
  tower.userData.rgb=(mode,night=false)=>{
    const ramp=(palettes[mode]||palettes.aurora).map(color=>new T.Color(color))
    for(const update of updates) update(ramp,night,mode==='off')
    glass.opacity=night ? .043 : .062
  }
  tower.userData.tick=seconds=>{
    for(let i=0;i<rotors.children.length;i++) rotors.children[i].rotation.z=seconds*(i<3?1.68:-1.56)+i*.22
  }
  tower.userData.rgb('aurora',false)
  tower.userData.tick(0)
  return tower
}
