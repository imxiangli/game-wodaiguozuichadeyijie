import { build } from 'esbuild'
import { readFileSync, writeFileSync } from 'node:fs'
const res = await build({
  entryPoints: ['src/main.js'],
  write: false,
  bundle: true,
  format: 'iife',
  minify: true,
  target: 'es2020',
  legalComments: 'inline',
})
const file = readFileSync('src/page.html', 'utf8')
  .replace('/*STYLE*/', () => readFileSync('src/game.css', 'utf8'))
  .replace('/*GAME*/', () => res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))
writeFileSync('index.html', file + '\n<!--\n' + readFileSync('node_modules/three/LICENSE', 'utf8') + '-->\n')
