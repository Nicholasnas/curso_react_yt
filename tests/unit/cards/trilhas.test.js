import { beforeAll, describe, expect, it } from 'vitest'
import { carregarProntos } from '@/cards/catalogo'
import {
  TRILHAS,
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

  it('com todos firmes, não sugere nada', () => {
    expect(sugerido(Object.assign({}, ...trilha.conceitos.map(({ id }) => respondidos(id, 6))))).toBeUndefined()
  })
})

it('o endereço leva ao tema e, dentro de uma trilha, guarda para onde voltar', () => {
  const conceito = conceitoPorId('bd-transacoes')
  expect(enderecoDoConceito(conceito)).toBe('/review/banco?concept=bd-transacoes')
  expect(enderecoDoConceito(conceito, 'concorrencia')).toBe('/review/banco?concept=bd-transacoes&path=concorrencia')
})
