import { beforeAll, describe, expect, it } from 'vitest'
import { ASSUNTOS, carregarProntos } from '@/cards/catalogo'
import { NIVEIS } from '@/cards/model'

let cartoes
beforeAll(async () => {
  cartoes = await carregarProntos()
})

const problemas = (falha) => cartoes.filter(falha).map(({ id }) => id)

describe('cartões prontos', () => {
  it('são 405, sem id repetido, e todo assunto da lista tem cartões', () => {
    expect(cartoes).toHaveLength(405)
    expect(new Set(cartoes.map(({ id }) => id)).size).toBe(405)
    expect([...new Set(cartoes.map(({ assunto }) => assunto))].sort()).toEqual(ASSUNTOS.map(({ id }) => id).sort())
  })

  it('Networks tem 10 cartões em cada nível', () => {
    const redes = cartoes.filter(({ assunto }) => assunto === 'redes')
    expect(NIVEIS.map((nivel) => redes.filter((c) => c.nivel === nivel).length)).toEqual([10, 10, 10])
  })

  it('todos têm nível, tema e fonte https', () => {
    expect(problemas((c) => !NIVEIS.includes(c.nivel) || c.tema === 'Geral' || !c.fonte?.url.startsWith('https://'))).toEqual([])
  })

  it('os que têm alternativas trazem quatro, diferentes, com uma certa e todas com motivo', () => {
    const comAlternativas = cartoes.filter(({ tipo }) => tipo === 'alternativas')
    expect(comAlternativas).toHaveLength(209)
    const falha = ({ tipo, alternativas }) =>
      tipo === 'alternativas' &&
      (alternativas.length !== 4 ||
        new Set(alternativas.map(({ texto }) => texto)).size !== 4 ||
        alternativas.filter(({ certa }) => certa).length !== 1 ||
        alternativas.some(({ texto, motivo }) => texto === '' || motivo === ''))
    expect(problemas(falha)).toEqual([])
  })

  it('nenhum depende de outro material nem traz e-mail', () => {
    expect(problemas((c) => /cap[ií]tulo|experimento|apostila|[\w.]+@\w+\.\w+/i.test(JSON.stringify(c)))).toEqual([])
  })
})
