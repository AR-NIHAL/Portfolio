import * as T from 'three'
import {group,box,ball,cyl,bar,hoop,shade,put,vector,PI} from './model.js'
import {paint} from './paint.js'
import {textbooks} from './pharmacy-books.js'

const ivory='#fff5de', mint='#79d9c2', enamel='#f3fffc', maple='#ecac70'
const glint='#ecffff', glassEdge='#b0eef3'

// Contours of the molded glass, from the base up. The opaque pieces are
// merged with the rest of their entrance layer by stage.prepare().
function turned(p,profile,color,segments=32){
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),segments)
  const painted=typeof color==='string'
  const material=painted?new T.MeshStandardMaterial({color}):color
  const part=put(p,new T.Mesh(geo,material),0,0,0)
  part.castShadow=painted
  part.receiveShadow=painted
  return part
}
function ring(p,color,y,r,tube){
  hoop(p,color,0,y,0,r,tube).rotation.x=PI/2
}
function label(accent,rx){
  return paint(512,224,(c,w,h)=>{
    c.fillStyle=ivory
    c.fillRect(0,0,w,h)
    c.fillStyle=accent
    for(const y of [10,h-22]) c.fillRect(0,y,w,12)
    for(const x of [17,377]) for(let j=0;j<3;j++) c.fillRect(x,78+29*j,j===2?83:117,10)
    if(rx){
      c.font='bold 177px Georgia,serif'
      c.textAlign='center'
      c.fillText('Rx',256,166,203)
    }else{
      c.fillRect(166,81,180,62)
      c.fillRect(222,44,68,136)
    }
  })
}
function medicine(p,x,z,size,body,accent,rx=false){
  const bottle=group(p,x,.626,z,rx ? .045 : .3)
  bottle.scale.setScalar(size)
  shade(bottle,0,.004,0,.69,.67,.49)
  turned(bottle,[[0,0],[.185,0],[.214,.013],[.222,.042],[.222,.465],
    [.218,.506],[.2,.537],[.147,.57],[.141,.621],[0,.621]],body)
  ring(bottle,body,.045,.213,.013)
  // Wrap each label around the jar so it stays attached as the room turns.
  const texture=label(accent,rx)
  const band=put(bottle,new T.Mesh(
    new T.CylinderGeometry(.224,.224,.32,32,1,true,-1.56,3.12),
    new T.MeshStandardMaterial({map:texture})
  ),0,.274,0)
  band.receiveShadow=true
  ball(bottle,'#ffe3b2',-.137,.49,.172,.027,.044,.011).rotation.y=-.65
  cyl(bottle,accent,0,.598,0,.178,.049)
  cyl(bottle,ivory,0,.679,0,.188,.125)
  ring(bottle,ivory,.738,.177,.013)
  for(let i=0;i<24;i++){
    const a=i*PI/12
    box(bottle,'#e7d5bf',.188*Math.sin(a),.675,.188*Math.cos(a),.019,.087,.009).rotation.y=a
  }
  return bottle
}
function flask(p,x,z,glass){
  const f=group(p,x,0,z,.13)
  shade(f,0,.004,0,.675,.675,.4)
  turned(f,[[.244,.026],[.253,.058],[.244,.111],[.099,.489],[.086,.535],[.086,.743]],glass)
  ring(f,glassEdge,.035,.232,.021)
  ring(f,glint,.744,.095,.023)
  ring(f,glassEdge,.724,.093,.014)
  turned(f,[[0,.019],[.21,.019],[.234,.04],[.239,.08],[.228,.111],[.151,.313],[0,.313]],'#09b9c4')
  cyl(f,'#61f6e2',0,.315,0,.15,.012)
  ring(f,'#a5fff1',.32,.149,.009)
  // White printed graduations and two reflected edges on the taper.
  for(let i=0;i<4;i++){
    const y=.119+i*.051
    box(f,glint,.037,y,.242-(y-.11)*.384,i%2 ? .055 : .096,.012,.011).rotation.x=-.37
  }
  for(const side of [-1,1]){
    bar(f,glint,[side*.203,.136,.13],[side*.074,.501,.049],side===1 ? .009 : .016)
    bar(f,glint,[side*.068,.524,.052],[side*.068,.69,.052],.011)
  }
}
function samples(p,glass){
  const rack=group(p,.254,0,.01,.055)
  box(rack,maple,0,.035,0,.686,.07,.329,.024)
  for(const s of [-1,1]){
    box(rack,maple,s*.312,.211,0,.046,.358,.244,.018)
    box(rack,'#fdd5a5',0,.352,s*.107,.661,.065,.047,.015)
  }
  for(const [x,liquid,level] of [[-.191,'#ff4b82',.475],[0,'#a574ff',.408],[.191,'#ffb525',.512]]){
    const vial=group(rack,x,0,0)
    cyl(vial,glass,0,.387,0,.073,.49,.073,18)
    ring(vial,glint,.631,.074,.014)
    cyl(vial,liquid,0,(level+.14)*.5,0,.066,level-.14,.066,18)
    ball(vial,liquid,0,.142,0,.066,.069,.066)
    bar(vial,glint,[-.037,.39,.063],[-.037,.564,.063],.009)
    ring(vial,glassEdge,level,.069,.006)
  }
}
function lowerTray(p){
  // Small porcelain mortar and pestle and two stoppered amber vials.
  const mortar=group(p,-.224,.313,.062)
  cyl(mortar,ivory,0,.022,0,.147,.044)
  turned(mortar,[[.116,.039],[.18,.068],[.214,.124],[.224,.183],
    [.193,.183],[.17,.124],[.11,.085],[0,.085]],ivory)
  ring(mortar,'#39b2a0',.163,.217,.013)
  bar(mortar,ivory,[.025,.118,0],[.252,.318,.065],.034,.055)
  ball(mortar,ivory,.252,.318,.065,.037)
  for(const [x,z,h] of [[.172,.033,.259],[.367,.049,.215]]){
    const jar=group(p,x,.313,z)
    cyl(jar,'#a85124',0,h*.394,0,.089,h*.788,undefined,18)
    cyl(jar,'#853b1c',0,h*.845,0,.05,h*.115,.089,18)
    cyl(jar,'#ffcc8d',0,h*.961,0,.059,h*.129,undefined,14)
    cyl(jar,ivory,0,h*.397,0,.091,h*.37,undefined,18)
  }
}
function labStand(p){
  const glass=new T.MeshPhongMaterial({color:'#a9f3ff',transparent:true,opacity:.27,
    specular:'#d8ffff',shininess:62,depthWrite:false})
  shade(p,0,.015,0,1.974,1.095,.47)
  // Compact two-tier lab trolley. Keep both trays inside the desk / bed gap.
  for(const x of [-.534,.534]) for(const z of [-.201,.201]){
    // The left casters rest on the slightly raised edge of the rug.
    const height=x<0 ? .146 : .087
    cyl(p,'#584460',x,height,z,.087,.064,undefined,16).rotation.x=PI/2
    cyl(p,maple,x,height,z,.036,.071,undefined,12).rotation.x=PI/2
    cyl(p,'#559d99',x,.45,z,.037,.606,undefined,12)
  }
  box(p,'#4da8a6',0,.236,0,1.244,.079,.586,.032)
  box(p,mint,0,.277,0,1.251,.07,.592,.03)
  lowerTray(p)
  box(p,'#50b7ac',0,.747,0,1.26,.106,.605,.034)
  box(p,enamel,0,.827,0,1.32,.095,.662,.042)
  const top=group(p,0,.875,0)
  flask(top,-.356,.012,glass)
  samples(top,glass)
}

export function pharmacy(stage,targets){
  // Keep the pick volumes parented to the real props so the books and
  // the bottles remain separate from any camera angle. Never batch a hit.
  function pick(mesh,key,point){
    mesh.visible=mesh.castShadow=false
    mesh.userData={key,point}
    targets.push(mesh)
  }
  const corner=[-1.155,.005,2.506]
  const books=stage.add('Pharmacy books',corner,.55,.229,.23)
  const stack=group(books,...corner,.454)
  shade(stack,0,.01,0,1.805,1.11,.54)
  textbooks(stack)
  const amber=medicine(stack,-.241,-.047,1,'#b05320','#008c83')
  const violet=medicine(stack,.254,.041,.803,'#6e4186','#b73262',true)
  pick(box(stack,ivory,0,.31,0,1.17,.63,.77),'books',vector(-1.155,.6,2.506))
  pick(cyl(amber,ivory,0,.39,0,.25,.78),'bottles',vector(-1.155,1.32,2.506))
  pick(cyl(violet,ivory,0,.39,0,.26,.78),'bottles')

  const besideDesk=[2.206,.005,-.439]
  const lab=stage.add('Laboratory equipment',besideDesk,.59,.227,.25)
  const cart=group(lab,...besideDesk,.502)
  cart.scale.set(.848,.937,.848)
  labStand(cart)
  pick(box(cart,ivory,0,.49,0,1.34,.86,.67),'lab',vector(2.206,1.47,-.439))
  pick(box(cart,ivory,.253,1.22,.01,.75,.69,.38),'lab')
  pick(cyl(cart,ivory,-.356,1.256,.012,.15,.776,.302),'lab')
}
