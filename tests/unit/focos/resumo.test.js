import { describe, expect, it } from 'vitest'
import { diasDaSemana, formatarMinutos, linhasDaSemana, minutosPorDia } from '@/focos/resumo'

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

describe('minutosPorDia', () => {
  it('soma os minutos no dia do aparelho e ignora o que é de outra semana', () => {
    const focos = [
      { em: em(2026, 11, 21, 0, 1), minutos: 10 },
      { em: em(2026, 11, 27, 23, 59), minutos: 25 },
      { em: em(2026, 11, 27, 12), minutos: 5 },
      { em: em(2026, 11, 20, 23, 59), minutos: 30 },
      { em: em(2026, 11, 28, 0, 0), minutos: 30 },
    ]
    expect(minutosPorDia(focos, SEMANA)).toEqual([10, 0, 0, 0, 0, 0, 30])
  })
})

describe('linhasDaSemana', () => {
  const t = (id, title, dia, extra) => ({
    id, title, iscompleted: dia !== null, completedAt: dia && em(2026, 11, dia, 10), pomodorosEstimated: 1, pomodorosDone: 1, ...extra,
  })
  const f = (taskId, title, dia, minutos = 10) => ({ id: `${taskId}:${dia}`, taskId, title, em: em(2026, 11, dia, 9), minutos })

  it('reúne a rotina de mesmo título: "Duolingo, 5 vezes, 50 min"', () => {
    const dias = [21, 22, 23, 24, 25]
    const tasks = dias.map((dia) => t(`d${dia}`, 'Duolingo', dia))
    const focos = dias.map((dia) => f(`d${dia}`, 'Duolingo', dia))
    expect(linhasDaSemana(tasks, focos, SEMANA)).toEqual([
      { title: 'Duolingo', vezes: 5, minutos: 50, revisao: false, excluida: false, estimados: 5, feitos: 5 },
    ])
  })

  it('o foco da revisão tem linha própria, sem aparecer como tarefa excluída', () => {
    const tasks = [t('a', 'Review', 22)]
    const focos = [f('review', 'Review', 22, 25), f('review', 'Review', 23, 25), f('a', 'Review', 22, 10)]
    expect(linhasDaSemana(tasks, focos, SEMANA)).toMatchObject([
      { title: 'Review', revisao: true, excluida: false, minutos: 50, feitos: 2, vezes: 0 },
      { title: 'Review', revisao: false, excluida: false, minutos: 10, vezes: 1 },
    ])
  })

  it('traz as concluídas sem timer e as que tiveram foco sem concluir, e deixa de fora o resto', () => {
    const tasks = [
      t('a', 'Sem timer', 22, { pomodorosDone: 0 }),
      t('b', 'Aberta com foco', null, { pomodorosEstimated: 2 }),
      t('c', 'Aberta sem foco', null),
      t('d', 'Semana passada', 20),
      { ...t('e', 'Sem data', null), iscompleted: true },
    ]
    expect(linhasDaSemana(tasks, [f('b', 'Aberta com foco', 23, 25), f('d', 'Semana passada', 20)], SEMANA)).toEqual([
      { title: 'Aberta com foco', vezes: 0, minutos: 25, revisao: false, excluida: false, estimados: 2, feitos: 1 },
      { title: 'Sem timer', vezes: 1, minutos: 0, revisao: false, excluida: false, estimados: 1, feitos: 0 },
    ])
  })

  it('mantém os focos de tarefas excluídas, sozinhas ou junto de outra de mesmo título', () => {
    const focos = [f('x', 'Excluída', 21, 30), f('y', 'Ler', 22), f('z', 'Ler', 23)]
    expect(linhasDaSemana([t('z', 'Ler', 23)], focos, SEMANA)).toEqual([
      { title: 'Excluída', vezes: 0, minutos: 30, revisao: false, excluida: true, estimados: 0, feitos: 1 },
      { title: 'Ler', vezes: 1, minutos: 20, revisao: false, excluida: false, estimados: 1, feitos: 2 },
    ])
  })

  it('usa o título atual da tarefa renomeada', () => {
    expect(linhasDaSemana([t('a', 'Nome novo', 23)], [f('a', 'Nome velho', 22)], SEMANA)).toHaveLength(1)
  })
})

it.each([[0, '0 min'], [10, '10 min'], [60, '1 h'], [75, '1 h 15 min']])('%i minutos viram "%s"', (total, texto) => {
  expect(formatarMinutos(total)).toBe(texto)
})
