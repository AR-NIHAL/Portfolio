import { zipSync, unzipSync } from 'fflate'
import { mkdir, readdir, readFile, writeFile, stat } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { join } from 'node:path'

await mkdir('delivery', { recursive: true })
const list = async dir => (await readdir(dir, { recursive: true, withFileTypes: true }))
  .filter(e => e.isFile()).map(e => join(e.parentPath, e.name))

async function archive(name, filenames, prefix) {
  const files = {}
  for (const file of filenames.sort()) {
    const path = file.replaceAll('\\', '/').replace(/^\.\//, '').replace(prefix, '')
    assert.ok(!/\.\.|^\/|:/.test(path))
    files[path] = new Uint8Array(await readFile(file))
  }
  const data = zipSync(files, { level: 7 })
  const check = unzipSync(data)
  assert.ok(check['index.html'])
  assert.deepEqual(Object.keys(files), Object.keys(check))
  for (const key of Object.keys(files)) assert.ok(Buffer.from(files[key]).equals(Buffer.from(check[key])), key)
  await writeFile('delivery/' + name, data)
  console.log(name, Object.keys(files).length, 'files,', data.byteLength, 'bytes, round trip verified')
}

const source = [
  'package.json', 'package-lock.json', 'vite.config.ts', 'tsconfig.json', '.gitignore', 'index.html',
  'PLAN.md', 'README.md', ...await list('docs'), ...await list('public'), ...await list('src'),
  ...await list('scripts'), ...await list('tests'),
]
await archive('Nihal-Source.zip', source, /^$/)
const deploy = await list('dist')
assert.ok((await stat('dist/index.html')).size > 100)
await archive('Nihal-Deploy.zip', deploy, /^dist\//)
