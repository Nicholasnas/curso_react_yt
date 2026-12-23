import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { montarServiceWorker } from '../../../pwa/plugin'

const MODELO = "const V = '__VERSAO__'\nconst A = __ARQUIVOS__"
const arquivos = [
  { caminho: 'index.html', conteudo: 'oi' },
  { caminho: 'assets/a.js', conteudo: '1' },
  { caminho: 'sw.js', conteudo: 'velho' },
]
const versao = (texto) => texto.match(/V = '(\w+)'/)[1]

describe('montarServiceWorker', () => {
  it('lista os arquivos do build, com a página inicial em / e sem o próprio sw.js', () => {
    expect(montarServiceWorker(MODELO, arquivos)).toContain('const A = ["/assets/a.js","/"]')
  })

  it('a versão muda quando um arquivo muda, e só nesse caso', () => {
    const base = versao(montarServiceWorker(MODELO, arquivos))
    expect(versao(montarServiceWorker(MODELO, arquivos.toReversed()))).toBe(base)
    const mudado = arquivos.map((a) => (a.caminho === 'index.html' ? { ...a, conteudo: 'olá' } : a))
    expect(versao(montarServiceWorker(MODELO, mudado))).not.toBe(base)
  })
})

it('o manifesto aponta só para ícones que existem', () => {
  const manifesto = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'))
  expect(manifesto).toMatchObject({ name: 'Gerenciador de Tarefas', display: 'standalone', start_url: '/' })
  expect(manifesto.icons.map(({ sizes }) => sizes)).toEqual(['192x192', '512x512', '512x512'])
  for (const { src } of manifesto.icons) expect(existsSync(`public${src}`)).toBe(true)
})
