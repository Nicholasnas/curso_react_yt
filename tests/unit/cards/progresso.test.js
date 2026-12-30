import { describe, expect, it } from 'vitest'
import { progressoPor } from '@/cards/progresso'

const HOJE = '2026-12-29'
const cartao = (id, tema, assunto = 'redes') => ({ id, tema, assunto })
const registro = (passo, proxima, extra) => ({ passo, proxima, ultima: '2026-12-20', vezes: 1, erros: 0, ...extra })
const temas = (itens) => itens.map(({ nome }) => nome)

describe('progressoPor', () => {
  it('traz os cartões para hoje, a próxima data e a taxa de acerto', () => {
    const cartoes = ['a', 'b', 'c', 'd'].map((id) => cartao(id, 'DNS'))
    const revisoes = {
      a: registro(1, HOJE, { vezes: 3, erros: 1 }),
      b: registro(2, '2027-01-08'),
      c: registro(2, '2027-01-04', { vezes: 4, erros: 1 }),
    }
    expect(progressoPor('tema', cartoes, revisoes, HOJE)).toMatchObject([
      { nome: 'DNS', paraHoje: 1, proxima: '2027-01-04', acerto: 0.75 },
    ])
  })

  it('sem nenhuma resposta não há data nem taxa', () => {
    expect(progressoPor('tema', [cartao('a', 'DNS')], {}, HOJE)).toEqual([
      { nome: 'DNS', paraHoje: 0, proxima: null, acerto: null, novos: 1, aprendendo: 0, firmando: 0, dominados: 0 },
    ])
  })

  it('separa em novos, aprendendo até 3 dias, firmando de 7 a 15 e dominados a partir de 30', () => {
    const cartoes = Array.from({ length: 7 }, (_, i) => cartao(`c${i}`, 'DNS'))
    const revisoes = Object.fromEntries([0, 1, 2, 3, 4, 5].map((passo) => [`c${passo}`, registro(passo, '2027-02-01')]))
    expect(progressoPor('tema', cartoes, revisoes, HOJE)).toMatchObject([
      { novos: 1, aprendendo: 2, firmando: 2, dominados: 2 },
    ])
  })

  it('sugere primeiro o tema com mais vencidos e, no empate, o de menor acerto', () => {
    const cartoes = [cartao('a', 'IP'), cartao('b', 'DNS'), cartao('c', 'TCP'), cartao('d', 'TCP'), cartao('e', 'HTTP')]
    const revisoes = {
      a: registro(1, HOJE, { vezes: 4, erros: 1 }),
      b: registro(1, HOJE, { vezes: 4, erros: 2 }),
      c: registro(1, HOJE),
      d: registro(1, HOJE),
      e: registro(0, '2026-12-30', { erros: 1 }),
    }
    expect(temas(progressoPor('tema', cartoes, revisoes, HOJE))).toEqual(['TCP', 'DNS', 'IP', 'HTTP'])
  })

  it('também agrupa por assunto', () => {
    const cartoes = [cartao('a', 'IP'), cartao('b', 'Merge', 'git'), cartao('c', 'Rebase', 'git')]
    expect(progressoPor('assunto', cartoes, { b: registro(1, HOJE) }, HOJE)).toMatchObject([
      { nome: 'git', paraHoje: 1, novos: 1 },
      { nome: 'redes', paraHoje: 0, novos: 1 },
    ])
  })
})
