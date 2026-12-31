import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import ts from 'typescript'
import { profile } from './src/data.ts'

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// The browser can draw the real boot screen from the document response alone.
// Keep the controller and CSS as editable, type-checked project sources.
function initialScreen(): Plugin {
  let markup: { style: string; script: string } | undefined
  return {
    name: 'pulse-initial-screen',
    transformIndexHtml(html) {
      if (!markup) {
        const poster = readFileSync('src/preview.webp').toString('base64')
        const style = readFileSync('src/boot.css', 'utf8')
        const code = ts.transpileModule(readFileSync('src/bios.ts', 'utf8'), {
          compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.None, removeComments: true },
        }).outputText
        markup = {
          style: `<style>:root{--machine-preview:url(data:image/webp;base64,${poster})}${style}</style>`,
          script: `<script data-owner="${escapeHtml(profile.name)}">(() => {\n${code}\n})()</script>`,
        }
      }
      const description = `${profile.name}, ${profile.role} in ${profile.city}. ${profile.summary}`
      return html
        .replace('__PROFILE_TITLE__', () => escapeHtml(profile.name + ' — ' + profile.role))
        .replace('__PROFILE_DESCRIPTION__', () => escapeHtml(description))
        .replaceAll('__PROFILE_RESUME__', () => escapeHtml(profile.resume))
        .replace('<!-- inline-boot-style -->', () => markup!.style)
        .replace('<!-- inline-boot-code -->', () => markup!.script)
    },
    handleHotUpdate({ file, server }) {
      if (/\/src\/(bios\.ts|boot\.css|preview\.webp)$/.test(file)) {
        markup = undefined
        server.ws.send({ type: 'full-reload' })
        return []
      }
    },
  }
}

export default defineConfig({
  plugins: [initialScreen(), react()],
  server: { port: 5192, watch: { ignored: ['**/.checks/**'] } },
})
