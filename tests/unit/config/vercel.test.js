import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const config = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8'))

const cabecalhosGlobais = () => config.headers.find((regra) => regra.source === '/(.*)').headers

const cabecalho = (nome) => cabecalhosGlobais().find((h) => h.key.toLowerCase() === nome.toLowerCase())?.value

const diretivas = () =>
  Object.fromEntries(
    cabecalho('Content-Security-Policy')
      .split(';')
      .map((d) => d.trim())
      .filter(Boolean)
      .map((d) => {
        const [nome, ...valores] = d.split(/\s+/)
        return [nome, valores]
      }),
  )

describe('vercel.json', () => {
  it('serve o index.html para qualquer caminho (fallback de SPA)', () => {
    expect(config.rewrites).toContainEqual({ source: '/(.*)', destination: '/index.html' })
  })

  it('a CSP permite scripts só da própria origem', () => {
    expect(diretivas()['script-src']).toEqual(["'self'"])
    expect(diretivas()['default-src']).toEqual(["'self'"])
  })

  it('a CSP bloqueia o carregamento em iframes de outros sites', () => {
    expect(diretivas()['frame-ancestors']).toEqual(["'none'"])
  })

  it('a CSP só permite conexões com a própria origem e bloqueia plugins', () => {
    expect(diretivas()['connect-src']).toEqual(["'self'"])
    expect(diretivas()['object-src']).toEqual(["'none'"])
  })

  it('a CSP não libera estilos nem scripts inline', () => {
    expect(cabecalho('Content-Security-Policy')).not.toContain('unsafe-inline')
  })

  it('envia X-Content-Type-Options: nosniff', () => {
    expect(cabecalho('X-Content-Type-Options')).toBe('nosniff')
  })

  it('envia Referrer-Policy: no-referrer', () => {
    expect(cabecalho('Referrer-Policy')).toBe('no-referrer')
  })

  it('o service worker é sempre revalidado, para ninguém ficar preso em versão antiga', () => {
    const regra = config.headers.find(({ source }) => source === '/sw.js')
    expect(regra.headers).toContainEqual({ key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' })
  })
})
