import { build } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'

// Reuse the same Vite entry but include the room, styles and assets for file://.
const { output } = await build({
  base: './',
  build: {
    write:false, assetsInlineLimit:32*1024*1024,
    cssCodeSplit:false, modulePreload:false,
    rollupOptions:{output:{inlineDynamicImports:true}}
  }
})
const html=output.find(f=>f.fileName==='index.html').source
const js=output.find(f=>f.type==='chunk').code
const css=output.find(f=>f.fileName.endsWith('.css')).source
const licenses=await Promise.all(['three','bricolage','nunito'].map(name=>readFile('licenses/'+name+'.txt','utf8')))
let offline=html
  .replace(/<script type="module"[^>]*><\/script>/g,'')
  .replace(/<link rel="stylesheet"[^>]*>/g,'')
  .replace('</head>',()=>'<style>'+css+'</style><script type="text/plain" id="licenses">'+licenses.join('\n')+'</script></head>')
  .replace('</body>',()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script></body>')
// SVG sprites with local fragment references can be emitted separately by
// Vite. Inline the emitted bytes even when the URL came from CSS, not HTML.
for(const asset of output) {
  if(asset.type==='asset' && asset.fileName.endsWith('.svg')){
    const uri='data:image/svg+xml;base64,'+Buffer.from(asset.source).toString('base64')
    offline=offline.replaceAll('./'+asset.fileName,uri)
  }
}
await writeFile(process.argv[2] || 'Room.html',offline)
