import { readFile, writeFile } from 'node:fs/promises'

const packages = ['react', 'react-dom', 'scheduler', 'three', 'fflate', '@fontsource-variable/inter', '@fontsource/ibm-plex-mono']
const credits = ['Third-party licenses for the Nihal portfolio']
for (const pkg of packages) {
  const dir = './node_modules/' + pkg
  const info = JSON.parse(await readFile(dir + '/package.json', 'utf8'))
  const license = (await readFile(dir + '/LICENSE', 'utf8')).trim()
  credits.push(info.name + ' ' + info.version + '\n' + license)
}
await writeFile('public/THIRD-PARTY.txt', credits.join('\n\n\n') + '\n')
