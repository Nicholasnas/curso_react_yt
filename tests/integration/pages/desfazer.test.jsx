import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'
import { alertasFalsos } from '../../helpers/alertas'

const MIN = 60_000
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const ids = () => ler('tasks').map((t) => t.id)
const botao = (name) => screen.getByRole('button', { name })
const excluir = async (router, id) => {
  await act(() => router.navigate(`/task/${id}`))
  await act(async () => fireEvent.click(botao('Delete task')))
}
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const alertas = alertasFalsos()

describe('desfazer exclusão', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        { id: 'a', title: 'A' },
        { id: 'b', title: 'B', priority: 'alta', pomodorosDone: 2, subtasks: [{ id: 's', title: 'Passo', done: true }] },
        { id: 'c', title: 'C' },
      ]),
    )
  })
  afterEach(() => vi.useRealTimers())

  it('Desfazer devolve a tarefa à mesma posição, com todos os campos', async () => {
    const { router } = renderApp('/', { alertas })
    const antes = ler('tasks')
    await excluir(router, 'b')
    expect(ids()).toEqual(['a', 'c'])
    expect(screen.getByText('Task deleted').closest('[role=status]')).not.toBeNull()
    fireEvent.click(botao('Undo'))
    expect(ler('tasks')).toEqual(antes)
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
  })

  it('o aviso fica até 8 segundos e depois some', async () => {
    const { router } = renderApp('/', { alertas })
    await excluir(router, 'a')
    passar(7_900)
    expect(botao('Undo')).toBeInTheDocument()
    passar(200)
    expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull()
    expect(ids()).toEqual(['b', 'c'])
  })

  it('outra exclusão troca o aviso e recomeça os 8 segundos', async () => {
    const { router } = renderApp('/', { alertas })
    await excluir(router, 'a')
    passar(5_000)
    await excluir(router, 'b')
    passar(5_000)
    fireEvent.click(botao('Undo'))
    expect(ids()).toEqual(['b', 'c'])
  })

  it('o timer da tarefa volta pausado no tempo da exclusão', async () => {
    const { router } = renderApp('/task/b', { alertas })
    fireEvent.click(botao('Start'))
    passar(10 * MIN)
    await excluir(router, 'b')
    expect(screen.queryByRole('complementary')).toBeNull()
    passar(5_000)
    fireEvent.click(botao('Undo'))
    expect(screen.getByRole('complementary')).toHaveTextContent('Focus paused')
    expect(screen.getByRole('timer')).toHaveTextContent('15:00')
  })

  it('devolver uma tarefa não tira do painel a que está rodando agora', async () => {
    const { router } = renderApp('/task/b', { alertas })
    fireEvent.click(botao('Start'))
    await excluir(router, 'b')
    await act(() => router.navigate('/task/a'))
    fireEvent.click(botao('Start'))
    fireEvent.click(botao('Undo'))
    await act(() => router.navigate('/'))
    expect(ids()).toEqual(['a', 'b', 'c'])
    expect(screen.getByRole('complementary')).toHaveTextContent('Focus now')
    expect(screen.getByRole('complementary').querySelector('h2')).toHaveTextContent('A')
  })
})
