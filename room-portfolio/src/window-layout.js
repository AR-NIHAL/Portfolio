// Keep normal bounds relative to the usable desktop. Maximizing never changes
// these bounds. Portrait and landscape each have their own saved arrangement.
const layouts={
  wide:{
    experience:[.166,.058,.75,.86],
    projects:[.157,.084,.761,.788],
    about:[.244,.147,.605,.743],
    contact:[.409,.286,.474,.604]
  },
  tall:{
    experience:[.045,.034,.91,.76],
    projects:[.046,.038,.908,.754],
    about:[.067,.078,.884,.717],
    contact:[.059,.128,.891,.653]
  }
}
export const orientation=({width,height})=>height>width?'tall':'wide'
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const minimum=({width,height})=>({
  width:Math.min(width,Math.max(196,Math.min(304,width*.68))),
  height:Math.min(height,Math.max(157,Math.min(214,height*.54)))
})

export function normalBounds(key,box,relative){
  const [x,y,w,h]=relative||layouts[orientation(box)][key]
  const min=minimum(box)
  const width=clamp(Math.round(w*box.width),Math.ceil(min.width),box.width)
  const height=clamp(Math.round(h*box.height),Math.ceil(min.height),box.height)
  return {
    left:clamp(Math.round(x*box.width),0,box.width-width),
    top:clamp(Math.round(y*box.height),0,box.height-height),
    width,height
  }
}
export const proportions=(rect,box)=>[
  rect.left/box.width,rect.top/box.height,rect.width/box.width,rect.height/box.height
]

export function adjust(rect,box,edge,dx,dy){
  let {left,top,width,height}=rect
  dx=Math.round(dx)
  dy=Math.round(dy)
  if(edge==='move'){
    left=clamp(left+dx,0,box.width-width)
    top=clamp(top+dy,0,box.height-height)
  }else{
    const min=minimum(box)
    const right=left+width,bottom=top+height
    if(edge.includes('w')){
      left=clamp(left+dx,0,right-Math.ceil(min.width))
      width=right-left
    }
    if(edge.includes('n')){
      top=clamp(top+dy,0,bottom-Math.ceil(min.height))
      height=bottom-top
    }
    if(edge.includes('e')) width=clamp(width+dx,Math.ceil(min.width),box.width-left)
    if(edge.includes('s')) height=clamp(height+dy,Math.ceil(min.height),box.height-top)
  }
  return {left,top,width,height}
}

// Stack only visible windows. "Show desktop" remembers exactly the previous
// stack, so an app minimized independently stays minimized on restore.
export function windowStack(){
  let order=[],shelved=[]
  const open=new Set()
  function focus(key){
    open.add(key)
    order=order.filter(id=>id!==key)
    order.push(key)
    shelved=[]
  }
  function minimize(key){
    order=order.filter(id=>id!==key)
    shelved=[]
  }
  function close(key){
    minimize(key)
    open.delete(key)
  }
  function toggleDesktop(){
    if(order.length) {shelved=order; order=[]}
    else {order=shelved;shelved=[]}
  }
  function state(key){
    if(!open.has(key)) return 'closed'
    if(!order.includes(key)) return 'minimized'
    return order.at(-1)===key?'active':'open'
  }
  return {focus,minimize,close,toggleDesktop,state,
    get current(){return order.at(-1)},
    get shelved(){return shelved.length>0},
    layer:key=>order.indexOf(key)+1}
}
