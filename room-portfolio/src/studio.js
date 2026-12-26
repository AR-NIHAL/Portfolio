import * as T from 'three'
import {createEntrance} from './entrance.js'
import {box,cyl,ball,bar,bend,group,put,vector,PI,picture,shade} from './model.js'
import {artwork,screenArt,landscape,boards,wall,carpet} from './paint.js'
import {floorPlant} from './plants.js'
import {makeCat} from './sleepy.js'
import {shelves,phone,desk} from './furniture.js'
import {pond,garland,signs} from './garden.js'
import {piano,gamingSetup,collectibles} from './gear.js'
import {pharmacy} from './pharmacy.js'

function architecture(p) {
  const timber='#c48970'
  box(p,'#a76841',0,-.253,0,7.36,.39,6.34,.118)
  box(p,'#edb679',0,-.071,0,7.37,.136,6.34,.041)
  picture(p,boards(),0,.003,0,7.298,6.26).rotation.x=-PI/2
  const back=box(p,'#ae86a6',0,2.326,-3.077,7.36,4.7,.212,.04)
  back.castShadow=false
  const left=box(p,'#b289a6',-3.572,2.326,0,.212,4.7,6.33,.04)
  left.castShadow=false
  picture(p,wall('#d3c2eb',false),.074,2.329,-2.965,7.127,4.65)
  picture(p,wall('#ffe1e6',true),-3.46,2.329,.068,6.075,4.65).rotation.y=PI/2
  for(const y of [.112,4.675]){
    const top=y>1
    box(p,top?'#f3c396':'#ffebde',0,y,-3.074,7.42,top?.134:.224,.304,.034)
    box(p,top?'#f3c396':'#ffebde',-3.58,y,.04,.288,top?.134:.224,6.327,.034)
  }
  for (const [x,z] of [[3.584,-3.06],[-3.566,3.081]]) {
    box(p,timber,x,2.327,z,.245,4.67,.251,.042)
  }
  const window=group(p,-3.455,2.862,.292,PI/2)
  const cream='#ffefd1'
  box(window,'#b37748',0,0,0,3.49,2.81,.167,.035)
  const day=landscape(),night=landscape(true)
  const sky=picture(window,day,0,0,.092,3.27,2.613,true)
  for (const x of [-1.615,0,1.615]) box(window,cream,x,0,.135,.112,2.685,.139,.02)
  for (const y of [-1.308,.54,1.308]) box(window,cream,0,y,.14,3.35,.108,.15,.019)
  box(window,'#e4ad6d',0,-1.381,.153,3.78,.154,.54,.028)
  box(window,'#fff2d0',0,-1.288,.19,3.806,.044,.498,.02)
  bar(window,'#70402b',[-2,1.529,.22],[2,1.529,.22],.034)
  for(const side of [-1,1]){
    ball(window,'#d09655',side*2,1.529,.22,.087)
    for(let i=0;i<4;i++){
      const x=side*(1.38+i*.154)
      const color=i%2?'#ebb1c5':'#ffcfdd'
      const pleat=box(window,color,x,0.186,.264+i%2*.047,.204,2.578+.084*i,.16,.078)
      pleat.rotation.z=side*.05
      bend(window,color,[[x-.058,.986,.25],[x-.043,1.544,.245],[x+.043,1.544,.245],[x+.058,.986,.25]],.024)
    }
    box(window,'#ce848e',side*1.61,-.626,.291,.688,.148,.225,.06).rotation.z=-side*.08
  }
  return value => {sky.material.map=value?night:day}
}

function decor(stage) {
  const p=stage.add('Rug and plant',[0,0,.68],.32,.24,.23)
  const carpetBase=cyl(p,'#eca3a2',.03,.031,.679,2.134,.051,2.134,72)
  carpetBase.scale.z=.902
  const rug=picture(p,carpet(),.03,.059,.679,4.265,3.846)
  rug.material.alphaTest=.7
  rug.rotation.x=-PI/2
  shade(p,-2.5,.021,2.59,1.945,1.477,.47)
  put(p,floorPlant(),-2.509,.008,2.559).scale.setScalar(.8)
  const cushion=stage.add('Nap time',[1.969,.072,1.259],.643,.265,.46)
  const bed=group(cushion,1.969,.072,1.259)
  shade(bed,0,.004,0,2.53,1.836,.44)
  ball(bed,'#a05870',0,.08,0,.949,.177,.731)
  ball(bed,'#f597ae',0,.164,0,.937,.174,.728)
  ball(bed,'#ffdd9f',0,.249,0,.802,.097,.618)
  shade(bed,0,.347,0,1.615,1.308,.59)
  const cat=put(bed,makeCat(),.005,.313,0)
  cat.scale.setScalar(1.12)
  return cat
}

function deskLamp(p) {
  const lamp=group(p,-2.478,1.46,-2.466)
  shade(lamp,0,.019,0,.91,.898,.42)
  cyl(lamp,'#5c4b38',0,.037,0,.299,.074)
  cyl(lamp,'#f7a5bd',0,.088,0,.247,.063,.293)
  const joints=[[0,.09,0],[-.163,.772,-.047],[.272,1.273,.12]]
  for(let i=0;i<2;i++) bar(lamp,'#6f4e38',joints[i],joints[i+1],.042)
  for(const v of joints) ball(lamp,'#df9245',...v,.083)
  const hood=group(lamp,.292,1.223,.139)
  hood.rotation.z=.423
  hood.rotation.x=-.274
  cyl(hood,'#f595ba',0,-.113,0,.135,.354,.336)
  const bulb=new T.MeshStandardMaterial({color:0xffeeab,emissive:0xffd279,emissiveIntensity:.8})
  ball(hood,bulb,0,-.286,0,.246,.085,.246)
  const glow=put(lamp,new T.PointLight(0xffb961,1.27,3.62,1.45),.598,.809,.376)
  return glow
}
export function createStudio(scene,data) {
  const stage=createEntrance(scene)
  const targets=[]
  function target(key,x,y,z,w,h,d,point) {
    const hit=box(scene,'#ffffff',x,y,z,w,h,d)
    hit.visible=false
    hit.userData={key,point:vector(...point)}
    targets.push(hit)
  }
  pond(stage.add('Water',[0,-.5,0],0,.305,.055))
  const outside=architecture(stage.add('Room',[0,-.4,0],.133,.273,.42))
  const cat=decor(stage)
  shelves(stage.add('Shelf',[-1,3.6,-2.9],.358,.228,.35))
  desk(stage.add('Desk',[0,0,-1.9],.311,.254,.382))
  signs(stage.add('Directions',[4.115,-.42,-.265],.689,.253,.245),targets)
  const bulbs=garland(stage.add('Festoon',[0,4.63,-2.35],.586,.236,.085))
  collectibles(stage.add('Keepsakes',[0,3.73,-2.7],.537,.224,.27))
  piano(stage.add('Piano',[-2.85,0,.37],.401,.25,.307),targets)
  const chair=stage.add('Chair',[-.269,.065,.37],.605,.232,.393)
  const chairX=chair.position.x
  const gaming=gamingSetup(stage.add('Computer',[2.5,1.46,-2.1],.541,.21,.24),
    stage.add('Accessories',[-.3,1.46,-2.111],.522,.215,.292),
    chair)
  phone(stage.add('Phone',[1.56,1.46,-1.63],.621,.193,.328))
  target('cat',1.97,.648,1.257,1.698,.94,1.21,[1.97,.74,1.25])
  target('contact',1.557,1.727,-1.631,.855,.808,.79,[1.41,1.703,-1.244])
  target('rgb',2.497,2.253,-2.072,.868,1.6,1.13,[2.49,2.75,-1.545])
  target('music',-1.825,1.92,-2.101,.58,.935,.565,[-1.823,2.35,-2.09])
  const lamp=deskLamp(stage.add('Lamp',[-2.47,1.46,-2.46],.51,.227,.184))
  target('lamp',-2.372,2.278,-2.415,.704,1.617,.789,[-2.24,2.78,-2.37])
  // Adjustable desktop monitor with inset screen, camera and stand.
  const display=group(stage.add('Monitor',[-.093,1.46,-2.353],.46,.233,.336),-.093,1.46,-2.353)
  display.scale.set(1.047,1.054,1)
  shade(display,0,.012,0,1.451,.868,.51)
  box(display,'#c98caa',0,.077,.026,.946,.077,.514,.038)
  box(display,'#c686ac',0,.333,0,.267,.466,.173,.033)
  target('monitor',-.093,2.498,-2.353,2.485,1.53,.307,[-1.156,2.058,-2.209])
  // Wooden frame with an original mountain print and mat.
  const p=stage.add('Wall art',[1.7,3.65,-2.93],.447,.225,.191)
  const frame=group(p,1.704,3.652,-2.934)
  frame.scale.setScalar(.695)
  box(frame,'#905032',0,0,0,1.419,1.705,.14,.032)
  box(frame,'#f4dcb6',0,0,.075,1.278,1.56,.022,.008)
  picture(frame,artwork(),0,0,.09,1.056,1.324)
  target('about',1.71,3.646,-2.934,1.02,1.222,.294,[1.313,3.257,-2.805])
  // A pair of quick notes next to the display.
  for(const [x,y,color,a] of [[-.125,3.378,'#ffda82',-.13],[.314,3.34,'#faa779',.115]]){
    const note=group(p,x,y,-2.944)
    note.rotation.z=a
    box(note,color,0,0,0,.298,.304,.013,.006)
    ball(note,'#994c36',.008,.112,.023,.019)
    for(let j=0;j<3;j++) box(note,'#ae714e',-.012,.044-j*.044,.01,.187-j*.024,.01,.006)
  }
  pharmacy(stage,targets)
  stage.prepare()
  // The glass and bezel share a pivot. Add these after batching so the
  // actual display can swing forwards and turn upright for portrait screens.
  const pivot=group(display,0,1.052,0)
  box(pivot,'#ffebee',0,-.034,0,2.356,1.423,.161,.077)
  box(pivot,'#f2a2bc',0,-.659,.063,2.321,.14,.062,.03)
  const glass=picture(pivot,screenArt(data.name),0,0,.086,2.212,1.227,true)
  ball(pivot,'#353935',0,-.671,.1,.039,.039,.009)
  const {width,height}=glass.geometry.parameters
  function adjustMonitor(t,portrait) {
    chair.position.x=chairX-3.18*Math.sin(t*PI/2)
    pivot.rotation.z=portrait ? -t*PI/2 : 0
    pivot.position.z=t*1.19
    pivot.position.y=1.052+(portrait ? .385*t : 0)
    return {
      width:(portrait?height:width)*display.scale.x,
      height:(portrait?width:height)*display.scale.y
    }
  }
  return {targets,glass,adjustMonitor,assemble:stage.pose,tick(seconds){
    cat.userData.tick(seconds)
    gaming.tick(seconds)
  },daytime(isNight,mode='aurora') {
    bulbs(isNight)
    gaming.tint(mode,isNight)
    outside(isNight)
    lamp.intensity=isNight?2.62:.755
  }}
}
