import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moverPeloTeclado, simularLayoutDeLista } from '../../helpers/dnd'
import { renderApp } from '../../helpers/renderApp'

const lerSalvas = () => JSON.parse(localStorage.getItem('tasks'))
const ordemSalva = () => lerSalvas().map((t) => t.title)

describe('Tasks com dnd-kit', () => {
  beforeEach(() => {
    simularLayoutDeLista()
    localStorage.clear()
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        { id: 'a', title: 'A', description: 'desc A' },
        { id: 'b', title: 'B' },
        { id: 'c', title: 'C' },
      ]),
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('cada tarefa tem uma alça de arrastar', () => {
    renderApp('/')
    expect(screen.getByRole('button', { name: 'Arrastar: A' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Arrastar: C' })).toBeInTheDocument()
  })

  it('mover C para o topo pelo teclado resulta em C, A, B e grava a ordem', async () => {
    renderApp('/')
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: C' }), -2)
    expect(ordemSalva()).toEqual(['C', 'A', 'B'])
  })

  it('a ordem continua igual depois de recarregar', async () => {
    const { unmount } = renderApp('/')
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: C' }), -2)
    unmount()
    renderApp('/')
    const titulos = screen.getAllByRole('listitem').map((li) => li.querySelector('.font-medium').textContent)
    expect(titulos).toEqual(['C', 'A', 'B'])
  })

  it('mover muda só a posição e mantém os outros campos', async () => {
    renderApp('/')
    const antes = lerSalvas()
    await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: A' }), 1)
    const depois = lerSalvas()
    expect(depois).toEqual([antes[1], antes[0], antes[2]])
  })

  it('clicar no corpo do card alterna o status sem mudar a ordem', async () => {
    renderApp('/')
    await userEvent.click(screen.getByText('B'))
    expect(ordemSalva()).toEqual(['A', 'B', 'C'])
    expect(lerSalvas()[1].iscompleted).toBe(true)
  })

  it('a versão manual (↑ ↓) foi substituída', () => {
    renderApp('/')
    expect(screen.queryByRole('button', { name: /Mover para cima/ })).toBeNull()
  })
})

describe('Tasks com o relógio andando', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 18, 9, 0))
    localStorage.clear()
    localStorage.setItem(
      'tasks',
      JSON.stringify([{ id: 'a', title: 'A', createdAt: new Date(2026, 11, 17, 9, 0, 30).toISOString() }]),
    )
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('o selo "Pendente" aparece sozinho quando a tarefa completa 24h com a lista aberta', () => {
    renderApp('/')
    expect(screen.queryByText(/Pendente há/)).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(60_000))
    expect(screen.getByText('Pendente há 1 dia(s)')).toBeInTheDocument()
  })
})
