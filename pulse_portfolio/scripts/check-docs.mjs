// Check local Markdown links and documented npm script names without network access.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'

const root = process.cwd()
const manifest = JSON.parse(readFileSync('package.json', 'utf8'))
const files = ['README.md', 'AGENTS.md', 'PLAN.md', 'ASSETS.md',
  ...readdirSync('docs', { recursive: true }).filter(name => name.endsWith('.md')).map(name => 'docs/' + name)]
let links = 0
function problem(file, detail) {
  console.error(file + ': ' + detail)
  process.exitCode = 1
}
for (const file of files) {
  const text = readFileSync(file, 'utf8')
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue
    const path = resolve(dirname(file), decodeURIComponent(target.split('#')[0]))
    const rel = relative(root, path)
    if (!path.startsWith(root + sep) || !existsSync(path)) {
      problem(file, 'missing or nonportable link ' + target)
      continue
    }
    let parent = root
    for (const part of rel.split(sep)) {
      if (!readdirSync(parent).includes(part)) problem(file, 'check filename case for ' + target)
      parent = resolve(parent, part)
    }
    links++
  }
  for (const [, command] of text.matchAll(/\bnpm(?:\.cmd)? run ([\w:-]+)/g)) {
    if (!Object.hasOwn(manifest.scripts, command)) problem(file, 'unknown command ' + command)
  }
}
if (!process.exitCode) console.log('Checked', files.length, 'Markdown files and', links, 'local links.')
