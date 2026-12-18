import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../test/renderApp'

const ordemSalva = () => JSON.parse(localStorage.getItem('tasks')).map((t) => t.title)

const itemDa = (titulo) => screen.getByText(titulo).closest('li')

describe('Tasks com reordenação manual', () => {
  beforeEach(() => {
    localStorage.clear()
    localStorage.setItem(
      'tasks',
      JSON.stringify([
        { id: 'a', title: 'A' },
        { id: 'b', title: 'B' },
        { id: 'c', title: 'C' },
      ]),
    )
  })

  it('↑ na segunda tarefa troca com a primeira e grava a ordem', async () => {
    renderApp('/')
    await userEvent.click(screen.getByRole('button', { name: 'Mover para cima: B' }))
    expect(ordemSalva()).toEqual(['B', 'A', 'C'])
  })

  it('↓ na primeira tarefa troca com a segunda', async () => {
    renderApp('/')
    await userEvent.click(screen.getByRole('button', { name: 'Mover para baixo: A' }))
    expect(ordemSalva()).toEqual(['B', 'A', 'C'])
  })

  it('desabilita ↑ na primeira tarefa e ↓ na última', () => {
    renderApp('/')
    expect(screen.getByRole('button', { name: 'Mover para cima: A' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Mover para baixo: C' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Mover para cima: B' })).toBeEnabled()
  })

  it('arrastar C e soltar sobre A coloca C no topo', () => {
    renderApp('/')
    const dataTransfer = { setData: vi.fn(), effectAllowed: '' }
    fireEvent.dragStart(itemDa('C'), { dataTransfer })
    fireEvent.dragOver(itemDa('A'), { dataTransfer })
    fireEvent.drop(itemDa('A'), { dataTransfer })
    expect(ordemSalva()).toEqual(['C', 'A', 'B'])
  })

  it('clicar no corpo do card alterna o status sem mudar a ordem', async () => {
    renderApp('/')
    await userEvent.click(screen.getByText('B'))
    const salvas = JSON.parse(localStorage.getItem('tasks'))
    expect(salvas.map((t) => t.title)).toEqual(['A', 'B', 'C'])
    expect(salvas[1].iscompleted).toBe(true)
  })
})
