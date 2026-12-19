import { act, fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moverPeloTeclado, simularLayoutDeLista } from '../../helpers/dnd'
import { renderApp } from '../../helpers/renderApp'

const salva = () => JSON.parse(localStorage.getItem('tasks'))[0]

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

  it('adicionar um passo grava no storage', async () => {
    renderApp('/task/a1')
    await userEvent.type(screen.getByLabelText('Novo passo'), 'Pegar o boleto')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar passo' }))
    expect(salva().subtasks.map((s) => s.title)).toEqual(['Pegar o boleto'])
    expect(screen.getByText('Agora: Pegar o boleto')).toBeInTheDocument()
  })

  it('marcar o passo grava no storage e o "Agora" volta para o título', async () => {
    renderApp('/task/a1')
    await userEvent.type(screen.getByLabelText('Novo passo'), 'Pegar o boleto')
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar passo' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Passo feito: Pegar o boleto' }))
    expect(salva().subtasks[0].done).toBe(true)
    expect(screen.getByText('Agora: Pagar conta de luz')).toBeInTheDocument()
  })

  it('mudar a prioridade grava no storage', async () => {
    renderApp('/task/a1')
    await userEvent.selectOptions(screen.getByLabelText('Prioridade'), 'alta')
    expect(salva().priority).toBe('alta')
  })

  it('a estimativa fora do intervalo é limitada e gravada', () => {
    renderApp('/task/a1')
    fireEvent.change(screen.getByLabelText('Pomodoros estimados'), { target: { value: '30' } })
    expect(salva().pomodorosEstimated).toBe(20)
  })

  describe('com relógio simulado', () => {
    beforeEach(() => {
      vi.useFakeTimers()
      vi.setSystemTime(new Date(2026, 11, 18, 9, 0))
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('25 minutos de foco somam 1 em pomodorosDone no storage', () => {
      renderApp('/task/a1')
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      act(() => vi.advanceTimersByTime(25 * 60_000 + 1_000))
      expect(salva().pomodorosDone).toBe(1)
      expect(screen.getByText('1 de 1 pomodoros')).toBeInTheDocument()
    })

    it('sair da página com o timer rodando não deixa timer pendente', () => {
      const { unmount } = renderApp('/task/a1')
      fireEvent.click(screen.getByRole('button', { name: 'Iniciar' }))
      expect(vi.getTimerCount()).toBeGreaterThan(0)
      unmount()
      expect(vi.getTimerCount()).toBe(0)
    })
  })

  describe('com um roteiro de três passos', () => {
    const passosSalvos = () => salva().subtasks.map((s) => s.title)

    beforeEach(() => {
      simularLayoutDeLista()
      localStorage.setItem(
        'tasks',
        JSON.stringify([
          {
            ...tarefa,
            subtasks: [
              { id: 's1', title: 'Pegar o boleto' },
              { id: 's2', title: 'Abrir o app do banco' },
              { id: 's3', title: 'Pagar' },
            ],
          },
        ]),
      )
    })

    afterEach(() => {
      vi.restoreAllMocks()
    })

    it('excluir um passo remove só ele do storage e da tela', async () => {
      renderApp('/task/a1')
      await userEvent.click(screen.getByRole('button', { name: 'Excluir passo: Abrir o app do banco' }))
      expect(passosSalvos()).toEqual(['Pegar o boleto', 'Pagar'])
      expect(screen.queryByText('Abrir o app do banco')).not.toBeInTheDocument()
    })

    it('mover o último passo para o topo grava a nova ordem', async () => {
      renderApp('/task/a1')
      await moverPeloTeclado(screen.getByRole('button', { name: 'Arrastar: Pagar' }), -2)
      expect(passosSalvos()).toEqual(['Pagar', 'Pegar o boleto', 'Abrir o app do banco'])
      expect(screen.getByText('Agora: Pagar')).toBeInTheDocument()
    })
  })
})
