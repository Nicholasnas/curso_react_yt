import { describe, expect, it } from 'vitest'
import { nivelAtual, prioridadePorNivel } from '@/cards/nivel'

const NIVEIS = ['iniciante', 'intermediario', 'avancado']
const serie = (nivel, quantos, assunto = 'redes') =>
  Array.from({ length: quantos }, (_, i) => ({ id: `${assunto}-${nivel}-${i}`, assunto, nivel }))
const REDES = NIVEIS.flatMap((nivel) => serie(nivel, 10))
// passo 0 quer dizer que a última revisão foi um erro
const respondidos = (nivel, acertos, erros, assunto = 'redes') =>
  Object.fromEntries(
    serie(nivel, acertos + erros, assunto).map(({ id }, i) => [id, { passo: i < acertos ? 1 : 0, vezes: 1, erros: i < acertos ? 0 : 1 }]),
  )

describe('nivelAtual', () => {
  it.each([
    ['sem respostas', {}, 'iniciante'],
    ['4 certos ainda são poucos', respondidos('iniciante', 4, 0), 'iniciante'],
    ['3 de 5 no básico: falta firmar', respondidos('iniciante', 3, 2), 'iniciante'],
    ['4 de 5 no básico: avança', respondidos('iniciante', 4, 1), 'intermediario'],
    ['firme nos dois primeiros', { ...respondidos('iniciante', 5, 0), ...respondidos('intermediario', 5, 0) }, 'avancado'],
    ['firme em tudo', Object.assign({}, ...NIVEIS.map((n) => respondidos(n, 10, 0))), 'avancado'],
    ['voltou a errar o básico', { ...respondidos('iniciante', 5, 5), ...respondidos('intermediario', 5, 0) }, 'iniciante'],
  ])('%s', (_, revisoes, esperado) => {
    expect(nivelAtual(REDES, revisoes, {})).toBe(esperado)
  })

  it('um nível com 3 cartões exige os 3', () => {
    const cartoes = [...serie('iniciante', 3), ...serie('intermediario', 6)]
    expect(nivelAtual(cartoes, respondidos('iniciante', 2, 0), {})).toBe('iniciante')
    expect(nivelAtual(cartoes, respondidos('iniciante', 3, 0), {})).toBe('intermediario')
  })

  it('pula um nível sem cartões', () => {
    expect(nivelAtual(serie('avancado', 5), {}, {})).toBe('avancado')
  })

  it('usa o nível trocado pela pessoa', () => {
    const niveis = Object.fromEntries(serie('iniciante', 10).map(({ id }) => [id, 'avancado']))
    expect(nivelAtual(REDES, {}, niveis)).toBe('intermediario')
  })
})

describe('prioridadePorNivel', () => {
  const ordem = (revisoes, cartoes = [...REDES, { id: 'x', assunto: 'redes', nivel: null }]) => {
    const prioridade = prioridadePorNivel(cartoes, revisoes, {})
    return [...new Set(cartoes.toSorted((a, b) => prioridade(a) - prioridade(b)).map(({ nivel }) => nivel))]
  }

  it('traz o nível atual, depois os mais difíceis e, por fim, os mais fáceis', () => {
    expect(ordem({})).toEqual(['iniciante', 'intermediario', 'avancado', null])
    expect(ordem(respondidos('iniciante', 5, 0))).toEqual(['intermediario', 'avancado', 'iniciante', null])
  })

  it('mede cada assunto em separado', () => {
    const cartoes = [...REDES, ...NIVEIS.flatMap((nivel) => serie(nivel, 5, 'docker'))]
    const prioridade = prioridadePorNivel(cartoes, respondidos('iniciante', 5, 0, 'docker'), {})
    const de = (assunto, nivel) => prioridade({ id: 'y', assunto, nivel })
    expect([de('docker', 'intermediario'), de('redes', 'iniciante')]).toEqual([0, 0])
    expect(de('docker', 'iniciante')).toBeGreaterThan(0)
  })
})
