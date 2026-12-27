import { CanvasTexture, SRGBColorSpace } from 'three'

type Draw = CanvasRenderingContext2D

function random(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296
}

export function paint(w: number, h: number, draw: (c: Draw) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  return map
}

export function pool(c: Draw, x: number, y: number, w: number, h: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0,7) + '00')
  c.fillStyle = g
  c.fillRect(-1,-1,2,2)
  c.restore()
}

export function softLight() {
  return paint(128,128,c => pool(c,64,64,64,64,'#ffffff'))
}

// Layer long grain fibers with gently curved growth rings, plank seams and pores.
export function grain(floor=false) {
  return paint(1024,512,c=>{
    const rand=random(73)
    const data=c.createImageData(1024,512)
    const bands=Array.from({length:1536},()=>rand()-.5)
    const hue=floor?[89,83,79]:[150,86,49]
    for(let y=0;y<512;y++){
      const row=Math.floor(y/(floor?48:128))
      const plank=bands[row]*.27
      const u=y+row*42
      for(let x=0;x<1024;x++){
        const t=x*.009+row*11
        const knot=11*Math.exp(-(((x-(240+row*389%711))/90)**2+((y%128-50)/20)**2))
        const offset=1.61*Math.sin(t*.6+u*.04)+.72*Math.sin(t*.31+u*.12)+.17*Math.cos(t+u*.06)+knot
        const grain=u+offset
        const f=Math.sin(grain*.91+.8*Math.sin(grain*.3))
        const n=1+plank+.15*bands[Math.floor(grain+32)]+.08*f+.048*Math.sin(grain*3)
          -.095*Math.max(0,f)**6+(rand()-.5)*.16
        const k=(x+y*1024)*4
        for(let j=0;j<3;j++)data.data[k+j]=hue[j]*n
        data.data[k+3]=255
      }
    }
    c.putImageData(data,0,0)
    for(let i=0;i<1900;i++) {
      c.fillStyle=rand()<.5?'#ffdbac19':'#34150633'
      c.fillRect(rand()*1100-76,rand()*512,rand()*85,.8)
    }
    if(floor) for(let i=0;i<512;i+=48) {
      const p=Math.floor(rand()*685+153)
      c.fillStyle='#100f11ae'
      c.fillRect(0,i,1024,1.9)
      c.fillRect(p,i,2.5,48)
      c.fillStyle='#ffd2b63b'
      c.fillRect(0,i+2,1024,.9)
    }
  })
}

export function wall() {
  return paint(1024,650,c=>{
    const rand=random(135)
    c.fillStyle='#56595a'
    c.fillRect(0,0,1024,650)
    for(let i=0;i<190;i++)pool(c,rand()*1024,rand()*650,30+rand()*80,rand()*58,rand()>.5?'#10171b11':'#dec7b214')
    const image=c.getImageData(0,0,1024,650)
    for(let i=0;i<image.data.length;i+=4){
      const value=(rand()+rand()-1)*19
      for(let j=0;j<3;j++)image.data[i+j]+=value
    }
    c.putImageData(image,0,0)
    for(let x=0;x<1024;x+=204){
      c.fillStyle='#1517187f';c.fillRect(x,0,2,650)
      c.fillStyle='#ffffff2e';c.fillRect(x+2,0,1.5,650)
      for(const y of [32,292,332,617]) for(const a of [x+19,x+184]){
        c.fillStyle='#171c1f99'
        c.beginPath();c.arc(a,y,3.5,0,Math.PI*2);c.fill()
      }
    }
    const g=c.createLinearGradient(0,454,0,650)
    g.addColorStop(0,'#020b1200');g.addColorStop(1,'#020509be')
    c.fillStyle=g;c.fillRect(0,454,1024,196)
  })
}

export function mousePad() {
  return paint(1024,334,c=>{
    const rand=random(24)
    c.fillStyle='#19232a';c.fillRect(0,0,1024,334)
    for(let row=0;row<85;row++){
      c.beginPath()
      for(let x=0;x<1030;x+=3) {
        const y=255-5*row+56*Math.sin(x*.012+row*.02)+35*Math.cos(x*.02+row*.05)+x*.12
        c.lineTo(x,y)
      }
      c.strokeStyle=row%8?'#2e627749':'#4e899a70'
      c.lineWidth=row%8?1:2
      c.stroke()
    }
    c.fillStyle='#afc4c8'
    c.font='bold 13px monospace'
    c.fillText('N / 01',950,302)
    c.lineWidth=3;c.strokeStyle='#6495a5'
    c.setLineDash([4,3]);c.strokeRect(7,7,1010,320)
    for(let i=0;i<32000;i++){
      c.fillStyle=rand()<.45?'#ffffff21':'#00000052'
      c.fillRect(rand()*1024,rand()*334,1,1)
    }
  })
}

export function print() {
  return paint(340,420,c=>{
    const rand=random(141)
    c.fillStyle='#cfb996'
    c.fillRect(0,0,340,420)
    c.fillStyle='#c65c28'
    c.beginPath();c.arc(200,146,90,0,Math.PI*2);c.fill()
    for(let i=0;i<5;i++){
      c.fillStyle=['#806b56','#435257','#253539','#1c2528','#13191c'][i]
      c.beginPath();c.moveTo(0,420)
      for(let x=0;x<=340;x+=2) c.lineTo(x,210+i*41+37*Math.sin(i*4+x*.022)+11*Math.cos(x*.045+i*7)+rand()*6)
      c.lineTo(340,420);c.fill()
    }
    c.fillStyle='#e5c9a4';c.font='bold 14px monospace';c.fillText('H O R I Z O N   /   01',68,397)
  })
}

export function monitor(code=false) {
  return paint(code?480:1024,560,c=>{
    const rand=random(320)
    c.fillStyle='#06121c'
    c.fillRect(0,0,1024,560)
    pool(c,502,299,488,270,'#065574a0')
    c.fillStyle='#14323f'
    c.fillRect(0,0,1024,45)
    for(let i=0;i<3;i++) {
      c.fillStyle=['#ff9c52','#ffe3ae','#47ece6'][i]
      c.beginPath()
      c.arc(23+i*18,23,5,0,Math.PI*2)
      c.fill()
    }
    c.fillStyle='#bcf5ff'
    c.font='bold 15px monospace'
    c.fillText(code?'train.py':'NEURAL NETWORK    •    INFERENCE',106,29)
    if (code) {
      const lines=[
        'import numpy as np','from numpy.linalg import norm','from dataset import load_points',
        '','data = load_points()','labels = data.classes','X = data.coordinates',
        '','def predict(point, k=3):','    # Find nearest samples','    delta = X - point','    dist = norm(delta, axis=1)',
        '    ids = np.argsort(dist)[:k]','    votes = labels[ids]','    return np.bincount(votes).argmax()','',
        'for point in data.test:', '    result = predict(point)', '    print(result)', '', '> Model ready', '> 17 samples loaded'
      ]
      c.font='bold 17px monospace'
      lines.forEach((line,i)=>{
        const y=78+i*20
        c.fillStyle='#588095';c.fillText(String(i+1),11,y)
        let x=52
        for(const token of line.split(/( +|[.,:()=])/)){
          c.fillStyle=/^(import|from|as|def|return|in|for)$/.test(token)?'#ffad63':
            line.includes('#')?'#7ba0ae':token==='predict'||line[0]==='>'?'#55f6da':
            /^[A-Za-z]/.test(token)?'#c9ebf8':'#7dcfe9'
          c.fillText(token,x,y)
          x+=c.measureText(token).width
        }
      })
      c.fillStyle='#195064';c.fillRect(0,527,480,33)
      c.fillStyle='#b4e7ef';c.font='13px monospace';c.fillText('main      0 errors                           Python',16,548)
      return
    }
    c.strokeStyle='#4794a521'
    c.lineWidth=1
    for(let x=0;x<1024;x+=32) c.strokeRect(x,48,32,512)
    for(let y=48;y<560;y+=32) c.strokeRect(0,y,1024,32)
    const layers=[3,5,7,7,5,3].map((n,i)=>Array.from({length:n},(_,j)=>[120+i*154,272+(j-(n-1)/2)*59]))
    for(let i=0;i<layers.length;i++) {
      const pts=layers[i]
      if(i) for(const [x,y] of pts) for (const [x0,y0] of layers[i-1]){
        c.strokeStyle=rand()>.74?'#9dfbffda':'#26baff6b'
        c.lineWidth=rand()*2.4+1
        c.beginPath()
        c.moveTo(x0,y0)
        c.lineTo(x,y)
        c.stroke()
      }
    }
    layers.forEach((pts,i)=>pts.forEach(([x,y])=>{
      const accent=i===5 || (i===0 && y===272)
      pool(c,x,y,38,38,accent?'#ffae2bca':'#00e5ffee')
      c.fillStyle=accent?'#ffbe62':'#96fcff'
      c.beginPath()
      c.arc(x,y,10,0,Math.PI*2)
      c.fill()
    }))
    c.fillStyle='#74faff'
    c.fillRect(35,515,11,11)
    c.fillText('SIGNAL PREVIEW',59,526)
    for(let i=0;i<95;i++) {
      c.fillStyle='#215260'
      c.fillRect(384+i*6.2,515,4,10)
    }
  })
}

export function logo() {
  return paint(256,240,c=>{
    c.scale(6,6)
    c.fillStyle='#ffe0a1'
    c.shadowColor='#ff7419'
    c.shadowBlur=22
    const n=new Path2D('M0 36 9 4h7l11 19 5-19h9l-9 32h-7L14 17 9 36z')
    c.fill(n)
    c.fill(n)
  })
}
