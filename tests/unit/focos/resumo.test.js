import { describe, expect, it } from 'vitest'
import { diasDaSemana, focosPorDia, tarefasDaSemana, tempoDeFoco } from '@/focos/resumo'

const SEMANA = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']
const em = (...partes) => new Date(...partes).toISOString()

describe('diasDaSemana', () => {
  it.each([['2026-12-21'], ['2026-12-23'], ['2026-12-27']])('%s cai na semana de segunda a domingo', (dia) => {
    expect(diasDaSemana(dia)).toEqual(SEMANA)
  })

  it('anda entre semanas, atravessando o ano', () => {
    expect(diasDaSemana('2026-12-23', 1)[0]).toBe('2026-12-28')
    expect(diasDaSemana('2026-12-23', 1)[6]).toBe('2027-01-03')
    expect(diasDaSemana('2026-12-23', -1)[0]).toBe('2026-12-14')
  })
})

describe('focosPorDia', () => {
  it('conta no dia do aparelho e ignora o que é de outra semana', () => {
    const focos = [
      { em: em(2026, 11, 21, 0, 1) },
      { em: em(2026, 11, 27, 23, 59) },
      { em: em(2026, 11, 27, 12) },
      { em: em(2026, 11, 20, 23, 59) },
      { em: em(2026, 11, 28, 0, 0) },
    ]
    expect(focosPorDia(focos, SEMANA)).toEqual([1, 0, 0, 0, 0, 0, 2])
  })
})

describe('tarefasDaSemana', () => {
  it('traz só as concluídas na semana, com estimado e feito', () => {
    const t = (id, extra) => ({ id, title: id, iscompleted: true, pomodorosEstimated: 2, pomodorosDone: 3, ...extra })
    const lista = [
      t('a', { completedAt: em(2026, 11, 22, 10) }),
      t('b', { completedAt: em(2026, 11, 20, 10) }),
      t('c', { completedAt: null }),
      t('d', { iscompleted: false, completedAt: null }),
    ]
    expect(tarefasDaSemana(lista, SEMANA)).toEqual([{ id: 'a', title: 'a', estimados: 2, feitos: 3 }])
  })
})

it.each([[1, '25 min'], [2, '50 min'], [3, '1 h 15 min'], [12, '5 h']])('%i focos somam %s', (focos, texto) => {
  expect(tempoDeFoco(focos)).toBe(texto)
})
