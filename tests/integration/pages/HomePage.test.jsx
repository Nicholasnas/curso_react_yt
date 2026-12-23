import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../helpers/renderApp'

const lerSalvas = () => JSON.parse(localStorage.getItem('tasks'))

describe('HomePage com o modelo novo', () => {
  beforeEach(() => {
    localStorage.clear()
  })
  afterEach(() => vi.useRealTimers())

  it('o título da tela é o dia de hoje e muda à meia-noite', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 23, 23, 59, 30))
    renderApp()
    expect(screen.getByRole('heading', { level: 1, name: 'Wed, Dec 23' })).toBeInTheDocument()
    act(() => vi.advanceTimersByTime(60_000))
    expect(screen.getByRole('heading', { level: 1, name: 'Thu, Dec 24' })).toBeInTheDocument()
  })

  it('mostra a tarefa antiga e regrava com os campos novos', () => {
    localStorage.setItem(
      'tasks',
      JSON.stringify([{ id: 'v1', title: 'Tarefa antiga', description: 'd', iscompleted: true }]),
    )
    renderApp()
    expect(screen.getByText('Tarefa antiga')).toBeInTheDocument()
    const [salva] = lerSalvas()
    expect(salva).toMatchObject({
      id: 'v1',
      title: 'Tarefa antiga',
      description: 'd',
      iscompleted: true,
      completedAt: null,
      priority: 'media',
      subtasks: [],
      pomodorosEstimated: 1,
      pomodorosDone: 0,
    })
    expect(Number.isNaN(Date.parse(salva.createdAt))).toBe(false)
  })

  it('cria a tarefa com o modelo completo', async () => {
    renderApp()
    await userEvent.type(screen.getByLabelText('Task title'), 'Estudar React')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    const [salva] = lerSalvas()
    expect(salva).toMatchObject({
      title: 'Estudar React',
      description: '',
      iscompleted: false,
      completedAt: null,
      priority: 'media',
      subtasks: [],
      pomodorosEstimated: 1,
      pomodorosDone: 0,
    })
    expect(typeof salva.id).toBe('string')
    expect(Number.isNaN(Date.parse(salva.createdAt))).toBe(false)
  })

  it('grava completedAt ao concluir a tarefa', async () => {
    renderApp()
    await userEvent.type(screen.getByLabelText('Task title'), 'Concluir')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    await userEvent.click(screen.getByRole('button', { name: 'Done: Concluir' }))
    expect(Number.isNaN(Date.parse(lerSalvas()[0].completedAt))).toBe(false)
  })

  it('recusa título só com espaços e mostra a mensagem do PRD', async () => {
    renderApp()
    await userEvent.type(screen.getByLabelText('Task title'), '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(screen.getByText('Enter a task title.')).toBeInTheDocument()
    expect(lerSalvas()).toEqual([])
  })

  it('limita o título a 200 caracteres', () => {
    renderApp()
    expect(screen.getByLabelText('Task title')).toHaveAttribute('maxlength', '200')
  })

  it('guarda o valor ilegível em tasks_backup e mostra a lista vazia', () => {
    localStorage.setItem('tasks', 'isso não é json')
    renderApp()
    expect(localStorage.getItem('tasks_backup')).toBe('isso não é json')
    expect(screen.getByText('No tasks yet. Add your first one above!')).toBeInTheDocument()
  })
})
