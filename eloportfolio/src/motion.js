// The timeline is normalized so that skipping, replaying and slow frames all
// converge to the exact same model transforms.
export const clamp01 = t => Math.min(1, Math.max(0,t))
export const smooth = t => { t=clamp01(t); return t*t*t*(10+t*(6*t-15)) }
export const blend = (a,b,t) => t<=0?a:t>=1?b:a+(b-a)*t

export const overview = Object.freeze({az:.68,el:.484,zoom:1,x:0,y:0,z:0,aim:0})
export const shots = {
  books:    [.416,.271,4.77, -1.155,.641,2.506],
  bottles:  [.586,.354,6.37, -1.155,.986,2.506],
  lab:      [.244,.521,5.18, 2.206,.857,-.439],
  projects: [.22,.275,2.41, -.095,2.458,-2.276],
  about:    [.223,.18,3.22, 1.708,3.62,-2.867],
  contact:  [.61,.636,3.65, 1.555,1.704,-1.539],
  rgb:      [.705,.378,2.88, 2.452,2.231,-2.025],
  music:    [.416,.42,3.12, -1.832,1.97,-2.098],
  lamp:     [.391,.333,2.77, -2.088,2.352,-2.303],
  piano:    [1.529,.931,2.53, -2.811,1.302,.361],
  cat:      [.65,.479,3.49, 1.957,.67,1.265]
}
export function destination(key) {
  const [az,el,zoom,x,y,z]=shots[key]
  return {az,el,zoom,x,y,z,aim:1}
}
export function interpolate(from,to,t,track=false) {
  const v={}
  for(const k of Object.keys(overview)) v[k]=blend(from[k],to[k],t)
  // Keep a small subject moving toward the center during a deep zoom.
  // Interpolating the world position alone can push it out of the frame.
  if(track && t>0 && t<1){
    const weight=t*to.zoom/v.zoom
    for(const k of ['x','y','z','aim']) v[k]=blend(from[k],to[k],weight)
  }
  return v
}
export function openingPose(t,end=overview) {
  const v=interpolate({...overview,az:1.12,el:.815,zoom:.78},end,smooth(t/.94))
  v.zoom+=.064*Math.sin(Math.PI*clamp01(t/.86))**2
  return v
}

export function partPose(time,start,span,lift) {
  const t=clamp01((time-start)/span)
  if(t<=0) return {visible:false, scale:.001,dy:lift}
  if(t>=1) return {visible:true,scale:1,dy:0}
  // A short recoil after contact. The object never penetrates its support.
  const arrive=clamp01(t/.73)
  const bounce=Math.sin(Math.PI*clamp01((t-.73)/.27))
  return {
    visible:true,
    scale: .001+.999*smooth(t/.78)+.033*bounce,
    dy: lift*(1-smooth(arrive)) + Math.abs(lift)*.045*bounce
  }
}
