import { describe, expect, it } from 'vitest'
import { diaLocal, diasEntre } from '@/lib/datas'
import { concluidasPorDia, estaEmHoje, progressoDeHoje, seloDeHoje } from '@/tasks/hoje'
import { criarTarefa, normalizar } from '@/tasks/model'
import { tasksReducer } from '@/tasks/tasksReducer'

const NOW = '2026-12-23T12:00:00.000Z'
const tarefa = (extra) => ({ ...criarTarefa('A', '', NOW, 'a'), ...extra })

describe('datas em dias', () => {
  it('diaLocal usa o dia do aparelho, inclusive perto da meia-noite', () => {
    expect(diaLocal(new Date(2026, 0, 5, 0, 1).getTime())).toBe('2026-01-05')
    expect(diaLocal(new Date(2026, 0, 5, 23, 59).getTime())).toBe('2026-01-05')
  })

  it('diasEntre conta dias de calendário, atravessando mês e ano', () => {
    expect(diasEntre('2026-12-23', '2026-12-23')).toBe(0)
    expect(diasEntre('2026-12-30', '2027-01-02')).toBe(3)
  })
})

describe('campo todaySince', () => {
  it('tarefa nova e tarefa antiga começam fora de Hoje', () => {
    expect(criarTarefa('A', '', NOW, 'a').todaySince).toBeNull()
    expect(normalizar({ id: 'v', title: 'Antiga' }, NOW).todaySince).toBeNull()
  })

  it.each([['23/12/2026'], ['2026-13-40'], ['2026-02-30'], [5], [''], ['2026-12-23T10:00:00Z']])('valor inválido %j vira null', (valor) => {
    expect(normalizar({ id: 'v', title: 'A', todaySince: valor }, NOW).todaySince).toBeNull()
  })

  it('dia válido é mantido', () => {
    expect(normalizar({ id: 'v', title: 'A', todaySince: '2026-12-23' }, NOW).todaySince).toBe('2026-12-23')
  })

  it('planejar põe em Hoje e tira de lá só a tarefa pedida, sem mudar a posição', () => {
    const lista = [tarefa(), tarefa({ id: 'b' })]
    const posta = tasksReducer(lista, { type: 'plan', id: 'b', secao: 'hoje', hoje: '2026-12-23' })
    expect(posta.map((t) => t.todaySince)).toEqual([null, '2026-12-23'])
    expect(tasksReducer(posta, { type: 'plan', id: 'b', secao: 'depois', hoje: '2026-12-23' })).toEqual(lista)
  })
})

describe('estaEmHoje', () => {
  it('aberta continua em Hoje nos dias seguintes', () => {
    expect(estaEmHoje(tarefa({ todaySince: '2026-12-20' }), '2026-12-23')).toBe(true)
    expect(estaEmHoje(tarefa(), '2026-12-23')).toBe(false)
  })

  it('concluída fica em Hoje só no dia em que foi concluída', () => {
    const feita = tarefa({
      todaySince: '2026-12-22',
      iscompleted: true,
      completedAt: new Date(2026, 11, 23, 22, 0).toISOString(),
    })
    expect(estaEmHoje(feita, '2026-12-23')).toBe(true)
    expect(estaEmHoje(feita, '2026-12-24')).toBe(false)
  })
})

describe('seloDeHoje', () => {
  it.each([
    ['2026-12-23', null],
    ['2026-12-22', 'From yesterday'],
    ['2026-12-20', 'From 3 days ago'],
  ])('posta em %s, vista em 23/12: %s', (todaySince, selo) => {
    expect(seloDeHoje(tarefa({ todaySince }), '2026-12-23')).toBe(selo)
  })

  it('concluída não tem selo', () => {
    expect(seloDeHoje(tarefa({ todaySince: '2026-12-20', iscompleted: true }), '2026-12-23')).toBeNull()
  })
})

describe('progresso de hoje', () => {
  const lista = (feitas, total) => Array.from({ length: total }, (_, i) => tarefa({ iscompleted: i < feitas }))

  it.each([
    [0, 1, '0 of 1 done'],
    [2, 5, '2 of 5 done'],
    [5, 5, 'All done for today'],
  ])('%i de %i vira "%s"', (feitas, total, texto) => {
    expect(progressoDeHoje(lista(feitas, total))).toBe(texto)
  })
})

describe('concluídas por dia', () => {
  const feita = (id, ...data) => tarefa({ id, iscompleted: true, completedAt: data.length ? new Date(...data).toISOString() : null })

  it('agrupa do dia mais recente ao mais antigo, com as sem data no fim', () => {
    const grupos = concluidasPorDia(
      [feita('sem'), feita('seg', 2026, 11, 21, 9), feita('ontem1', 2026, 11, 22, 0, 5), feita('ontem2', 2026, 11, 22, 23, 50), feita('ano', 2025, 11, 31, 9)],
      '2026-12-23',
    )
    expect(grupos.map(({ rotulo, itens }) => [rotulo, itens.map(({ id }) => id)])).toEqual([
      ['Yesterday', ['ontem2', 'ontem1']],
      ['Mon, Dec 21', ['seg']],
      ['Wed, Dec 31, 2025', ['ano']],
      ['Earlier', ['sem']],
    ])
  })

  it('não altera a lista recebida', () => {
    const lista = Object.freeze([feita('a', 2026, 11, 20), feita('b', 2026, 11, 21)])
    expect(() => concluidasPorDia(lista, '2026-12-23')).not.toThrow()
  })
})
