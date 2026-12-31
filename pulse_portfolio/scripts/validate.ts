// Node 24 runs this TypeScript file directly. Keep data.ts free of DOM imports.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { profile, projects, gallery, services, steps, skills, experience, education, tools } from '../src/data.ts'

const problems: string[] = []
const files = new Set<string>()

function unique(label: string, values: readonly (string | number)[]) {
  const seen = new Set()
  for (const value of values) {
    if (!String(value).trim()) problems.push(label + ' is empty')
    if (seen.has(value)) problems.push('Duplicate ' + label + ' “' + value + '”')
    seen.add(value)
  }
}

function asset(url: string) {
  if (files.has(url)) return
  files.add(url)
  // A case-insensitive Windows lookup can hide a production 404 on Linux.
  const parts = url.split('/')
  if (parts.shift() !== '' || parts.some(p => !p || p === '..' || p === '.' || p.includes('\\'))) {
    problems.push('Expected a root-relative public path, got ' + url)
    return
  }
  let path = 'public'
  for (const part of parts) {
    if (!statSync(path).isDirectory() || !readdirSync(path).includes(part)) {
      problems.push('Missing file or wrong capitalization: public' + url)
      return
    }
    path = join(path, part)
  }
  const stat = statSync(path)
  if (!stat.isFile() || !stat.size) problems.push('Expected a nonempty file: ' + path)
  else if (url === profile.resume && readFileSync(path).subarray(0, 5).toString() !== '%PDF-') {
    problems.push('The résumé must be a PDF: ' + path)
  }
}

function external(label: string, value: string) {
  if (!URL.canParse(value) || new URL(value).protocol !== 'https:') {
    problems.push(label + ' needs an absolute HTTPS link')
  }
}

for (const [key, value] of Object.entries(profile)) {
  if (typeof value === 'string' && !value.trim()) problems.push('Empty profile field: ' + key)
}
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(profile.email)) problems.push('Invalid profile.email')
try {
  new Intl.DateTimeFormat('en', { timeZone: profile.timeZone })
} catch {
  problems.push('Unknown profile.timeZone: ' + profile.timeZone)
}

unique('social network', profile.links.map(link => link.name))
for (const link of profile.links) external(link.name, link.url)
for (const url of [profile.resume, profile.portrait, profile.tvPhoto]) asset(url)

unique('public project ID', projects.map(p => p.id))
unique('work title', projects.map(p => p.title))
for (const item of projects) {
  if (!Number.isSafeInteger(item.id) || item.id < 1) problems.push('Invalid project ID for ' + item.title)
  asset(item.image)
  if (item.url) external(item.title, item.url)
  unique(item.title + ' workflow step', item.workflow.map(([label]) => label))
  unique(item.title + ' tool', item.tech)
}
for (const [, image] of [...gallery, ...services]) asset(image)
for (const [name, entries] of Object.entries({ gallery, services, steps, skills })) {
  unique(name + ' label', entries.map(([label]) => label))
}
// Two roles at the same company or concurrent degrees are valid.
unique('timeline entry', [...experience, ...education].map(([date, role, place]) => [date, role, place].join('|')))
unique('tool', tools)

// Check static root-relative media references in markup, CSS, and the icon sheet.
for (const path of ['index.html', 'src/Icon.tsx', ...readdirSync('src').filter(f => f.endsWith('.css')).map(f => 'src/' + f)]) {
  const source = readFileSync(path, 'utf8')
  for (const [, url] of source.matchAll(/(?:url\(\s*|href=|src=)["']?(\/[^"'\)\s]+\.(?:png|webp|svg|pdf))/g)) asset(url)
}
if (problems.length) {
  console.error('Fix these issues before building:\n- ' + problems.join('\n- '))
  process.exitCode = 1
} else {
  console.log('Verified', projects.length, 'work entries and', files.size, 'referenced public files.')
}
