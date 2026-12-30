import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  PREFERENCIAS_PADRAO,
  acrescentarRespostas,
  acrescentarRevisoes,
  carregarCartoes,
  carregarPreferencias,
  carregarRespostas,
  carregarRevisoes,
  juntarPreferencias,
  normalizarPreferencias,
  normalizarRevisoes,
  registrarResposta,
  registrarTempoEsgotado,
  salvarCartoes,
  salvarPreferencias,
} from '@/cards/storage'

const HOJE = '2026-12-29'
const registro = (extra) => ({ passo: 1, proxima: '2027-01-01', ultima: HOJE, vezes: 1, erros: 0, ...extra })
const AGORA = Date.parse('2026-12-29T15:00:00.000Z')
const certo = { certo: true, formato: 'flashcards', hoje: HOJE, agora: AGORA, ms: 4000 }
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const cheio = () => ({ getItem: () => null, setItem: () => { throw new Error('QuotaExceeded') } })

beforeEach(() => localStorage.clear())

describe('revisões', () => {
  it('sem nada salvo, abre vazio', () => {
    expect(carregarRevisoes(localStorage)).toEqual({})
  })

  it('registrar grava a resposta e mantém as outras, inclusive as de outra aba', () => {
    expect(registrarResposta(localStorage, 'a', certo)).toBe(true)
    localStorage.setItem('revisoes', JSON.stringify({ ...ler('revisoes'), outra: registro() }))
    registrarResposta(localStorage, 'b', certo)
    expect(Object.keys(ler('revisoes')).sort()).toEqual(['a', 'b', 'outra'])
    expect(ler('revisoes').a).toEqual(registro())
  })

  it('texto corrompido abre vazio, guarda o original e não toca nas tarefas', () => {
    localStorage.setItem('tasks', '[{"id":"t"}]')
    localStorage.setItem('revisoes', '{quebrado')
    expect(carregarRevisoes(localStorage)).toEqual({})
    expect(localStorage.getItem('revisoes_backup')).toBe('{quebrado')
    expect(localStorage.getItem('tasks')).toBe('[{"id":"t"}]')
  })

  it('descarta só os registros inválidos', () => {
    const bom = registro()
    expect(
      normalizarRevisoes({ bom, passo: registro({ passo: 9 }), dia: registro({ proxima: 'ontem' }), nulo: null, vezes: registro({ vezes: -1 }) }),
    ).toEqual({ bom })
    expect(normalizarRevisoes([1])).toEqual({})
  })

  it('com o armazenamento cheio, devolve falso', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(registrarResposta(cheio(), 'a', certo)).toBe(false)
    vi.restoreAllMocks()
  })

  it('o tempo esgotado adia o vencido para amanhã, sem somar erro, e mantém os outros', () => {
    const vencido = registro({ passo: 4, proxima: HOJE, ultima: '2026-11-29' })
    localStorage.setItem('revisoes', JSON.stringify({ a: vencido, b: registro() }))
    expect(registrarTempoEsgotado(localStorage, 'a', HOJE)).toBe(true)
    expect(ler('revisoes')).toEqual({ a: { ...vencido, proxima: '2026-12-30', ultima: HOJE }, b: registro() })
  })

  it('o tempo esgotado em cartão novo ou de treino não grava nada', () => {
    localStorage.setItem('revisoes', JSON.stringify({ treino: registro() }))
    const gravar = vi.spyOn(Storage.prototype, 'setItem')
    expect(registrarTempoEsgotado(localStorage, 'novo', HOJE)).toBe(true)
    expect(registrarTempoEsgotado(localStorage, 'treino', HOJE)).toBe(true)
    expect(gravar).not.toHaveBeenCalled()
    vi.restoreAllMocks()
  })

  it('sem espaço, o tempo esgotado devolve falso', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const texto = JSON.stringify({ a: registro({ proxima: HOJE, ultima: '2026-12-26' }) })
    expect(registrarTempoEsgotado({ ...cheio(), getItem: () => texto }, 'a', HOJE)).toBe(false)
    vi.restoreAllMocks()
  })

  it('ao juntar, vale a revisão mais recente de cada cartão', () => {
    localStorage.setItem('revisoes', JSON.stringify({ a: registro({ ultima: '2026-12-20' }), b: registro({ ultima: '2026-12-28' }) }))
    const novas = { a: registro({ ultima: '2026-12-25', passo: 3 }), b: registro({ ultima: '2026-12-01', passo: 3 }), c: registro() }
    expect(acrescentarRevisoes(localStorage, novas)).toBe(true)
    expect(ler('revisoes')).toMatchObject({ a: { passo: 3 }, b: { passo: 1 }, c: { passo: 1 } })
  })
})

describe('histórico de respostas', () => {
  const resposta = (extra) => ({ cartao: 'a', em: '2026-12-29T15:00:00.000Z', certo: true, formato: 'flashcards', dias: null, ms: 4000, ...extra })

  it('cada resposta que muda a data entra no histórico, com os dias desde a anterior', () => {
    localStorage.setItem('revisoes', JSON.stringify({ b: registro({ proxima: HOJE, ultima: '2026-12-22' }) }))
    registrarResposta(localStorage, 'a', certo)
    registrarResposta(localStorage, 'b', { ...certo, certo: false })
    expect(ler('respostas')).toEqual([resposta(), resposta({ cartao: 'b', certo: false, dias: 7 })])
  })

  it('treino e tempo esgotado ficam de fora', () => {
    localStorage.setItem('revisoes', JSON.stringify({ treino: registro(), vencido: registro({ proxima: HOJE }) }))
    registrarResposta(localStorage, 'treino', certo)
    registrarTempoEsgotado(localStorage, 'vencido', HOJE)
    registrarTempoEsgotado(localStorage, 'novo', HOJE)
    expect(ler('respostas')).toBeNull()
  })

  it('mantém o que outra aba gravou e descarta o que passou de 12 meses', () => {
    const velha = resposta({ cartao: 'velha', em: '2025-12-28T15:00:00.000Z' })
    const outraAba = resposta({ cartao: 'outra', em: '2026-01-29T15:00:00.000Z' })
    localStorage.setItem('respostas', JSON.stringify([velha, outraAba]))
    registrarResposta(localStorage, 'a', certo)
    expect(ler('respostas')).toEqual([outraAba, resposta()])
  })

  it('texto corrompido abre vazio, e as tarefas e as datas continuam', () => {
    localStorage.setItem('tasks', '[{"id":"t"}]')
    localStorage.setItem('revisoes', JSON.stringify({ b: registro() }))
    localStorage.setItem('respostas', '{quebrado')
    expect(carregarRespostas(localStorage)).toEqual([])
    registrarResposta(localStorage, 'a', certo)
    expect(ler('respostas')).toEqual([resposta()])
    expect(Object.keys(ler('revisoes'))).toEqual(['b', 'a'])
    expect(localStorage.getItem('tasks')).toBe('[{"id":"t"}]')
  })

  it.each([
    ['respostas', true, ['revisoes']],
    ['revisoes', false, []],
  ])('sem espaço para %s, salva o que dá na ordem certa', (cheia, salvou, chaves) => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const original = Storage.prototype.setItem
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (chave, valor) {
      if (chave === cheia) throw new Error('QuotaExceeded')
      return original.call(this, chave, valor)
    })
    expect(registrarResposta(localStorage, 'a', certo)).toBe(salvou)
    expect(Object.keys(localStorage)).toEqual(chaves)
    vi.restoreAllMocks()
  })

  it('acrescentar as mesmas respostas outra vez não muda nada', () => {
    const lista = [resposta(), resposta({ cartao: 'b' })]
    expect(acrescentarRespostas(localStorage, lista, AGORA)).toBe(true)
    expect(acrescentarRespostas(localStorage, lista, AGORA)).toBe(true)
    expect(ler('respostas')).toEqual(lista)
  })
})

describe('preferências', () => {
  it('na primeira vez, sugere tudo, em flashcards, com 10 cartões', () => {
    expect(carregarPreferencias(localStorage)).toEqual({
      nivel: null, formato: 'flashcards', quantidade: 10, tempo: false, escondidos: [], niveis: {},
    })
  })

  it('salva e lê de volta', () => {
    const escolha = { ...PREFERENCIAS_PADRAO, formato: 'alternativas', quantidade: 0, tempo: true, niveis: { a: 'avancado' } }
    expect(salvarPreferencias(localStorage, escolha)).toBe(true)
    expect(carregarPreferencias(localStorage)).toEqual(escolha)
  })

  it('valor inválido volta ao padrão', () => {
    expect(
      normalizarPreferencias({ nivel: 'mestre', formato: 'x', quantidade: 7, tempo: 'sim', escondidos: [1, 'git'], niveis: { a: 'x', b: 'iniciante' } }),
    ).toEqual({ ...PREFERENCIAS_PADRAO, escondidos: ['git'], niveis: { b: 'iniciante' } })
    localStorage.setItem('revisao_preferencias', 'x')
    expect(carregarPreferencias(localStorage)).toEqual(PREFERENCIAS_PADRAO)
  })

  it('ao juntar uma cópia, soma níveis e assuntos escondidos e mantém as escolhas atuais', () => {
    const atual = { ...PREFERENCIAS_PADRAO, formato: 'alternativas', escondidos: ['git'], niveis: { a: 'avancado' } }
    const copia = { ...PREFERENCIAS_PADRAO, quantidade: 30, escondidos: ['git', 'docker'], niveis: { a: 'iniciante', b: 'iniciante' } }
    expect(juntarPreferencias(atual, copia)).toEqual({
      ...atual, escondidos: ['git', 'docker'], niveis: { a: 'avancado', b: 'iniciante' },
    })
  })
})

describe('cartões da pessoa', () => {
  const cartao = { id: 'a', assunto: 'git', pergunta: 'P?', resposta: 'R' }

  it('sem nada salvo, abre vazio, e salvar e ler devolve o cartão', () => {
    expect(carregarCartoes(localStorage)).toEqual([])
    expect(salvarCartoes(localStorage, [cartao])).toBe(true)
    expect(carregarCartoes(localStorage)).toEqual([expect.objectContaining(cartao)])
  })

  it.each(['{quebrado', '{}'])('guarda à parte o texto corrompido %s', (texto) => {
    localStorage.setItem('cartoes', texto)
    expect(carregarCartoes(localStorage)).toEqual([])
    expect(localStorage.getItem('cartoes_backup')).toBe(texto)
  })

  it('sem espaço, devolve falso', () => {
    vi.spyOn(console, 'error').mockImplementationOnce(() => {})
    expect(salvarCartoes(cheio(), [cartao])).toBe(false)
  })
})
