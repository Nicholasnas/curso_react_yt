import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'

function renderApp() {
  return render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )
}

const lerSalvas = () => JSON.parse(localStorage.getItem('tasks'))

describe('App com o modelo novo', () => {
  beforeEach(() => {
    localStorage.clear()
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
    await userEvent.type(screen.getByLabelText('Título da tarefa'), 'Estudar React')
    await userEvent.type(screen.getByLabelText('Descrição da tarefa'), 'Capítulo 21')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }))
    const [salva] = lerSalvas()
    expect(salva).toMatchObject({
      title: 'Estudar React',
      description: 'Capítulo 21',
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
    await userEvent.type(screen.getByLabelText('Título da tarefa'), 'Concluir')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }))
    await userEvent.click(screen.getByRole('button', { name: /Concluir/ }))
    expect(Number.isNaN(Date.parse(lerSalvas()[0].completedAt))).toBe(false)
  })

  it('recusa título só com espaços e mostra a mensagem do PRD', async () => {
    renderApp()
    await userEvent.type(screen.getByLabelText('Título da tarefa'), '   ')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar' }))
    expect(screen.getByText('Informe o título da tarefa.')).toBeInTheDocument()
    expect(lerSalvas()).toEqual([])
  })

  it('limita o título a 200 caracteres e a descrição a 2000', () => {
    renderApp()
    expect(screen.getByLabelText('Título da tarefa')).toHaveAttribute('maxlength', '200')
    expect(screen.getByLabelText('Descrição da tarefa')).toHaveAttribute('maxlength', '2000')
  })

  it('guarda o valor ilegível em tasks_backup e mostra a lista vazia', () => {
    localStorage.setItem('tasks', 'isso não é json')
    renderApp()
    expect(localStorage.getItem('tasks_backup')).toBe('isso não é json')
    expect(screen.getByText('Nenhuma tarefa ainda. Adicione a primeira acima!')).toBeInTheDocument()
  })
})
