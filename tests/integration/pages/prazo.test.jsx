import { act, fireEvent, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const salvar = (lista) => localStorage.setItem('tasks', JSON.stringify(lista))
const salvas = () => JSON.parse(localStorage.getItem('tasks'))
const secao = (name) => within(screen.getByRole('region', { name }))
const card = (titulo) => within(screen.getByText(titulo).closest('li'))

describe('prazo', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 9, 0))
    localStorage.clear()
  })
  afterEach(() => vi.useRealTimers())

  it('definir e tirar o prazo nos detalhes; a repetição só aparece com prazo', () => {
    salvar([{ id: 'a', title: 'A' }])
    renderApp('/task/a')
    expect(screen.queryByLabelText('Repeat')).toBeNull()
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2026-12-30' } })
    fireEvent.change(screen.getByLabelText('Repeat'), { target: { value: 'semanal' } })
    expect(salvas()[0]).toMatchObject({ dueDate: '2026-12-30', repeat: 'semanal' })
    fireEvent.click(screen.getByRole('button', { name: 'Remove due date' }))
    expect(salvas()[0]).toMatchObject({ dueDate: null, repeat: null })
  })

  it('o que vence hoje ou venceu entra em Hoje sozinho, pode ser adiado e não tem o selo "Pending"', () => {
    const createdAt = new Date(2026, 11, 1).toISOString()
    salvar([
      { id: 'a', title: 'A', dueDate: '2026-12-20', createdAt },
      { id: 'b', title: 'B', dueDate: '2026-12-23', createdAt },
      { id: 'c', title: 'C', dueDate: '2026-12-24', createdAt },
    ])
    renderApp('/')
    expect(secao('Today').getByText('Overdue')).toBeInTheDocument()
    expect(secao('Today').getByText('Due today')).toBeInTheDocument()
    expect(secao('Later').getByText('Due Dec 24')).toBeInTheDocument()
    expect(screen.queryByText(/Pending/)).toBeNull()
    expect(card('A').getByRole('button', { name: 'Move to Later' })).toBeInTheDocument()
    expect(card('A').queryByRole('button', { name: 'Do today' })).toBeNull()
    expect(card('C').getByRole('button', { name: 'Do today' })).toBeInTheDocument()
  })

  it('com o app aberto na virada do dia, a tarefa entra em Hoje', () => {
    vi.setSystemTime(new Date(2026, 11, 23, 23, 58))
    salvar([{ id: 'c', title: 'C', dueDate: '2026-12-24' }])
    renderApp('/')
    expect(secao('Later').getByText('C')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(3 * 60_000))
    expect(secao('Today').getByText('Due today')).toBeInTheDocument()
  })

  it('concluir uma semanal cria a próxima em Depois, e reabrir a remove', () => {
    salvar([{ id: 'a', title: 'Regar', dueDate: '2026-12-23', repeat: 'semanal' }])
    renderApp('/')
    fireEvent.click(screen.getByRole('button', { name: 'Done: Regar' }))
    expect(secao('Later').getByText('Due Dec 30')).toBeInTheDocument()
    expect(secao('Later').getByText('every week')).toBeInTheDocument()
    fireEvent.click(secao('Today').getByRole('button', { name: 'Done: Regar' }))
    expect(screen.getAllByText('Regar')).toHaveLength(1)
  })

  it('concluídas de dias anteriores só montam os cards ao abrir, em grupos por dia', async () => {
    salvar([
      { id: 'v', title: 'Velha', iscompleted: true, completedAt: new Date(2026, 11, 20, 9).toISOString() },
      { id: 'o', title: 'De ontem', iscompleted: true, completedAt: new Date(2026, 11, 22, 9).toISOString() },
      { id: 'l', title: 'Sem data', iscompleted: true },
      { id: 'h', title: 'De agora', iscompleted: true, completedAt: new Date(2026, 11, 23, 8).toISOString() },
    ])
    renderApp('/')
    expect(screen.getByText('De agora')).toBeInTheDocument()
    expect(screen.queryByText('De ontem')).toBeNull()
    const recolhidas = screen.getByText('Completed (3)').closest('details')
    await act(async () => {
      recolhidas.open = true
      await vi.advanceTimersByTimeAsync(10)
    })
    expect(secao('Yesterday').getByText('De ontem')).toBeInTheDocument()
    expect(secao('Sun, Dec 20').getByText('Velha')).toBeInTheDocument()
    expect(secao('Earlier').getByText('Sem data')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Done: De ontem' }))
    expect(salvas()[1].iscompleted).toBe(false)
  })
})
