import { fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const foco = (id, ...data) => ({ id, taskId: 'a', title: 'A', em: new Date(...data).toISOString() })
const botao = (name) => screen.getByRole('button', { name })

describe('resumo da semana', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    localStorage.setItem(
      'focos',
      JSON.stringify([foco('1', 2026, 11, 21, 9), foco('2', 2026, 11, 21, 10), foco('3', 2026, 11, 23, 8), foco('4', 2026, 11, 15, 8)]),
    )
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        { id: 'a', title: 'Relatório', iscompleted: true, completedAt: new Date(2026, 11, 22).toISOString(), pomodorosEstimated: 2, pomodorosDone: 3 },
        { id: 'b', title: 'Aberta', pomodorosDone: 1 },
      ]),
    )
  })
  afterEach(() => vi.useRealTimers())

  it('abre pelo menu e mostra os focos de cada dia e o total', () => {
    renderApp('/')
    fireEvent.click(botao('Settings'))
    fireEvent.click(screen.getByRole('link', { name: 'Weekly summary' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Weekly summary' })).toBeInTheDocument()
    expect(screen.getByText('Dec 21 to Dec 27')).toBeInTheDocument()
    const dias = within(screen.getByRole('list', { name: 'Focus sessions per day' })).getAllByRole('listitem')
    expect(dias.map((li) => li.textContent)).toEqual(['Mon2', 'Tue0', 'Wed1', 'Thu0', 'Fri0', 'Sat0', 'Sun0'])
    expect(screen.getByText('3 focus sessions, 1 h 15 min')).toBeInTheDocument()
  })

  it('compara o estimado com o feito das concluídas na semana', () => {
    renderApp('/resumo')
    const lista = within(screen.getByRole('list', { name: 'Completed tasks' })).getAllByRole('listitem')
    expect(lista).toHaveLength(1)
    expect(lista[0]).toHaveTextContent('Relatório')
    expect(lista[0]).toHaveTextContent('Estimated 2, did 3')
  })

  it('navega entre semanas e não passa da atual', () => {
    renderApp('/resumo')
    expect(botao('Next week')).toBeDisabled()
    fireEvent.click(botao('Previous week'))
    expect(screen.getByText('Dec 14 to Dec 20')).toBeInTheDocument()
    expect(screen.getByText('1 focus session, 25 min')).toBeInTheDocument()
    fireEvent.click(botao('Previous week'))
    expect(screen.getByText('No focus sessions this week.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Focus sessions per day' })).toBeNull()
    fireEvent.click(botao('Next week'))
    fireEvent.click(botao('Next week'))
    expect(screen.getByText('Dec 21 to Dec 27')).toBeInTheDocument()
  })
})
