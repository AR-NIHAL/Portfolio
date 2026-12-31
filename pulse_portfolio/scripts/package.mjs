// Run from the project root. Neither archive needs a global ZIP program.
// --backup must also work when a source edit currently fails type checking.
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { zipSync, unzipSync } from 'fflate'

const sourceFiles = [
  '.gitignore', '.gitattributes', '.editorconfig', 'AGENTS.md', 'README.md', 'ASSETS.md', 'PLAN.md',
  'package.json', 'package-lock.json', 'index.html', 'vite.config.ts',
  'tsconfig.json', 'tsconfig.tools.json', 'playwright.config.ts',
  'playwright.build.config.ts', 'playwright.visual.config.ts',
]
const sourceFolders = ['src', 'scripts', 'public', 'tests', 'visual', 'docs']

function* filesIn(folder) {
  for (const file of readdirSync(folder, { withFileTypes: true })) {
    const path = folder + '/' + file.name
    if (file.name.startsWith('.') || file.isSymbolicLink()) {
      throw new Error('Review hidden file or link before packaging: ' + path)
    }
    if (file.isDirectory()) yield* filesIn(path)
    else if (file.isFile()) yield path
  }
}

function archive(name, files, prefix = '') {
  const entries = Object.create(null)
  for (const file of files) {
    const key = file.slice(prefix.length)
    if (!file.startsWith(prefix) || key.includes('\\') || key.startsWith('/')) throw new Error(file)
    const level = /\.(png|webp|webm|woff2|pdf)$/i.test(key) ? 0 : 6
    entries[key] = [readFileSync(file), { level }]
  }
  if (!entries['index.html']) throw new Error('Missing index.html')
  const bytes = zipSync(entries)
  const destination = 'delivery/' + name + '.zip'
  const temp = destination + '.tmp-' + process.pid
  writeFileSync(temp, bytes, { flag: 'wx' })
  // Check every byte on disk before replacing the last successful package.
  const extracted = unzipSync(readFileSync(temp))
  for (const key of Object.keys(entries)) {
    if (!extracted[key] || !entries[key][0].equals(extracted[key])) throw new Error('ZIP mismatch: ' + key)
  }
  renameSync(temp, destination)
  console.log('Verified', Object.keys(entries).length, 'files in', destination)
}

mkdirSync('delivery', { recursive: true })
const source = [...sourceFiles, ...sourceFolders.flatMap(folder => [...filesIn(folder)])]
if (process.argv.includes('--backup')) {
  const stamp = new Date().toISOString().replaceAll(':', '-')
  archive('source-' + stamp, source)
} else {
  archive('pulse-portfolio-source', source)
  archive('pulse-portfolio-static', filesIn('dist'), 'dist/')
}
