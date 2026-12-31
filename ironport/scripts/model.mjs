import { mkdir, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { generate } from './headless.mjs'

const { data, report, screenshot } = await generate('scripts/model-entry.mjs')
const file = Buffer.from(data, 'base64')
assert.equal(file.toString('ascii', 0, 4), 'glTF')
assert.equal(file.readUInt32LE(4), 2)
assert.equal(file.readUInt32LE(8), file.length)
await mkdir('delivery', { recursive: true })
await writeFile('delivery/Aster-01.glb', file)
if (screenshot) {
  await mkdir('.qa', { recursive: true })
  await writeFile('.qa/glb-render.png', Buffer.from(screenshot, 'base64'))
}
console.log('Verified delivery/Aster-01.glb', { ...report, bytes: file.length })
