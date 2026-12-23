import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const MIN = 60_000
const ler = (chave) => JSON.parse(localStorage.getItem(chave))
const ids = () => ler('tasks').map((t) => t.id)
const botao = (name) => screen.getByRole('button', { name })
const excluir = (i) => fireEvent.click(screen.getAllByRole('button', { name: 'Excluir tarefa' })[i])
const passar = (ms) => act(() => vi.advanceTimersByTime(ms))
const alertas = { prepararNoGesto: vi.fn(), avisar: vi.fn() }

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

  it('Desfazer devolve a tarefa à mesma posição, com todos os campos', () => {
    renderApp('/', { alertas })
    const antes = ler('tasks')
    excluir(1)
    expect(ids()).toEqual(['a', 'c'])
    expect(screen.getByText('Tarefa excluída').closest('[role=status]')).not.toBeNull()
    fireEvent.click(botao('Desfazer'))
    expect(ler('tasks')).toEqual(antes)
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull()
  })

  it('o aviso fica até 8 segundos e depois some', () => {
    renderApp('/', { alertas })
    excluir(0)
    passar(7_900)
    expect(botao('Desfazer')).toBeInTheDocument()
    passar(200)
    expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull()
    expect(ids()).toEqual(['b', 'c'])
  })

  it('outra exclusão troca o aviso e recomeça os 8 segundos', () => {
    renderApp('/', { alertas })
    excluir(0)
    passar(5_000)
    excluir(0)
    passar(5_000)
    fireEvent.click(botao('Desfazer'))
    expect(ids()).toEqual(['b', 'c'])
  })

  it('o timer da tarefa volta pausado no tempo da exclusão', async () => {
    const { router } = renderApp('/task/b', { alertas })
    fireEvent.click(botao('Iniciar'))
    passar(10 * MIN)
    await act(() => router.navigate('/'))
    excluir(1)
    expect(screen.queryByRole('complementary')).toBeNull()
    passar(5_000)
    fireEvent.click(botao('Desfazer'))
    expect(screen.getByRole('complementary')).toHaveTextContent('Foco pausado')
    expect(screen.getByRole('timer')).toHaveTextContent('15:00')
  })

  it('devolver uma tarefa não tira do painel a que está rodando agora', async () => {
    const { router } = renderApp('/task/b', { alertas })
    fireEvent.click(botao('Iniciar'))
    await act(() => router.navigate('/'))
    excluir(1)
    await act(() => router.navigate('/task/a'))
    fireEvent.click(botao('Iniciar'))
    fireEvent.click(botao('Desfazer'))
    await act(() => router.navigate('/'))
    expect(ids()).toEqual(['a', 'b', 'c'])
    expect(screen.getByRole('complementary')).toHaveTextContent('Foque agora')
    expect(screen.getByRole('complementary').querySelector('h2')).toHaveTextContent('A')
  })
})
