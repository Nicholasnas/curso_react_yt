import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const HOJE = '2026-12-23'
const secao = (name) => screen.queryByRole('region', { name })
const titulos = (nome) => (secao(nome) ? within(secao(nome)).queryAllByRole('listitem').map((li) => li.querySelector('.font-medium').textContent) : [])
const acao = (titulo, name) => fireEvent.click(within(screen.getByRole('button', { name: `Drag: ${titulo}` }).closest('li')).getByRole('button', { name }))
const aviso = () => screen.queryByText('Moved to tomorrow')
const salvas = () => JSON.parse(localStorage.getItem('tasks'))

describe('planejar pelos botões', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([
      { id: 'a', title: 'A', dueDate: '2026-12-20', repeat: 'semanal' },
      { id: 'b', title: 'B', todaySince: HOJE },
      { id: 'c', title: 'C' },
    ]))
  })
  afterEach(() => vi.useRealTimers())

  it('adiar a que vence muda o prazo para amanhã, avisa, e Undo devolve tudo', () => {
    renderApp('/')
    const antes = salvas()
    acao('A', 'Move to Later')
    expect(titulos('Later')).toEqual(['A', 'C'])
    expect(salvas()[0]).toMatchObject({ dueDate: '2026-12-24', repeatWeekday: 0 })
    expect(aviso()).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(salvas()).toEqual(antes)
    expect(titulos('Today')).toEqual(['A', 'B'])
    expect(aviso()).toBeNull()
  })

  it('o aviso some depois de 8 segundos, e o prazo novo fica', () => {
    renderApp('/')
    acao('A', 'Move to Later')
    act(() => vi.advanceTimersByTime(7_900))
    expect(aviso()).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(200))
    expect(aviso()).toBeNull()
    expect(salvas()[0].dueDate).toBe('2026-12-24')
  })

  it('tirar de Today uma tarefa sem prazo não mostra aviso', () => {
    renderApp('/')
    acao('B', 'Move to Later')
    expect(titulos('Today')).toEqual(['A'])
    expect(aviso()).toBeNull()
  })

  it('o timer continua rodando quando a tarefa muda de seção', () => {
    const app = renderApp('/task/a')
    fireEvent.click(screen.getByRole('button', { name: 'Start' }))
    app.unmount()
    renderApp('/')
    act(() => vi.advanceTimersByTime(60_000))
    acao('A', 'Move to Later')
    act(() => vi.advanceTimersByTime(60_000))
    expect(within(secao('Later')).getByText('In progress')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('23:00')
  })
})
