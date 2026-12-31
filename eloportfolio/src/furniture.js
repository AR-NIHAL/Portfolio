import {group,box,ball,cyl,bend,bar,hoop,PI,shade,put} from './model.js'
import {hangingVine} from './plants.js'
const ink='#48344f', wood='#c79278', honey='#eec092', linen='#ffefd9'
export function books(p,x,y,z,count,scale=1){
  const shelf=group(p,x,y,z)
  shelf.scale.setScalar(scale)
  const palette=['#c96945','#dfae55','#f9dfac','#508786','#3d5163','#f29054','#f6eee0']
  for(let i=0; i<count; i++){
    const h=.47+(i*13%19)*.012
    const book=group(shelf,i*.135,h/2,0)
    if(i===count-1){book.rotation.z=-.23;book.position.x+=.09}
    box(book,palette[i%palette.length],0,0,0,.13,h,.34,.014)
    for(const a of [h*.26,-h*.3]) box(book,'#ffe1ae',0,a,.171,.104,.018,.007)
  }
}
export function shelves(p) {
  // Floating shelf with trailing pothos, books and a clock.
  box(p,honey,-.81,3.67,-2.69,3.93,.13,.58,.035)
  for(const x of [-2.3,.75]) bar(p,wood,[x,3.33,-2.95],[x,3.64,-2.5],.045)
  put(p,hangingVine(),-2.48,3.74,-2.57)
  books(p,-1.936,3.74,-2.66,6,.923)
  const clock=group(p,.46,4.105,-2.615,.1)
  box(clock,wood,0,-.325,0,.59,.075,.25,.02)
  cyl(clock,'#477263',0,0,0,.36,.19).rotation.x=PI/2
  cyl(clock,linen,0,0,.098,.298,.026).rotation.x=PI/2
  for(let i=0;i<12;i++) ball(clock,wood,.251*Math.sin(i*PI/6),.251*Math.cos(i*PI/6),.12,.014)
  bar(clock,ink,[0,0,.122],[.135,.07,.122],.014)
  bar(clock,ink,[0,0,.123],[-.113,.158,.123],.013)
  ball(clock,'#d46c41',0,0,.134,.034)
}
export function desk(p) {
  shade(p,0,.013,-1.94,5.87,2.85,.45)
  box(p,'#c88c80',.13,1.31,-1.965,5.826,.13,1.68,.049)
  box(p,'#f3caa3',.13,1.397,-1.965,5.943,.123,1.77,.04)
  for(const z of [-2.64,-1.31]){
    bar(p,wood,[-2.542,.05,z],[-2.45,1.3,z],.082,.122)
    cyl(p,ink,-2.542,.041,z,.115,.08)
    shade(p,-2.542,.019,z,.6,.58,.54)
  }
  box(p,wood,-2.5,.39,-1.97,.12,.126,1.4,.018)
  box(p,'#bd8796',2.293,.671,-1.96,1.11,1.207,1.395,.047)
  shade(p,2.29,.017,-1.95,1.85,2.66,.51)
  for(let j=0;j<3;j++){
    const y=.308+.362*j
    box(p,'#f7d1dc',2.289,y,-1.249,1.06,.34,.085,.035)
    box(p,wood,2.289,y+.035,-1.18,.28,.049,.068,.022)
  }
  box(p,'#8672ad',-.03,1.475,-1.74,2.67,.026,1.01,.011)
  box(p,'#4b3856',-.02,1.521,-1.53,1.44,.084,.46,.032)
  for(let row=0;row<4;row++) for(let col=0;col<14;col++){
    if(row===3&&col>2&&col<10) continue
    box(p,row===0&&col===0?'#915bea':col===13||row===0?'#ffaacf':'#fff7f9',-.622+.093*col,1.591,-1.679+row*.099,.083,.053,.087,.013)
  }
  box(p,'#fffbf3',-.06,1.591,-1.38,.645,.053,.087,.013)
  ball(p,'#fff3dc',.931,1.549,-1.6,.129,.089,.191)
  box(p,'#ba9b83',.931,1.633,-1.638,.025,.011,.055)
  const cup= group(p,-2.257,1.462,-1.417,.1)
  shade(cup,0,.008,0,.76,.67,.55)
  cyl(cup,linen,0,.188,0,.188,.367,.151)
  cyl(cup,'#533227',0,.371,0,.157,.013)
  hoop(cup,'#fff3d4',-.168,.21,0,.11,.032)
  ball(cup,'#da744c',0,.19,.174,.052,.055,.014)
}
export function phone(parent) {
  const p=group(parent,1.562,1.462,-1.628,-.143)
  p.scale.setScalar(.85)
  shade(p,0,.007,0,1.3,1.05,.62)
  const orange='#f97c99'
  box(p,'#93402b',0,.059,0,.865,.117,.713,.055)
  box(p,orange,0,.19,0,.845,.262,.69,.085)
  const dial=group(p,0,.292,.068)
  dial.rotation.x=.226
  box(dial,orange,0,-.009,0,.793,.13,.575,.065)
  cyl(dial,'#fff0be',0,.071,.035,.201,.036)
  for(let j=0;j<10;j++) cyl(dial,'#572c21',Math.sin(j*.592)*.146,.093,.035+Math.cos(j*.592)*.146,.025,.014,undefined,12)
  cyl(dial,orange,0,.093,.035,.088,.02)
  const handle='#d73d6a'
  for(const x of [-.33,.33]){
    cyl(p,handle,x,.443,-.19,.117,.214,.159)
    ball(p,handle,x,.537,-.19,.133,.105,.127)
  }
  bend(p,handle,[[-.355,.515,-.19],[-.261,.586,-.19],[0,.598,-.19],[.261,.586,-.19],[.355,.515,-.19]],.088)
  bend(p,ink,[[.401,.54,-.19],[.546,.4,-.134],[.524,.091,.021],[.397,.134,.049]],.02)
  return p
}
