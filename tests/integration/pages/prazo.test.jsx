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
    expect(screen.queryByLabelText('Repetir')).toBeNull()
    fireEvent.change(screen.getByLabelText('Prazo'), { target: { value: '2026-12-30' } })
    fireEvent.change(screen.getByLabelText('Repetir'), { target: { value: 'semanal' } })
    expect(salvas()[0]).toMatchObject({ dueDate: '2026-12-30', repeat: 'semanal' })
    fireEvent.click(screen.getByRole('button', { name: 'Tirar prazo' }))
    expect(salvas()[0]).toMatchObject({ dueDate: null, repeat: null })
  })

  it('o que vence hoje ou venceu entra em Hoje sozinho, sem botão de sol nem selo "Pendente"', () => {
    const createdAt = new Date(2026, 11, 1).toISOString()
    salvar([
      { id: 'a', title: 'A', dueDate: '2026-12-20', createdAt },
      { id: 'b', title: 'B', dueDate: '2026-12-23', createdAt },
      { id: 'c', title: 'C', dueDate: '2026-12-24', createdAt },
    ])
    renderApp('/')
    expect(secao('Hoje').getByText('Atrasada')).toBeInTheDocument()
    expect(secao('Hoje').getByText('Vence hoje')).toBeInTheDocument()
    expect(secao('Depois').getByText('Vence em 24/12')).toBeInTheDocument()
    expect(screen.queryByText(/Pendente/)).toBeNull()
    expect(card('A').queryByRole('button', { name: /Fazer hoje|Deixar para depois/ })).toBeNull()
    expect(card('C').getByRole('button', { name: 'Fazer hoje' })).toBeInTheDocument()
  })

  it('com o app aberto na virada do dia, a tarefa entra em Hoje', () => {
    vi.setSystemTime(new Date(2026, 11, 23, 23, 58))
    salvar([{ id: 'c', title: 'C', dueDate: '2026-12-24' }])
    renderApp('/')
    expect(secao('Depois').getByText('C')).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(3 * 60_000))
    expect(secao('Hoje').getByText('Vence hoje')).toBeInTheDocument()
  })

  it('concluir uma semanal cria a próxima em Depois, e reabrir a remove', () => {
    salvar([{ id: 'a', title: 'Regar', dueDate: '2026-12-23', repeat: 'semanal' }])
    renderApp('/')
    fireEvent.click(screen.getByText('Regar'))
    expect(secao('Depois').getByText('Vence em 30/12')).toBeInTheDocument()
    expect(secao('Depois').getByText('Repete: toda semana')).toBeInTheDocument()
    fireEvent.click(secao('Hoje').getByText('Regar'))
    expect(screen.getAllByText('Regar')).toHaveLength(1)
  })

  it('concluídas de dias anteriores ficam recolhidas; a de hoje continua à vista', () => {
    salvar([
      { id: 'v', title: 'Velha', iscompleted: true, completedAt: new Date(2026, 11, 20).toISOString() },
      { id: 'l', title: 'Sem data', iscompleted: true },
      { id: 'h', title: 'De agora', iscompleted: true, completedAt: new Date(2026, 11, 23, 8).toISOString() },
    ])
    renderApp('/')
    const recolhidas = screen.getByText('Concluídas (2)').closest('details')
    expect(recolhidas).not.toHaveAttribute('open')
    expect(within(recolhidas).getByText('Velha')).toBeInTheDocument()
    expect(within(recolhidas).queryByText('De agora')).toBeNull()
  })
})
