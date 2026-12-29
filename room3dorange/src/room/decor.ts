import * as T from 'three'
import type { StudioKit } from './studio'
import { paint } from './graphics'

type V=[number,number,number]
const half=Math.PI/2
const black='#101519',steel='#29333b',brass='#c48853',alloy='#56636b'
const front:V=[half,0,0],side:V=[0,0,half]
const amber='!#ffad4e',blue='!#76e9f9'

// Leaves have a creased spine and individually bent tips. Both pots are
// constructed from the same geometry, with different foliage and rib spacing.
export function addDecor({put,box,cyl,card,tube,shadow,haze}:StudioKit) {
  const leaves=['#23593c','#397345','#3f7133','#214e39'].map(color=>
    new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.37}))
  function leaf(base:V,a:number,r:number,h:number,w:number,idx:number,droop:number) {
    const points:number[]=[],uv:number[]=[],indices:number[]=[]
    const dx=Math.cos(a),dz=Math.sin(a)
    const along=(t:number,u:number):V=>{
      const width=Math.sin(t*Math.PI)**.72*w
      const path=r*t**1.26
      return [base[0]+dx*path-dz*u*width,
        base[1]+h*t-droop*t**3+(1-Math.abs(u))*.23*width+u*width*(idx%3-1)*.33,
        base[2]+dz*path+dx*u*width]
    }
    for(let k=0;k<=10;k++)for(let j=0;j<=2;j++) {
      const t=k/10,id=k*3+j
      points.push(...along(t,j-1));uv.push(t,j/2)
      if(j&&k)indices.push(id-4,id-3,id,id-4,id,id-1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(indices);geo.computeVertexNormals()
    put(geo,leaves[idx%4],0,0,0)
    if(h>.48){
      const curve=new T.CatmullRomCurve3([.01,.34,.61,.925].map(t=>new T.Vector3(...along(t,0))))
      put(new T.TubeGeometry(curve,9,.007,4),'#7c974c',0,0,0)
    }
  }
  function pot(x:number,y:number,z:number,s:number) {
    const top=y+.49*s
    cyl(x,y+.24*s,z,.226*s,.48*s,steel,[0,0,0],.29*s)
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18
      const pt=(r:number,y:number):V=>[x+Math.sin(a)*s*r,y,z+Math.cos(a)*s*r]
      tube(pt(.227,y+.03*s),pt(.288,top-.018*s),.009*s,alloy)
    }
    cyl(x,top,z,.303*s,.036*s,brass)
    cyl(x,top+.028*s,z,.283*s,.031*s,'!#201d18')
    if(s>1){
      for(let i=0;i<20;i++) {
        const a=2.39996*i
        const h=1.23+Math.sin(i*33)*.36+i*.026
        const root:V=[x+Math.cos(a)*.13,top,z+Math.sin(a)*.13]
        const stem:V=[root[0]+Math.cos(a)*.185,top+.15+i*.012,root[2]+Math.sin(a)*.185]
        tube(root,stem,.014,'#496238')
        leaf(stem,a,.52-i*.015,h,.128+i%4*.011,i,.94-i*.032)
      }
    } else {
      for(let i=0;i<15;i++) leaf([x,top,z],i*2.4,.26,.31+i%4*.055,.075,i,i%3*.113)
      for(let j=0;j<3;j++){
        const d=j===0?-1:1
        const stem:V=[x+.079*j,top+.061,z+.13]
        for(let k=0;k<7-j;k++){
          const p:V=[x+.068*j+d*Math.sin(k*1.45)*.045,top-.105*k,z+.29+.018*j]
          tube(stem,p,.009,'#43753b')
          leaf(p,k%2?0:Math.PI,.118,-.102,.065,k,.067)
          stem.splice(0,3,...p)
        }
      }
    }
  }
  pot(-3.25,.018,1.78,1.62)
  shadow(-3.25,.033,1.78,1.95,1.84,.81)
  pot(-3.23,4.222,-2.46,.58)
  // Window hardware and the slim chamfers of the platform.
  for(const z of [-2.28,-.75,.75,2.28]){
    tube([-3.843,4.354,z],[-3.843,5.058,z],.008,'#959e9f')
    for(let i=0;i<6;i++)box(-3.884,4.939-i*.102,z,.14,.013,.018,alloy)
  }
  for(const z of [2.22,2.295]) {
    tube([-3.84,4.99,z],[-3.84,3.67,z],.008,alloy)
    cyl(-3.84,3.65,z,.031,.142,brass)
  }
  box(-3.935,5.116,0,.199,.15,5.061,black,.03)
  box(0,-.165,3.051,8.47,.023,.011,alloy)
  box(4.327,-.165,0,.012,.023,5.98,alloy)
  for(const x of [-3.89,3.89]) for(const z of [-2.64,2.64])cyl(x,-.391,z,.149,.054,black)
  // A camera and its nested lens rings sit beside the technical books.
  box(-1.49,4.585,-2.36,.255,.071,.25,black,.021)
  for(const [z,r,col] of [[-2.176,.127,brass],[-2.149,.117,black],[-2.125,.099,alloy],[-2.106,.084,'#091425']] as const)
    cyl(-1.49,4.395,z,r,.032,col,front)
  cyl(-1.509,4.429,-2.086,.019,.008,blue,front)
  cyl(-1.62,4.592,-2.364,.037,.04,alloy)
  for(let i=0;i<6;i++){
    const x=-2.78+i*.13,h=.37+(i*7%5)*.054
    box(x,4.22+h,-2.455,.086,.004,.245,'#d7c9aa')
    for(let j=0;j<3;j++)box(x,4.272+j*.031,-2.306,.08,.01,.012,j===0?brass:alloy)
  }
  // Wall-mounted, full sized over-ear headphones above the PC.
  box(2.97,4.79,-2.49,.26,.22,.26,black,.036)
  cyl(2.97,4.848,-2.303,.061,.32,brass,front)
  for(const [r,t,col] of [[.442,.028,alloy],[.402,.041,black],[.362,.038,steel]] as const) {
    put(new T.TorusGeometry(r,t,8,37,Math.PI),col,2.97,4.52,-2.259)
  }
  for(const d of [-1,1]){
    const x=2.97+d*.421
    box(x,4.465,-2.259,.049,.23,.087,alloy,.014)
    for(const [dx,r,depth,col] of [[-.078,.201,.134,black],[.015,.181,.084,alloy],[.06,.168,.024,brass],[.09,.149,.049,black]] as const)
      cyl(x+dx*d,4.26,-2.259,r,depth,col,side)
    box(x+d*.017,4.292,-2.067,.045,.11,.016,brass,.009)
  }
  haze(2.95,4.478,-2.58,1.85,1.47,'#000000',.98)
  // Desk lighting bar, webcam and brushed-aluminum speakers.
  box(.25,3.706,-1.958,.27,.082,.16,black,.02)
  box(.25,3.774,-1.868,.342,.117,.114,steel,.05)
  cyl(.25,3.774,-1.804,.041,.022,black,front)
  cyl(.25,3.774,-1.788,.022,.012,'#265470',front)
  cyl(.371,3.776,-1.812,.011,.012,blue,front)
  for(const x of [-1.198,1.891]){
    box(x,1.984,-1.646,.333,.514,.342,black,.031)
    for(const [y,r] of [[2.094,.062],[1.897,.123]]) {
      cyl(x,y,-1.47,r,.025,alloy,front)
      cyl(x,y,-1.453,r*.873,.023,black,front)
      cyl(x,y,-1.437,r*.48,.023,steel,front)
    }
    shadow(x,1.718,-1.61,.87,.73,.96)
    shadow(x,1.719,-1.61,.61,.56,.92)
  }
  for(let i=0;i<41;i++)box(-.461+i*.039,1.901,-1.535,.014,.099,.009,steel)
  for(const x of [-.98,-.41,.37,1.13])box(x,1.9,-1.525,.02,.016,.012,amber)
  // A compact RGB keyboard with sculpted keycaps, woven cable and a wrist rest.
  box(.09,1.829,-.858,1.965,.022,.632,'!#165a69',.01)
  box(.09,1.789,-.422,1.953,.075,.163,steel,.028)
  const cable=new T.CatmullRomCurve3([
    [-.772,1.813,-1.163],[-.82,1.81,-1.34],[-1.044,1.80,-1.348],
    [-1.417,1.757,-1.36],[-1.532,1.743,-1.866],[-1.51,1.753,-2.46]
  ].map(x=>new T.Vector3(...x)))
  put(new T.TubeGeometry(cable,25,.017,7),black,0,0,0)
  const symbol=paint(128,128,c=>{
    c.fillStyle='#eeaf59';c.font='bold italic 95px sans-serif';c.fillText('N',24,94)
  })
  card(-2.725,1.913,-.64,.178,.15,symbol,[0,.15,0],true)
  put(new T.TorusGeometry(.153,.014,7,36),'#e6d7bc',-2.75,2.105,-.81,[half,0,0])
  // Structured cabling under the desk, clipped together along the back edge.
  for (let i=0;i<3;i++) {
    const curve=new T.CatmullRomCurve3([
      [2.98,1.53,-2.292],[2.47,1.046-i*.048,-2.349],[1.061,.973-i*.053,-2.43],
      [.12,1.212-i*.055,-2.44],[-.379,1.51,-2.443]
    ].map(v=>new T.Vector3(...v)))
    put(new T.TubeGeometry(curve,25,.017,6),i===1?steel:black,0,0,0)
  }
  box(1.073,.932,-2.43,.075,.216,.093,alloy,.021)
}
