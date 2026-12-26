import {group,batch} from './model.js'
import {partPose} from './motion.js'

// Each layer keeps the original world coordinates of its builder, but animates
// about a local support point (floor, desktop, shelf). Batch within layers only.
export function createEntrance(parent){
  const parts=[]
  function add(name,pivot,start,span,lift){
    const [x,y,z]=pivot
    const root=group(parent,x,y,z)
    root.name=name
    const content=group(root,-x,-y,-z)
    parts.push({root,content,y,start,span,lift})
    return content
  }
  function prepare(){
    for(const {content} of parts){
      batch(content)
      // Keep the shader light count constant as layers become visible.
      const lights=[]
      content.traverse(node=>{ if(node.isLight) lights.push(node) })
      for(const light of lights) parent.attach(light)
    }
  }
  function pose(fraction){
    for(const {root,y,start,span,lift} of parts){
      const {visible,scale,dy}=partPose(fraction,start,span,lift)
      root.visible=visible
      root.scale.setScalar(scale)
      root.position.y=y+dy
    }
  }
  return {add,prepare,pose}
}
