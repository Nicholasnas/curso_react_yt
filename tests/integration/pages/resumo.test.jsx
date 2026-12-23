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
    fireEvent.click(botao('Configurações'))
    fireEvent.click(screen.getByRole('link', { name: 'Resumo da semana' }))
    expect(screen.getByRole('heading', { level: 1, name: 'Resumo da semana' })).toBeInTheDocument()
    expect(screen.getByText('21/12 a 27/12')).toBeInTheDocument()
    const dias = within(screen.getByRole('list', { name: 'Focos por dia' })).getAllByRole('listitem')
    expect(dias.map((li) => li.textContent)).toEqual(['seg2', 'ter0', 'qua1', 'qui0', 'sex0', 'sáb0', 'dom0'])
    expect(screen.getByText('3 focos, 1 h 15 min')).toBeInTheDocument()
  })

  it('compara o estimado com o feito das concluídas na semana', () => {
    renderApp('/resumo')
    const lista = within(screen.getByRole('list', { name: 'Tarefas concluídas' })).getAllByRole('listitem')
    expect(lista).toHaveLength(1)
    expect(lista[0]).toHaveTextContent('Relatório')
    expect(lista[0]).toHaveTextContent('Estimou 2, fez 3')
  })

  it('navega entre semanas e não passa da atual', () => {
    renderApp('/resumo')
    expect(botao('Próxima semana')).toBeDisabled()
    fireEvent.click(botao('Semana anterior'))
    expect(screen.getByText('14/12 a 20/12')).toBeInTheDocument()
    expect(screen.getByText('1 foco, 25 min')).toBeInTheDocument()
    fireEvent.click(botao('Semana anterior'))
    expect(screen.getByText('Nenhum foco registrado nesta semana.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Focos por dia' })).toBeNull()
    fireEvent.click(botao('Próxima semana'))
    fireEvent.click(botao('Próxima semana'))
    expect(screen.getByText('21/12 a 27/12')).toBeInTheDocument()
  })
})
