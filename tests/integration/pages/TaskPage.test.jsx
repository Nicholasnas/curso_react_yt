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

  it('o título na lista leva a /task/<id> sem título nem descrição na URL', async () => {
    const { router } = renderApp('/')
    await userEvent.click(screen.getByRole('link', { name: /^Pagar conta de luz/ }))
    expect(router.state.location.pathname).toBe('/task/a1')
    expect(router.state.location.search).toBe('')
    expect(router.state.location.pathname).not.toContain('Pagar')
  })

  it('mostra o título e a descrição da tarefa do id', () => {
    renderApp('/task/a1')
    expect(screen.getByRole('heading', { name: 'Pagar conta de luz' })).toBeInTheDocument()
    expect(screen.getByText('Vence dia 20')).toBeInTheDocument()
  })

  it('id inexistente mostra "Task not found" e o botão volta para a lista', async () => {
    const { router } = renderApp('/task/nao-existe')
    expect(screen.getByText('Task not found')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back to the list' }))
    expect(router.state.location.pathname).toBe('/')
  })

  it('mostra quando a tarefa foi criada', () => {
    const createdAt = new Date(2026, 0, 5, 9, 7).toISOString()
    localStorage.setItem('tasks', JSON.stringify([{ ...tarefa, createdAt }]))
    renderApp('/task/a1')
    expect(screen.getByText('Created Jan 5, 9:07 AM')).toBeInTheDocument()
  })

  it('"Delete task" exclui, volta para a lista e oferece Undo', async () => {
    const { router } = renderApp('/task/a1')
    await userEvent.click(screen.getByRole('button', { name: 'Delete task' }))
    expect(router.state.location.pathname).toBe('/')
    expect(JSON.parse(localStorage.getItem('tasks'))).toEqual([])
    await userEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(salva().title).toBe('Pagar conta de luz')
  })

  it('adicionar um passo grava no storage', async () => {
    renderApp('/task/a1')
    await userEvent.type(screen.getByLabelText('New step'), 'Pegar o boleto')
    await userEvent.click(screen.getByRole('button', { name: 'Add step' }))
    expect(salva().subtasks.map((s) => s.title)).toEqual(['Pegar o boleto'])
    expect(screen.getByText('Now: Pegar o boleto')).toBeInTheDocument()
  })

  it('marcar o passo grava no storage e o "Agora" volta para o título', async () => {
    renderApp('/task/a1')
    await userEvent.type(screen.getByLabelText('New step'), 'Pegar o boleto')
    await userEvent.click(screen.getByRole('button', { name: 'Add step' }))
    await userEvent.click(screen.getByRole('checkbox', { name: 'Step done: Pegar o boleto' }))
    expect(salva().subtasks[0].done).toBe(true)
    expect(screen.getByText('Now: Pagar conta de luz')).toBeInTheDocument()
  })

  it('mudar a prioridade grava no storage', async () => {
    renderApp('/task/a1')
    await userEvent.click(screen.getByRole('radio', { name: 'High' }))
    expect(salva().priority).toBe('alta')
  })

  it('aumentar a estimativa grava no storage', () => {
    renderApp('/task/a1')
    fireEvent.click(screen.getByRole('button', { name: 'Increase estimated pomodoros' }))
    expect(salva().pomodorosEstimated).toBe(2)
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
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
      act(() => vi.advanceTimersByTime(25 * 60_000 + 1_000))
      expect(salva().pomodorosDone).toBe(1)
      expect(screen.getByText('1 of 1 pomodoros')).toBeInTheDocument()
    })

    it('sair da página com o timer rodando não deixa timer pendente', () => {
      const { unmount } = renderApp('/task/a1')
      fireEvent.click(screen.getByRole('button', { name: 'Start' }))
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
      await userEvent.click(screen.getByRole('button', { name: 'Delete step: Abrir o app do banco' }))
      expect(passosSalvos()).toEqual(['Pegar o boleto', 'Pagar'])
      expect(screen.queryByText('Abrir o app do banco')).not.toBeInTheDocument()
    })

    it('mover o último passo para o topo grava a nova ordem', async () => {
      renderApp('/task/a1')
      await moverPeloTeclado(screen.getByRole('button', { name: 'Drag: Pagar' }), -2)
      expect(passosSalvos()).toEqual(['Pagar', 'Pegar o boleto', 'Abrir o app do banco'])
      expect(screen.getByText('Now: Pagar')).toBeInTheDocument()
    })
  })

  describe('editar título e descrição', () => {
    const abrirEdicao = async () => {
      renderApp('/task/a1')
      await userEvent.click(screen.getByRole('button', { name: 'Edit task' }))
    }

    it('abre o formulário já preenchido com o título e a descrição atuais', async () => {
      await abrirEdicao()
      expect(screen.getByLabelText('Title')).toHaveValue('Pagar conta de luz')
      expect(screen.getByLabelText('Description')).toHaveValue('Vence dia 20')
    })

    it('salvar grava no storage e mostra os novos textos, inclusive com várias linhas', async () => {
      await abrirEdicao()
      await userEvent.clear(screen.getByLabelText('Title'))
      await userEvent.type(screen.getByLabelText('Title'), 'Pagar luz e água')
      await userEvent.clear(screen.getByLabelText('Description'))
      await userEvent.type(screen.getByLabelText('Description'), 'Luz dia 20{Enter}Água dia 25')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))

      expect(salva()).toMatchObject({ title: 'Pagar luz e água', description: 'Luz dia 20\nÁgua dia 25' })
      expect(screen.getByRole('heading', { name: 'Pagar luz e água' })).toBeInTheDocument()
      expect(screen.queryByLabelText('Title')).not.toBeInTheDocument()
      expect(screen.getByText('Now: Pagar luz e água')).toBeInTheDocument()
    })

    it('título vazio mostra o erro, não grava e continua editando', async () => {
      await abrirEdicao()
      await userEvent.clear(screen.getByLabelText('Title'))
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      expect(screen.getByText('Enter a task title.')).toBeInTheDocument()
      expect(salva().title).toBe('Pagar conta de luz')
      expect(screen.getByLabelText('Title')).toBeInTheDocument()
    })

    it('Cancelar descarta o que foi digitado', async () => {
      await abrirEdicao()
      await userEvent.type(screen.getByLabelText('Title'), ' XYZ')
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      expect(salva().title).toBe('Pagar conta de luz')
      expect(screen.getByRole('heading', { name: 'Pagar conta de luz' })).toBeInTheDocument()
    })

    it('Esc também cancela a edição', async () => {
      await abrirEdicao()
      await userEvent.type(screen.getByLabelText('Title'), ' XYZ{Escape}')
      expect(screen.queryByLabelText('Title')).not.toBeInTheDocument()
      expect(salva().title).toBe('Pagar conta de luz')
    })

    it('respeita os limites de tamanho do modelo', async () => {
      await abrirEdicao()
      expect(screen.getByLabelText('Title')).toHaveAttribute('maxLength', '200')
      expect(screen.getByLabelText('Description')).toHaveAttribute('maxLength', '2000')
    })

    it('o novo título aparece no card da lista ao voltar', async () => {
      await abrirEdicao()
      await userEvent.clear(screen.getByLabelText('Title'))
      await userEvent.type(screen.getByLabelText('Title'), 'Conta paga?')
      await userEvent.click(screen.getByRole('button', { name: 'Save' }))
      await userEvent.click(screen.getByRole('button', { name: 'Back' }))
      expect(screen.getByText('Conta paga?')).toBeInTheDocument()
    })
  })
})

