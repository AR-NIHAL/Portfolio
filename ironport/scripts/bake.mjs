import { writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { zlibSync } from 'fflate'
import { generate } from './headless.mjs'

const { brightness, levels, min, max } = await generate('scripts/bake-entry.mjs')
assert.deepEqual(levels, [256, 128, 64, 32, 16, 8])
assert.ok(min >= 0 && max > 1 && max <= 256)
const data = Uint8Array.from(brightness, v =>
  Math.max(0, Math.min(255, Math.round((Math.log2(v + 1 / 64) + 6) * 255 / 14))))
const packed = zlibSync(data, { level: 9 })
await writeFile('src/scene/studio.b64', Buffer.from(packed).toString('base64'))
console.log({ min, max, levels, pixels: data.length, bytes: packed.byteLength })
