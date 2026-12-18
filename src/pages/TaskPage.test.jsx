import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'

const tarefa = { id: 'a1', title: 'Pagar conta de luz', description: 'Vence dia 20' }

describe('TaskPage', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem('tasks', JSON.stringify([tarefa]))
  })

  it('"Ver detalhes" leva a /task/<id> sem título nem descrição na URL', async () => {
    const { router } = renderApp('/')
    await userEvent.click(screen.getByRole('button', { name: 'Ver detalhes' }))
    expect(router.state.location.pathname).toBe('/task/a1')
    expect(router.state.location.search).toBe('')
    expect(router.state.location.pathname).not.toContain('Pagar')
  })

  it('mostra o título e a descrição da tarefa do id', () => {
    renderApp('/task/a1')
    expect(screen.getByRole('heading', { name: 'Pagar conta de luz' })).toBeInTheDocument()
    expect(screen.getByText('Vence dia 20')).toBeInTheDocument()
  })

  it('id inexistente mostra "Tarefa não encontrada" e o botão volta para a lista', async () => {
    const { router } = renderApp('/task/nao-existe')
    expect(screen.getByText('Tarefa não encontrada')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Voltar para a lista' }))
    expect(router.state.location.pathname).toBe('/')
  })
})
