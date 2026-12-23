import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const MIN = 60_000
const botao = (name) => screen.getByRole('button', { name })
const opcao = (n) => screen.getByRole('radio', { name: `${n} minutes` })
const opcoes = () => {
  const grupo = screen.queryByRole('group', { name: 'Focus minutes' })
  return grupo ? within(grupo).getAllByRole('radio') : []
}
const tempo = () => screen.getByRole('timer').textContent
const ler = (chave) => JSON.parse(localStorage.getItem(chave))

describe('duração do foco por tarefa', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Duolingo', dueDate: '2026-12-23', repeat: 'diaria' }, { id: 'b', title: 'B' }]))
  })
  afterEach(() => vi.useRealTimers())

  it('tarefa antiga vem com 25, e escolher 10 muda o timer na hora e grava só nela', () => {
    renderApp('/task/a')
    expect(opcoes().map((radio) => radio.value)).toEqual(['5', '10', '20', '25', '30'])
    expect(opcao(25)).toBeChecked()
    expect(tempo()).toBe('25:00')
    fireEvent.click(opcao(10))
    expect(tempo()).toBe('10:00')
    expect(ler('tasks').map(({ focusMinutes }) => focusMinutes)).toEqual([10, 25])
  })

  it('some com o foco rodando ou pausado, e Restart traz de volta', () => {
    renderApp('/task/a')
    fireEvent.click(opcao(10))
    fireEvent.click(botao('Start'))
    act(() => vi.advanceTimersByTime(3 * MIN))
    expect(opcoes()).toHaveLength(0)
    fireEvent.click(botao('Pause'))
    expect(opcoes()).toHaveLength(0)
    expect(tempo()).toBe('07:00')
    fireEvent.click(botao('Restart'))
    expect(opcao(10)).toBeChecked()
    expect(tempo()).toBe('10:00')
    expect(ler('focos')).toBeNull()
  })

  it('um foco de 10 minutos soma 1 pomodoro e 10 minutos, e a próxima herda a duração', () => {
    const { unmount } = renderApp('/task/a')
    fireEvent.click(opcao(10))
    fireEvent.click(botao('Start'))
    act(() => vi.advanceTimersByTime(10 * MIN + 1000))
    expect(screen.getByText('1 of 1 pomodoros')).toBeInTheDocument()
    expect(tempo()).toBe('05:00')
    expect(opcoes()).toHaveLength(0)
    expect(ler('focos')).toMatchObject([{ taskId: 'a', minutos: 10 }])
    unmount()
    renderApp('/')
    fireEvent.click(botao('Done: Duolingo'))
    expect(ler('tasks')[1]).toMatchObject({ title: 'Duolingo', dueDate: '2026-12-24', focusMinutes: 10 })
  })

  it('com o app fechado, o foco conta com a duração escolhida', () => {
    const app = renderApp('/task/a')
    fireEvent.click(opcao(5))
    fireEvent.click(botao('Start'))
    app.unmount()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 6))
    renderApp('/task/a')
    expect(ler('focos')).toMatchObject([{ em: new Date(2026, 11, 23, 9, 5).toISOString(), minutos: 5 }])
  })

  it('tarefa concluída não oferece as opções', () => {
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'A', iscompleted: true }]))
    renderApp('/task/a')
    expect(opcoes()).toHaveLength(0)
  })
})
