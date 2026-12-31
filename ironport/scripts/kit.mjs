import { readFile, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { zipSync, unzipSync, strToU8 } from 'fflate'

const read = async name => new Uint8Array(await readFile('delivery/' + name))
const contents = {}
const source = unzipSync(await read('Nihal-Source.zip'))
for (const [entry, bytes] of Object.entries(source)) {
  assert.ok(!entry.startsWith('/') && !entry.includes('..') && !entry.includes(':'))
  contents['Source/' + entry] = bytes
}
assert.ok(contents['Source/README.md'] && contents['Source/package-lock.json'])
for (const name of ['Nihal-Portfolio.html', 'Nihal-Portfolio.webm', 'Aster-01.glb', 'Nihal-Deploy.zip']) {
  contents[name] = await read(name)
  assert.ok(contents[name].byteLength > 100000, name + ' is incomplete')
}
contents['START-HERE.txt'] = strToU8(`NIHAL   /   SOFTWARE ENGINEER
Interactive portfolio

Extract this folder first.

Open Nihal-Portfolio.html in a desktop browser to explore immediately.
Scroll down and back up, choose Inspect suit, or open any of the three demos.
Sound is optional. The button beside it controls motion.

Nihal-Portfolio.webm is a silent 20-second walkthrough.
Aster-01.glb contains the animated helmeted pilot for a 3D editor or viewer.

To edit the site, open Source/README.md. Source/PLAN.md contains the project
plan. The verification report and artwork prompts are in Source/docs.
Use Node.js 22.18 or newer and run npm ci followed by npm run dev in Source.

To publish, extract only Nihal-Deploy.zip to the public directory of a
static host. It includes the generated portrait and public contact email.
The original portrait upload is excluded. Review the project descriptions
and profile copy before publishing. No public deployment was made.
`)
const archive = zipSync(contents, { level:6 })
const recovered = unzipSync(archive)
assert.equal(Object.keys(contents).length,Object.keys(recovered).length)
for (const [entry,bytes] of Object.entries(contents)) {
  assert.ok(Buffer.from(recovered[entry]).equals(Buffer.from(bytes)),entry)
}
await writeFile('delivery/Nihal-Complete.zip',archive)
console.log('Nihal-Complete.zip',Object.keys(recovered).length,'files,',archive.byteLength,'bytes, round trip verified')
