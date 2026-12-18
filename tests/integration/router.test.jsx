import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderApp } from '../helpers/renderApp'

describe('rotas', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('a rota / mostra o formulário e as tarefas vindas do provider', () => {
    localStorage.setItem('tasks', JSON.stringify([{ id: 'a', title: 'Vinda do provider' }]))
    renderApp('/')
    expect(screen.getByLabelText('Título da tarefa')).toBeInTheDocument()
    expect(screen.getByText('Vinda do provider')).toBeInTheDocument()
  })
})
