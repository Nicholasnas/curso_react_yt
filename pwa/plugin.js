import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const MODELO = new URL('./sw.js', import.meta.url)

export function montarServiceWorker(modelo, arquivos) {
  const ordenados = arquivos
    .filter(({ caminho }) => caminho !== 'sw.js')
    .toSorted((a, b) => (a.caminho < b.caminho ? -1 : 1))
  const hash = createHash('sha256').update(modelo)
  for (const { caminho, conteudo } of ordenados) hash.update(caminho).update(conteudo)
  const urls = ordenados.map(({ caminho }) => (caminho === 'index.html' ? '/' : `/${caminho}`))
  return modelo
    .replace('__VERSAO__', () => hash.digest('hex').slice(0, 12))
    .replace('__ARQUIVOS__', () => JSON.stringify(urls))
}

function lerPasta(pasta) {
  return readdirSync(pasta, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map((item) => {
      const completo = join(item.parentPath, item.name)
      return { caminho: relative(pasta, completo).split(sep).join('/'), conteudo: readFileSync(completo) }
    })
}

export function serviceWorker() {
  let saida
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      saida = join(config.root, config.build.outDir)
    },
    closeBundle() {
      writeFileSync(join(saida, 'sw.js'), montarServiceWorker(readFileSync(MODELO, 'utf8'), lerPasta(saida)))
    },
  }
}
