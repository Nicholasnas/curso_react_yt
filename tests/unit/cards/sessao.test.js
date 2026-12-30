import { describe, expect, it } from 'vitest'
import { ajustarEscolha, filtrar, montarSessao } from '@/cards/sessao'

const HOJE = '2026-12-29'
const aberta = (id, extra) => ({ id, assunto: 'git', tema: 'Merge', nivel: 'iniciante', tipo: 'aberta', alternativas: [], ...extra })
const fechada = (id, extra) => ({
  ...aberta(id, extra),
  tipo: 'alternativas',
  alternativas: [0, 1, 2, 3].map((n) => ({ texto: `${id}${n}`, certa: n === 0, motivo: 'm' })),
})
const lista = (n, criar = fechada) => Array.from({ length: n }, (_, i) => criar(`c${i}`))
const TUDO = { assunto: null, tema: null, nivel: null, escondidos: [], niveis: {} }
const ids = (cartoes) => cartoes.map(({ id }) => id)
const montar = (extra) => montarSessao({ revisoes: {}, formato: 'flashcards', quantidade: 0, hoje: HOJE, sorteio: Math.random, ...extra })
const registro = (proxima) => ({ passo: 1, proxima, ultima: '2026-12-01', vezes: 1, erros: 0 })

describe('filtrar', () => {
  const cartoes = [
    aberta('a'),
    aberta('b', { tema: 'Rebase', nivel: 'avancado' }),
    aberta('c', { assunto: 'redes', nivel: 'avancado' }),
    aberta('d', { assunto: 'redes', nivel: null }),
  ]

  it.each([
    [{}, ['a', 'b', 'c', 'd']],
    [{ assunto: 'git' }, ['a', 'b']],
    [{ assunto: 'git', tema: 'Rebase' }, ['b']],
    [{ nivel: 'avancado' }, ['b', 'c']],
    [{ assunto: 'redes', nivel: 'avancado' }, ['c']],
    [{ escondidos: ['git'] }, ['c', 'd']],
  ])('com %j traz %j', (escolha, esperado) => {
    expect(ids(filtrar(cartoes, { ...TUDO, ...escolha }))).toEqual(esperado)
  })

  it('o nível trocado pela pessoa vale mais que o do arquivo', () => {
    const niveis = { a: 'avancado', b: 'iniciante' }
    expect(ids(filtrar(cartoes, { ...TUDO, nivel: 'avancado', niveis }))).toEqual(['a', 'c'])
  })
})

describe('montarSessao', () => {
  it('traz os vencidos, depois os novos e depois os de treino', () => {
    const revisoes = { c0: registro('2027-02-01'), c1: registro(HOJE), c2: registro('2026-12-02') }
    const { itens } = montar({ cartoes: lista(5), revisoes })
    const ordem = itens.map(({ cartao }) => cartao.id)
    expect(ordem.slice(0, 2).sort()).toEqual(['c1', 'c2'])
    expect(ordem.slice(2, 4).sort()).toEqual(['c3', 'c4'])
    expect(ordem[4]).toBe('c0')
    expect(itens.map(({ treino }) => treino)).toEqual([false, false, false, false, true])
  })

  it('respeita a quantidade, e 9 cartões com quantidade 10 dão 9', () => {
    expect(montar({ cartoes: lista(30), quantidade: 10 }).itens).toHaveLength(10)
    expect(montar({ cartoes: lista(9), quantidade: 10 }).itens).toHaveLength(9)
    expect(montar({ cartoes: lista(30), quantidade: 0 }).itens).toHaveLength(30)
  })

  it('sorteia a ordem dentro do grupo sem mudar a lista recebida', () => {
    const cartoes = lista(20)
    const copia = [...cartoes]
    const ordens = new Set(Array.from({ length: 20 }, () => ids(montar({ cartoes }).itens.map((i) => i.cartao)).join()))
    expect(ordens.size).toBeGreaterThan(1)
    expect(cartoes).toEqual(copia)
  })

  it.each([10, 11, 13, 20, 30])('verdadeiro ou falso com %i cartões tem de 40%% a 60%% de verdadeiras', (n) => {
    const partes = Array.from({ length: 200 }, () => {
      const { itens } = montar({ cartoes: lista(n), formato: 'verdadeiro-falso' })
      return itens.filter(({ cartao, mostrada }) => cartao.alternativas[mostrada].certa).length / n
    })
    expect(Math.min(...partes)).toBeGreaterThanOrEqual(0.4)
    expect(Math.max(...partes)).toBeLessThanOrEqual(0.6)
  })

  it('com menos de 10 cartões, a parte de verdadeiras varia livremente', () => {
    const contagens = new Set(
      Array.from({ length: 300 }, () => {
        const { itens } = montar({ cartoes: lista(3), formato: 'verdadeiro-falso' })
        return itens.filter(({ cartao, mostrada }) => cartao.alternativas[mostrada].certa).length
      }),
    )
    expect([...contagens].sort()).toEqual([0, 1, 2, 3])
  })

  it('a afirmação falsa usa qualquer uma das três alternativas erradas', () => {
    const vistas = new Set(
      Array.from({ length: 200 }, () => montar({ cartoes: lista(10), formato: 'verdadeiro-falso' }).itens.map((i) => i.mostrada)).flat(),
    )
    expect([...vistas].sort()).toEqual([0, 1, 2, 3])
  })

  it('em múltipla escolha, a certa aparece nas quatro posições', () => {
    const posicoes = new Set(
      Array.from({ length: 200 }, () => montar({ cartoes: lista(1), formato: 'alternativas' }).itens[0].ordem.indexOf(0)),
    )
    expect([...posicoes].sort()).toEqual([0, 1, 2, 3])
  })

  it.each(['alternativas', 'verdadeiro-falso'])('perguntas abertas ficam fora de %s, e a sessão diz quantas', (formato) => {
    const cartoes = [fechada('x'), aberta('y'), aberta('z')]
    const { itens, semAlternativas } = montar({ cartoes, formato })
    expect(itens.map(({ cartao }) => cartao.id)).toEqual(['x'])
    expect(semAlternativas).toBe(2)
    expect(montar({ cartoes }).semAlternativas).toBe(0)
  })
})

describe('prioridade na sessão', () => {
  it('os vencidos vêm antes, e os novos e os de treino seguem a prioridade', () => {
    const cartoes = lista(6)
    const revisoes = { c0: registro('2027-02-01'), c1: registro('2027-02-01'), c5: registro(HOJE) }
    const prioridade = ({ id }) => ({ c0: 2, c1: 0, c2: 1, c3: 0, c4: 2, c5: 3 })[id]
    const { itens } = montar({ cartoes, revisoes, prioridade })
    expect(itens.map(({ cartao }) => cartao.id)).toEqual(['c5', 'c3', 'c2', 'c4', 'c1', 'c0'])
  })
})

describe('ajustarEscolha', () => {
  const cartoes = [aberta('a'), aberta('c', { assunto: 'redes', tema: 'DNS' })]
  const ajustar = (escolha) => ajustarEscolha({ ...TUDO, ...escolha }, cartoes)

  it('mantém uma escolha que ainda existe', () => {
    expect(ajustar({ assunto: 'git', tema: 'Merge' })).toMatchObject({ assunto: 'git', tema: 'Merge' })
  })

  it.each([
    ['assunto que saiu do app', { assunto: 'cobol', tema: 'X' }, { assunto: null, tema: null }],
    ['assunto escondido', { assunto: 'git', tema: 'Merge', escondidos: ['git'] }, { assunto: null, tema: null }],
    ['tema que saiu do assunto', { assunto: 'git', tema: 'DNS' }, { assunto: 'git', tema: null }],
  ])('%s volta para a escolha mais ampla', (_, escolha, esperado) => {
    expect(ajustar(escolha)).toMatchObject(esperado)
  })
})
