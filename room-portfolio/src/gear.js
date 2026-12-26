import * as T from 'three'
import { box,cyl,ball,bend,put,bar,PI,shade,group,hoop,picture } from './model.js'
import {makeTower} from './tower.js'
import {headsetStand,gamingChair} from './gamer-seat.js'
import {paint,shadeMap} from './paint.js'

const white='#ffefea', rose='#eb9eb5', gum='#ba7391', dark='#423656'
export const schemes={
  aurora:['#30eeff','#ae64ff','#ff51cb'],
  peach:['#ff477e','#fe773a','#ffd952'],
  ice:['#3666ff','#26dfff','#46ffbb'],
  off:['#554e6b','#554e6b','#554e6b']
}

export function piano(p,targets){
  const keys=group(p,-2.884,.006,.374,PI/2)
  shade(keys,0,.01,0,3.65,1.23)
  for(const x of [-1.17,1.17]){
    for(const y of [.079,1.066]) box(keys,white,x,y,0,.143,.121,.883,.035)
    for(const z of [-.187,.187]) bar(keys,white,[x,.089,z],[-x,1.051,z],.063)
  }
  cyl(keys,gum,0,.58,0,.111,.561).rotation.x=PI/2
  box(keys,gum,0,1.091,0,3.452,.157,.92,.059)
  box(keys,rose,0,1.208,0,3.491,.207,.947,.064)
  box(keys,white,0,1.315,-.267,3.364,.071,.335,.032)
  for(const side of [-1,1]){
    for(let j=0; j<7; j++) box(keys,gum,side*(1.46-j*.065),1.355,-.255,.027,.011,.149)
    box(keys,white,side*1.669,1.285,.193,.103,.141,.538,.022)
  }
  box(keys,dark,0,1.357,-.261,.417,.011,.16)
  box(keys,'#60dfe1',0,1.37,-.261,.309,.01,.081)
  for(let i=0;i<5;i++) cyl(keys,i%2?rose:'#889acd',-.36-.115*i,1.37,-.258,.041,.06)
  for(let i=0;i<22;i++){
    const x=(i-10.5)*.145
    box(keys,'#fff9ed',x,1.307,.192,.138,.108,.537,.013)
    const black=[0,1,3,4,5].includes(i%7) && i!==21
    if(black) box(keys,dark,x+.071,1.374,.073,.085,.103,.318,.014)
    // Hit areas extend over the front edge for small screens.
    const hit=box(keys,white,x,1.304,.153,.145,.323,.71)
    hit.visible=hit.castShadow=false
    const highlight=box(keys,new T.MeshBasicMaterial({color:0xff95c8}),x,1.367,.342,.132,.016,.216,.006)
    highlight.visible=highlight.castShadow=false
    hit.userData={key:'key-'+i,highlight}
    targets.push(hit)
  }
  // Sheet music, with a little heart on the binding.
  const notes=group(keys,.17,1.349,-.131)
  notes.rotation.x=-.109
  for(const side of [-1,1]){
    const score=group(notes,0,0,0,-.122*side)
    box(score,white,side*.232,.265,0,.469,.53,.028,.012)
    for(let j=0;j<7;j++) box(score,'#ae91a4',side*.235,.115+j*.051,.019,.381,.009,.006)
    for(let j=0;j<5;j++) ball(score,dark,side*(.092+j*.072),.166+(j*13%5)*.05,.025,.018)
  }
  const stool=group(p,-1.836,.008,.343,-.154)
  shade(stool,0,.011,0,.94,1.34)
  for(const x of [-.211,.211]) for(const z of [-.419,.419]) bar(stool,'#c88b6a',[x,.015,z],[x*.8,.603,z*.85],.049)
  box(stool,gum,0,.556,0,.586,.106,1.128,.052)
  box(stool,rose,0,.651,0,.622,.193,1.163,.095)
  for(let i=-1;i<=1;i++) ball(stool,white,0,.747,i*.33,.033,.012,.033)
}

function rgbSurfaces(scene) {
  const colors=[0,1,2].map(()=>new T.MeshBasicMaterial({color:0xffffff}))
  const glows=[]
  const pixel=(x,y,z,w,h,d,c)=>{
    const line=box(scene,colors[c],x,y,z,w,h,d)
    line.castShadow=false
  }
  const tex=shadeMap()
  function wash(x,y,z,w,h,i,axis=0,opacity=.55){
    const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
    const light=put(scene,new T.Mesh(new T.PlaneGeometry(w,h),mat),x,y,z)
    light.rotation.x=axis
    glows.push({mat,i,opacity})
  }
  // Diffuse indirect color on the wall and the floor, plus a line at the lip.
  for(let i=0;i<3;i++){
    wash(-1.64+i*1.83,2.355,-2.95,3.73,2.79,i,0,.36)
    wash(-1.64+i*1.83,.073,-1.284,3.31,2.06,i,-PI/2,.48)
    pixel(-1.79+i*1.914,1.343,-1.073,1.922,.03,.022,i)
    pixel(-.912+i*.88,1.48,-1.212,.89,.016,.031,i)
    pixel(-.428+i*.48,1.564,-1.532,.48,.01,.44,i)
    pixel(-.7+i*.718,3.27,-2.31,.72,.026,.042,i)
  }
  const bloom=put(scene,new T.PointLight(0xe65aff,1.1,2.83,1.5),2.3,1.94,-1.012)
  const deskGlow=put(scene,new T.PointLight(0x7445ff,1.31,3.3,1.4),-.249,1.97,-1.91)
  return (mode,night)=>{
    const ramp=schemes[mode]||schemes.aurora
    colors.forEach((mat,i)=>mat.color.set(ramp[i]))
    for (const {mat,i,opacity} of glows){
      mat.color.set(ramp[i])
      mat.opacity=mode==='off'?0:opacity*(night?1:.56)
    }
    bloom.color.set(ramp[2])
    deskGlow.color.set(ramp[0])
    bloom.intensity=mode==='off'?0:night?1.36:.53
    deskGlow.intensity=mode==='off'?0:night?1.07:.29
  }
}
export function gamingSetup(scene,p,seat) {
  const chair=put(seat,gamingChair(),-.269,.065,.37)
  chair.rotation.y=.246
  const cans=put(p,headsetStand(),-1.825,1.466,-2.101)
  cans.rotation.y=-.18
  const pc=put(scene,makeTower(),2.497,1.466,-2.072)
  pc.scale.setScalar(1.084)
  shade(p,2.51,1.469,-2.05,1.671,1.71)
  for(const x of [-1.491,1.268]){
    const amp=group(p,x,1.461,-2.396,x<0?.14:-.14)
    box(amp,'#ffe6ee',0,.291,0,.314,.573,.327,.041)
    for(const y of [.194,.411]){
      const r=y>.3?.074:.114
      cyl(amp,dark,0,y,.17,r,.041).rotation.x=PI/2
      hoop(amp,'#f3a1bc',0,y,.198,r*.667,.015)
      ball(amp,'#716087',0,y,.201,r*.372,r*.372,r*.114)
    }
  }
  // Desk-mounted microphone and shock mount.
  const mic=group(p,-1.263,1.466,-1.423,-.15)
  cyl(mic,dark,0,.041,0,.088,.069)
  bar(mic,dark,[0,0,0],[-.378,.611,0],.026)
  bar(mic,dark,[-.378,.611,0],[.219,.765,-.017],.029)
  bend(mic,'#675982',[[.218,.724,0],[.126,.84,0],[-.425,.642,0],[-.165,.223,0],[0,.007,0]],.011)
  ball(mic,rose,-.378,.611,0,.059)
  const capsule=group(mic,.216,.641,0)
  capsule.rotation.z=-.51
  cyl(capsule,rose,0,0,0,.092,.249)
  ball(capsule,dark,0,-.129,0,.098,.114,.098)
  hoop(capsule,white,0,-.049,0,.107,.014).rotation.x=PI/2
  const led=rgbSurfaces(scene)
  return {tick:pc.userData.tick, tint:(mode,night)=>{led(mode,night);pc.userData.rgb(mode,night)}}
}

// Polaroids, pegboard and plush ornaments.
export function collectibles(p){
  const board=group(p,2.851,3.758,-2.895)
  box(board,'#cfabb8',0,0,0,1.174,1.126,.089,.035)
  box(board,'#ffe7db',0,0,.032,1.123,1.08,.067,.026)
  for(let i=-4;i<5;i++) for(let j=-4;j<5;j++) ball(board,'#bc8799',i*.116,j*.114,.064,.016,.016,.008)
  for(const s of [-1,1]){
    const clip=group(board,s*.251,s*.097,.085)
    clip.rotation.z=s*.198
    box(clip,white,0,0,0,.416,.55,.03)
    box(clip,s===1?'#e7a2ac':'#8db5cb',0,.035,.019,.364,.371,.021)
    ball(clip,'#ffeba1',-.082,.105,.038,.057,.057,.014)
    for(const k of [-1,1]) ball(clip,s===1?'#c06f76':'#608a91',k*.072,-.073,.044,.102,.074,.01)
    box(clip,'#fcaf81',0,.278,.053,.094,.13,.034)
  }
  const bun=group(p,-.629,3.739,-2.632)
  for(const s of [-1,1]){
    ball(bun,white,s*.092,.433,0,.065,.172,.061).rotation.z=-s*.21
    ball(bun,rose,s*.095,.45,.038,.04,.107,.035).rotation.z=-s*.21
    ball(bun,dark,s*.075,.209,.183,.02,.029,.022)
  }
  ball(bun,'#fff9ed',0,.193,0,.235,.212,.186)
  ball(bun,gum,0,.153,.183,.025,.021,.021)
  const boba=group(p,-.117,3.738,-2.653)
  cyl(boba,'#c28564',0,.194,0,.139,.367,.103)
  cyl(boba,'#ffefda',0,.39,0,.16,.066)
  cyl(boba,rose,0,.469,0,.027,.171).rotation.z=.164
  for(let i=0;i<7;i++) ball(boba,dark,Math.sin(i*1.15)*.107,.045+i%2*.057,Math.cos(i*1.15)*.107,.03)
}
