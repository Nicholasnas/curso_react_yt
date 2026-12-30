import { beforeAll, describe, expect, it } from 'vitest'
import { carregarProntos } from '@/cards/catalogo'
import { normalizarMeta } from '@/metas/model'
import {
  TRILHAS,
  basesQueFaltam,
  conceitoPorId,
  conceitoSugerido,
  enderecoDoConceito,
  situacaoDoConceito,
  trilhaPorId,
} from '@/cards/trilhas'

let cartoes
beforeAll(async () => {
  cartoes = await carregarProntos()
})

const trilha = trilhaPorId('concorrencia')
const doTema = (id) => cartoes.filter(({ assunto, tema }) => assunto === conceitoPorId(id).assunto && tema === conceitoPorId(id).tema)
// passo 0 quer dizer que a última revisão foi um erro
const respondidos = (id, acertos, erros = 0) =>
  Object.fromEntries(
    doTema(id).slice(0, acertos + erros).map((cartao, i) => [cartao.id, { passo: i < acertos ? 1 : 0, vezes: 1, erros: i < acertos ? 0 : 1 }]),
  )
const situacao = (id, revisoes, lista = cartoes) => situacaoDoConceito(conceitoPorId(id), lista, revisoes)
const sugerido = (revisoes) => conceitoSugerido(trilha, { cartoes, revisoes })?.id

describe('conteúdo das trilhas', () => {
  it('a primeira trilha tem os seis conceitos na ordem aprovada', () => {
    expect(TRILHAS).toHaveLength(1)
    expect(trilha.nome).toBe('Concurrency in practice')
    expect(trilha.conceitos.map(({ tema }) => tema)).toEqual([
      'Processos e threads', 'Memória', 'Concorrência', 'Tarefas ao mesmo tempo', 'Transações', 'Falhas entre serviços',
    ])
  })

  it('todo conceito aponta para um tema que tem cartões', () => {
    for (const { conceitos } of TRILHAS) {
      for (const { id } of conceitos) expect(doTema(id).length, id).toBeGreaterThan(0)
    }
  })

  it('a base existe e vem sempre antes de quem se apoia nela, então não há ciclo', () => {
    for (const { conceitos } of TRILHAS) {
      const ordem = conceitos.map(({ id }) => id)
      conceitos.forEach(({ id, ajudam }, i) => {
        for (const base of ajudam) expect(ordem.slice(0, i), `${base} antes de ${id}`).toContain(base)
      })
    }
  })

  it('um id que não existe devolve undefined', () => {
    expect(trilhaPorId('outra')).toBeUndefined()
    expect(conceitoPorId('outro')).toBeUndefined()
    expect(conceitoPorId(null)).toBeUndefined()
  })
})

describe('situacaoDoConceito', () => {
  it.each([
    ['nenhuma resposta', [0, 0], 'novo'],
    ['1 de 6 respondido', [1, 0], 'aprendendo'],
    ['só um erro', [0, 1], 'aprendendo'],
    ['5 respondidos, 3 certos', [3, 2], 'aprendendo'],
    ['5 respondidos, 4 certos', [4, 1], 'firme'],
  ])('%s', (_, [acertos, erros], esperado) => {
    expect(situacao('so-processos', respondidos('so-processos', acertos, erros))).toBe(esperado)
  })

  it('um conceito sem cartões é novo, e não firme', () => {
    expect(situacao('so-processos', {}, [])).toBe('novo')
  })

  it('conta os cartões da pessoa no mesmo tema, e não os de outros', () => {
    const { assunto, tema } = conceitoPorId('so-processos')
    const dela = { id: 'dela', assunto, tema }
    expect(situacao('so-processos', { dela: { passo: 1 } }, [...cartoes, dela])).toBe('aprendendo')
    expect(situacao('so-processos', respondidos('so-memoria', 6))).toBe('novo')
  })
})

describe('conceitoSugerido', () => {
  it('é o primeiro da ordem que não está firme, mesmo com outro à frente já firme', () => {
    expect(sugerido({})).toBe('so-processos')
    expect(sugerido(respondidos('bd-transacoes', 6))).toBe('so-processos')
    expect(sugerido(respondidos('so-processos', 5))).toBe('so-memoria')
  })

  describe('para quem segue', () => {
    const HOJE = '2026-12-29'
    const doConceito = (id, feitaEm = null) => ({ id: `e-${id}`, titulo: id, conceitoId: id, feitaEm })
    const seguindo = (...etapas) => {
      const meta = normalizarMeta({ id: 'm', nome: 'T', trilhaId: trilha.id, modulos: [{ id: 'x', nome: '', etapas }] })
      return conceitoSugerido(trilha, { cartoes, revisoes: respondidos('so-memoria', 6), meta })?.id
    }

    it('é a próxima etapa pendente da meta, na ordem dela', () => {
      expect(seguindo(doConceito('so-memoria', HOJE), doConceito('eng-falhas'), doConceito('py-tarefas'))).toBe('eng-falhas')
      expect(seguindo(doConceito('so-memoria'), doConceito('eng-falhas'))).toBe('so-memoria')
    })

    it('pula as etapas próprias e as de um conceito que saiu do app', () => {
      expect(seguindo({ id: 'e', titulo: 'Minha' }, doConceito('saiu'), doConceito('py-tarefas'))).toBe('py-tarefas')
    })

    it('sem etapa pendente com conceito, não sugere nada', () => {
      expect(seguindo(doConceito('so-memoria', HOJE), { id: 'e', titulo: 'Minha' })).toBeUndefined()
    })
  })

  it('com todos firmes, não sugere nada', () => {
    expect(sugerido(Object.assign({}, ...trilha.conceitos.map(({ id }) => respondidos(id, 6))))).toBeUndefined()
  })
})

describe('basesQueFaltam', () => {
  const faltam = (id, revisoes) => basesQueFaltam(conceitoPorId(id), cartoes, revisoes).map((base) => base.id)

  it('traz a base que ainda não está firme, e só ela', () => {
    expect(faltam('so-concorrencia', {})).toEqual(['so-processos'])
    expect(faltam('so-concorrencia', respondidos('so-processos', 3, 2))).toEqual(['so-processos'])
    expect(faltam('so-concorrencia', respondidos('so-processos', 4, 1))).toEqual([])
  })

  it('só olha um passo atrás, sem a base da base', () => {
    expect(faltam('eng-falhas', {})).toEqual(['bd-transacoes'])
  })

  it('não traz nada para um tema sem base, fora das trilhas ou não escolhido', () => {
    expect(faltam('so-processos', {})).toEqual([])
    for (const tema of ['DNS', null]) expect(basesQueFaltam({ assunto: 'redes', tema }, cartoes, {})).toEqual([])
  })
})

it('o endereço leva ao tema e, dentro de uma trilha, guarda para onde voltar', () => {
  const conceito = conceitoPorId('bd-transacoes')
  expect(enderecoDoConceito(conceito)).toBe('/review/banco?concept=bd-transacoes')
  expect(enderecoDoConceito(conceito, 'concorrencia')).toBe('/review/banco?concept=bd-transacoes&path=concorrencia')
})
